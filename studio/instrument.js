// Alternate projected view. Only geometry is shown, no inferred chemistry.
let instrument = false;
const scan = $("scan");
scan.onclick = () => {
  instrument = !instrument;
  scan.setAttribute("aria-pressed", String(instrument));
  document.querySelector(".stage").classList.toggle("scanning", instrument);
  scan.textContent = instrument ? "Glass" : "Wireframe";
  $("lens").hidden = !instrument;
  scene.reset();
};
$("minus").onclick = () => scene.zoom(0.86);
$("plus").onclick = () => scene.zoom(1.16);
function drawInstrument(g, points, w, h, t) {
  const X = w * 0.512,
    Y = h * 0.49,
    R = Math.min(w * 0.38, h * 0.445),
    gold = "#ffc065";
  g.save();
  g.translate(X, Y);
  g.strokeStyle = "#ffc06588";
  g.lineWidth = 1;
  g.beginPath();
  g.arc(0, 0, R, 0, tau);
  g.stroke();
  for (let i = 0; i < 120; i++) {
    g.rotate(tau / 120);
    g.beginPath();
    g.moveTo(R + 3, 0);
    g.lineTo(R + (i % 5 ? 5 : 10), 0);
    g.stroke();
  }
  g.setLineDash([4, 5]);
  g.globalAlpha = 0.4;
  g.beginPath();
  g.moveTo(-w * 0.43, 0);
  g.lineTo(w * 0.43, 0);
  g.moveTo(0, -h * 0.5);
  g.lineTo(0, h * 0.5);
  g.stroke();
  g.restore();
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const [a, b, order] of bonds) {
    const p = points[a],
      q = points[b];
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    g.save();
    g.translate(p.x, p.y);
    g.rotate(Math.atan2(q.y - p.y, q.x - p.x));
    g.strokeStyle = "#fda525ad";
    g.lineWidth = 1.3;
    for (let k = 0; k < order; k++) {
      let y = order === 1 ? 0 : k * 6 - 3;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(len, y);
      g.stroke();
      g.fillStyle = gold;
      g.fillRect(len * ((a * 0.21 + t * 0.88) % 1), y - 1, 5, 2);
    }
    g.restore();
  }
  for (const { x, y, r } of points) {
    const glow = g.createRadialGradient(x, y, 0, x, y, 2 * r);
    glow.addColorStop(0, "#ffb2309e");
    glow.addColorStop(0.48, "#fe880049");
    glow.addColorStop(1, "#eb910000");
    g.fillStyle = glow;
    g.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r);
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.strokeStyle = gold;
    g.stroke();
    g.fillStyle = "#ffbe50cc";
    for (let i = 0; i < 190; i++) {
      const z = 1 - (2 * i) / 190,
        rad = Math.sqrt(1 - z * z) * r,
        a = i * 2.39996 + t;
      g.fillRect(
        x + Math.cos(a) * rad,
        y + z * r,
        1.25,
        1.3 + 0.6 * Math.sin(a),
      );
    }
  }
  g.restore();
}
