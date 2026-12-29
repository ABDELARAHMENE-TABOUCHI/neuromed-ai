# NeuroMed AI studio

Both edition pages are built from this folder. Edit shell.html, theme.css and the JavaScript modules here. Run the following from the repository root with Git LFS files present.

~~~sh
python studio/build.py
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r vercel-deploy/requirements.txt
Start-NeuroMed.cmd
~~~

The local server is at http://127.0.0.1:8148/. On Linux or macOS, use the virtual environment Python with pip, then run `python -m uvicorn app:app --app-dir vercel-deploy --host 127.0.0.1 --port 8148`. The alternative UI INTERFACE folder uses the original PyTorch pickles and requires a compatible Transformers 5.x environment. Only load trusted model files.

- Open the generated index.html directly to preview the four recorded examples without inference. Custom documents and sensitivity tests require the server.
- Refresh example data with `python studio/record.py` while the local server is running, then rebuild. This checks the token and tag pairs against the standard endpoint. The optional query parameter detail=true adds elapsed milliseconds, input clipping and Unicode code-point offsets. The frontend converts offsets to UTF-16.
- Default benchmarks come from notebook test reports. The alternate evaluation uses the repository JSON files. They are distinct records with different scores. Dataset counts and frequencies are calculated from the cleaned CSV files. Counts are not performance metrics. Exact span consensus uses two of three votes. Agreement and sensitivity use Jaccard similarity of unique lowercased mention text and label pairs. A missing score means both sets were empty.
- Ctrl+K opens commands. Ctrl+Enter runs analysis in the studio. Arrow keys navigate presentation mode and Escape exits. PDF report opens the browser print dialog for Save as PDF. CSV exports all mentions, JSON exports all original token predictions.
- Text history is opt-in, stored in plaintext in this browser, limited to five submitted texts and removed when switched off. Only use public or synthetic documents. Text inference and handwriting OCR use the server. Handwriting requires a first-run download of the original TrOCR model. Printed OCR loads Tesseract.js and English recognition data on demand. Other views and images use no external dependencies.
- The animated molecule is an illustrative model. The theme artwork is AI-generated. Inter is distributed under its bundled license.
- Browser checks require Node, Playwright and Chrome. With the server running, run `node tests/browser.cjs` and `node tests/interaction.cjs` from the root. The second test requires network access for printed OCR. Set NM_URL to override the server address.


## Research Edition

- Switch between English and French in the top bar. Sample texts, model names and scientific mentions retain their source spelling.
- The local Three.js 0.180.0 bundle powers the interactive entity atlas. Open the 3D view on a WebGL 2 device to activate it. A 2D canvas projection is used when WebGL 2 is unavailable. To regenerate the vendored module, install three@0.180.0 and esbuild, then run `npx esbuild studio/atlas.entry.js --bundle --format=esm --minify --outfile=studio/assets/three.min.mjs` before rebuilding the HTML. Three.js and Inter licenses are embedded.
- The portable HTML embeds compressed annotation records by split. DecompressionStream is required for browsing the original BC5CDR records. The app displays the original document offsets, and only highlights a term when its passage position can be resolved. The atlas displays up to 22 frequent terms. Links indicate same-sentence matches under punctuation-based sentence splitting.
- Playground auto-analysis is opt-in. Batch mode runs up to 12 texts sequentially and can be stopped between requests. Comparison uses lowercased text and label, irrespective of order or mention count. The consensus tab requires identical boundaries within each individual document.
- The influence test runs a separate removal for each of up to eight words. Values are one minus Jaccard similarity after excluding overlapping original mentions. Empty unions return no score. Retokenization and truncation can affect results. This is a sensitivity probe, not a model attribution or a validation score.
- Run `node tests/research.cjs` for French navigation, the tour, corpus, experiment tools, replay, WebGL and word influence. Use synthetic input for testing.
