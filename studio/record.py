"""Refresh offline examples from the local deployment models. Run while uvicorn is active."""
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
import json
base = Path(__file__).resolve().parent
recordings = []
for sample in json.loads((base/'samples.json').read_text('utf-8-sig')):
    data = urlencode({'text': sample}).encode()
    with urlopen('http://127.0.0.1:8148/predict?detail=true', data, timeout=60) as r:
        result = json.load(r)
    with urlopen('http://127.0.0.1:8148/predict', data, timeout=60) as r:
        assert result['predictions'] == json.load(r)
    for name, meta in result['metadata'].items():
        meta.pop('ms')
        assert len(meta['offsets']) == len(result['predictions'][name])
    recordings.append(dict(text=sample, **result))
(base/'examples.json').write_text(json.dumps(recordings, indent=2), 'utf8')
