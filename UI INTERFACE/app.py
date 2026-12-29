from fastapi import FastAPI, File, UploadFile, Form
from fastapi.responses import HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import torch
import pickle
import re
from transformers import AutoTokenizer, AutoModelForTokenClassification
import torch.nn as nn
try:
    from crf import CRF
except ImportError:
    from torchcrf import CRF
import uvicorn
from time import perf_counter
from threading import Lock
import os
import io

app = FastAPI()
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# ---------- 1. Définition du modèle BiLSTM‑CRF (identique à l'entraînement) ----------
class BiLSTM_CRF(nn.Module):
    def __init__(self, vocab_size, tagset_size, embedding_dim=128, hidden_dim=256):
        super(BiLSTM_CRF, self).__init__()
        self.embedding = nn.Embedding(vocab_size, embedding_dim, padding_idx=0)
        self.lstm = nn.LSTM(embedding_dim, hidden_dim // 2,
                            num_layers=1, bidirectional=True, batch_first=True)
        self.hidden2tag = nn.Linear(hidden_dim, tagset_size)
        self.crf = CRF(tagset_size)

    def forward(self, x, mask):
        embs = self.embedding(x)
        lstm_out, _ = self.lstm(embs)
        emissions = self.hidden2tag(lstm_out)
        return emissions

    def loss(self, x, tags, mask):
        emissions = self.forward(x, mask)
        emissions = emissions.transpose(0, 1)
        tags = tags.transpose(0, 1)
        mask = mask.transpose(0, 1)
        return -self.crf(emissions, tags, mask=mask, summed=False).mean()

    def decode(self, x, mask):
        emissions = self.forward(x, mask)
        emissions = emissions.detach()
        mask = mask.detach()
        best_paths = []

        for emission, sequence_mask in zip(emissions, mask):
            seq_length = int(sequence_mask.sum().item())
            if seq_length == 0:
                best_paths.append([])
                continue

            emission = emission[:seq_length]
            score = self.crf.start_transitions.detach() + emission[0]
            history = []

            for timestep in range(1, seq_length):
                next_score = (
                    score.unsqueeze(1)
                    + self.crf.transitions.detach()
                    + emission[timestep].unsqueeze(0)
                )
                best_score, best_previous = next_score.max(dim=0)
                score = best_score
                history.append(best_previous)

            score += self.crf.end_transitions.detach()
            best_last = int(score.argmax().item())
            best_path = [best_last]

            for best_previous in reversed(history):
                best_last = int(best_previous[best_last].item())
                best_path.append(best_last)

            best_path.reverse()
            best_paths.append(best_path)

        return best_paths

# ---------- 2. Chargement des trois modèles ----------
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# --- BiLSTM-CRF ---
with open(os.path.join(BASE_DIR, "word2idx.pkl"), "rb") as f:
    word2idx = pickle.load(f)
with open(os.path.join(BASE_DIR, "tag2idx.pkl"), "rb") as f:
    tag2idx = pickle.load(f)
with open(os.path.join(BASE_DIR, "idx2tag.pkl"), "rb") as f:
    idx2tag = pickle.load(f)

bilstm_model = BiLSTM_CRF(vocab_size=len(word2idx), tagset_size=len(tag2idx)).to(device)
bilstm_model.load_state_dict(torch.load(os.path.join(BASE_DIR, "model.pth"), map_location=device))
bilstm_model.eval()

# --- BioLinkBERT ---
class CustomUnpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module == 'torch.storage' and name == '_load_from_bytes':
            return lambda b: torch.load(io.BytesIO(b), map_location=device)
        else:
            return super().find_class(module, name)

with open(os.path.join(BASE_DIR, "biolinkbert_model.pkl"), "rb") as f:
    biolinkbert_components = CustomUnpickler(f).load()
    if isinstance(biolinkbert_components, dict) and "model" in biolinkbert_components:
        biolinkbert_model = biolinkbert_components["model"]
        biolinkbert_tokenizer = biolinkbert_components["tokenizer"]
    elif isinstance(biolinkbert_components, tuple):
        biolinkbert_tokenizer, biolinkbert_model = biolinkbert_components
    else:
        biolinkbert_model = biolinkbert_components
        biolinkbert_tokenizer = AutoTokenizer.from_pretrained("michiyasunaga/BioLinkBERT-base") # fallback
biolinkbert_model = biolinkbert_model.to(device)
biolinkbert_model.eval()

# --- PubMedBERT ---
with open(os.path.join(BASE_DIR, "pubmedbert_model.pkl"), "rb") as f:
    pubmedbert_components = CustomUnpickler(f).load()
    if isinstance(pubmedbert_components, dict) and "model" in pubmedbert_components:
        pubmedbert_model = pubmedbert_components["model"]
        pubmedbert_tokenizer = pubmedbert_components["tokenizer"]
    elif isinstance(pubmedbert_components, tuple):
        pubmedbert_tokenizer, pubmedbert_model = pubmedbert_components
    else:
        pubmedbert_model = pubmedbert_components
        pubmedbert_tokenizer = AutoTokenizer.from_pretrained("microsoft/BiomedNLP-PubMedBERT-base-uncased-abstract-fulltext") # fallback
pubmedbert_model = pubmedbert_model.to(device)
pubmedbert_model.eval()

# Mapping des labels (identique pour tous)
label_list = ["O", "B-Chemical", "I-Chemical", "B-Disease", "I-Disease"]
id2label = {i: l for i, l in enumerate(label_list)}

# ---------- 3. Fonctions de prédiction ----------
def predict_bilstm(text):
    tokens = [m.group() for m in re.finditer(r'\w+|[^\w\s]', text)]
    word_ids = [word2idx.get(t.lower(), word2idx["<UNK>"]) for t in tokens]
    mask = [1] * len(word_ids)
    # Padding à 256 pour correspondre à l'entraînement
    if len(word_ids) < 256:
        word_ids += [word2idx["<PAD>"]] * (256 - len(word_ids))
        mask += [0] * (256 - len(mask))
    else:
        word_ids = word_ids[:256]
        mask = mask[:256]
    input_ids = torch.tensor([word_ids]).to(device)
    mask_t = torch.tensor([mask], dtype=torch.bool).to(device)
    with torch.no_grad():
        pred_ids = bilstm_model.decode(input_ids, mask_t)[0]
    
    # Ne garder que les tokens réels
    real_len = sum(mask[:len(tokens)])
    pred_ids = pred_ids[:real_len]
    return [(token, idx2tag[pred_id]) for token, pred_id in zip(tokens, pred_ids)]

def predict_transformer(text, model, tokenizer):
    encoding = tokenizer(text, return_tensors="pt", truncation=True, max_length=512).to(device)
    with torch.no_grad():
        outputs = model(**encoding)
    preds = torch.argmax(outputs.logits, dim=2)[0].cpu().numpy()
    tokens = tokenizer.convert_ids_to_tokens(encoding["input_ids"][0])
    
    # Ignorer les tokens spéciaux ([CLS], [SEP]) et ceux avec label -100
    result = []
    for token, pred in zip(tokens, preds):
        if token not in ["[CLS]", "[SEP]"] and not token.startswith("[UNK]"):
            result.append((token, id2label[pred]))
    return result

# ---------- 4. Initialisation FastAPI ----------
def prediction_offsets(text, tokenizer, rows):
    """Return Unicode code-point offsets, matching the model's token filters."""
    if tokenizer is None:
        spans = [m.span() for m in re.finditer(r'\w+|[^\w\s]', text)]
        return spans[:len(rows)], len(spans) > len(rows)

    if tokenizer is not None:
        if not getattr(tokenizer, "is_fast", True):
            return None, None
        enc = tokenizer(text, truncation=False, return_offsets_mapping=True, verbose=False)
        tokens = tokenizer.convert_ids_to_tokens(enc["input_ids"])
        offsets = enc["offset_mapping"]
        clipped = len(tokens) > 512

    pairs = [(t, span) for t, span in zip(tokens, offsets)
             if t not in ("[CLS]", "[SEP]") and not t.startswith("[UNK]")][:len(rows)]
    if [t for t, _ in pairs] != [r[0] for r in rows]:
        return None, clipped
    return [p for _, p in pairs], clipped


@app.post("/predict")
def predict(text: str = Form(...), detail: bool = False):
    # The legacy endpoint continues to return the original raw token/tag pairs.
    predictions, metadata = {}, {}
    for name, model, tokenizer in [
        ("BiLSTM-CRF", bilstm_model, None),
        ("BioLinkBERT", biolinkbert_model, biolinkbert_tokenizer),
        ("PubMedBERT", pubmedbert_model, pubmedbert_tokenizer),
    ]:
        started = perf_counter()
        rows = predict_bilstm(text) if tokenizer is None else predict_transformer(text, model, tokenizer)
        predictions[name] = rows
        if detail:
            elapsed = round(1000 * (perf_counter() - started), 2)
            offsets, clipped = prediction_offsets(text, tokenizer, rows)
            metadata[name] = {"ms": elapsed, "offsets": offsets, "truncated": clipped}
    if detail:
        return {"predictions": predictions, "metadata": metadata}
    return predictions


# Load once per worker. A failed cold start must remain retryable.
ocr_lock = Lock()
ocr_pair = None


@app.post("/ocr")
def extract_text_from_image(file: UploadFile = File(...)):
    """Transcribe one handwritten line. The caller should review the result."""
    from PIL import Image, ImageOps, UnidentifiedImageError
    global ocr_pair
    limit = 8 * 1024 * 1024
    contents = file.file.read(limit + 1)
    if len(contents) > limit:
        return JSONResponse(status_code=413, content={"error": "Image exceeds 8 MB."})
    try:
        with Image.open(io.BytesIO(contents), formats=["PNG", "JPEG"]) as src:
            if src.width * src.height > 16_000_000:
                return JSONResponse(status_code=413, content={"error": "Image exceeds 16 megapixels."})
            image = ImageOps.exif_transpose(src).convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        return JSONResponse(status_code=400, content={"error": "Expected a valid PNG or JPEG."})

    try:
        with ocr_lock, torch.inference_mode():
            if ocr_pair is None:
                from transformers import TrOCRProcessor, VisionEncoderDecoderModel
                checkpoint = "microsoft/trocr-base-handwritten"
                processor = TrOCRProcessor.from_pretrained(checkpoint)
                model = VisionEncoderDecoderModel.from_pretrained(checkpoint).to(device).eval()
                ocr_pair = processor, model
            processor, model = ocr_pair
            pixels = processor(images=image, return_tensors="pt").pixel_values.to(device)
            ids = model.generate(pixels)
            return {"text": processor.batch_decode(ids, skip_special_tokens=True)[0].strip()}
    except Exception:
        import logging
        logging.getLogger(__name__).exception("Handwriting recognition failed")
        return JSONResponse(status_code=503, content={"error": "Handwriting OCR unavailable. Retry later."})


@app.get("/", response_class=HTMLResponse)
async def get_html():
    index_path = os.path.join(BASE_DIR, "index.html")
    if os.path.exists(index_path):
        with open(index_path, "r", encoding="utf-8") as f:
            return f.read()
    return "<h1>NeuroMed NER Analysis API Running. You can <a href='/docs'>access the API docs here</a>. Add an index.html file to view the interface.</h1>"

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
