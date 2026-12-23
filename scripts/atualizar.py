"""Daily update of the site. Runs on GitHub Actions (.github/workflows/pages.yml) with the Python that is already there.

Each source is independent: when one does not answer, or returns a strange file, its last good data stay in place.
News go to content/diario/AAAA-MM-DD.json, one file per day, and are never rewritten by later days.
Tool data go to public/apps, kept between runs in the 'dados' branch. content/diario/estado.json says what was checked and when.
  python3 scripts/atualizar.py [noticias ob cep dmf anvisa inpi] [--desde AAAA-MM-DD]"""
import collections as c, csv, datetime as dt, html, io, json, os, re, sys, time, traceback, unicodedata, urllib.parse, urllib.request, zipfile
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IFA, PAT, DIA = (os.path.join(RAIZ, p) for p in ('public/apps/ifa/', 'public/apps/patentes/', 'content/diario/'))
UA = 'PharmaLinkBot/1.0 (+https://renandezena-ctrl.github.io/Pharma-Link/; pharma.link.contact.site@gmail.com)'
SP = ZoneInfo('America/Sao_Paulo'); HOJE = dt.datetime.now(SP).date().isoformat()
csv.field_size_limit(1 << 30); os.makedirs(DIA, exist_ok=True)

def abre(url, metodo='GET', vezes=4):
    for k in range(vezes):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}, method=metodo), timeout=120)
        except Exception as e:
            if k == vezes - 1 or getattr(e, 'code', 0) in (403, 404): raise
            print('  nova tentativa', url[:80], e, flush=True); time.sleep(15 * (k + 1))
def baixa(url):
    with abre(url) as r: return r.read(), r.headers
def para(url, arq):
    with abre(url) as r, open(arq, 'wb') as o:
        while b := r.read(1 << 20): o.write(b)
        return r.headers
dia = lambda h: parsedate_to_datetime(h).date().isoformat() if h else HOJE
le = lambda arq: list(csv.DictReader(open(arq, encoding='utf8')))
dobra = lambda s: ''.join(x for x in unicodedata.normalize('NFD', s) if not unicodedata.combining(x)).lower()
def grava(arq, cab, linhas, antes=0, folga=.95):
    """Writes a table, refusing one that shrank too much: that means a broken download, not real news."""
    linhas = list(linhas)
    if len(linhas) < antes * folga: raise ValueError(f'{os.path.basename(arq)}: {len(linhas)} linhas, antes {antes}')
    with open(arq + '.novo', 'w', encoding='utf8', newline='') as o: w = csv.writer(o, lineterminator='\n'); w.writerow(cab); w.writerows(linhas)
    os.replace(arq + '.novo', arq)
def versao(arq, novo=None):
    """Which source file the tables came from. It is kept beside them, so that it is lost or restored together with them."""
    if novo: json.dump(novo, open(arq, 'w', encoding='utf8')); return novo
    return json.load(open(arq, encoding='utf8')) if os.path.exists(arq) else None
estado = json.load(open(DIA + 'estado.json', encoding='utf8')) if os.path.exists(DIA + 'estado.json') else {}

# ---------------------------------------------------------------- news
CAT = [(k, re.compile(p, re.I)) for k, p in (
    ('innovation', r'machine learning|artificial intelligence|deep learning|neural network|digital twin|language model'),
    ('solid-state', r'polymorph|co-?crystal|amorphous|crystal (form|structure|habit)|crystalli[sz]|solid[- ]state|hydrates?\b|solvates?\b|salt (form|screen)'),
    ('excipients', r'excipient|lactose|cellulose|stearate|povidone|poloxamer|cyclodextrin|polysorbate|lubricant|disintegrant'),
    ('quality-control', r'nitrosamine|impurit|degradation|stability|dissolution|bioequivalen|quality (control|by design|attribute)|biowaiver|shelf[- ]life|leachable'),
    ('analytical', r'\bHPLC|UHPLC|LC-MS|chromatograph|spectroscop|spectrometr|\bRaman\b|\bNMR\b|X-ray|calorimet|assay|quantif'),
    ('manufacturing', r'manufactur|granulation|extrusion|3D[- ]?print|compress|tablet?ting|spray[- ]dr|freeze[- ]dr|lyophili|scale-up|milling|blending|coating'),
    ('technology', r'nanopart|nanocryst|liposom|lipid|micelle|microneedle|hydrogel|inhal|delivery system|implant|emulsi|nanocarrier'),
    ('apis', r'synthesis of|drug substance|active pharmaceutical ingredient|\bAPIs?\b'),
    ('development', r'solubil|permeab|bioavailab|formulation|pharmacokinetic|oral|tablet|capsule|suspension'))]
REVISTAS = ['Int J Pharm', 'Int J Pharm X', 'Mol Pharm', 'J Pharm Sci', 'Eur J Pharm Sci', 'Eur J Pharm Biopharm', 'Pharm Res', 'Pharmaceutics', 'AAPS PharmSciTech', 'AAPS J', 'AAPS Open', 'Drug Dev Ind Pharm', 'Pharm Dev Technol',
            'J Pharm Biomed Anal', 'Biomed Chromatogr', 'Asian J Pharm Sci', 'Acta Pharm Sin B', 'Drug Deliv Transl Res', 'PDA J Pharm Sci Technol', 'Ther Innov Regul Sci', 'Regul Toxicol Pharmacol', 'Braz J Pharm Sci', 'J Pharm Anal', 'Sci Pharm', 'ADMET DMPK', 'Pharm Stat']
limpa = lambda s: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', html.unescape(s or '')))).strip()
def curta(s, n=220):
    s = limpa(s); return s if len(s) <= n else s[:n].rsplit(' ', 1)[0].rstrip(' ,;:.') + '…'
def rss(url):
    for i in ET.fromstring(baixa(url)[0]).iter('item'):
        q = i.findtext('pubDate') or ''
        try: d = parsedate_to_datetime(q).date().isoformat()
        except ValueError: d = ''
        yield limpa(i.findtext('title')), curta(i.findtext('description')), (i.findtext('link') or '').strip().replace('http://www.fda.gov', 'https://www.fda.gov'), d

def anvisa(desde):
    fora = re.compile(r'cosm[eé]tic|saneante|desinfetante|aliment|suplement|agrot[oó]x|odontol|dispositivos? m[eé]dic|produto m[eé]dico|incenso|limpeza|chiclete|aeroport|ceia|protetor solar|concurso|tabaco|cigarr', re.I)
    farma = re.compile(r'medicament|f[aá]rmac|farmac|\bIFAs?\b|insumos?|vacina|biol[oó]gic|estudos? (cl[ií]nic|de fase)|pesquisas? cl[ií]nic|ensaios? cl[ií]nic|cannabis|canabi|\bbula|gen[eé]ric|biossimilar|boas pr[aá]ticas|GLP-1|nitrosamin|manipula|terapia|hemoderivad|radiof', re.I)
    norma = re.compile(r'\bRDC\b|agenda regulat|consulta p[uú]blica|reuni[aã]o (ordin|extraordin|p[uú]blica)|instru[cç][aã]o normativa|\bICH\b|registro', re.I)
    u = 'https://www.gov.br/anvisa/++api++/pt-br/assuntos/noticias-anvisa/@search?portal_type=News+Item&sort_on=effective&sort_order=reverse&b_size=60&metadata_fields=effective&metadata_fields=description'
    for x in json.loads(baixa(u)[0])['items']:
        t, d = limpa(x['title']), dt.datetime.fromisoformat(x['effective']).astimezone(SP).date().isoformat()
        if d < desde or not (farma.search(t) or norma.search(t) and not fora.search(t)): continue
        yield dict(id=x['@id'], s='ANVISA', c='quality-control' if re.search(r'recolh|lotes?\b|pro[ií]b|falsific|suspens|irregular|interdi', t, re.I) else 'regulatory', t=t, l='pt', d=curta(x.get('description')), u=x['@id'].replace('/++api++', ''), p=d)
def fda(desde):
    for t, x, u, d in rss('https://www.fda.gov/about-fda/contact-fda/stay-informed/rss-feeds/drugs/rss.xml'):
        if d < desde or 'hidden drug ingredient' in t: continue
        if re.match(r'FDA (?:[A-Z]\w+ )?[a-z]+s ', t): yield dict(id=u, s='FDA', c='industry' if re.search(r'approv', t) else 'regulatory', t=t, l='en', d=x, u=u, p=d)
        elif 'CGMP' in x and re.search(r'Pharmaceutical|API', x): yield dict(id=u, s='FDA', c='quality-control', t='Warning letter: ' + t.split(' - ')[0], l='en', d=x.replace('/', ' / '), u=u, p=d)
    q = urllib.parse.urlencode([('per_page', 100), ('order', 'newest'), ('conditions[agencies][]', 'food-and-drug-administration'), ('conditions[publication_date][gte]', desde)] + [('fields[]', f) for f in ('title', 'abstract', 'type', 'publication_date', 'html_url')])
    fora = re.compile(r'device|food|tobacco|information collection|animal|veterinar|cosmetic|color additive|debar|milk|infant|patent extension|regulatory review period', re.I)
    for x in json.loads(baixa('https://www.federalregister.gov/api/v1/documents.json?' + q)[0]).get('results', []):
        t = limpa(x['title'])
        if fora.search(t) or not (re.search(r'guidance for industry|international council|pharmacopeia', t, re.I) or x['type'] in ('Rule', 'Proposed Rule') and re.search(r'drug|biolog|pharm|clinical|medicin', t, re.I)): continue
        yield dict(id=x['html_url'], s='FDA', c='regulatory', t=t, l='en', d=curta(x.get('abstract')), u=x['html_url'], p=x['publication_date'])
def ema(desde):
    for f, fora in (('news', r'veterinar|business hours|expressions? of interest|speech|end-of-year|animal'), ('scientific-guidelines', r'veterinar|animal|superseded|\bbees\b')):
        for t, x, u, d in rss(f'https://www.ema.europa.eu/en/{f}.xml'):
            if d >= desde and not re.search(fora, t, re.I): yield dict(id=u, s='EMA', c='industry' if re.search(r'recommended for (approval|authori)|new medicine', t, re.I) else 'regulatory', t=t, l='en', d='' if x == t else x, u=u, p=d)
def ich(desde):
    for x in json.loads(baixa('https://ich.org/wp-json/wp/v2/posts?per_page=20&_fields=date,link,title,excerpt')[0]):
        if x['date'][:10] >= desde: yield dict(id=x['link'], s='ICH', c='regulatory', t=limpa(x['title']['rendered']), l='en', d=curta(x['excerpt']['rendered']), u=x['link'], p=x['date'][:10])
def inpi_not(desde):
    h = baixa('https://www.gov.br/inpi/pt-br/central-de-conteudo/noticias')[0].decode('utf8', 'ignore')
    for a in re.findall(r'<article class="tileItem.*?</article>', h, re.S):
        m, q = re.search(r'<a class="summary url" href="([^"]+)"[^>]*>(.*?)</a>', a, re.S), re.search(r'(\d\d)/(\d\d)/(20\d\d)', a)
        if not m or not q: continue
        t, d = limpa(m[2]), f'{q[3]}-{q[2]}-{q[1]}'
        if d >= desde and re.search(r'patente|farmac|medicament|\bPPH\b|biotec', t, re.I): yield dict(id=m[1], s='INPI', c='patents', t=t, l='pt', d='', u=m[1], p=d)
def pubmed(desde, ate=HOJE):
    eu = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
    q = '(' + ' OR '.join(f'"{r}"[ta]' for r in REVISTAS) + ') AND hasabstract AND english[la] NOT (retracted publication[pt] OR published erratum[pt] OR comment[pt] OR editorial[pt])'
    ids = json.loads(baixa(eu + 'esearch.fcgi?' + urllib.parse.urlencode(dict(db='pubmed', retmode='json', retmax=150, datetype='edat', mindate=desde.replace('-', '/'), maxdate=ate.replace('-', '/'), term=q)))[0])['esearchresult']['idlist']
    if not ids: return
    time.sleep(1); R = json.loads(baixa(eu + 'esummary.fcgi?' + urllib.parse.urlencode(dict(db='pubmed', retmode='json', id=','.join(ids))))[0])['result']
    for i in ids:
        x = R.get(i) or {}; t = limpa(x.get('title')).rstrip('.')
        k = next((k for k, p in CAT if p.search(t)), None)
        if not t or not k: continue
        doi = next((a['value'] for a in x.get('articleids', []) if a['idtype'] == 'doi'), ''); au = [a['name'] for a in x.get('authors', [])]
        ent = next((h['date'][:10].replace('/', '-') for h in x.get('history', []) if h['pubstatus'] == 'entrez'), ate)
        yield dict(id='pmid:' + i, s='PubMed', c=k, t=t, l='en', d='', by=', '.join(au[:3]) + (' et al.' if len(au) > 3 else ''), j=x.get('source', ''), u='https://doi.org/' + doi if doi else f'https://pubmed.ncbi.nlm.nih.gov/{i}/', p=ent)

def noticias(desde=None):
    """Adds what is new to the file of today. With 'desde', fills earlier days once, by the date of the source."""
    arqs = sorted(f for f in os.listdir(DIA) if re.fullmatch(r'\d{4}-\d\d-\d\d\.json', f)); D = {f[:10]: json.load(open(DIA + f, encoding='utf8')) for f in arqs}
    vistos = {x['id'] for l in D.values() for x in l} | {'pmid:' + m for m in re.findall(r"external_id:'(\d+)'", open(RAIZ + '/content/articles.mjs', encoding='utf8').read())}
    ini = desde or (dt.date.fromisoformat(HOJE) - dt.timedelta(5)).isoformat(); falhas = []; novos = []
    for nome, f in (('ANVISA', anvisa), ('FDA', fda), ('EMA', ema), ('ICH', ich), ('INPI', inpi_not), ('PubMed', pubmed)):
        try:
            if f is pubmed and desde:
                l = []; d = dt.date.fromisoformat(desde)
                while d.isoformat() <= HOJE: l += list(pubmed(d.isoformat(), d.isoformat())); d += dt.timedelta(1); time.sleep(1)
            else: l = list(f(ini))
            print(f'  {nome}: {len(l)}', flush=True); novos += l
        except Exception as e: falhas.append(nome); print(f'  {nome}: sem resposta ({e})', flush=True)
    if len(falhas) == 6: raise RuntimeError('nenhuma fonte de notícias respondeu')
    mudou = set()
    for x in novos:
        if x['id'] in vistos: continue
        k = min(x['p'], HOJE) if desde else HOJE; l = D.setdefault(k, [])
        if x['s'] == 'PubMed' and (sum(y['s'] == 'PubMed' for y in l) >= 12 or sum(y['s'] == 'PubMed' and y['c'] == x['c'] for y in l) >= 3): continue
        vistos.add(x['id']); l.append({k: v for k, v in x.items() if v}); mudou.add(k)
    for k in mudou:
        D[k].sort(key=lambda x: x['s'] == 'PubMed')
        json.dump(D[k], open(f'{DIA}{k}.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    estado.setdefault('noticias', {})['falhas'] = falhas
    if desde: estado['noticias'].setdefault('robo', HOJE)
    return HOJE

# ---------------------------------------------------------------- Orange Book
def orange():
    b, h = baixa('https://www.fda.gov/media/76860/download?attachment'); z = zipfile.ZipFile(io.BytesIO(b)); nomes = {n.lower(): n for n in z.namelist()}
    rd = lambda n: list(csv.DictReader(io.TextIOWrapper(z.open(nomes[n + '.txt']), encoding='latin-1'), delimiter='~', quoting=csv.QUOTE_NONE))
    d8 = lambda s: '1982-01-01' if s.startswith('Approved Prior') else dt.datetime.strptime(s, '%b %d, %Y').strftime('%Y-%m-%d')
    G, P, X = c.defaultdict(list), c.defaultdict(dict), c.defaultdict(dict)
    for x in rd('products'): G[x['Appl_Type'] + x['Appl_No']].append(x)
    for x in rd('exclusivity'): k = X[x['Appl_Type'] + x['Appl_No']]; k[x['Exclusivity_Code']] = max(k.get(x['Exclusivity_Code'], ''), d8(x['Exclusivity_Date']))
    for x in rd('patent'):
        n, _, ped = x['Patent_No'].partition('*'); q = P[x['Appl_Type'] + x['Appl_No']].setdefault(n, {'fim': '', 'ped': '', 't': set(), 'del': False}); k = 'ped' if ped else 'fim'; q[k] = max(q[k], d8(x['Patent_Expire_Date_Text']))
        if not ped: q['t'] |= {s for s, f in (('P', 'Drug_Product_Flag'), ('S', 'Drug_Substance_Flag'), ('U', 'Patent_Use_Code')) if x[f]}
        q['del'] |= bool(x['Delist_Flag'])
    un = lambda l: list(dict.fromkeys(l)); prods = []
    for a in {**P, **X}:
        if g := G.get(a):
            r = next((x for x in g if x['Type'] != 'DISCN'), g[0])
            prods.append([a, r['Ingredient'], ' / '.join(sorted(set(x['Trade_Name'] for x in g))), r['Applicant_Full_Name'], '; '.join(sorted(un(x['DF;Route'].replace(';', ', ') for x in g))), 'D' if all(x['Type'] == 'DISCN' for x in g) else '', min(d8(x['Approval_Date']) for x in g), ' '.join(f'{k}:{v}' for k, v in X[a].items())])
    prods.sort(key=lambda r: (r[1], r[0])); ix = {r[0]: i for i, r in enumerate(prods)}
    pats = [[ix[a], n, q['fim'] or q['ped'], q['ped'], ''.join(k for k in 'PSU' if k in q['t']), 'S' if q['del'] else ''] for a in P if a in ix for n, q in P[a].items()]
    a1, a2 = len(le(PAT + 'ob-produtos.csv')), len(le(PAT + 'ob-patentes.csv'))
    if len(prods) < a1 * .95 or len(pats) < a2 * .95: raise ValueError(f'Orange Book incompleto: {len(prods)} e {len(pats)}')
    grava(PAT + 'ob-produtos.csv', ['pedido', 'ativo', 'marca', 'empresa', 'forma', 'descontinuado', 'aprovacao', 'exclusividades'], prods)
    grava(PAT + 'ob-patentes.csv', ['produto', 'patente', 'fim', 'fim_pediatrico', 'tipo', 'retirada'], pats)
    return dia(h.get('Last-Modified'))

# ---------------------------------------------------------------- suppliers: certificates, DMFs and Brazilian registrations
class Base:
    """The dictionaries of ingredients and companies. The place in the list is the key used by the other tables, so nothing is ever removed or moved."""
    def __init__(s):
        s.ifas, s.emp = le(IFA + 'ifas.csv'), le(IFA + 'empresas.csv'); s.ni, s.ne = {}, {}
        for i, x in enumerate(s.ifas): s.ni.setdefault(s.chi(x['nome']), i)
        for i, x in enumerate(s.emp): s.ne.setdefault(s.che(x['nome']), i)
    chi = staticmethod(lambda t: re.sub(r'\s+', ' ', re.sub(r'[^\w\s-]', ' ', dobra(t))).strip())
    che = staticmethod(lambda t: re.sub(r'\b(private|pvt|limited|ltd|co|company|inc|incorporated|corp|corporation|gmbh|spa|srl|sa|llc|ag|nv|bv|kg|the)\b', '', re.sub(r'[^\w\s]', '', dobra(t).replace('&', ' '))).replace(' ', ''))
    def ifa(s, t):
        for n in (t, t.split(',')[0]):
            if (k := s.ni.get(s.chi(n))) is not None: return k
        n = t.split(',')[0].strip().lower(); s.ifas.append(dict(nome=n, nome_br='', registros_br='0', empresas_br='0', dmf_inativos='0')); s.ni[s.chi(n)] = len(s.ifas) - 1; return len(s.ifas) - 1
    def empresa(s, nome, pais=''):
        if (k := s.ne.get(s.che(nome))) is None: s.emp.append(dict(nome=nome, pais=pais, pais_inferido='')); k = s.ne[s.che(nome)] = len(s.emp) - 1
        elif pais and not s.emp[k]['pais']: s.emp[k]['pais'] = pais
        return k
    def salva(s):
        grava(IFA + 'ifas.csv', list(s.ifas[0]), [list(x.values()) for x in s.ifas]); grava(IFA + 'empresas.csv', list(s.emp[0]), [list(x.values()) for x in s.emp])
def cep():
    S = {'Valid': 'V', 'Withdrawn by Holder': 'R', 'Expired': 'E', 'Withdrawn by EDQM Failure to CEP procedure': 'WC', 'Suspended by EDQM GMP non-compliance': 'SG', 'Withdrawn by EDQM GMP non-compliance': 'WG', 'Suspended by Holder': 'P', 'Suspended by EDQM Failure to CEP procedure': 'SC'}
    t = [l.split('\t') for l in baixa('https://extranet.edqm.eu/4DLink1/4DCGI/EXPORT_WEB_CEP.txt')[0].decode('utf-8-sig').splitlines()]
    if t[0][1:8:2] != ['Substance', 'Certificate (CEP) Holder', 'Certificate (CEP) Number', 'Status CEP']: raise ValueError('o arquivo do EDQM mudou de formato')
    t = [x for x in t[1:] if len(x) > 9 and x[2] != 'TSE']; vv = le(IFA + 'ceps.csv'); velho = {x['numero']: x for x in vv}; b = Base()
    iso = lambda s: '-'.join(reversed(s.split('/'))) if s else ''; raiz = lambda n: re.sub(r'^R\d-| - Rev.*', '', n); sub, tit, ant = {}, {}, {}
    for x in vv: ant[raiz(x['numero'])] = x; b.ni.setdefault(b.chi(x['substancia'].split(',')[0]), int(x['ifa']))
    for x in t:
        if v := velho.get(x[5]): sub[x[1]] = int(v['ifa']); tit[x[3]] = int(v['empresa'])
    for x in t: # a revision keeps the ingredient of the earlier certificate
        if (v := ant.get(raiz(x[5]))) and x[1] not in sub: sub[x[1]] = int(v['ifa'])
    out = []
    for x in t:
        if x[7] not in S: raise ValueError('situação nova no EDQM: ' + x[7])
        if x[1] not in sub: sub[x[1]] = b.ifa(x[1])
        if x[3] not in tit:
            m = re.match(r'(.*?) ([A-Z]{2})$', x[3].strip()); nome, p = (m[1], m[2]) if m else (x[3], '') # the file joins company, city and country
            f = re.match(r'(.*\b(?:LTD|LIMITED|INC|LLC|S\.?P\.?A|S\.?R\.?L|GMBH(?: & CO\.? KG)?|S\.?A(?:\.S)?|B\.?V|N\.?V|AG|AS|A/S|LDA|D\.O\.O|KFT|CORP|CORPORATION|CO|PHARMA|PHARMAC\w+|LABORATORIES)\.?)(?=\s|$)', nome, re.I); tit[x[3]] = b.empresa(f[1] if f else nome, p)
        out.append([sub[x[1]], x[1], tit[x[3]], x[5], iso(x[6]), S[x[7]], iso(x[8]), iso(x[9])])
    if len(out) < len(vv) * .95: raise ValueError(f'só {len(out)} certificados')
    b.salva(); grava(IFA + 'ceps.csv', ['ifa', 'substancia', 'empresa', 'numero', 'emissao', 'status', 'renovacao', 'fim'], out)
    return HOJE

XN = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
def planilha(arq):
    z = zipfile.ZipFile(arq); S = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for _, e in ET.iterparse(z.open('xl/sharedStrings.xml')):
            if e.tag == XN + 'si': S.append(''.join(t.text or '' for t in e.iter(XN + 't'))); e.clear()
    for _, e in ET.iterparse(z.open('xl/worksheets/sheet1.xml')):
        if e.tag != XN + 'row': continue
        r = []
        for q in e.iter(XN + 'c'):
            k = 0
            for ch in re.match('[A-Z]+', q.get('r'))[0]: k = k * 26 + ord(ch) - 64
            v, t = q.find(XN + 'v'), q.get('t'); x = '' if v is None else v.text or ''
            if t == 's': x = S[int(x)]
            elif t == 'inlineStr': x = ''.join(y.text or '' for y in q.iter(XN + 't'))
            r += [''] * (k - 1 - len(r)); r.append(x.strip())
        yield r; e.clear()
serie = lambda s: (dt.date(1899, 12, 30) + dt.timedelta(int(float(s)))).isoformat() if re.fullmatch(r'\d+(\.\d+)?', s) else ''
def dmf():
    est = estado.setdefault('dmf', {}); pag = baixa('https://www.fda.gov/drugs/drug-master-files-dmfs/list-drug-master-files-dmfs')[0].decode('utf8', 'ignore'); tip = baixa('https://www.fda.gov/drugs/drug-master-files-dmfs/types-drug-master-files-dmfs')[0].decode('utf8', 'ignore')
    links = lambda h: ['https://www.fda.gov' + u if u[0] == '/' else u for u in dict.fromkeys(re.findall(r'href="([^"]*/media/\d+/download[^"]*)"', h))]
    vv = le(IFA + 'dmfs.csv'); b = Base(); lista = None; tri = re.search(r'([1-4])(?:st|nd|rd|th)?\s*(?:Q\w*)[\s,of]*(20\d\d)', limpa(pag)); url = (links(pag) or [''])[0]
    if url and url != (versao(IFA + 'dmf-versao.json') or 'https://www.fda.gov/media/192069/download?attachment'): para(url, '/tmp/dmf.xlsx'); lista = list(planilha('/tmp/dmf.xlsx'))
    para(links(tip)[0], '/tmp/ref.xlsx'); R = {str(int(m[1])): serie(r[4]) for r in planilha('/tmp/ref.xlsx') if len(r) > 4 and (m := re.fullmatch(r'[A-Z]*\s*(\d+)', r[0]))}
    if len(R) < sum(x['completude'] != '' for x in vv) * .9: raise ValueError(f'lista de referência com {len(R)} DMFs')
    if lista:
        cab = next(i for i, r in enumerate(lista) if r and r[0].startswith('DMF')); q = [r for r in lista[cab + 1:] if len(r) > 5 and r[2] == 'II']
        velho = {x['numero']: x for x in vv}; at = [r for r in q if r[1] == 'A']; T = {x['titulo']: int(x['ifa']) for x in vv}; E = {r[4]: int(velho[r[0]]['empresa']) for r in at if r[0] in velho}
        if len(at) < len(vv) * .95: raise ValueError(f'lista com {len(at)} DMFs ativos')
        vv = []
        for r in at:
            if r[5] not in T: T[r[5]] = b.ifa(r[5])
            if r[4] not in E: E[r[4]] = b.empresa(r[4])
            vv.append(dict(numero=r[0], ifa=T[r[5]], titulo=r[5], empresa=E[r[4]], recebido=serie(r[3]), completude=velho.get(r[0], {}).get('completude', '')))
        n = c.Counter(T[r[5]] for r in q if r[1] == 'I' and r[5] in T)
        for i, x in enumerate(b.ifas): x['dmf_inativos'] = str(max(n[i], int(x['dmf_inativos'])))
        b.salva(); nome = str(lista[0][0]) if lista[0] else ''
        if m := re.search(r'([1-4])Q(20\d\d)', nome) or tri: est['trimestre'] = f'{m[2]}-{m[1]}'
    for x in vv:
        if x['numero'] in R: x['completude'] = R[x['numero']] or x['completude'] or 'S'
    grava(IFA + 'dmfs.csv', ['numero', 'ifa', 'titulo', 'empresa', 'recebido', 'completude'], [list(x.values()) for x in vv]); est.setdefault('trimestre', '2026-3')
    if lista: versao(IFA + 'dmf-versao.json', url)
    return HOJE
def registros():
    b, h = baixa('https://dados.anvisa.gov.br/dados/DADOS_ABERTOS_MEDICAMENTOS.csv'); reg, emp = c.defaultdict(set), c.defaultdict(set); n = 0
    for r in csv.DictReader(io.StringIO(b.decode('latin-1')), delimiter=';'):
        n += 1
        if r['SITUACAO_REGISTRO'] == 'Ativo':
            for z in {z.strip().lower() for z in re.split(r'[,;+]', r['PRINCIPIO_ATIVO'] or '')}: reg[z].add(r['NUMERO_REGISTRO_PRODUTO']); emp[z].add((r['EMPRESA_DETENTORA_REGISTRO'] or '')[:14])
    if n < 200000: raise ValueError(f'só {n} registros')
    # The first count of each name also joined spelling variants by hand, so later days add only the difference.
    arq = IFA + 'registros-base.json'; base = json.load(open(arq)) if os.path.exists(arq) else {}; novo = {}; t = Base()
    for x in t.ifas:
        if z := x['nome_br'].lower():
            a = novo[z] = [len(reg[z]), len(emp[z])]
            if p := base.get(z): x['registros_br'], x['empresas_br'] = (str(max(0, int(x[k]) + a[i] - p[i])) for i, k in enumerate(('registros_br', 'empresas_br')))
    t.salva(); json.dump(novo, open(arq, 'w'), ensure_ascii=False)
    return dia(h.get('Last-Modified'))

# ---------------------------------------------------------------- INPI
CL = ('A61K', 'A61P', 'C07D', 'C07H', 'C07J', 'C07K')
ENC = 'BXJNT' # closed cases have a file of their own
def inpi(arq=None):
    U = 'https://dadosabertos.inpi.gov.br/download/patentes/patentes.zip'
    data = HOJE if arq else dia(abre(U, 'HEAD').headers.get('Last-Modified'))
    if not arq:
        if data == versao(PAT + 'inpi-versao.json'): return data
        arq = '/tmp/patentes.zip'; para(U, arq)
    z = zipfile.ZipFile(arq); rd = lambda n: (r for i, r in enumerate(csv.reader(io.TextIOWrapper(z.open(f'PATENTES_{n}.csv'), encoding='utf8', errors='replace', newline=''))) if i and len(r) > 3)
    velho = {x['numero']: x for f in ('inpi-ativos', 'inpi-encerrados') for x in le(PAT + f + '.csv')}; antes = len(velho)
    fora = lambda s: s[:4] not in CL or re.match(r'A61K\s*[78]/', s); S = {r[0] for r in rd('CLASSIFICACAO_IPC') if not fora(r[3].strip())}
    B = {r[0]: r for r in rd('DADOS_BIBLIOGRAFICOS') if r[1] in velho or r[0] in S and (r[2] or r[3]) >= '2004'}; print('  processos', len(B), 'antes', antes, flush=True)
    if len(B) < antes * .98: raise ValueError(f'base do INPI com {len(B)} processos')
    ipc, dep, des, pri, con = c.defaultdict(set), c.defaultdict(set), c.defaultdict(set), {}, {}
    for r in rd('CLASSIFICACAO_IPC'):
        if r[0] in B: ipc[r[0]].add((int(r[2] or 0), r[3].split('/')[0].replace(' ', '')))
    for r in rd('DEPOSITANTES'):
        if r[0] in B and not r[9]: dep[r[0]].add((int(r[2] or 0), re.sub(r'\s+', ' ', r[5]).strip(), r[3]))
    for r in rd('DESPACHOS'):
        if r[0] in B: des[r[0]].add((r[3], r[4]))
    for r in rd('PRIORIDADES'):
        if r[0] in B and len(r) > 4: pri[r[0]] = min(pri.get(r[0], ('9',)), (r[4], r[2]))
    for r in rd('CONTEUDO'):
        if r[0] in B: con[r[0]] = (re.sub(r'\s+', ' ', r[2]).strip(), re.sub(r'\s+', ' ', r[3]).strip())
    # What each dispatch means is learned from the cases already on the site; codes with more than one meaning do not change a case.
    M = c.defaultdict(c.Counter)
    for x in velho.values(): M[x['codigo']][x['situacao']] += 1
    M = {k: v.most_common(1)[0][0] for k, v in M.items() if not k.startswith(('15.', '25.')) and v.most_common(1)[0][1] >= .95 * sum(v.values()) and sum(v.values()) > 5}; M |= {'16.1': 'V', '1.3': 'P', '3.1': 'P'}
    num = lambda k: [int(p) for p in k.split('.') if p.isdigit()]
    voc = {w for x in velho.values() for w in x['ativos'].split()}; tit = le(PAT + 'titulares.csv'); it = {x['nome']: i for i, x in enumerate(tit)}; RS = c.defaultdict(dict); novos = mudaram = 0; out = {'inpi-ativos': [], 'inpi-encerrados': []}
    for k in range(24): RS[k] = {x['numero']: x['resumo'] for x in le(f'{PAT}resumos-{k}.csv')}
    for k, r in B.items():
        n = r[1]; o = velho.get(n); D = sorted(des[k], key=lambda x: (x[0], num(x[1]))); s = o['situacao'] if o else 'P'; d0 = (r[2] or r[3])[:10]
        if not D or not d0: continue
        for q, cd in D:
            if (not o or q > o['ultimo_despacho']) and cd in M: s = M[cd]
        cs = (o['concessao'] if o else '') or next((q for q, cd in D if cd in ('16.1', '16.3') and (not o or q > o['ultimo_despacho'])), '')
        fim = o['fim'] if o else f'{int(d0[:4]) + (15 if n.startswith(("20", "MU", "22", "21")) else 20)}{"-02-28" if d0[4:] == "-02-29" else d0[4:]}'; T, res = con.get(k, ('', '')); ids = []
        if o and dobra(T) == dobra(o['titulo']): T = o['titulo']
        elif T.isupper(): T = T.capitalize()
        for _, nome, p in sorted(dep[k])[:4] if dep[k] else []:
            if nome not in it: it[nome] = len(tit); tit.append(dict(nome=nome, pais=p))
            if it[nome] not in ids: ids.append(it[nome])
        kk = int(re.sub(r'\D', '', n)) % 24; sem = not RS[kk].get(n)
        if s in ENC: RS[kk].pop(n, None) # abstracts are kept for open cases only
        elif sem: RS[kk][n] = res
        at = o['ativos'] if o and not (sem and res) else ' '.join(sorted(voc & set(re.findall(r'[a-z0-9-]{4,}', dobra(T + ' ' + res)))))
        novos += not o; mudaram += bool(o and s != o['situacao']); g = list(dict.fromkeys(y for _, y in sorted(ipc[k], key=lambda y: y[0])))[:6]; ult = D[-1]
        out['inpi-encerrados' if s in ENC else 'inpi-ativos'].append([n, d0, s, cs, fim, o['fim_alternativo'] if o else '', T or (o['titulo'] if o else ''), ' '.join(map(str, ids)) or (o['titulares'] if o else ''), ' '.join(g), re.sub(r'\D', '', r[6]), *(pri.get(k) or ('', '')), ult[0], ult[1], o['marcas'] if o else '', at])
    if sum(map(len, out.values())) < antes * .98: raise ValueError('tabela do INPI incompleta')
    print(f'  novos {novos}, mudaram de situação {mudaram}', flush=True); cab = list(next(iter(velho.values())))
    for f, l in out.items(): l.sort(key=lambda x: (x[1], x[0]), reverse=True); grava(PAT + f + '.csv', cab, l)
    grava(PAT + 'titulares.csv', ['nome', 'pais'], [list(x.values()) for x in tit])
    for k, m in RS.items(): grava(f'{PAT}resumos-{k}.csv', ['numero', 'resumo'], m.items(), 1)
    return versao(PAT + 'inpi-versao.json', data)

FONTES = {'noticias': noticias, 'ob': orange, 'cep': cep, 'dmf': dmf, 'anvisa': registros, 'inpi': inpi}
if __name__ == '__main__':
    a = sys.argv[1:]; desde = a[a.index('--desde') + 1] if '--desde' in a else None; quais = [x for x in a if x in FONTES] or list(FONTES)
    for k in quais:
        e = estado.setdefault(k, {}); t0 = time.time(); print(k, flush=True)
        try: e['data'] = noticias(desde) if k == 'noticias' else FONTES[k](); e['conferido'] = HOJE; e['ok'] = True
        except Exception as x: e['ok'] = False; print('  FALHOU, ficam os dados anteriores:', x, flush=True); traceback.print_exc()
        print(f'  {time.time() - t0:.0f} s', flush=True)
    json.dump(estado, open(DIA + 'estado.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
