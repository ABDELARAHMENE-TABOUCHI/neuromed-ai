// Deferred, self-contained WebGL atlas. Canvas projection remains usable on low-end devices.
async function unpack(key) {
  const bytes = Uint8Array.from(atob($("asset-" + key).textContent), (x) =>
    x.charCodeAt(0),
  );
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}
let gpu = null,
  attempted = false;
async function loadAtlas() {
  if (
    attempted ||
    !window.WebGL2RenderingContext ||
    !window.DecompressionStream
  )
    return;
  attempted = true;
  const output = document.createElement("canvas");
  const gl = output.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) return;
  try {
    const url = URL.createObjectURL(
      new Blob([await unpack("three")], { type: "text/javascript" }),
    );
    const T = await import(url);
    URL.revokeObjectURL(url);
    gpu = makeAtlas(T, gl, output);
    output.addEventListener("webglcontextlost", () => {
      gpu = null;
      output.remove();
      graphScene?.refresh();
    });
    graphScene?.refresh();
  } catch (e) {
    console.warn("Canvas fallback", e.message);
  }
}
function makeAtlas(T, gl, canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: true,
  });
  canvas.className = "globe";
  canvas.setAttribute("aria-hidden", "true");
  const world = new T.Scene(),
    cluster = new T.Group(),
    camera = new T.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.z = 7;
  const lamp = new T.DirectionalLight(0xffffff, 3.4);
  lamp.position.set(-3, 5, 4);
  world.add(cluster, lamp, new T.HemisphereLight(0xf3ffff, 0x395b82, 1.9));
  const ball = new T.SphereGeometry(1, 26, 20),
    aura = document.createElement("canvas");
  aura.width = aura.height = 96;
  const ctx = aura.getContext("2d"),
    grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  grad.addColorStop(0, "#fff");
  grad.addColorStop(0.34, "#ffffff68");
  grad.addColorStop(1, "#ffffff00");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);
  const texture = new T.CanvasTexture(aura),
    palette = [0x16e8a0, 0xff814e, 0xffbf49];
  const surfaces = palette.map(
    (c) =>
      new T.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.19,
        metalness: 0.28,
        roughness: 0.24,
      }),
  );
  const halos = palette.map(
    (c) =>
      new T.SpriteMaterial({
        color: c,
        map: texture,
        transparent: true,
        depthWrite: false,
        opacity: 0.58,
      }),
  );
  const lineMat = new T.LineBasicMaterial({
    transparent: true,
    opacity: 0.64,
    vertexColors: true,
  });
  const travelMat = new T.PointsMaterial({
    size: 0.095,
    color: 0xffd18c,
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  let last,
    themeName,
    lines,
    pulses,
    balls = [],
    zoomTarget = 1;
  const focus = new T.Vector3(),
    origin = new T.Vector3();
  function reset() {
    cluster.clear();
    lines?.geometry.dispose();
    pulses?.geometry.dispose();
    last = nodes;
    themeName = mode();
    balls = nodes.map((item, i) => {
      const mesh = new T.Mesh(ball, surfaces[0]),
        ring = new T.Sprite(halos[0]);
      mesh.add(ring);
      ring.scale.setScalar(5.8);
      const a = i * 2.39996,
        y = nodes.length === 1 ? 0 : 1 - (2 * (i + 0.5)) / nodes.length,
        d = Math.sqrt(1 - y * y);
      if (nodes.length > 1)
        mesh.position.set(
          Math.cos(a) * d * 1.88,
          y * 1.78,
          Math.sin(a) * d * 1.55,
        );
      cluster.add(mesh);
      return mesh;
    });
    const geom = new T.BufferGeometry().setFromPoints(
      edges.flatMap((pair) => pair.map((i) => balls[i].position)),
    );
    geom.setAttribute(
      "color",
      new T.Float32BufferAttribute(new Float32Array(edges.length * 6), 3),
    );
    lines = new T.LineSegments(geom, lineMat);
    const geom2 = new T.BufferGeometry();
    geom2.setAttribute(
      "position",
      new T.Float32BufferAttribute(new Float32Array(edges.length * 3), 3),
    );
    pulses = new T.Points(geom2, travelMat);
    pulses.frustumCulled = false;
    cluster.add(lines, pulses);
  }
  let size = "";
  return function ({ w, h, g }, yaw, pitch, zoom, t) {
    const panel = $("network").parentElement;
    if (canvas.parentElement !== panel) panel.prepend(canvas);
    if (size !== w + ":" + h) {
      size = w + ":" + h;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    if (last !== nodes || themeName !== mode()) reset();
    const chosen = nodes.findIndex((n) => key(n) === selected);
    cluster.rotation.set(pitch, yaw, 0);
    focus.lerp(
      chosen < 0 ? origin : balls[chosen].position,
      motion.matches ? 1 : 0.15,
    );
    cluster.scale.setScalar(Math.min(1.08, camera.aspect * 0.96) * zoom);
    cluster.position
      .copy(focus)
      .applyQuaternion(cluster.quaternion)
      .multiplyScalar(-cluster.scale.x * 0.68);
    zoomTarget +=
      ((chosen < 0 ? 1 : 1.24) - zoomTarget) * (motion.matches ? 1 : 0.16);
    camera.zoom = zoomTarget;
    camera.updateProjectionMatrix();
    balls.forEach((m, i) => {
      const item = nodes[i],
        index = i === chosen ? 2 : Number(item.type === "Disease");
      m.material = surfaces[index];
      m.children[0].material = halos[index];
      m.scale.setScalar(
        0.16 + Math.min(item.count, 6) * 0.013 + (i === chosen ? 0.089 : 0),
      );
    });
    const rgb = lines.geometry.attributes.color,
      pts = pulses.geometry.attributes.position;
    edges.forEach(([a, b], i) => {
      const c = new T.Color(
        a === chosen || b === chosen
          ? 0xffbd60
          : mode() === "light"
            ? 0x3d887f
            : 0x53d6b1,
      );
      rgb.setXYZ(2 * i, c.r, c.g, c.b);
      rgb.setXYZ(2 * i + 1, c.r, c.g, c.b);
      const p = balls[a].position
        .clone()
        .lerp(balls[b].position, (t + i * 0.347) % 1);
      pts.setXYZ(i, p.x, p.y, p.z);
    });
    rgb.needsUpdate = pts.needsUpdate = true;
    renderer.render(world, camera);
    hits = balls
      .map((m, i) => {
        const pos = m.getWorldPosition(new T.Vector3()).project(camera);
        return {
          x: ((pos.x + 1) * w) / 2,
          y: ((1 - pos.y) * h) / 2,
          item: nodes[i],
          r: Math.max(12, m.scale.x * h * 0.22 * cluster.scale.x),
          depth: pos.z,
        };
      })
      .sort((a, b) => b.depth - a.depth);
    g.textAlign = "center";
    g.font = "600 12px Inter, sans-serif";
    const rects = [];
    for (const p of hits
      .slice()
      .sort(
        (a, b) =>
          Number(key(b.item) === selected) - Number(key(a.item) === selected),
      )) {
      let name = p.item.text;
      if (name.length > 22) name = name.slice(0, 20) + "…";
      const hw = g.measureText(name).width / 2 + 8,
        x = Math.max(hw, Math.min(w - hw, p.x)),
        y = p.y + p.r + 18;
      if (
        y > h ||
        y < 8 ||
        rects.some(
          (q) => Math.abs(q.x - x) < q.hw + hw && Math.abs(q.y - y) < 24,
        )
      )
        continue;
      rects.push({ x, y, hw });
      g.fillStyle = mode() === "light" ? "#fffdf2ed" : "#031a15e8";
      g.fillRect(x - hw, y - 14, hw * 2, 22);
      g.fillStyle = mode() === "light" ? "#00271f" : "#e1fff8";
      g.fillText(name, x, y + 1);
    }
  };
}
function refreshFocus() {
  const start = performance.now(),
    view = graphScene;
  function frame() {
    if (!view || view !== graphScene) return;
    view.refresh();
    if (performance.now() - start < 550 && !motion.matches && !view.playing)
      requestAnimationFrame(frame);
  }
  frame();
}
// The molecule switch transforms between illustrative carbon skeletons, independent of inference.
const original = [atoms.slice(), bonds.slice()];
function ringShape(withOH) {
  const pts = [],
    links = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6;
    pts.push({ x: 1.18 * Math.cos(a), y: 1.18 * Math.sin(a), z: 0, type: "C" });
    links.push([i, (i + 1) % 6, 1 + (i % 2)]);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6,
      special = withOH && i === 0;
    pts.push({
      x: 2.11 * Math.cos(a),
      y: 2.11 * Math.sin(a),
      z: 0,
      type: special ? "O" : "H",
    });
    links.push([i, i + 6, 1]);
  }
  if (withOH) {
    pts.push({ x: 2.53, y: -0.61, z: 0.08, type: "H" });
    links.push([6, 12, 1]);
  }
  return [pts, links];
}
const structures = [original, ringShape(true), ringShape(false)];
let substance = 0,
  assemblyStart = performance.now(),
  aimX = 0,
  aimY = 0;
function labelCompound() {
  $("compound").innerHTML =
    `<span>0${substance + 1} / 03</span> ${["Aspirin", "Phenol", "Benzene"][substance]} <b>→</b>`;
}
$("compound").onclick = () => {
  substance = (substance + 1) % 3;
  const [a, b] = structures[substance];
  atoms.splice(0, atoms.length, ...a);
  bonds.splice(0, bonds.length, ...b);
  assemblyStart = performance.now();
  labelCompound();
  scene.reset();
};
labelCompound();
$("molecule").addEventListener("pointermove", (e) => {
  if (
    motion.matches ||
    e.buttons ||
    !scene.playing ||
    e.pointerType !== "mouse"
  )
    return;
  const r = e.target.getBoundingClientRect();
  aimX = (e.clientX - r.left) / r.width - 0.5;
  aimY = (e.clientY - r.top) / r.height - 0.5;
});
$("molecule").addEventListener("pointerleave", () => {
  aimX = aimY = 0;
});
function assembly(g, w, h, t) {
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(129,255,207,${0.18 + 0.14 * Math.sin(t + i)})`;
    const s = 1 + (i % 3);
    g.beginPath();
    g.arc(
      w * ((i * 0.618 + 1 + 0.018 * Math.sin(i + t)) % 1),
      h * ((0.373 * i + 1 + 0.028 * Math.cos(i + 2 * t)) % 1),
      s * 0.62,
      0,
      tau,
    );
    g.fill();
  }
  return motion.matches || !scene.playing
    ? 1
    : Math.min(1, (performance.now() - assemblyStart) / 950);
}
