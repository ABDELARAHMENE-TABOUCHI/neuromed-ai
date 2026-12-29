const $ = (id) => document.getElementById(id),
  all = (q, root = document) => Array.from(root.querySelectorAll(q));
const names = DB.scores.map((x) => x.model),
  colors = ["var(--brand)", "var(--gold)", "var(--blue)"];
const titles = {
  overview: "Overview",
  analysis: "Analysis Studio",
  explore: "Entity Explorer",
  analytics: "Analytics",
  "inventory-page": "Inventory",
};
const pages = Object.keys(titles),
  offline = location.protocol === "file:",
  motion = matchMedia("(prefers-reduced-motion: reduce)");
const icons = {
  arrow: "M4 12h16m-7-7 7 7-7 7",
  command:
    "M9 9V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V9",
  moon: "M21 14a9 9 0 0 1-11-11 9.1 9.1 0 1 0 11 11Z",
  sun: "M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M5 19 19 5",
  reset: "M3 12a9 9 0 1 0 3-6l-3 3m0-6v6h6",
  clock: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l4 2",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  book: "M4 3h16v18H4zM8 3v18m4-13h4m-4 4h4",
  pulse: "M2 12h5l3-9 4 18 3-9h5",
  upload: "M3 15v6h18v-6M12 3v13m-6-7 6-6 6 6",
  pause: "M9 5v14m6-14v14",
  rotate: "M4 9C-3 17 23 21 22 12c0-3-4-5-11-5m3-3-4 3 4 3",
};
const svg = (k) =>
  `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
all("[data-icon]").forEach((b) =>
  b.insertAdjacentHTML("afterbegin", svg(b.dataset.icon)),
);
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
const pct = (x) => (x == null ? "—" : (100 * x).toFixed(2) + "%"),
  number = (x) => x.toLocaleString("en-US");
const dot = (color) => `<span class="dot" style="color:${color}"></span>`;
const legend = `<div class="legend"><span>${dot("var(--chem)")}Chemical</span><span>${dot("var(--dis)")}Disease</span></div>`;
document.querySelector(".legend").outerHTML = legend;
const table = (labels, rows) =>
  `<div class="scroll"><table><thead><tr>${labels.map((l) => "<th>" + l + "</th>").join("")}</tr></thead><tbody>${rows.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("")}</tbody></table></div>`;
const btn = (action, label, cls = "", value = "") =>
  `<button class="${cls}" data-action="${action}" data-value="${esc(value)}">${label}</button>`;
const options = (action, items, active) =>
  items.map((s, i) => btn(action, s, i === active ? "active" : "", i)).join("");
const chip = (x) => `<span class="chip ${x.type}">${x.type}</span>`;
const key = (x) => x.type + "|" + x.text.toLowerCase(),
  signature = (x) => x.start + ":" + x.end + ":" + x.type;
const mode = () => document.documentElement.dataset.theme;
let page = "overview",
  current = null,
  model = 0,
  sample = 0,
  demoModel = 0,
  busy = false,
  filter = "All",
  query = "",
  selected = "",
  spatial = true,
  lab = null,
  split = 0,
  archModel = 0,
  archTime,
  activeAxis = [true, true, true],
  testMode = 0,
  notifyTimer;
function notify(msg) {
  $("notice").textContent = msg;
  $("notice").hidden = false;
  clearTimeout(notifyTimer);
  notifyTimer = setTimeout(() => ($("notice").hidden = true), 3600);
}
function modal(title, html) {
  $("dialogTitle").textContent = title;
  $("dialogBody").innerHTML = html;
  $("modal").showModal();
}
function status(msg, error = false) {
  $("status").textContent = msg;
  $("status").classList.toggle("error", error);
}
// Convert Python code-point offsets to JavaScript UTF-16 positions once per document.
function parseRun(raw, recorded = false) {
  const result = { ...raw, recorded, groups: [] },
    offsets = [0];
  for (const c of raw.text) offsets.push(offsets.at(-1) + c.length);
  for (const name of names) {
    const meta = raw.metadata[name],
      spans = meta.offsets,
      entities = [];
    let cursor = 0,
      previous = null;
    raw.predictions[name].forEach(([word, label], i) => {
      const part = word.replace(/^##/, ""),
        start = spans
          ? offsets[spans[i][0]]
          : raw.text.toLowerCase().indexOf(part.toLowerCase(), cursor);
      const end = spans ? offsets[spans[i][1]] : start + part.length;
      if (start < 0 || end <= start) {
        previous = null;
        return;
      }
      cursor = end;
      const m = /^([BI])-(Chemical|Disease)$/.exec(label);
      if (!m) {
        previous = null;
        return;
      }
      if (
        previous &&
        previous.type === m[2] &&
        (m[1] === "I" || word.startsWith("##")) &&
        !raw.text.slice(previous.end, start).trim()
      ) {
        previous.end = end;
        previous.text = raw.text.slice(previous.start, end);
      } else {
        previous = { start, end, type: m[2], text: raw.text.slice(start, end) };
        entities.push(previous);
      }
    });
    result.groups.push(entities);
  }
  const votes = new Map();
  result.groups.forEach((g, i) =>
    g.forEach((x) => {
      const id = signature(x);
      if (!votes.has(id)) votes.set(id, { ...x, models: [] });
      votes.get(id).models.push(i);
    }),
  );
  result.votes = [...votes.values()].sort((a, b) => a.start - b.start);
  return result;
}
const examples = DB.samples.map((x) => parseRun(x, true));
function annotated(run, items, clickable = false) {
  let at = 0,
    text = "";
  for (const [i, x] of items.entries()) {
    if (x.start < at) continue;
    text += esc(run.text.slice(at, x.start));
    text += clickable
      ? btn(
          "inspect",
          esc(x.text),
          "mark " + x.type + (key(x) === selected ? " selected" : ""),
          key(x),
        )
      : `<mark class="${x.type}" style="animation-delay:${Math.min(i * 90, 550)}ms">${esc(x.text)}</mark>`;
    at = x.end;
  }
  return text + esc(run.text.slice(at));
}
function group(run = current) {
  return model === 3
    ? run.votes.filter((x) => x.models.length >= 2)
    : run.groups[model];
}
function filtered() {
  return group().filter(
    (x) =>
      (filter === "All" || filter === x.type) &&
      x.text.toLowerCase().includes(query.trim().toLowerCase()),
  );
}
function unique(list) {
  const map = new Map();
  for (const x of list) {
    if (!map.has(key(x))) map.set(key(x), { ...x, count: 0 });
    map.get(key(x)).count++;
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}
function jaccard(a, b) {
  const l = new Set(a.map(key)),
    r = new Set(b.map(key)),
    union = new Set([...l, ...r]);
  return union.size ? [...l].filter((x) => r.has(x)).length / union.size : null;
}
const selectedName = () => names[model] || "Consensus";
function labels() {
  return names.filter((n) => current.metadata[n].truncated).join(", ");
}
function sourceNote() {
  const clipped = labels();
  return `<small>${current.recorded ? "Recorded sample · No live timing" : "Live prediction · " + current.elapsed + " ms round trip"}${clipped ? " · Truncated input: " + clipped : ""}${names.some((n) => !current.metadata[n].offsets) ? " · Approximate token alignment" : ""}</small>`;
}
function demo() {
  $("demoTabs").innerHTML = options("demoModel", names, demoModel);
  const run = examples[sample];
  $("demo").innerHTML = annotated(run, run.groups[demoModel]);
  adjustPreview();
}
function pipeline() {
  clearInterval(archTime);
  const steps = [
    "Tokenization",
    "Embedding",
    archModel ? "Transformer" : "BiLSTM",
    archModel ? "Classifier" : "CRF",
    "Entities",
  ];
  const details = [
    "Split the text into " +
      (archModel
        ? "subwords using the model tokenizer."
        : "words and punctuation."),
    "Turn token IDs into learned vectors.",
    archModel
      ? "Use attention to mix information from different positions."
      : "Read the sequence in both directions to capture context.",
    archModel
      ? "Select a BIO label for each subword."
      : "Decode the highest scoring sequence of BIO labels.",
    "Combine adjacent labels into chemical and disease mentions.",
  ];
  $("pipeline").innerHTML =
    `<div class="between"><div class="row switch">${options("arch", names, archModel)}</div><button id="playArch">Play sequence →</button></div><div id="archSteps">${steps.map((s, i) => `<button><b>0${i + 1}</b> ${s}</button>`).join("")}</div><p id="description"></p><small>Conceptual view of each architecture. This diagram does not display model activations.</small>`;
  const nodes = all("#archSteps button");
  function step(i) {
    nodes.forEach((n, k) => n.classList.toggle("active", k === i));
    $("description").textContent = details[i];
  }
  nodes.forEach(
    (n, i) =>
      (n.onclick = () => {
        clearInterval(archTime);
        step(i);
      }),
  );
  $("playArch").onclick = () => {
    clearInterval(archTime);
    let i = 0;
    step(0);
    archTime = setInterval(() => {
      step(++i);
      if (i === 4) clearInterval(archTime);
    }, 1600);
  };
  step(0);
}
const actionBar = () =>
  current
    ? `<div class="row">${btn("replay", "Model replay") + btn("csv", "CSV")}${btn("json", "JSON")}${btn("print", "PDF report", "primary")}</div>`
    : "";
const head = (num, tag, title, actions = actionBar()) =>
  `<div class="pagehead between"><div><div class="tag">${num} / ${tag}</div><h1>${title}</h1></div>${actions}</div>`;
function promptRun() {
  return `<div class="panel blank"><div><h2>Explore a document</h2><p class="empty">Run a three-model comparison or open an annotated sample to see how the models label each phrase.</p><div class="row"><a href="#analysis" class="primary">Start analysis →</a>${btn("example", "Try example")}</div></div>${emptyIllustration()}</div>`;
}
function controls() {
  return `<div class="tabs">${options("model", [...names, "Consensus"], model)}</div><div class="between"><div class="row"><input type="search" id="search" placeholder="Search entities" aria-label="Search entities" value="${esc(query)}"><select aria-label="Entity type" id="filter">${["All", "Chemical", "Disease"].map((t) => `<option value="${t}" ${filter === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>${legend}</div>${model === 3 ? "<p>Consensus requires the same character span and type in at least two models.</p>" : ""}`;
}
function bindFilter(update) {
  $("filter").onchange = (e) => {
    filter = e.target.value;
    selected = "";
    update();
  };
  $("search").oninput = (e) => {
    query = e.target.value;
    selected = "";
    update();
  };
}
