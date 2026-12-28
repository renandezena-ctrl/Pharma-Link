"""Exports the quantitative formulas of the ANMAT dispositions to public/apps/anmat/formulas.json.

The PDFs are read by the separate anmat-formulary pipeline, which writes formulary.db. Only formulas in which every
component has a quantity (or is "c.s.p.") are kept, with the component names in Spanish, as in the disposition.

    python scripts/anmat-export.py C:/Users/Mauricio/anmat-formulary/formulary.db
"""
import datetime
import json
import pathlib
import sqlite3
import sys

out = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'apps' / 'anmat' / 'formulas.json'
db = sqlite3.connect(f'file:{pathlib.Path(sys.argv[1]).as_posix()}?mode=ro', uri=True)

def num(x):
    if x is None:
        return None
    x = round(float(x), 6)
    return int(x) if x == int(x) else x

products = db.execute('''
  SELECT id, product_name, company, dosage_form_en, basis, strength_text, certificate_no, disposition, year, source_file
  FROM products p
  WHERE duplicate_of IS NULL
    AND COALESCE(doc_type, '') NOT LIKE 'Handbook%'  -- formulary.db also holds the formulas of a manufacturing handbook
    AND EXISTS (SELECT 1 FROM ingredients i WHERE i.product_id = p.id)
    AND NOT EXISTS (SELECT 1 FROM ingredients i WHERE i.product_id = p.id AND i.qty IS NULL AND COALESCE(i.qs, 0) = 0)
  ORDER BY year DESC, disposition DESC, id''').fetchall()
parts = {}
for pid, name, qty, unit, qs, role in db.execute('SELECT product_id, name_es, qty, unit, qs, role FROM ingredients ORDER BY product_id, seq'):
    parts.setdefault(pid, []).append([name, num(qty), unit or '', 1 if qs else 0, 1 if role == 'active' else 0])

rows = []
for pid, name, company, form, basis, strength, cert, disp, year, src in products:
    comp = parts[pid]
    if not any(c[4] for c in comp):
        continue  # a formula without an active ingredient cannot be found by active
    year = year if year and year.isdigit() and 2000 <= int(year) <= datetime.date.today().year else ''
    rows.append([name or '', company or '', form or '', basis or '', strength or '', cert or '', disp or '', year, src or '', comp])

out.parent.mkdir(parents=True, exist_ok=True)
data = {'generated': datetime.date.today().isoformat(), 'total': len(rows),
        'fields': ['product', 'company', 'dosage_form', 'per', 'strength', 'certificate', 'disposition', 'year', 'file',
                   'components[name, qty, unit, qs, active]'],
        'rows': rows}
out.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(f'{len(rows)} formulas, {out.stat().st_size / 1e6:.1f} MB -> {out}')
