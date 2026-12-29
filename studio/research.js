const modes = ["Document", "AI Playground", "Compare", "Batch"];
let studioMode = 0,
  playRun = null,
  playDraft = "",
  pairText = ["", ""],
  pairRuns = null,
  queue = [],
  halt = false,
  job = "",
  revision = 0,
  liveTimer,
  follow = false,
  previewUrl,
  labScores = [],
  labSource;
const rawText = (t) => `<span translate="no">${esc(t)}</span>`;
function drawFlow() {
  const done = current && source.value.trim() === current.text;
  $("modelFlow").innerHTML = names
    .map(
      (name, i) =>
        `<div style="--tone:${colors[i]}"><small>${name}</small><svg viewBox="0 0 114 34" aria-hidden="true">${[
          0, 1, 2, 3, 4,
        ]
          .map((j) => {
            const y = (n) => 17 + Math.sin(j * (i + 1.4) + n * 2) * 11;
            return `<path d="M2 17 Q25 ${y(j) * 1.6} 57 ${y(0)} T112 17"/><circle cx="${18 + j * 19}" cy="${y(0)}" r="2"/>`;
          })
          .join(
            "",
          )}</svg><small>${job === "main" ? "Processing…" : done ? current.groups[i].length + " mentions" : "Ready"}</small></div>`,
    )
    .join("");
}
function resetFile() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  $("importPreview").replaceChildren();
  $("importPreview").hidden = true;
}
function previewFile(file) {
  resetFile();
  const el = $("importPreview");
  el.hidden = false;
  if (file.type.startsWith("image/")) {
    const img = new Image();
    img.src = previewUrl = URL.createObjectURL(file);
    img.alt = "OCR preview";
    el.append(img);
  }
  el.insertAdjacentHTML(
    "beforeend",
    `<div class="between">${rawText(file.name)}${btn("dismiss", "×")}</div>`,
  );
}
function tool(i) {
  if (job === "batch" && i !== 3) return notify("Stop the queue first.");
  if (job === "compare" || job === "main" || (job === "batch" && i === 3))
    return;
  if (studioMode === 1 && i !== 1) {
    clearTimeout(liveTimer);
    revision++;
    follow = false;
  }
  studioMode = i;
  $("workspaceModes").innerHTML = options("tool", modes, i);
  document.querySelector(".studio").hidden = !!i;
  $("labTool").hidden = !i;
  $("focus").hidden = $("sidebar").hidden = !!i;
  if (i && document.body.classList.contains("focus")) $("focus").click();
  if (!i) {
    $("labTool").replaceChildren();
    count();
    drawFlow();
  }
  if (i === 1) playground();
  if (i === 2) comparePanel();
  if (i === 3) batchPanel();
}
function playground() {
  playDraft = playDraft || source.value || examples[0].text;
  $("labTool").innerHTML =
    `<div class="panel"><div class="between"><h2>AI Playground</h2><label class="row"><input type="checkbox" id="autoRun" ${follow ? "checked" : ""}> Analyze after typing</label></div>
 <p>Only use synthetic or public English text. Auto mode sends your changes to the inference server after a pause.</p><textarea id="scratch" aria-label="Experiment text" maxlength="24000"></textarea>
 <div class="row">${btn("playRun", "Run experiment", "primary")}${btn("useText", "Copy from editor")}<small id="scratchState" role="status"></small></div></div><div id="experiment"></div>`;
  const input = $("scratch");
  input.value = playDraft;
  input.oninput = () => {
    playDraft = input.value;
    revision++;
    clearTimeout(liveTimer);
    $("scratchState").textContent = "Edited";
    if (follow) liveTimer = setTimeout(runPlay, 900);
  };
  $("autoRun").onchange = (e) => {
    follow = e.target.checked;
    clearTimeout(liveTimer);
    if (follow) runPlay();
  };
  if (playRun) displayPlay();
}
function displayPlay() {
  $("experiment").innerHTML =
    `<div class="between"><h2>Last experiment</h2>${btn("useExperiment", "Inspect results →")}</div><br>${battle(playRun)}`;
}
async function runPlay() {
  clearTimeout(liveTimer);
  if (studioMode !== 1 || page !== "analysis") return;
  if (busy) {
    if (follow) liveTimer = setTimeout(runPlay, 550);
    return;
  }
  const text = playDraft.trim();
  if (!text) return;
  const tag = revision;
  flag(true);
  $("scratchState").textContent = "Processing…";
  try {
    const run = await predict(text);
    if (tag !== revision) return;
    playRun = run;
    saveHistory(text, run, "AI Playground");
    displayPlay();
    $("scratchState").textContent = "Complete";
  } catch (e) {
    if (tag === revision && $("scratchState"))
      $("scratchState").textContent = e.message;
  } finally {
    flag(false);
  }
}
function comparePanel() {
  pairText[0] = pairText[0] || source.value || examples[0].text;
  pairText[1] = pairText[1] || examples[2].text;
  $("labTool").innerHTML =
    `<div class="panel"><h2>Document comparison</h2><p>Compare two English texts using exact mention text and type, ignoring case. Each text is sent to the server.</p><div class="columns">${pairText.map((t, k) => `<label>Document ${k ? "B" : "A"}<textarea maxlength="24000" id="pair${k}"></textarea></label>`).join("")}</div>
 <div class="row">${btn("compareRun", "Compare documents", "primary")}<small id="pairStatus" role="status"></small></div></div><div id="pairResult"></div>`;
  pairText.forEach((t, k) => {
    const a = $("pair" + k);
    a.value = t;
    a.oninput = () => {
      pairText[k] = a.value;
      pairRuns = null;
      $("pairResult").replaceChildren();
    };
  });
  if (pairRuns) showPair();
}
async function compareRun() {
  if (busy) return;
  if (pairText.some((t) => !t.trim()))
    return notify("Both documents are required.");
  job = "compare";
  flag(true);
  const results = [];
  try {
    for (const t of pairText) {
      $("pairStatus").textContent = results.length + 1 + " / 2";
      const r = await predict(t.trim());
      results.push(r);
      saveHistory(r.text, r, "Compare");
    }
    pairRuns = results;
    showPair();
    $("pairStatus").textContent = "Complete";
  } catch (e) {
    $("pairStatus").textContent = e.message;
  } finally {
    job = "";
    flag(false);
  }
}
function showPair(i = 3) {
  const [a, b] = pairRuns,
    items = (r) =>
      i === 3 ? r.votes.filter((x) => x.models.length >= 2) : r.groups[i];
  const ga = items(a),
    gb = items(b);
  const terms = (x, y, yes) =>
    unique(x)
      .filter((t) => y.some((v) => key(v) === key(t)) === yes)
      .map(
        (t) => `<mark translate="no" class="${t.type}">${esc(t.text)}</mark>`,
      )
      .join(" ") || "—";
  $("pairResult").innerHTML =
    `<div class="panel"><div class="between"><h2>${pct(jaccard(ga, gb))} · Jaccard</h2><div class="row switch">${options("pairModel", [...names, "Consensus"], i)}</div></div>
 <div class="columns">${pairRuns.map((r, k) => `<div><div class="quote smallquote">${annotated(r, items(r))}</div>${names.some((n) => r.metadata[n].truncated) ? "<small>Input truncated</small>" : ""}${btn("pairInspect", "Inspect " + (k ? "B" : "A"), "link", k)}</div>`).join("")}</div>
 <div class="three termGroups"><div><h3>Only A</h3>${terms(ga, gb, false)}</div><div><h3>Shared</h3>${terms(ga, gb, true)}</div><div><h3>Only B</h3>${terms(gb, ga, false)}</div></div></div>`;
}
function batchPanel() {
  $("labTool").innerHTML =
    `<div class="panel"><h2>Batch analysis</h2><p>Queue up to 12 public or synthetic texts. Each document is submitted separately. Stopping lets the current request finish.</p>
 <textarea id="batchText" aria-label="Add a document" placeholder="Paste one English document…" maxlength="24000"></textarea>
 <div class="row">${btn("enqueue", "Add text")}<input id="batchFiles" type="file" accept=".txt" multiple hidden>${btn("batchFiles", "Import TXT files")}${btn("batchExamples", "Add examples")}</div></div>
 <div class="panel"><div class="between"><h2>Queue</h2><div class="row" id="batchActions"></div></div><div id="jobs"></div></div>`;
  $("batchFiles").onchange = async (e) => {
    const files = [...e.target.files];
    e.target.value = "";
    for (const f of files.slice(0, 12)) {
      if (!f.name.toLowerCase().endsWith(".txt") || f.size > 96000) {
        notify("Choose TXT files up to 24,000 characters.");
        continue;
      }
      enqueue(await f.text(), f.name);
    }
  };
  drawJobs();
}
function enqueue(t, name = "") {
  if (job || queue.length >= 12 || !t.trim() || t.length > 24000)
    return notify("Use up to 12 non-empty texts of 24,000 characters each.");
  queue.push({ text: t.trim(), name, state: "Queued" });
  drawJobs();
  return true;
}
function drawJobs() {
  if (!$("jobs")) return;
  $("batchActions").innerHTML =
    job === "batch"
      ? btn("stop", halt ? "Stopping…" : "Stop")
      : btn("execute", "Start batch", "primary") +
        btn("batchExport", "JSON") +
        btn("emptyQueue", "Clear");
  $("jobs").innerHTML =
    queue
      .map(
        (q, i) =>
          `<div class="between job"><div>${rawText(q.name || q.text.slice(0, 72))}<small>${esc(q.state)}</small></div>${q.run ? btn("openJob", "Inspect", "", i) : job ? "" : btn("removeJob", "Remove", "link", i)}</div>`,
      )
      .join("") || "<p>No documents queued.</p>";
}
async function execute() {
  if (busy || !queue.length) return notify("Add a document first.");
  job = "batch";
  halt = false;
  flag(true);
  try {
    for (const q of queue) {
      if (halt) break;
      if (q.run) continue;
      q.state = "Processing…";
      drawJobs();
      try {
        q.run = await predict(q.text);
        q.state = "Complete";
        saveHistory(q.text, q.run, "Batch");
      } catch (e) {
        q.state = e.message;
      }
      drawJobs();
    }
  } finally {
    job = "";
    flag(false);
    drawJobs();
  }
}
function exportJobs() {
  const rows = queue
    .filter((q) => q.run)
    .map((q) => ({ name: q.name, text: q.text, results: q.run }));
  if (!rows.length) return notify("Run the queue first.");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(rows)], { type: "application/json" }),
  );
  a.download = "NeuroMed-batch.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function experiments() {
  const entries = readHistory();
  modal(
    "Research timeline",
    `<p>Local history is optional. Save up to five texts with dates and counts on this device. Turning it off removes all saved entries.</p><label><input type="checkbox" id="remember" ${entries ? "checked" : ""}> Save locally</label><div id="saved"></div>`,
  );
  function render() {
    $("saved").innerHTML =
      (readHistory() || [])
        .map((entry, i) => {
          const obj = typeof entry === "string" ? { text: entry } : entry;
          return btn(
            "restore",
            `<small>${obj.date ? new Date(obj.date).toLocaleString(document.documentElement.lang) : ""} · ${esc(obj.kind || "Document")}</small>${rawText(obj.text.slice(0, 130))}<small>${(obj.counts || []).map((n, k) => names[k] + " " + Number(n)).join(" · ")}</small>`,
            "sample",
            i,
          );
        })
        .join("") || "<p>No experiments saved.</p>";
  }
  $("remember").onchange = (e) => {
    try {
      if (e.target.checked) localStorage.setItem(historyKey, "[]");
      else localStorage.removeItem(historyKey);
      render();
    } catch {
      e.target.checked = false;
      $("saved").textContent = "Storage unavailable.";
    }
  };
  render();
}
let replayTimer;
function replay() {
  if (!current) return;
  const r = current,
    steps = ["Source document", ...names, "Consensus"];
  modal(
    "Model replay",
    '<p>Replay of saved predictions. Steps show outputs, not internal model states.</p><div id="steps" class="row switch"></div><div id="frame"></div><button id="pauseReplay"></button>',
  );
  let idx = 0;
  function show(i) {
    idx = i;
    const list =
      i === 4
        ? r.votes.filter((x) => x.models.length >= 2)
        : r.groups[i - 1] || [];
    $("steps").innerHTML = options("scrub", steps, i);
    $("frame").innerHTML =
      `<div class="quote">${annotated(r, list)}</div><small>${list.length} mentions</small>`;
    all("#steps button").forEach(
      (b, k) =>
        (b.onclick = () => {
          pause();
          show(k);
        }),
    );
    if (idx === 4) pause();
  }
  function pause() {
    clearInterval(replayTimer);
    replayTimer = null;
    $("pauseReplay").textContent = "Play";
  }
  function play() {
    if (idx === 4) show(0);
    $("pauseReplay").textContent = "Pause";
    replayTimer = setInterval(() => show(idx + 1), 1950);
  }
  $("pauseReplay").onclick = () => (replayTimer ? pause() : play());
  $("modal").addEventListener("close", pause, { once: true });
  show(0);
  motion.matches ? pause() : play();
}
function differences() {
  const diff = current.votes.filter((x) => x.models.length < 3);
  return `<div class="diffMap">${diff
    .slice(0, 50)
    .map((x) =>
      btn(
        "dispute",
        rawText(x.text) + " " + chip(x) + " " + x.models.length + "/3",
        "",
        current.votes.indexOf(x),
      ),
    )
    .join("")}</div>`;
}
function dispute(id) {
  const x = current.votes[id];
  modal(
    "Prediction differences",
    `<div class="quote smallquote">${annotated(current, [x])}</div>${table(
      ["Model", "Type"],
      names.map((n, i) => [
        n,
        current.groups[i]
          .filter((y) => y.start < x.end && y.end > x.start)
          .map((y) => rawText(y.text) + " " + chip(y))
          .join(" ") || "—",
      ]),
    )}`,
  );
}
function inferenceBars() {
  if (current.recorded) return "";
  const times = names.map((n) => current.metadata[n].ms);
  return `<div class="panel"><div class="between"><h2>Inference time</h2><small>Server time · current document</small></div><div class="bars">${names.map((n, i) => bar(n, times[i] / Math.max(0.01, ...times), times[i] + " ms", colors[i])).join("")}</div></div>`;
}
function explainPanel() {
  return `<div class="panel"><div class="between"><h2>Explainability Lab</h2>${btn("probe", "Measure influence", "primary")}</div><p>Remove each of the first eight words separately and rerun all three models. Scores show changes in the other mentions, excluding the removed span. Context sensitivity is not a causal explanation.</p><div id="influence"></div></div>`;
}
function showScores() {
  if (!$("influence") || labSource !== current) return;
  $("influence").innerHTML =
    (labScores.length
      ? table(
          ["Word", ...names],
          labScores.map(({ word, deltas }) => [
            rawText(word),
            ...deltas.map((n) => heat(n)),
          ]),
        )
      : "") + (job === "probe" ? btn("stop", "Stop") : "");
}
function heat(n) {
  return `<span class="heat" style="--value:${Math.round((n || 0) * 43)}%">${pct(n)}</span>`;
}
async function probe() {
  if (busy) return;
  if (offline) return notify("Open the FastAPI app for sensitivity tests.");
  const base = current,
    words = Array.from(base.text.matchAll(/[\p{L}\d-]+/gu)).slice(0, 8);
  if (words.length < 2) return notify("Use at least two words.");
  labSource = base;
  labScores = [];
  halt = false;
  job = "probe";
  flag(true);
  showScores();
  try {
    for (const m of words) {
      if (halt || current !== base) break;
      const start = m.index,
        end = start + m[0].length;
      const run = await predict(
        base.text.slice(0, start) + base.text.slice(end),
      );
      const deltas = base.groups.map((g, i) => {
        const k = jaccard(
          g.filter((x) => x.end <= start || x.start >= end),
          run.groups[i],
        );
        return k === null ? null : 1 - k;
      });
      labScores.push({ word: m[0], deltas });
      showScores();
    }
  } catch (e) {
    notify(e.message);
  } finally {
    job = "";
    flag(false);
    showScores();
  }
}
