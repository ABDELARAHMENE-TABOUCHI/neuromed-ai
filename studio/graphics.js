// Ball-and-stick illustration of aspirin. Coordinates are illustrative, not measured geometry.
const atoms = [],
  bonds = [],
  tau = Math.PI * 2;
function atom(x, y, z = 0, type = "C", parent = -1, order = 1) {
  let id = atoms.push({ x: x - 1.06, y: y + 0.33, z, type }) - 1;
  if (parent >= 0) bonds.push([parent, id, order]);
  return id;
}
for (let i = 0; i < 6; i++) {
  let t = (i * tau) / 6;
  atom(Math.cos(t), Math.sin(t));
  bonds.push([i, (i + 1) % 6, 1 + (i % 2)]);
}
for (let i = 1; i <= 4; i++)
  atom(
    Math.cos((i * tau) / 6) * 1.76,
    Math.sin((i * tau) / 6) * 1.76,
    0.02,
    "H",
    i,
  );
atom(1.02, -1.74, 0, "C", 5);
atom(0.58, -2.55, 0.03, "O", 10, 2);
atom(2.04, -1.73, 0.06, "O", 10);
atom(2.42, -2.32, 0.22, "H", 12);
atom(2.02, 0.03, 0.12, "O", 0);
atom(2.61, 0.74, -0.36, "C", 14);
atom(2.36, 1.5, -0.87, "O", 15, 2);
atom(3.62, 0.58, -0.08, "C", 15);
atom(3.92, -0.14, -0.31, "H", 17);
atom(3.83, 0.69, 0.69, "H", 17);
atom(4.04, 1.19, -0.45, "H", 17);
function glass(type) {
  const c = document.createElement("canvas");
  c.width = c.height = 240;
  const g = c.getContext("2d"),
    silver = type === "H",
    oxygen = type === "O";
  const col = silver
    ? ["#535f63", "#dfeae6", "#82958e", "#f7ffff"]
    : oxygen
      ? ["#00483c", "#27ffe2", "#00614d", "#8affdd"]
      : ["#003a23", "#16ef88", "#006131", "#76ffd0"];
  function circle(x, y, r, paint) {
    g.fillStyle = paint;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  }
  let grad = g.createRadialGradient(95, 76, 6, 119, 120, 110);
  [col[1], col[2], col[0], col[0], col[2], col[3], col[0]].forEach((v, i) =>
    grad.addColorStop([0, 0.27, 0.53, 0.74, 0.9, 0.984, 1][i], v),
  );
  circle(120, 120, 110, grad);
  g.save();
  g.beginPath();
  g.arc(120, 120, 107, 0, tau);
  g.clip();
  g.globalCompositeOperation = "screen";
  const glow = g.createRadialGradient(151, 193, 1, 151, 193, 85);
  glow.addColorStop(0, col[3]);
  glow.addColorStop(0.29, col[1]);
  glow.addColorStop(1, "transparent");
  circle(151, 193, 85, glow);
  for (let i = 0; i < 110; i++)
    circle(
      120 + Math.sin(i * 61) * 104,
      120 + Math.cos(i * 4.72) * 105,
      i % 7 === 0 ? 2.4 : 0.9,
      "#ffffff53",
    );
  for (const [x, y, rx, ry, a, color] of [
    [76, 49, 49, 14, -0.55, "#ffffff92"],
    [70, 47, 29, 6, -0.56, "white"],
    [184, 46, 15, 6, 0.65, "#ffffffd8"],
    [207, 129, 5, 35, 0.17, "#b0ffdf99"],
    [82, 202, 44, 5, 0.44, "#ffffff98"],
    [173, 189, 17, 5, -0.62, "white"],
  ]) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, tau);
    g.fillStyle = color;
    g.fill();
  }
  g.restore();
  return c;
}
const adaptiveDpr =
  navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4
    ? 1.25
    : 1.8;
const reflection = new Image();
reflection.src =
  getComputedStyle(
    document.querySelector(".stage"),
    "::before",
  ).backgroundImage.match(/url\("(.+?)"\)/)?.[1] || "data:,";
const spheres = { C: glass("C"), H: glass("H"), O: glass("O") };
function viewport(el) {
  const r = el.getBoundingClientRect(),
    w = r.width,
    h = r.height,
    d = Math.min(devicePixelRatio, adaptiveDpr);
  if (!w || !h) return;
  if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) {
    el.width = Math.round(w * d);
    el.height = Math.round(h * d);
  }
  const g = el.getContext("2d");
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, w, h);
  return { g, w, h };
}
let scene, graphScene;
function control(canvas, render, angle, tilt) {
  let yaw = angle,
    pitch = tilt,
    scale = 1,
    drag,
    playing = !motion.matches,
    frame = 0,
    time = 0,
    visible = false,
    phase = 0,
    dirty = true;
  const observer = new IntersectionObserver(([x]) => {
    visible = x.isIntersecting;
    refresh();
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(refresh);
  resize.observe(canvas);
  function refresh() {
    dirty = true;
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  function tick(t) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (dirty || t - time >= (adaptiveDpr < 1.5 ? 45 : 32)) {
      if (playing && !drag) phase += Math.min(t - time, 50) * 0.00037;
      time = t;
      const v = viewport(canvas);
      if (v)
        render(
          v,
          yaw + (canvas.id === "molecule" ? 0.49 * Math.sin(phase) : phase),
          pitch,
          scale,
          phase,
        );
      dirty = false;
    }
    if (playing && !drag) frame = requestAnimationFrame(tick);
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, start: e.clientX };
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    yaw += (e.clientX - drag.x) * 0.011;
    pitch += (e.clientY - drag.y) * 0.01;
    drag.x = e.clientX;
    drag.y = e.clientY;
    refresh();
  };
  canvas.onpointercancel = () => {
    drag = null;
    refresh();
  };
  canvas.onpointerup = (e) => {
    if (drag && Math.abs(e.clientX - drag.start) < 4 && canvas.id === "network")
      pick(e);
    drag = null;
    refresh();
  };
  const reset = () => {
    yaw = angle;
    pitch = tilt;
    scale = 1;
    phase = 0;
    refresh();
  };
  return {
    refresh,
    reset,
    get playing() {
      return playing;
    },
    toggle() {
      playing = !playing;
      refresh();
    },
    stop() {
      playing = false;
    },
    zoom(v) {
      scale = Math.max(0.6, Math.min(2, scale * v));
      refresh();
    },
    dispose() {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
function drawMolecule({ g, w, h }, yaw, pitch, scale, t) {
  const unit = Math.min(w / 6.95, h / 5.85) * scale,
    cos = Math.cos,
    sin = Math.sin;
  const fraction = assembly(g, w, h, t);
  yaw += 0.27 * aimX;
  pitch += 0.21 * aimY;
  const points = atoms.map(({ x, y, z, type }, i) => {
    const fade =
      1 -
      Math.pow(1 - Math.min(1, Math.max(0, (fraction - i * 0.013) * 1.42)), 3);
    x += Math.sin(i * 1.7) * (1 - fade) * 3;
    y += Math.cos(i * 1.7) * (1 - fade) * 3;
    let X = x * cos(yaw) - z * sin(yaw),
      Z = x * sin(yaw) + z * cos(yaw),
      Y = y * cos(pitch) - Z * sin(pitch);
    Z = y * sin(pitch) + Z * cos(pitch);
    const f = (unit * 12) / (12 - Z);
    return {
      x: w * 0.512 + f * (X * 0.962 + Y * 0.27),
      y: h * 0.51 + f * (Y * 0.962 - X * 0.27) + sin(t * 2) * 4,
      z: Z,
      r:
        f *
        (0.01 + 0.99 * fade) *
        (type === "H" ? 0.185 : type === "O" ? 0.36 : 0.316),
      type,
    };
  });
  if (instrument) return drawInstrument(g, points, w, h, t);
  const objects = points.map((p) => ({
    z: p.z,
    draw() {
      const r = p.r * 1.095;
      const refraction = g.createRadialGradient(
        p.x,
        p.y,
        r * 0.4,
        p.x,
        p.y,
        r * 1.48,
      );
      refraction.addColorStop(0, p.type === "H" ? "#ffffff2d" : "#39ffa676");
      refraction.addColorStop(1, "#00dd8800");
      g.fillStyle = refraction;
      g.fillRect(p.x - 1.5 * r, p.y - 1.5 * r, 3 * r, 3 * r);
      g.drawImage(spheres[p.type], p.x - r, p.y - r, r * 2, r * 2);
      g.save();
      g.beginPath();
      g.arc(p.x, p.y, r * 0.88, 0, tau);
      g.clip();
      if (p.type !== "H") {
        g.globalAlpha = 0.13;
        g.translate(p.x, p.y);
        g.scale(-1, 1);
        if (reflection.complete && reflection.naturalWidth)
          g.drawImage(
            reflection,
            -r * (1.34 + Math.sin(yaw + p.z) * 0.3),
            -r,
            2.8 * r,
            2 * r,
          );
        g.globalAlpha = 0.76;
        g.fillStyle = "#edfff8";
        g.beginPath();
        g.ellipse(
          r * (0.38 + 0.17 * Math.sin(t + p.z)),
          -r * 0.49,
          r * 0.16,
          r * 0.044,
          0.52,
          0,
          tau,
        );
        g.fill();
      }
      g.restore();
    },
  }));
  for (const [i, j, order] of bonds) {
    const a = points[i],
      b = points[j],
      dx = b.x - a.x,
      dy = b.y - a.y,
      dist = Math.hypot(dx, dy);
    if (dist < 1) continue;
    // Split bonds at their midpoint so the nearby atom occludes its end.
    for (let part = 0; part < 2; part++) {
      const p = part ? b : a;
      objects.push({
        z: p.z - 0.01,
        draw() {
          g.save();
          g.translate(p.x, p.y);
          g.rotate(Math.atan2(dy, dx) + (part ? Math.PI : 0));
          const r = unit * (order === 1 ? 0.064 : 0.037);
          const paint = g.createLinearGradient(0, -r, 0, r);
          [
            "#b1f9da",
            "#faffff",
            "#8fafa9",
            "#103f3a",
            "#347367",
            "#d4fff3",
          ].forEach((v, k) => paint.addColorStop(k / 5, v));
          for (let k = 0; k < order; k++) {
            g.save();
            g.translate(0, order === 2 ? (k - 0.5) * r * 3.3 : 0);
            g.fillStyle = paint;
            g.fillRect(0, -r, dist / 2 + 0.6, 2 * r);
            g.restore();
          }
          g.restore();
        },
      });
    }
  }
  objects.sort((a, b) => a.z - b.z).forEach((o) => o.draw());
}
scene = control($("molecule"), drawMolecule, -0.26, 0.29);
function spinLabel() {
  $("rotate").innerHTML = scene.playing
    ? svg("pause") + " Pause"
    : svg("rotate") + " Rotate";
}
spinLabel();
$("rotate").onclick = () => {
  scene.toggle();
  spinLabel();
};
$("reset").onclick = scene.reset;
document.addEventListener("visibilitychange", () => {
  scene.refresh();
  graphScene?.refresh();
});
motion.addEventListener("change", () => {
  if (motion.matches) {
    scene.stop();
    graphScene?.stop();
    spinLabel();
    if ($("spin")) $("spin").textContent = "Rotate";
  }
});
let nodes = [],
  edges = [],
  hits = [];
function mapData(items) {
  nodes = unique(items).slice(0, 22);
  const groups = new Map(),
    pairs = new Map();
  for (const x of items) {
    const sentence = current.text
      .slice(0, x.start)
      .split(/[.!?](?=\s)|\n/).length;
    const n = nodes.findIndex((a) => key(x) === key(a));
    if (n < 0) continue;
    if (!groups.has(sentence)) groups.set(sentence, new Set());
    groups.get(sentence).add(n);
  }
  for (const row of groups.values())
    for (const i of row)
      for (const j of row) if (i < j) pairs.set(i + "," + j, [i, j]);
  edges = [...pairs.values()];
  graphScene?.refresh();
}
function drawMap({ g, w, h }, yaw, pitch, zoom, phase) {
  if (spatial && nodes.length) {
    if (!gpu) loadAtlas();
    else {
      try {
        return gpu({ g, w, h }, yaw, pitch, zoom, phase);
      } catch (e) {
        gpu = null;
        document.querySelector(".globe")?.remove();
      }
    }
  }
  document.querySelector(".globe")?.remove();
  const style = getComputedStyle(document.body),
    v = (k) => style.getPropertyValue("--" + k);
  hits = [];
  g.strokeStyle = v("line");
  g.lineWidth = 0.65;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(
      w / 2,
      h / 2,
      w * (0.17 + 0.1 * i),
      h * (0.14 + 0.1 * i),
      0,
      0,
      tau,
    );
    g.stroke();
  }
  if (!nodes.length) {
    g.fillStyle = v("sub");
    g.textAlign = "center";
    g.fillText(translateText("No matching entities"), w / 2, h / 2);
    return;
  }
  const count = nodes.length;
  const coords = nodes.map((item, i) => {
    const a = (tau * i) / count - 0.9,
      z = spatial ? 0.74 * Math.cos(i * 2.38) : 0;
    let x = Math.cos(a) * (count > 1 ? 1 : 0),
      y = Math.sin(a) * (count > 1 ? 1 : 0);
    let xx = spatial ? x * Math.cos(yaw) - z * Math.sin(yaw) : x;
    let zz = spatial ? x * Math.sin(yaw) + z * Math.cos(yaw) : 0;
    let yy = spatial ? y * Math.cos(pitch) - zz * Math.sin(pitch) : y;
    const f = (4 / (4 + zz)) * zoom;
    return {
      x: w / 2 + xx * w * 0.28 * f,
      y: h / 2 + yy * h * 0.26 * f,
      r: (10 + Math.min(item.count, 7)) * f,
      item,
    };
  });
  for (const [i, j] of edges) {
    const a = coords[i],
      b = coords[j];
    g.lineWidth = 1.4;
    g.strokeStyle = [a, b].some((p) => key(p.item) === selected)
      ? v("gold")
      : v("sub");
    g.globalAlpha = 0.52;
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.stroke();
    g.globalAlpha = 1;
  }
  g.textAlign = "center";
  g.font = "550 13px Inter, sans-serif";
  for (const p of coords.sort((a, b) => a.r - b.r)) {
    const { x, y, r, item } = p;
    hits.push(p);
    const active = key(item) === selected;
    const color = v(item.type === "Chemical" ? "chem" : "dis");
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
    if (active) {
      g.strokeStyle = v("gold");
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, r + 6, 0, tau);
      g.stroke();
    }
    if (count <= 10 || active) {
      const label =
        item.text.length > 22 ? item.text.slice(0, 20) + "…" : item.text;
      const half = g.measureText(label).width / 2 + 7;
      g.fillStyle = v("ink");
      g.fillText(label, Math.min(w - half, Math.max(half, x)), y + r + 23);
    }
  }
}
function pick(e) {
  const rect = $("network").getBoundingClientRect();
  const p = hits
    .slice()
    .reverse()
    .find(
      (p) =>
        Math.hypot(e.clientX - rect.left - p.x, e.clientY - rect.top - p.y) <
        p.r + 9,
    );
  if (p) inspect(key(p.item) === selected ? "" : key(p.item));
}
