"""Writes public/apps/nomes.json, Portuguese to English names of active ingredients, from public/apps/ifa/ifas.csv."""
import collections, csv, difflib, json, re
SALTS = r'^(?:mono|di|tri|hemi)?(?:hidro)?(?:cloridrato|bromidrato|sulfato|fosfato|maleato|mesilato|besilato|tartarato|bitartarato|hemitartarato|citrato|fumarato|acetato|succinato|nitrato|oxalato|valerato|propionato|dipropionato|palmitato|estolato|hemifumarato|hemissulfato|dicloridrato|brometo|cloreto|iodeto|furoato|embonato|pamoato|tosilato|esilato|lactato|gliconato|estearato|benzoato|decanoato|enantato|undecilato|cipionato|hidrogenotartarato|dimaleato|malato|xinafoato|etexilato|medoxomila|axetila|mofetila) de '
votes = collections.defaultdict(collections.Counter)
for r in csv.DictReader(open('public/apps/ifa/ifas.csv', encoding='utf-8')):
    en, pt = r['nome'].strip().lower(), r['nome_br'].strip().lower()
    if not pt or re.search(r'[^a-zà-ú\- ]', pt) or re.search(r'[^a-z\- ]', en): continue
    core, w = re.sub(SALTS, '', pt), 1 + int(r['registros_br'] or 0)
    p, e = core.split(), en.split()
    if core.startswith('ácido ') and len(p) > 1 and 'acid' in e: k, v = ' '.join(p[:2]), ' '.join(e[:e.index('acid') + 1])
    elif core.startswith('ácido ') or ' de ' in core or ' e ' in core: k, v = core, en
    else: k, v = p[0], e[0]
    votes[k][v] += w
out = {k: c.most_common(1)[0][0] for k, c in votes.items() if len(k) > 4}
out = {k: v for k, v in sorted(out.items()) if k != v and len(v) > 3}
KEEP = {'dipirona', 'epinefrina', 'hidroxiuréia', 'tiamazol'}  # real synonyms that do not look alike
out = {k: v for k, v in out.items() if ' ' in k or k in KEEP or difflib.SequenceMatcher(None, k, v).ratio() >= .6}
out.pop('acido', None)
out.update({'ácido fumárico': 'fumaric acid', 'dabigatrana': 'dabigatran', 'alendronato de sódio': 'sodium alendronate'})
# Common subjects, so that a search in Portuguese also works in bases that are mostly in English.
out.update({'estabilidade': 'stability', 'dissolução': 'dissolution', 'degradação': 'degradation', 'impureza': 'impurity', 'impurezas': 'impurities', 'nitrosamina': 'nitrosamine', 'nitrosaminas': 'nitrosamines', 'polimorfismo': 'polymorphism', 'polimorfo': 'polymorph', 'polimorfos': 'polymorphs', 'cristalização': 'crystallization', 'cocristal': 'cocrystal', 'cocristais': 'cocrystals', 'dispersão sólida': 'solid dispersion', 'dispersões sólidas': 'solid dispersions', 'solubilidade': 'solubility', 'bioequivalência': 'bioequivalence', 'biodisponibilidade': 'bioavailability', 'farmacocinética': 'pharmacokinetics', 'excipiente': 'excipient', 'excipientes': 'excipients', 'comprimido': 'tablet', 'comprimidos': 'tablets', 'cápsula': 'capsule', 'cápsulas': 'capsules', 'granulação': 'granulation', 'compressão': 'compression', 'formulação': 'formulation', 'pré-formulação': 'preformulation', 'liberação prolongada': 'extended release', 'liberação controlada': 'controlled release', 'liberação imediata': 'immediate release', 'nanopartícula': 'nanoparticle', 'nanopartículas': 'nanoparticles', 'nanopartículas lipídicas': 'lipid nanoparticles', 'validação': 'validation', 'método analítico': 'analytical method', 'cromatografia': 'chromatography', 'espectrometria de massas': 'mass spectrometry', 'síntese': 'synthesis', 'vacina': 'vaccine', 'vacinas': 'vaccines', 'inteligência artificial': 'artificial intelligence', 'extraíveis': 'extractables', 'lixiviáveis': 'leachables', 'estéreis': 'sterile', 'liofilização': 'lyophilization'})
json.dump(dict(sorted(out.items())), open('public/apps/nomes.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(out))
