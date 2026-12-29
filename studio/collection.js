const corpusCache = new Map(),
  splitKeys = ["train", "validation", "test"];
let listSort = 2,
  listDesc = true,
  listPage = 0,
  corpusPage = 0,
  corpus = [],
  corpusQuery = "",
  corpusType = "All",
  displayRows = [];
function pager(id, index, count) {
  return `<div class="between pager"><small>${index + 1} / ${count}</small><div class="row"><button id="${id}Prev" ${index ? "" : "disabled"} aria-label="Previous page">←</button><button id="${id}Next" ${index < count - 1 ? "" : "disabled"} aria-label="Next page">→</button></div></div>`;
}
function pagesFor(id, fn) {
  $(id + "Prev").onclick = () => fn(-1);
  $(id + "Next").onclick = () => fn(1);
}
function sortedList() {
  const rows = unique(filtered()),
    attr = ["text", "type", "count"][listSort];
  rows.sort(
    (a, b) =>
      (listDesc ? -1 : 1) *
      (listSort === 2 ? a.count - b.count : a[attr].localeCompare(b[attr])),
  );
  const count = Math.max(1, Math.ceil(rows.length / 8));
  listPage = Math.min(count - 1, listPage);
  $("list").innerHTML = rows.length
    ? table(
        ["Entity", "Type", "Mentions"].map((v, i) =>
          btn(
            "sort",
            v + (listSort === i ? (listDesc ? " ↓" : " ↑") : ""),
            "link",
            i,
          ),
        ),
        rows
          .slice(8 * listPage, 8 * listPage + 8)
          .map((x) => [
            `<span translate="no">${esc(x.text)}</span>`,
            chip(x),
            x.count,
          ]),
      ) + pager("terms", listPage, count)
    : "<p>No matching mentions.</p>";
  if (rows.length)
    pagesFor("terms", (delta) => {
      listPage += delta;
      sortedList();
    });
}
function corpusPanel() {
  const d = Object.values(DB.dataset)[split],
    freq = Object.entries(d.frequent)
      .flatMap(([type, items]) =>
        items.slice(0, 15).map(([name, n]) => ({ name, n, type })),
      )
      .sort((a, b) => b.n - a.n);
  return `<div class="panel"><div class="between"><h2>Distribution by split</h2>${legend}</div>
 <div class="splits">${Object.values(DB.dataset)
   .map((part, i) => {
     const c = part.counts.Chemical,
       k = part.counts.Disease;
     return `<button data-action="split" data-value="${i}" class="splitRow ${split === i ? "selected" : ""}"><b>${["Training", "Validation", "Test"][i]}</b><span class="duo"><span style="flex:${c}">${number(c)}</span><span style="flex:${k}">${number(k)}</span></span><small>${number(part.documents)} documents</small></button>`;
   })
   .join("")}</div>
 <div class="between"><h3>Explore frequent terms</h3><small>${["Training", "Validation", "Test"][split]}</small></div>
 <div class="cloud" translate="no">${freq.map(({ name, n, type }) => `<button data-action="term" data-value="${esc(name)}" style="--weight:${(n / freq[0].n) ** 0.55};color:var(--${type === "Disease" ? "dis" : "chem"})" title="${n}">${esc(name)}</button>`).join("")}</div>
 <div class="between"><h2>Original annotations</h2><div class="row"><input id="findTerm" type="search" aria-label="Search annotations" placeholder="Term or PubMed ID" value="${esc(corpusQuery)}"><select id="corpusType" aria-label="Category">${["All", "Chemical", "Disease"].map((k) => `<option value="${k}" ${k === corpusType ? "selected" : ""}>${k}</option>`).join("")}</select></div></div>
 <p>BC5CDR labels from the cleaned data. Select a row to read the source passage.</p><div id="corpusRows"></div></div>`;
}
async function bindCorpus() {
  corpusPage = 0;
  corpus = [];
  const target = $("corpusRows");
  target.textContent = "Loading annotations…";
  $("findTerm").oninput = (e) => {
    corpusQuery = e.target.value;
    corpusPage = 0;
    listCorpus();
  };
  $("corpusType").onchange = (e) => {
    corpusType = e.target.value;
    corpusPage = 0;
    listCorpus();
  };
  const k = splitKeys[split];
  try {
    if (!corpusCache.has(k))
      corpusCache.set(
        k,
        unpack(k).then((s) =>
          JSON.parse(s).flatMap(([doc, section, text, list]) =>
            list.map(([mention, type, start, end]) => ({
              doc,
              section,
              text,
              mention,
              type,
              start,
              end,
              normal: mention.toLowerCase(),
            })),
          ),
        ),
      );
    const data = await corpusCache.get(k);
    if (target !== $("corpusRows")) return;
    corpus = data;
    listCorpus();
  } catch {
    target.textContent = "Cannot open annotations in this browser.";
  }
}
function listCorpus() {
  const q = corpusQuery.toLowerCase().trim(),
    rows = corpus.filter(
      (r) =>
        (!q || r.normal.includes(q) || r.doc.includes(q)) &&
        (corpusType === "All" || r.type === corpusType),
    );
  const max = Math.ceil(rows.length / 8);
  displayRows = rows.slice(corpusPage * 8, corpusPage * 8 + 8);
  $("corpusRows").innerHTML = rows.length
    ? `<small>${number(rows.length)} annotations</small>` +
      table(
        ["Mention", "Type", "PMID", "Span"],
        displayRows.map(({ mention, type, doc, start, end }, i) => [
          btn(
            "openRow",
            `<span translate="no">${esc(mention)}</span>`,
            "link",
            i,
          ),
          chip({ type }),
          esc(doc),
          start + "–" + end,
        ]),
      ) +
      pager("corpus", corpusPage, max)
    : "<p>No matching mentions.</p>";
  if (rows.length)
    pagesFor("corpus", (delta) => {
      corpusPage += delta;
      listCorpus();
    });
}
function passage(i) {
  const r = displayRows[i];
  const starts = [];
  let k = 0;
  while ((k = r.text.indexOf(r.mention, k)) !== -1 && r.mention) {
    starts.push(k);
    k += r.mention.length;
  }
  const same = corpus
    .filter(
      (x) => x.doc === r.doc && x.text === r.text && x.mention === r.mention,
    )
    .sort((a, b) => a.start - b.start);
  const start =
    starts.length === same.length
      ? starts[same.indexOf(r)]
      : starts.find((a) => a === r.start);
  modal(
    "Original annotation",
    `<div class="between">${chip(r)}<a class="link" rel="noopener" target="_blank" href="https://pubmed.ncbi.nlm.nih.gov/${encodeURIComponent(r.doc)}/">PubMed ${esc(r.doc)} ↗</a></div><p>${r.section === "title" ? "Title" : "Abstract"} · ${r.start}–${r.end}</p><div class="quote smallquote" translate="no">${start == null ? esc(r.text) : annotated(r, [{ ...r, start, end: start + r.mention.length, text: r.mention }])}</div><small>Original document offsets from BC5CDR.</small>`,
  );
}
