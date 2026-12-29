function stats(list) {
  return `<div class="stats">${["Mentions", "Chemicals", "Diseases"].map((name, i) => `<div class="panel"><small>${name}</small><div class="statline" style="color:var(--${["ink", "chem", "dis"][i]})">${i ? list.filter((x) => x.type === (i === 1 ? "Chemical" : "Disease")).length : list.length}</div></div>`).join("")}</div>`;
}
function explore() {
  graphScene?.dispose();
  graphScene = null;
  $("explore").innerHTML =
    head("02", "Annotations", "Entity Explorer") +
    (!current
      ? promptRun()
      : `<div class="stack">
 <div id="stats"></div><div class="panel"><div class="between"><h2>Annotated document</h2>${sourceNote()}</div>${controls()}<div id="annotation" class="quote"></div>
 <div class="between"><small>Choose a highlighted phrase to inspect its context.</small><a class="link" href="#analytics">Compare models →</a></div></div>
 <div class="grid"><div class="panel"><div class="between"><h2>Entity atlas</h2><div class="row switch">${options("dimension", ["2D", "3D"], Number(spatial))}</div></div>
 <div class="networkBox"><canvas id="network" aria-label="Entity co-occurrence map. Select entities from the adjacent list for details."></canvas></div>
 <div class="between"><div class="row">${btn("zoom", "−", "", 0.84)}${btn("zoom", "+", "", 1.18)}${btn("resetMap", "Reset")}<button id="spin" ${!spatial ? "hidden" : ""}>Rotate</button></div><small id="mapCount"></small></div>
 <p>Lines connect terms found in the same sentence. Co-occurrence does not establish a medical relationship.</p></div>
 <div class="panel"><h2>Occurrences</h2><div id="matches"></div><div id="context"></div></div></div></div>`);
  if (!current) return;
  graphScene = control($("network"), drawMap, 0.36, 0.27);
  if (!spatial) graphScene.stop();
  const spin = $("spin");
  function label() {
    spin.textContent = graphScene.playing ? "Pause" : "Rotate";
  }
  spin.onclick = () => {
    graphScene.toggle();
    label();
  };
  label();
  bindFilter(refreshExplorer);
  refreshExplorer();
}
function refreshExplorer() {
  const list = filtered(),
    distinct = unique(list);
  $("stats").innerHTML = stats(list);
  $("annotation").innerHTML = annotated(current, list, true);
  $("matches").innerHTML =
    distinct
      .map((x) =>
        btn(
          "inspect",
          rawText(x.text) + " " + chip(x) + " × " + x.count,
          "",
          key(x),
        ),
      )
      .join("") || "<p>No matching entities.</p>";
  $("context").innerHTML = "";
  mapData(list);
  $("mapCount").textContent =
    nodes.length +
    " of " +
    distinct.length +
    " terms · " +
    edges.length +
    " links";
  if (selected) inspect(selected);
}
function inspect(id) {
  selected = id;
  refreshFocus();
  if (!id) {
    $("context").replaceChildren();
    all("[data-action=inspect]").forEach((el) =>
      el.classList.remove("selected"),
    );
    return;
  }
  linkMention(id);
  const list = filtered().filter((x) => key(x) === id);
  if (!list.length) return;
  all("[data-action=inspect]").forEach((b) =>
    b.classList.toggle("selected", b.dataset.value === id),
  );
  $("context").innerHTML =
    `<h3>${esc(list[0].text)}</h3><div class="scroll">${list
      .map((x) => {
        const match = current.votes.find((v) => signature(v) === signature(x));
        return `<p>${esc(current.text.slice(Math.max(0, x.start - 55), x.start))}<mark class="${x.type}">${rawText(x.text)}</mark>${esc(current.text.slice(x.end, x.end + 55))}</p><small>${match.models.map((i) => names[i]).join(" · ")}</small>`;
      })
      .join("")}</div>`;
  graphScene?.refresh();
}
const bar = (name, fraction, label, color = "var(--brand)") =>
  `<div class="between"><span>${name}</span><b>${label}</b></div><div class="bar"><i style="width:${fraction * 100}%;background:${color}"></i></div>`;
const measures = [
  "precision",
  "recall",
  "f1_score",
  "Chemical_f1",
  "Disease_f1",
];
const axes = ["Precision", "Recall", "F1", "Chemical F1", "Disease F1"];
let benchmarkSource = 0;
const scores = () => (benchmarkSource ? DB.scores : DB.notebooks);
function scoreNote() {
  return benchmarkSource
    ? "Repository JSON evaluation files. These values differ from the saved notebook reports."
    : "Notebook test reports · micro-average. Evaluated mention counts vary by model: " +
        DB.notebooks.map((m) => m.model + " " + number(m.support)).join(", ") +
        ".";
}
const reportUrl = (file) =>
  "https://github.com/ABDELARAHMENE-TABOUCHI/neuromed-ai/blob/main/notebooks/" +
  file;
$("scorecards").innerHTML = DB.notebooks
  .map(
    (m, i) =>
      `<div class="panel scorecard"><div class="between"><h3>${dot(colors[i])}${m.model}</h3><a class="link" target="_blank" rel="noopener" href="${reportUrl(m.file)}">Notebook ↗</a></div><div class="statline">${pct(m.f1_score)} <small>micro F1</small></div>${bar("Precision", m.precision, pct(m.precision), colors[i])}${bar("Recall", m.recall, pct(m.recall), colors[i])}<small>Test support · ${number(m.support)} labeled mentions</small></div>`,
  )
  .join("");
function benchmarks() {
  return table(
    ["Model", ...axes],
    scores().map((m, i) => [
      dot(colors[i]) + m.model,
      ...measures.map((k) => pct(m[k])),
    ]),
  );
}
function radar() {
  const xy = (i, r) => [
    215 + Math.sin((i * tau) / 5) * r * 120,
    163 - Math.cos((i * tau) / 5) * r * 120,
  ];
  const poly = (values) => values.map((r, i) => xy(i, r).join(",")).join(" ");
  $("radar").innerHTML =
    `<svg class="radar" viewBox="0 0 430 328" role="img" aria-label="Reference metrics, scale zero to one. Exact percentages in table.">
 ${[0.25, 0.5, 0.75, 1].map((k) => `<polygon points="${poly(axes.map(() => k))}" stroke="var(--line)" fill="none"/>`).join("")}
 ${axes
   .map((l, i) => {
     const [x, y] = xy(i, 1.29);
     return `<path d="M215 163 L${xy(i, 1).join(" ")}" stroke="var(--line)"/><text x="${x}" y="${y + 7}" fill="currentColor" font-size="14" text-anchor="middle">${l}</text>`;
   })
   .join("")}
 ${scores()
   .map((m, i) =>
     activeAxis[i]
       ? `<polygon points="${poly(measures.map((k) => m[k]))}" stroke="${colors[i]}" stroke-width="2.5" fill="${colors[i]}" fill-opacity=".1"><title>${m.model} · F1 ${pct(m.f1_score)}</title></polygon>`
       : "",
   )
   .join("")}</svg>
 <div class="row switch" id="radarKeys">${names.map((n, i) => btn("axis", dot(colors[i]) + n, activeAxis[i] ? "active" : "", i)).join("")}</div>`;
}
function battle(run = current) {
  return `<div class="three">${names
    .map((name, i) => {
      const list = run.groups[i],
        ms = run.metadata[name].ms;
      return `<div class="panel"><h3>${dot(colors[i])}${name}</h3><p>${list.length} mentions · ${ms != null ? ms + " ms" : "Recorded"}</p><div class="quote smallquote">${annotated(run, list)}</div><small>${run.metadata[name].truncated ? "Input truncated · " : ""}${run.predictions[name].length} labeled tokens</small></div>`;
    })
    .join("")}</div>`;
}
function matrix() {
  return table(
    ["Model", ...names],
    names.map((name, i) => [
      name,
      ...current.groups.map((g) => {
        const k = jaccard(current.groups[i], g);
        return heat(k);
      }),
    ]),
  );
}
function voteRows(onlyDiff = false) {
  const list = current.votes.filter((x) => !onlyDiff || x.models.length < 3);
  return list.length
    ? table(
        ["Mention", "Type", "Span", ...names],
        list.map((x) => [
          rawText(x.text),
          chip(x),
          x.start + "–" + x.end,
          ...names.map((n, i) => (x.models.includes(i) ? "✓" : "—")),
        ]),
      )
    : "<p>" +
        (onlyDiff ? "No conflicting predictions." : "No predicted mentions.") +
        "</p>";
}
function analytics() {
  const votes = current?.votes || [],
    shared = votes.filter((x) => x.models.length >= 2);
  $("analytics").innerHTML =
    head("03", "Evaluation", "Model Analytics") +
    `<div class="stack">
 ${
   current
     ? `<div class="between"><h2>Model battle</h2>${sourceNote()}</div>${battle()}
 <div class="panel"><div class="between"><h2>Cross-model agreement</h2>${legend}</div><div class="columns"><div class="bars">${names.map((n, i) => bar(n, current.groups[i].length / Math.max(1, ...current.groups.map((g) => g.length)), current.groups[i].length + " mentions", colors[i])).join("")}</div><div>${matrix()}<small>Jaccard similarity uses unique lowercase text and category. A dash means both sets were empty. Agreement does not measure accuracy.</small></div></div></div>
 <div class="panel"><div class="between"><h2>Disagreement explorer</h2><div class="row switch" id="votesSwitch">${options("votes", ["Differences", "All mentions"], 0)}</div></div><p>${shared.length} of ${votes.length} predicted spans have at least two votes. Matching requires identical boundaries and label. Offsets use UTF-16 and exclude the end position.</p>${votingGrid()}${differences()}<div id="votesTable">${voteRows(true)}</div></div>
 ${inferenceBars()}${labView()}${explainPanel()}`
     : promptRun()
 }
 <div class="panel"><div class="between"><div><div class="tag">BC5CDR / Reference</div><h2 style="margin-top:12px">Benchmark results</h2></div><a class="link" href="#inventory-page">Dataset explorer →</a></div>
 <div id="benchmarkData"></div></div></div>`;
  showBenchmarks();
  if (current) {
    setupLab();
    showScores();
    renderLab();
  }
}
function labView() {
  return `<div class="panel" id="lab"><div class="between"><h2>Robustness Lab</h2><div class="row switch" id="testSwitch">${options("testMode", ["Text variations", "Word influence"], testMode)}</div></div>
 <div id="labInput"></div><div id="labResults" aria-live="polite"></div></div>`;
}
function setupLab() {
  const words = Array.from(current.text.matchAll(/[\p{L}\d-]+/gu));
  $("labInput").innerHTML =
    `<p>${testMode ? "Remove one word, rerun all three models, then inspect changes to the remaining mentions. This is a sensitivity test, not a causal explanation." : "Edit the text or apply a preset. Compare predicted entity sets with the original. Spelling changes can alter the measured overlap."}</p>
 <div class="row">${testMode ? `<select id="word" aria-label="Word to remove">${words.map((m, i) => `<option value="${i}">${i + 1} · ${esc(m[0])}</option>`).join("")}</select>` : `<select aria-label="Variation" id="variant"><option>Lowercase</option><option>Typo in first long word</option><option>Abbreviate long terms</option><option>Custom edit</option></select>`}${btn("challenge", busy ? "Running…" : "Test variation →", "primary")}</div>
 <textarea id="altered" rows="4" maxlength="24000" aria-label="Modified input" style="width:100%;margin-top:16px;padding:12px;border:1px solid var(--line);border-radius:8px" ${testMode ? "readonly" : ""}></textarea>
 <small>${offline ? "Open the local server to run new predictions." : "One additional request to the inference server. The original analysis stays intact."}</small>`;
  function update() {
    let s = current.text;
    if (testMode) {
      const m = words[$("word").value];
      if (m) s = s.slice(0, m.index) + s.slice(m.index + m[0].length);
    } else {
      if ($("variant").selectedIndex === 0) s = s.toLowerCase();
      if ($("variant").selectedIndex === 1)
        s = s.replace(/([a-z])([a-z])([a-z])([a-z]{2,})/i, "$1$3$2$4");
      if ($("variant").selectedIndex === 2)
        s = s.replace(/\b[a-z]{7,}\b/gi, (w) => w.slice(0, 4) + ".");
    }
    $("altered").value = s;
  }
  (testMode ? $("word") : $("variant")).onchange = update;
  update();
}
function renderLab() {
  if (!$("labResults")) return;
  if (!lab) {
    $("labResults").textContent = "";
    return;
  }
  const change = (a, b) =>
    unique(a)
      .filter((x) => !b.some((y) => key(y) === key(x)))
      .map((x) => esc(x.text) + " (" + x.type + ")")
      .join(", ") || "—";
  $("labResults").innerHTML =
    `<p>Last test · ${lab.kind} · ${lab.elapsed} ms</p><div class="quote smallquote">${esc(lab.text)}</div>` +
    table(
      ["Model", "Overlap", "Removed", "Added"],
      names.map((n, i) => [
        n,
        pct(jaccard(current.groups[i], lab.groups[i])),
        change(current.groups[i], lab.groups[i]),
        change(lab.groups[i], current.groups[i]),
      ]),
    ) +
    `<small>Jaccard overlap of unique text and type pairs. Removed terms can include the edited word itself.${names.some((n) => lab.metadata[n].truncated) ? " Test input truncated." : ""}</small>`;
}
function inventory() {
  $("inventory-page").innerHTML =
    head("04", "Collections", "Inventory") +
    `<div class="stack">${current ? `<div class="panel"><div class="between"><h2>Entity inventory</h2>${sourceNote()}</div>${controls()}<div id="list"></div><small>Filters follow Entity Explorer. CSV and JSON export all three models.</small></div>` : promptRun()}
 <div class="panel"><div class="between"><h2>BC5CDR dataset explorer</h2><div id="splits" class="row switch"></div></div><p>Counts computed from the repository’s cleaned CSV files. Frequencies count annotation rows, including repeated mentions.</p><div id="dataset"></div>
 <a class="link" href="https://doi.org/10.1093/database/baw068" target="_blank" rel="noopener">Li et al. · BioCreative V CDR corpus ↗</a></div></div>`;
  if (current) {
    listPage = 0;
    bindFilter(() => {
      listPage = 0;
      sortedList();
    });
    sortedList();
  }
  dataset();
}
function dataset() {
  const d = Object.values(DB.dataset)[split];
  $("splits").innerHTML = options(
    "split",
    ["Training", "Validation", "Test"],
    split,
  );
  $("dataset").innerHTML = `<div class="stats">${Object.entries({
    Documents: d.documents,
    "Chemical mentions": d.counts.Chemical,
    "Disease mentions": d.counts.Disease,
  })
    .map(
      ([k, v]) =>
        `<div class="panel"><small>${k}</small><strong class="statline">${number(v)}</strong></div>`,
    )
    .join("")}</div>
 <div class="columns">${["Chemical", "Disease"]
   .map(
     (k, i) =>
       `<div class="bars"><h3>Frequent ${k.toLowerCase()}s</h3><br>${d.frequent[
         k
       ]
         .slice(0, 6)
         .map(([n, f]) =>
           bar(
             rawText(n),
             f / d.frequent[k][0][1],
             number(f),
             i ? "var(--dis)" : "var(--chem)",
           ),
         )
         .join("")}</div>`,
   )
   .join("")}</div>`;
  $("dataset").insertAdjacentHTML("beforeend", corpusPanel());
  bindCorpus();
}

function showBenchmarks() {
  $("benchmarkData").innerHTML =
    `<div class="row switch" style="margin:20px 0">${options("benchmark", ["Notebook test reports", "JSON evaluation files"], benchmarkSource)}</div><div class="columns"><div id="radar"></div><div class="bars"><h3>Overall F1</h3><p>${scoreNote()} These are historical scores, independent of this document and of live quantized inference.</p>${scores()
      .map((m, i) => bar(m.model, m.f1_score, pct(m.f1_score), colors[i]))
      .join(
        "",
      )}<small>Toggle a model below the radar to isolate its profile. Scale 0–100%.</small></div></div>
 ${benchmarks()}<div class="row">${benchmarkSource ? '<a class="link" target="_blank" rel="noopener" href="https://github.com/ABDELARAHMENE-TABOUCHI/neuromed-ai/tree/main/results%20%20accuracy/RESULTS%20AS%20JSON">Evaluation files ↗</a>' : DB.notebooks.map((m) => `<a class="link" target="_blank" rel="noopener" href="${reportUrl(m.file)}">${m.model} ↗</a>`).join("")}</div>`;
  radar();
}
