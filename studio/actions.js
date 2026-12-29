const source = $("source");
function flag(value) {
  busy = value;
  document.body.classList.toggle("busy", value);
  for (const b of all(
    "#pair0,#pair1,[data-action=playRun],[data-action=compareRun],[data-action=execute],[data-action=probe],#run,#clear,#upload,#source,#samples button,[data-action=challenge],#history,#try,[data-action=example]",
  ))
    b.disabled = value;
}
function count() {
  const text = source.value;
  $("count").textContent =
    (text.match(/\S+/g) || []).length +
    " words · " +
    number(text.length) +
    " chars";
  // Measure wrapped rows at the textarea's exact width.
  const probe = document.createElement("div"),
    style = getComputedStyle(source);
  Object.assign(probe.style, {
    position: "absolute",
    visibility: "hidden",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    font: style.font,
    lineHeight: style.lineHeight,
    width:
      source.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight) +
      "px",
  });
  const rows = text.split("\n");
  if (rows.length > 1200) {
    $("lines").textContent = "…";
    return;
  }
  for (const row of rows) {
    const block = document.createElement("div");
    block.textContent = row || " ";
    probe.append(block);
  }
  document.body.append(probe);
  $("lines").textContent = Array.from(
    probe.children,
    (b, i) =>
      i +
      1 +
      "\n".repeat(
        Math.max(1, Math.round(b.offsetHeight / parseFloat(style.lineHeight))),
      ),
  ).join("");
  probe.remove();
  $("lines").scrollTop = source.scrollTop;
}
source.onscroll = () => ($("lines").scrollTop = source.scrollTop);
source.oninput = () => {
  count();
  drawFlow();
  status("");
};
new ResizeObserver(() => {
  if (source.clientWidth) count();
}).observe(source);
const sampleNames = [
  "Anti-inflammatory agents",
  "Adverse events",
  "Chronic disease",
  "Combination study",
];
$("samples").innerHTML = examples
  .map((r, i) =>
    btn(
      "fill",
      "<small>0" + (i + 1) + " / " + sampleNames[i] + "</small>" + esc(r.text),
      "sample",
      i,
    ),
  )
  .join("");
function fill(text) {
  source.value = text;
  resetFile();
  drawFlow();
  count();
  source.focus();
  status("Ready to analyze.");
}
async function predict(text) {
  if (offline) {
    const run = examples.find((r) => r.text === text);
    if (run) return run;
    throw Error(
      "New predictions need FastAPI. Launch the server and open http://127.0.0.1:8148/.",
    );
  }
  const start = performance.now(),
    res = await fetch("/predict?detail=true", {
      method: "POST",
      body: new URLSearchParams({ text }),
      signal: AbortSignal.timeout(90000),
    });
  if (!res.ok)
    throw Error(
      "Analysis unavailable (HTTP " +
        res.status +
        "). Check the inference server.",
    );
  const output = await res.json();
  if (!output.metadata || !output.predictions)
    throw Error(
      "The server does not support detailed predictions. Update the local API.",
    );
  return parseRun({
    ...output,
    text,
    elapsed: Math.round(performance.now() - start),
  });
}
function resetSelection() {
  filter = "All";
  query = "";
  model = 0;
  selected = "";
  lab = null;
}
function useRun(run) {
  current = run;
  resetSelection();
  if (source.value.trim() !== run.text) resetFile();
  source.value = run.text;
  drawFlow();
  if (run !== labSource) {
    labSource = null;
    labScores = [];
  }
  $("analytics").replaceChildren();
  if (page === "explore") explore();
  else location.hash = "explore";
}
async function analyze() {
  if (busy) return;
  const text = source.value.trim();
  if (!text) {
    source.focus();
    return status("Enter text or select a sample first.", true);
  }
  flag(true);
  job = "main";
  drawFlow();
  status("Running the three models…");
  try {
    const run = await predict(text);
    saveHistory(text, run);
    useRun(run);
    status("Last analysis complete.");
  } catch (e) {
    status(e.message, true);
    if (page !== "analysis") notify(e.message);
  } finally {
    job = "";
    drawFlow();
    flag(false);
  }
}
async function challenge() {
  if (busy || !current) return;
  if (offline) return notify("Open the FastAPI app for sensitivity tests.");
  const text = $("altered").value.trim();
  if (!text || text === current.text)
    return notify("Choose a variation that changes the document.");
  const version = current,
    kind = testMode ? "Word removal" : "Text variation";
  flag(true);
  $("labResults").textContent = "Comparing predictions…";
  try {
    const run = await predict(text);
    if (version === current) {
      lab = { ...run, kind };
      saveHistory(text, run, kind);
      renderLab();
    }
  } catch (e) {
    if ($("labResults")) $("labResults").textContent = e.message;
    else notify(e.message);
  } finally {
    flag(false);
    const b = document.querySelector("[data-action=challenge]");
    if (b) b.textContent = "Test variation →";
  }
}
function clearRun() {
  current = null;
  source.value = "";
  resetFile();
  drawFlow();
  labSource = null;
  labScores = [];
  resetSelection();
  count();
  status("Document and predictions cleared.");
  for (const id of ["explore", "analytics", "inventory-page", "printout"])
    $(id).replaceChildren();
}
function tryExample() {
  if (!busy) useRun(examples[sample]);
}
$("try").onclick = tryExample;
$("nextDemo").onclick = () => {
  sample = (sample + 1) % examples.length;
  demo();
};
$("run").onclick = analyze;
$("clear").onclick = clearRun;
$("focus").onclick = () => {
  const focused = document.body.classList.toggle("focus");
  $("focus").innerHTML = svg("expand") + (focused ? "Exit focus" : "Focus");
  source.focus();
};
const historyKey = "nm.history.v1";
function readHistory() {
  try {
    return JSON.parse(localStorage.getItem(historyKey));
  } catch {
    return null;
  }
}
function saveHistory(text, run, kind = "Document") {
  const entries = readHistory();
  if (!entries) return;
  try {
    localStorage.setItem(
      historyKey,
      JSON.stringify(
        [
          {
            text,
            date: Date.now(),
            kind,
            counts: run.groups.map((g) => g.length),
          },
          ...entries.filter((t) => (t.text || t) !== text),
        ].slice(0, 5),
      ),
    );
  } catch {
    notify("Browser storage unavailable.");
  }
}
async function ocrPrinted(file) {
  if (!window.Tesseract)
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src =
        "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";
      s.onload = resolve;
      s.onerror = () =>
        reject(Error("Browser OCR requires an internet connection."));
      document.head.append(s);
    });
  const worker = await Tesseract.createWorker("eng", 1, {
    logger: (x) =>
      status(x.status + " · " + Math.round(x.progress * 100) + "%"),
  });
  try {
    const image = await createImageBitmap(file),
      canvas = document.createElement("canvas");
    const f = Math.min(2, 2600 / Math.max(image.width, image.height));
    canvas.width = image.width * f;
    canvas.height = image.height * f;
    const g = canvas.getContext("2d");
    g.fillStyle = "white";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.filter = "grayscale(1) contrast(120%)";
    g.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return (await worker.recognize(canvas)).data.text;
  } finally {
    await worker.terminate();
  }
}
async function upload(file) {
  if (!file || busy) return;
  flag(true);
  status("Importing file…");
  try {
    if (file.size > 8 * 1024 * 1024) throw Error("Choose a file up to 8 MB.");
    let value;
    previewFile(file);
    if (/\.txt$/i.test(file.name)) value = await file.text();
    else if (/^image\/(png|jpeg)$/.test(file.type)) {
      if ($("ocr").value === "printed") value = await ocrPrinted(file);
      else {
        if (offline) throw Error("Handwriting recognition requires FastAPI.");
        const form = new FormData();
        form.append("file", file);
        const r = await fetch("/ocr", {
          method: "POST",
          body: form,
          signal: AbortSignal.timeout(180000),
        });
        if (r.status === 400) throw Error("Expected a valid PNG or JPEG.");
        if (r.status === 413)
          throw Error("Image too large. Crop to one handwritten line.");
        if (!r.ok)
          throw Error("Handwriting OCR unavailable. Check the TrOCR service.");
        value = (await r.json()).text;
      }
    } else throw Error("Choose TXT, JPG or PNG.");
    if (!value?.trim()) throw Error("No text detected. Try a clearer image.");
    if (value.length > 24000)
      throw Error("Import a shorter document (24,000 characters maximum).");
    source.value = value;
    drawFlow();
    count();
    status("Imported. Review the text before analysis.");
  } catch (e) {
    status(e.message, true);
  } finally {
    $("file").value = "";
    flag(false);
  }
}
$("ocr").onchange = () => {
  $("handTip").hidden = $("ocr").value !== "hand";
};
$("upload").onclick = () => $("file").click();
$("file").onchange = (e) => upload(e.target.files[0]);
$("drop").ondragover = (e) => {
  e.preventDefault();
  $("drop").classList.add("over");
};
$("drop").ondragleave = () => $("drop").classList.remove("over");
$("drop").ondrop = (e) => {
  e.preventDefault();
  $("drop").classList.remove("over");
  upload(e.dataTransfer.files[0]);
};
function save(type) {
  if (!current) return;
  const cell = (s) =>
    '"' +
    String(s)
      .replace(/^(\s*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  const csv = [
    "model,entity,type,start_utf16,end_utf16",
    ...current.groups.flatMap((g, i) =>
      g.map((x) =>
        [names[i], x.text, x.type, x.start, x.end].map(cell).join(","),
      ),
    ),
  ].join("\r\n");
  const url = URL.createObjectURL(
    new Blob(
      [type === "csv" ? csv : JSON.stringify(current.predictions, null, 2)],
      { type: type === "csv" ? "text/csv;charset=utf-8" : "application/json" },
    ),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download =
    "NeuroMed-" + (type === "csv" ? "mentions.csv" : "predictions.json");
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function report() {
  if (lab) renderLab();
  if (!current) return;
  $("printout").innerHTML =
    `<div class="between"><b>NeuroMed AI / Research report</b>${new Date().toLocaleDateString("en-GB")}</div><h1>Biomedical entity analysis</h1>
 ${sourceNote()}<p>For research only. Model outputs require review. Agreement is not accuracy.</p><h2>Consensus · at least two matching votes</h2>
 <div class="quote">${annotated(
   current,
   current.votes.filter((x) => x.models.length >= 2),
 )}</div>${legend}
 <h2>Predicted mentions</h2><div class="bars">${names.map((n, i) => bar(n, current.groups[i].length / Math.max(1, ...current.groups.map((g) => g.length)), current.groups[i].length + (current.recorded ? "" : " · " + current.metadata[n].ms + " ms"))).join("")}</div>
 <h2>Agreement</h2>${matrix()}<small>Jaccard similarity of unique text and category pairs. Empty unions appear as dashes.</small>
 <h2>BC5CDR · reference scores</h2>${benchmarks()}<small>${scoreNote()} Independent of this document.</small>
 <h2>Span inventory</h2><small>Character spans use UTF-16 offsets, excluding the end.</small>${voteRows()}
 ${lab ? "<h2>Sensitivity test</h2>" + $("labResults").innerHTML : ""}`;
  if (labSource === current && labScores.length) {
    $("printout").insertAdjacentHTML(
      "beforeend",
      "<h2>Explainability Lab</h2>" +
        table(
          ["Word", ...names],
          labScores.map((a) => [rawText(a.word), ...a.deltas.map(pct)]),
        ),
    );
  }
  reportHeader();
  localize($("printout"));
  const title = document.title;
  document.title = lang(
    "NeuroMed AI - Research report",
    "NeuroMed AI - Rapport de recherche",
  );
  window.print();
  document.title = title;
}
window.addEventListener("afterprint", () => {
  $("printout").replaceChildren();
});
function theme() {
  $("theme").innerHTML = svg(mode() === "light" ? "sun" : "moon");
  $("theme").setAttribute("aria-pressed", String(mode() === "light"));
  scene.refresh();
  graphScene?.refresh();
}
$("theme").onclick = () => {
  document.documentElement.dataset.theme =
    mode() === "light" ? "dark" : "light";
  try {
    localStorage.nmTheme = mode();
  } catch {}
  theme();
};
function menu(open) {
  $("nav").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", String(open));
}
$("menu").onclick = () => menu(!$("nav").classList.contains("open"));
function navigate() {
  const id = location.hash.slice(1);
  if (id === "main") return;
  if (id !== "analysis") {
    clearTimeout(liveTimer);
    follow = false;
    if ($("autoRun")) $("autoRun").checked = false;
  }
  page = pages.includes(id) ? id : "overview";
  menu(false);
  if (page !== "analysis") {
    document.body.classList.remove("focus");
    $("focus").innerHTML = svg("expand") + "Focus";
  }
  if (page !== "inventory-page") $("inventory-page").replaceChildren();
  if (page !== "explore") {
    $("explore").replaceChildren();
    graphScene?.dispose();
    graphScene = null;
  }
  for (const k of pages) $(k).hidden = k !== page;
  if (page !== "overview") clearInterval(archTime);
  all("nav a").forEach((a) =>
    a.hash === "#" + page
      ? a.setAttribute("aria-current", "page")
      : a.removeAttribute("aria-current"),
  );
  document.title = "NeuroMed AI · " + translateText(titles[page]);
  if (page === "analysis" && studioMode === 0) drawFlow();
  if (page === "explore") explore();
  if (page === "analytics") analytics();
  if (page === "inventory-page") inventory();
  $("slide").textContent = pages.indexOf(page) + 1 + " / " + pages.length;
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
}
window.onhashchange = navigate;
function present() {
  $("presentation").hidden = false;
  document.body.classList.add("present");
  document.documentElement.requestFullscreen?.().catch(() => {});
}
function exit() {
  $("presentation").hidden = true;
  document.body.classList.remove("present");
  if (document.fullscreenElement) document.exitFullscreen();
}
$("exit").onclick = exit;
$("present").onclick = present;
document.onfullscreenchange = () => {
  if (!document.fullscreenElement) exit();
};
function advance(n) {
  location.hash =
    pages[(pages.indexOf(page) + n + pages.length) % pages.length];
}
$("forward").onclick = () => advance(1);
$("back").onclick = () => advance(-1);
$("close").onclick = () => $("modal").close();
function commands() {
  const actions = [
    ...pages.map((k) => [titles[k], () => (location.hash = k)]),
    [
      "Guided tour",
      () => {
        $("tour").click();
      },
    ],
    [
      "AI Playground",
      () => {
        location.hash = "analysis";
        tool(1);
      },
    ],
    ["Switch theme", () => $("theme").click()],
    ["Presentation mode", present],
    ["Try example", tryExample],
  ];
  if (current)
    actions.push(["PDF report", report], ["Export CSV", () => save("csv")]);
  modal(
    "Commands",
    '<input type="search" id="find" placeholder="Find a page or action…" aria-label="Search commands"><div id="commandsList"></div>',
  );
  const input = $("find");
  input.focus();
  input.oninput = () => {
    $("commandsList").replaceChildren();
    for (const [label, fn] of actions.filter(([l]) =>
      translateText(l).toLowerCase().includes(input.value.toLowerCase()),
    )) {
      const b = document.createElement("button");
      b.className = "sample";
      b.textContent = label;
      b.onclick = () => {
        $("modal").close();
        fn();
      };
      $("commandsList").append(b);
    }
  };
  input.oninput();
  input.onkeydown = (e) => {
    if (e.key === "Enter") $("commandsList").firstChild?.click();
  };
}
$("commands").onclick = commands;
document.addEventListener("keydown", (e) => {
  if ($("modal").open) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    commands();
    return;
  }
  if (e.key === "Escape") {
    menu(false);
    if (document.body.classList.contains("focus")) $("focus").click();
    if (!$("presentation").hidden) exit();
  }
  if (
    page === "analysis" &&
    studioMode === 0 &&
    !$("modal").open &&
    (e.ctrlKey || e.metaKey) &&
    e.key === "Enter"
  ) {
    e.preventDefault();
    analyze();
  }
  if (
    !$("presentation").hidden &&
    !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
  ) {
    if (e.key === "ArrowRight") advance(1);
    if (e.key === "ArrowLeft") advance(-1);
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) menu(false);
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const v = b.dataset.value,
    i = Number(v);
  switch (b.dataset.action) {
    case "demoModel":
      demoModel = i;
      demo();
      break;
    case "example":
      tryExample();
      break;
    case "fill":
      fill(examples[i].text);
      break;
    case "restore":
      $("modal").close();
      tool(0);
      {
        const entry = readHistory()?.[i];
        if (entry) fill(typeof entry === "string" ? entry : entry.text);
      }
      break;
    case "arch":
      archModel = i;
      pipeline();
      break;
    case "model":
      model = i;
      selected = "";
      if (page === "explore") explore();
      else inventory();
      break;
    case "inspect":
      inspect(v);
      break;
    case "dimension":
      spatial = !!i;
      explore();
      break;
    case "resetMap":
      graphScene.reset();
      break;
    case "zoom":
      graphScene.zoom(i);
      break;
    case "benchmark":
      benchmarkSource = i;
      showBenchmarks();
      break;
    case "axis":
      if (!activeAxis[i] || activeAxis.filter(Boolean).length > 1)
        activeAxis[i] = !activeAxis[i];
      radar();
      break;
    case "votes":
      $("votesSwitch").innerHTML = options(
        "votes",
        ["Differences", "All mentions"],
        i,
      );
      $("votesTable").innerHTML = voteRows(!i);
      break;
    case "testMode":
      testMode = i;
      $("testSwitch").innerHTML = options(
        "testMode",
        ["Text variations", "Word influence"],
        i,
      );
      setupLab();
      break;
    case "challenge":
      challenge();
      break;
    case "split":
      split = i;
      corpusQuery = "";
      corpusType = "All";
      dataset();
      break;
    case "csv":
    case "json":
      save(b.dataset.action);
      break;
    case "print":
      report();
      break;
  }
});
if (offline) {
  document.querySelector(".api").href = "http://127.0.0.1:8148/docs";
  status(
    "Offline preview · use the sample library or start FastAPI for custom text.",
  );
}
theme();
pipeline();
demo();
navigate();
