# NeuroMed AI · Research Edition

**Compare three biomedical named entity recognition models on the same English text.** Inspect where they agree, follow a mention back to its sentence, and test how a small edit changes the predictions.

[Open the live studio](https://neuromed-ai-sigma.vercel.app/) · [Try an analysis](https://neuromed-ai-sigma.vercel.app/#analysis) · [Explore BC5CDR](https://neuromed-ai-sigma.vercel.app/#inventory-page) · [API documentation](https://neuromed-ai-sigma.vercel.app/docs)

[![NeuroMed AI, showing chemical and disease mentions in an example sentence](screenshots/overview.png)](https://neuromed-ai-sigma.vercel.app/)

## Try it in a minute

1. Open **Analysis Studio** and choose a sample, or paste this synthetic sentence.

   > Aspirin and ibuprofen were studied in patients with rheumatoid arthritis.

2. Click **Analyze all models**. In **Entity Explorer**, switch between BiLSTM-CRF, BioLinkBERT, PubMedBERT and Consensus. Select a highlighted phrase to inspect its occurrences.
3. In **Analytics**, compare the predicted spans. Try removing a word in the sensitivity lab and inspect which mentions change.

The interface supports English and French. The models process English text. **Use public or synthetic examples only.** Predictions are for research and require human review.

## Inside the workspace

| Analysis Studio | Document comparison |
| --- | --- |
| [![Text editor, examples and model controls](screenshots/analysis-studio.png)](screenshots/analysis-studio.png) | [![Side-by-side mention sets](screenshots/comparison.png)](screenshots/comparison.png) |
| Import text or images, experiment with edits, or queue up to 12 documents. | Inspect shared and unique terms by model or consensus. |
| **Entity Explorer** | **Interactive atlas** |
| [![Annotated document and mention counts](screenshots/entity-explorer.png)](screenshots/entity-explorer.png) | [![Three-dimensional co-occurrence graph](screenshots/entity-atlas.png)](screenshots/entity-atlas.png) |
| Inspect spans, filter by type and replay saved predictions. | Rotate and zoom the graph. Edges indicate sentence co-occurrence, which does not establish a medical relationship. |
| **Model comparison** | **Agreement and disagreement** |
| [![Three model outputs with inference times](screenshots/model-comparison.png)](screenshots/model-comparison.png) | [![Agreement matrix and span-level votes](screenshots/agreement-matrix.png)](screenshots/agreement-matrix.png) |
| Compare predicted labels and measured inference times. | Inspect disagreements by character span and entity type. |
| **Reference benchmarks** | **Word removal experiment** |
| [![Model radar plot and reference metrics](screenshots/benchmarks.png)](screenshots/benchmarks.png) | [![Sensitivity to individual word removal](screenshots/sensitivity.png)](screenshots/sensitivity.png) |
| **Entity inventory** | **BC5CDR annotations** |
| [![Sortable inventory](screenshots/inventory.png)](screenshots/inventory.png) | [![Split distributions, term cloud and original annotations](screenshots/annotations.png)](screenshots/annotations.png) |

<details>
<summary>French interface, light theme and mobile layout</summary>

<img src="screenshots/research-light.png" alt="French interface in the ivory theme" width="70%">
<img src="screenshots/mobile.png" alt="Mobile layout" width="22%">

</details>

## Models and evaluation

The following values come from the **test-set classification reports** saved in the linked notebooks. They are micro-averaged entity metrics. The reported support differs across runs, so the table should not be read as a controlled comparison of identical test items.

| Model | Precision | Recall | F1 | Test support |
| --- | ---: | ---: | ---: | ---: |
| [BiLSTM-CRF](notebooks/1.BiLSTM_CRF_finale.ipynb) | 61.38% | 55.97% | 58.55% | 1,783 |
| [BioLinkBERT](notebooks/2.BioLinkBERT.ipynb) | 80.14% | 79.63% | 79.88% | 1,718 |
| [PubMedBERT](notebooks/3.PubMedBERT_finale.ipynb) | 83.89% | 82.86% | **83.37%** | 1,867 |

The [archived evaluation JSON files](results%20%20accuracy/RESULTS%20AS%20JSON) contain different figures, including 82.45% F1 for PubMedBERT. Analytics lets you switch between the two sources. Neither record is a fresh evaluation of the deployed INT8 models.

- **Inference** uses PyTorch for BiLSTM-CRF and ONNX Runtime for the two quantized transformers. The input limits are 256 and 512 tokens respectively, including special tokens for BERT. The interface flags truncation.
- **Consensus** requires two models to predict the same span and type. **Agreement** uses Jaccard similarity over unique, lowercased text and type pairs. High agreement alone does not demonstrate accuracy.
- **Sensitivity** removes each of up to eight words separately and measures changes in other predicted mentions. This measures sensitivity to an edit, not causal attribution.
- **Corpus** statistics and original labels come from the [cleaned BC5CDR files](Dataset/Cleaned%20Dataset). See [Li et al., BioCreative V CDR task corpus](https://doi.org/10.1093/database/baw068). The [Mistral experiment](notebooks/4.LLM.ipynb) is separate from the three live models.

## Image input and privacy

Choose **Printed** for browser OCR with Tesseract.js, or **Handwriting** for server OCR with [Microsoft TrOCR](https://huggingface.co/microsoft/trocr-base-handwritten). Crop handwriting to one line and check the transcription before running analysis. Model loading can delay the first request.

The [handwriting smoke test](tests/handwriting.cjs) uses two public [SimpleHTR fixtures](https://github.com/githubharald/SimpleHTR/tree/master/data). The word was transcribed exactly. The line preserved all five words and added a trailing period. This is a functional check, not a handwriting accuracy benchmark.

Analysis text and handwritten images are sent to the server. Printed OCR loads its recognition assets online and processes the image in the browser. Local history is disabled by default. Enabling it saves up to five submitted texts in browser storage. Disabling it deletes the saved entries.

## Run locally

Use Python 3.12 and Git LFS. Install the appropriate CPU build of PyTorch for your platform if the pinned wheel is unavailable. Only load trusted model files.

~~~bash
git lfs install
git clone https://github.com/ABDELARAHMENE-TABOUCHI/neuromed-ai.git
cd neuromed-ai
git lfs pull
python -m venv .venv
~~~

Activate the environment with `.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` on macOS and Linux.

~~~bash
python -m pip install -r vercel-deploy/requirements.txt
python -m uvicorn app:app --app-dir vercel-deploy --host 127.0.0.1 --port 8148
~~~

Open [localhost:8148](http://127.0.0.1:8148/). Windows users can also run [Start-NeuroMed.cmd](Start-NeuroMed.cmd) after installing dependencies. Opening the HTML file directly provides a preview with recorded predictions.

## API and development

| Route | Input | Output |
| --- | --- | --- |
| `POST /predict` | Form field `text` | Token and BIO tag pairs by model |
| `POST /predict?detail=true` | Same form field | Predictions, character offsets, clipping flags and per-model timings |
| `POST /ocr` | Multipart `file` with a PNG or JPEG | Handwritten text for review |

~~~bash
curl -X POST http://127.0.0.1:8148/predict?detail=true \
  --data-urlencode "text=Aspirin was studied in patients with arthritis."
~~~

Edit [studio/](studio/README.md) and run `python studio/build.py` to regenerate both frontends. [vercel-deploy/](vercel-deploy/) is the Vercel project root. [UI INTERFACE/](UI%20INTERFACE/) contains the original PyTorch variant. The model weights are tracked with Git LFS.

With Node.js, Playwright and Chrome available, run these checks against the local server. Set `NM_URL` to test a different deployment.

~~~bash
node tests/browser.cjs
node tests/interaction.cjs
node tests/research.cjs
node tests/handwriting.cjs
node tests/screenshots.cjs
~~~

The last command regenerates the gallery. Printed OCR and the handwriting fixtures require network access. Dataset and model usage remains subject to the original providers’ terms.

---

**Abdelrahmene Tabouchi** · Artificial Intelligence student, Badji Mokhtar University, Annaba, Algeria

[Portfolio](https://abdelrahmene-tabouchi.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/abdelrahmene-tabouchi/) · [GitHub](https://github.com/ABDELARAHMENE-TABOUCHI)
