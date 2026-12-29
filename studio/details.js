function emptyIllustration() {
  return `<svg class="emptyIcon" viewBox="0 0 210 155" aria-hidden="true"><g fill="none" stroke="currentColor"><ellipse cx="104" cy="78" rx="95" ry="55" transform="rotate(-23,104,78)" stroke-dasharray="2 5"/><path d="M80 61 40 85 38 118M143 60 176 43 201 70M110 105 148 129 180 120" stroke-width="1.5"/><rect x="61" y="19" width="85" height="111" rx="8" fill="var(--in)" stroke="var(--line)"/><path d="M75 39h55M75 54h14m30 0h11M75 69h37M75 85h55M75 100h41M75 114h22" stroke="var(--sub)" stroke-linecap="round" stroke-width="3"/><rect x="96" y="49" width="17" height="10" rx="3" fill="var(--chem)"/><rect x="110" y="80" width="20" height="10" rx="3" fill="var(--dis)" stroke="var(--dis)"/><circle cx="145" cy="97" r="26" fill="var(--tint)" fill-opacity=".8" stroke-width="3"/><path stroke-width="7" stroke-linecap="round" d="M164 116l22 23"/><g fill="currentColor"><circle cx="40" cy="85" r="7"/><circle cx="38" cy="118" r="3"/><circle cx="176" cy="43" r="6"/><circle cx="201" cy="70" r="3"/></g></g></svg>`;
}
function votingGrid() {
  if (!current.votes.length) return "";
  const columns = current.votes.map(
    (x, i) =>
      `<button class="vote" data-action="dispute" data-value="${i}" title="${esc(x.text)} · ${x.models.length}/3"><span translate="no">${esc(x.text)}</span>${names.map((_, k) => `<b class="${x.models.includes(k) ? x.type : "missing"}">${x.models.includes(k) ? "✓" : "–"}</b>`).join("")}</button>`,
  );
  return `<div class="votesScroll" tabindex="0"><div class="voteKeys"><b>Model</b>${names.map((n) => `<span>${n}</span>`).join("")}</div>${columns.join("")}</div>`;
}
function reportHeader() {
  const logo = document.querySelector(".brand svg").cloneNode(true);
  const gradient = logo.querySelector("linearGradient");
  gradient.id = "printFold";
  logo.querySelector('[fill^="url"]').setAttribute("fill", "url(#printFold)");
  $("printout").firstElementChild.insertAdjacentElement("afterbegin", logo);
}
function linkMention(id) {
  const el = all("#annotation [data-action=inspect]").find(
    (b) => b.dataset.value === id,
  );
  if (el) {
    const quote = $("annotation"),
      delta =
        el.getBoundingClientRect().top - quote.getBoundingClientRect().top;
    if (delta < 0 || delta > quote.clientHeight - 36)
      quote.scrollTop += delta - 40;
  }
  const matches = $("matches"),
    row = all("button", matches).find((b) => b.dataset.value === id);
  if (row) {
    const y =
      row.getBoundingClientRect().top - matches.getBoundingClientRect().top;
    if (y < 0 || y > matches.clientHeight - 44) matches.scrollTop += y - 32;
  }
}
function adjustPreview() {
  const preview = $("demo");
  if (!motion.matches && preview.animate)
    preview.animate(
      [
        { opacity: 0.4, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 340, easing: "ease-out" },
    );
}
