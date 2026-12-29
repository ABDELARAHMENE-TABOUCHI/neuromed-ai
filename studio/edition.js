let autoPreview = !motion.matches,
  tourIndex = -1;
function showAuto() {
  $("auto").innerHTML = svg(autoPreview ? "pause" : "rotate");
  $("auto").setAttribute("aria-pressed", String(autoPreview));
}
$("auto").onclick = () => {
  autoPreview = !autoPreview;
  showAuto();
};
setInterval(() => {
  if (
    !autoPreview ||
    page !== "overview" ||
    document.hidden ||
    $("modal").open ||
    document.querySelector(".preview:hover,.preview:focus-within") ||
    $("demo").getBoundingClientRect().bottom < 0
  )
    return;
  sample = (sample + 1) % examples.length;
  demo();
}, 7600);
motion.addEventListener("change", () => {
  autoPreview = !motion.matches;
  showAuto();
});
function tourStep() {
  const steps = [
    [
      "overview",
      "Overview",
      "See an annotated example. The colored terms identify chemicals and diseases.",
      "Examinez les substances et les maladies surlignées dans un exemple.",
    ],
    [
      "analysis",
      "Analysis Studio",
      "Paste public English text, compare two documents or queue a batch.",
      "Collez un texte anglais public, comparez deux documents ou lancez un lot.",
    ],
    [
      "explore",
      "Entity Explorer",
      "Choose a model or the consensus. Select a term to inspect its neighbors.",
      "Choisissez un modèle ou le consensus. Sélectionnez un terme pour explorer ses voisins.",
    ],
    [
      "analytics",
      "Analytics",
      "Check disagreements and remove a word to test sensitivity.",
      "Examinez les désaccords et retirez un mot pour étudier la sensibilité.",
    ],
    [
      "inventory-page",
      "Inventory",
      "Find an annotation by term or PubMed ID and open its source.",
      "Recherchez une annotation par terme ou identifiant PubMed et ouvrez sa source.",
    ],
  ];
  if (tourIndex < 0 || tourIndex >= steps.length) {
    $("guide").hidden = true;
    tourIndex = -1;
    return;
  }
  const [target, title, en, french] = steps[tourIndex];
  if (tourIndex === 2 && !current) {
    current = examples[0];
    resetSelection();
  }
  if (page !== target) location.hash = target;
  $("guide").hidden = false;
  $("guide").innerHTML =
    `<div class="between"><div class="tag">0${tourIndex + 1} / 05</div>${btn("endTour", svg("close"), "icon")}</div><h3>${title}</h3><p>${lang(en, french)}</p><div class="between">${tourIndex ? btn("prevTour", "Back") : "<span></span>"}${btn("nextTour", tourIndex === 4 ? "Finish" : "Next", "primary")}</div>`;
}
$("tour").onclick = () => {
  tourIndex = 0;
  tourStep();
};
$("history").onclick = experiments;
$("sidebar").onclick = () => {
  const collapsed = document
    .querySelector(".studio")
    .classList.toggle("collapsed");
  $("sidebar").setAttribute("aria-pressed", String(collapsed));
};
window.addEventListener(
  "scroll",
  () =>
    document.querySelector("header").classList.toggle("floating", scrollY > 55),
  { passive: true },
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("guide").hidden) {
    tourIndex = -1;
    tourStep();
  }
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const v = b.dataset.value,
    i = +v;
  switch (b.dataset.action) {
    case "tool":
      tool(i);
      break;
    case "dismiss":
      resetFile();
      break;
    case "sort":
      listDesc = i === listSort ? !listDesc : i === 2;
      listSort = i;
      listPage = 0;
      sortedList();
      break;
    case "openRow":
      passage(i);
      break;
    case "term":
      corpusQuery = v;
      corpusType = "All";
      corpusPage = 0;
      $("findTerm").value = v;
      $("corpusType").value = "All";
      listCorpus();
      $("findTerm").scrollIntoView({
        block: "center",
        behavior: motion.matches ? "instant" : "smooth",
      });
      break;
    case "playRun":
      runPlay();
      break;
    case "useText":
      $("scratch").value = source.value;
      $("scratch").oninput();
      break;
    case "useExperiment":
      if (!busy) useRun(playRun);
      break;
    case "compareRun":
      compareRun();
      break;
    case "pairModel":
      showPair(i);
      break;
    case "pairInspect":
      if (!busy) useRun(pairRuns[i]);
      break;
    case "enqueue":
      if (enqueue($("batchText").value)) $("batchText").value = "";
      break;
    case "batchFiles":
      $("batchFiles").click();
      break;
    case "batchExamples":
      examples.forEach((r) => enqueue(r.text));
      break;
    case "removeJob":
      if (!job) {
        queue.splice(i, 1);
        drawJobs();
      }
      break;
    case "emptyQueue":
      if (!job) {
        queue = [];
        drawJobs();
      }
      break;
    case "openJob":
      if (!busy) useRun(queue[i].run);
      break;
    case "execute":
      execute();
      break;
    case "stop":
      halt = true;
      if (studioMode === 3) drawJobs();
      break;
    case "batchExport":
      exportJobs();
      break;
    case "replay":
      replay();
      break;
    case "dispute":
      dispute(i);
      break;
    case "probe":
      probe();
      break;
    case "endTour":
      tourIndex = -1;
      tourStep();
      break;
    case "nextTour":
      tourIndex++;
      tourStep();
      break;
    case "prevTour":
      tourIndex--;
      tourStep();
      break;
  }
});
tool(0);
showAuto();
setLang();
