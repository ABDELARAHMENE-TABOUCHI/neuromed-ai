"""Build both portable pages from one source tree. Only Python stdlib required."""
from pathlib import Path
import base64, csv, gzip, json, re
from collections import Counter

here = Path(__file__).resolve().parent
root = here.parent
def read(p):
    return (here/p).read_text('utf-8-sig')
def encoded(p):
    return base64.b64encode((here/'assets'/p).read_bytes()).decode()
def pack(blob):
    return base64.b64encode(gzip.compress(blob, compresslevel=6, mtime=0)).decode()

corpora={}
def dataset(split):
    passages={}

    docs, counts, terms = set(), Counter(), {}
    with (root/'Dataset'/'Cleaned Dataset'/f'{split}_clean.csv').open(encoding='utf-8-sig',newline='') as f:
        for row in csv.DictReader(f):
            doc = row['document_id']
            docs.add(doc)
            record = passages.setdefault((doc, row['passage_type'], row['text']), [])
            record.append([row['entity_text'], row['entity_type'], int(row['start']), int(row['end'])])
            t = row['entity_type']
            if t in ('Chemical','Disease'):
                counts[t] += 1
                terms.setdefault(t,Counter())[row['entity_text'].lower()] += 1
    data = [[*info, annotations] for info,annotations in passages.items()]
    corpora[split] = pack(json.dumps(data,separators=(',',':'),ensure_ascii=False).encode())
    return dict(documents=len(docs), counts=counts,
                frequent={t:c.most_common(48) for t,c in terms.items()})
def notebook_score(model, filename):
    """Read the displayed micro-average and class rows of the test report only."""
    notebook = json.loads((root/'notebooks'/filename).read_text('utf8'))
    pending = False
    for cell in notebook['cells']:
        for output in cell.get('outputs', []):
            data = output.get('data', {})
            if 'Detailed Classification Report (Test Set)' in ''.join(data.get('text/markdown', [])):
                pending = True
            if pending and 'text/html' in data:
                table = ' '.join(re.sub('<[^>]+>', ' ', ''.join(data['text/html'])).split())
                def row(label):
                    match = re.search(label + r' ([\d.]+) ([\d.]+) ([\d.]+) (\d+)', table)
                    if not match:
                        raise ValueError(f'Missing {label} in {filename}')
                    return [float(v) for v in match.groups()]
                precision, recall, f1, support = row('micro avg')
                return dict(model=model, file=filename, precision=precision, recall=recall,
                            f1_score=f1, support=int(support), Chemical_f1=row('Chemical')[2],
                            Disease_f1=row('Disease')[2])
    raise ValueError(f'No test report in {filename}')

scores = [json.loads((root/'results  accuracy'/'RESULTS AS JSON'/f'{m}.json').read_text())
          for m in ['BiLSTM-CRF','BioLinkBERT','PubMedBERT']]
notebooks = [notebook_score(score['model'], file) for score, file in zip(scores,
             ['1.BiLSTM_CRF_finale.ipynb', '2.BioLinkBERT.ipynb', '3.PubMedBERT_finale.ipynb'])]
data = dict(notebooks=notebooks, samples=json.loads(read('examples.json')), scores=scores,
            dataset={s:dataset(s) for s in ['train','validation','test']})
page = (read('shell.html').replace('/*STYLE*/',read('theme.css')+'\n'+read('edition.css'))
        .replace('/*DATA*/',json.dumps(data,ensure_ascii=True).replace('<',r'\u003c'))
        .replace('/*SCRIPTS*/','\n'.join(read(p+'.js') for p in ['core','locale','graphics','instrument','atlas','details','views','collection','research','actions','edition'])))
packed = {**corpora, 'three':pack((here/'assets'/'three.min.mjs').read_bytes())}
page = page.replace('<!--PACKED-->',''.join(f'<script type="application/octet-stream" id="asset-{k}">{v}</script>' for k,v in packed.items()))
page = page.replace('<!--THREE-->','<!-- '+read('assets/Three-LICENSE.txt').replace('--','- -')+' -->')
for file in ['inter.woff2' ,'lab.webp','atlas.webp']:
    page = page.replace('@@'+file,encoded(file))
page = page.replace('<!--LICENSE-->','<!-- '+read('assets/Inter-LICENSE.txt').replace('--','- -')+' -->')
for folder in ('UI INTERFACE','vercel-deploy'):
    (root/folder/'index.html').write_text(page,encoding='utf8',newline='\n')
print(len(page), 'characters')
