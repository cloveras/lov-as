
(() => {
  const tip = document.getElementById("tip"), stage = document.getElementById("stage");
  if (!window.G3) { location.replace("org-2d.html"); return; }
  const { ForceGraph3D, UnrealBloomPass, THREE, forceX, forceY, forceZ, forceCollide } = G3;
  // A device that asks for reduced motion gets a still chart, and a link in the footer that turns motion on in this browser.
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let wants = false;
  try { wants = localStorage.lovMotion === "1"; } catch (e) {} // ponytail: no storage (private mode), no switch
  const reduce = still && !wants;
  // org.html?debug prints what the page is doing in the corner, for a device that cannot be inspected.
  const dbg = location.search.includes("debug") && document.body.appendChild(Object.assign(document.createElement("pre"),
    { style: "position:fixed;top:8px;left:8px;right:8px;z-index:9;margin:0;font:11px/1.4 monospace;color:#fff;background:rgba(0,0,0,.6);pointer-events:none;white-space:pre-wrap" }));
  let err = "";
  if (dbg) addEventListener("error", e => { err = "\nERR " + e.message + " @" + e.lineno; dbg.textContent += err; });
  const coarse = matchMedia("(pointer: coarse)").matches;

  // ---- Build nodes and links from the text above ----
  const nodes = [], links = [], byTitle = new Map(), stack = [], seen = new Set();
  const key = (a, b) => a.id < b.id ? a.id + "|" + b.id : b.id + "|" + a.id;
  function link(a, b, dotted) {
    if (a === b || seen.has(key(a, b))) return null;
    seen.add(key(a, b));
    const l = { source: a.id, target: b.id, dotted };
    links.push(l);
    a.deg++; b.deg++; a.near.add(b); b.near.add(a);
    return l;
  }
  for (const line of ORG.split("\n")) {
    if (!line.trim()) continue;
    const depth = line.search(/\S/) / 2, name = line.trim(), again = byTitle.has(name);
    if (again && !SEVERAL.has(name)) throw new Error("Duplicate title: " + name);
    const id = again ? name + " #" + nodes.length : name; // the id is unique, the name is what is shown
    // b = brightness now, glow = a flash that decays; up = the link to the boss
    const n = { id, name, deg: 0, boss: depth ? stack[depth - 1] : null, kids: [], near: new Set(), up: null, b: 0, glow: 0 };
    if (depth && !n.boss) throw new Error("Bad indent at: " + id);
    if (!again) byTitle.set(name, n);
    nodes.push(n);
    stack.length = depth; stack[depth] = n;
    if (n.boss) { n.up = link(n.boss, n, false); n.boss.kids.push(n); }
  }
  const get = t => { const n = byTitle.get(t); if (!n) throw new Error("Unknown title: " + t); return n; };
  const root = nodes[0];

  // Seeded random numbers (mulberry32), so the dotted lines are the same on every visit.
  let seed = 938636087;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const anyone = () => nodes[Math.floor(rnd() * nodes.length)];
  DOTTED_PAIRS.forEach(([a, b]) => link(get(a), get(b), true));
  Object.entries(DOTTED_HUBS).forEach(([t, count]) => { const hub = get(t); for (let i = 0; i < count; i++) link(hub, anyone(), true); });
  for (let i = 0; i < RANDOM_DOTTED; i++) link(anyone(), anyone(), true);
  const BIG = innerWidth < 500 ? 1.3 : 1; // a phone shows the cloud from further away, so the balls are larger there
  nodes.forEach(n => {
    n.r = (1.5 + Math.sqrt(n.deg) * 1.05) * BIG;
    n.base = 0.1 + (Math.min(n.deg, 24) / 24) ** 0.6 * 0.75; // resting brightness: the well connected shine
  });
  root.base = 0.9;

  // ---- Scene ----
  let W = innerWidth - 24, H = innerHeight - 24, sink = 0; // sink: how far below the middle the chosen title is drawn, in pixels
  let finger = coarse, hover = null, focus = null, lit = null, path = new Set(); // lit = the titles kept bright while one is hovered or chosen
  let under = null, moved = -1e9; // under = the title the library finds under the pointer; moved = when the mouse last moved
  const centre = () => hover || focus;
  const linkLit = l => path.has(l) || (centre() && (l.source === centre() || l.target === centre()));
  const BALL = new THREE.SphereGeometry(1, 20, 14), HIT = new THREE.SphereGeometry(1, 8, 6);
  const UNSEEN = new THREE.MeshBasicMaterial({ visible: false }); // never drawn, still hit by the pointer: 1176 fewer things to draw in every frame

  let Graph;
  try {
    Graph = new ForceGraph3D(stage, { controlType: "trackball", rendererConfig: { antialias: false, alpha: false, // the scene is drawn through the glow pass, which the smoothing never reached: it only cost memory and a pass over every pixel
      powerPreference: "high-performance" } });
  } catch (e) { location.replace("org-2d.html"); return; } // no WebGL: the flat chart still works
  Graph.width(W).height(H).backgroundColor("#000000").showNavInfo(false)
    .nodeLabel(() => "")
    .nodeThreeObject(n => {
      const ball = new THREE.Mesh(BALL, new THREE.MeshBasicMaterial({ color: 0x000000 }));
      ball.scale.setScalar(n.r);
      n.mat = ball.material; n.ball = ball;
      // An unseen, larger ball around the small ones, so they can be hit with a pointer or a finger.
      const hit = new THREE.Mesh(HIT, UNSEEN);
      hit.scale.setScalar(Math.max(coarse ? 9 : 6, n.r + 2) / n.r);
      ball.add(hit);
      return ball;
    })
    .linkColor(l => lit ? (linkLit(l) ? "#ffffff" : "#141414") : l.dotted ? "#424242" : "#8c8c8c")
    .linkOpacity(0.5)
    .linkWidth(l => path.has(l) ? 0.8 : 0)
    // One ball stands model for every pulse. Left to itself the library makes a geometry and a material for each pulse and never frees them:
    // some 70 a second, which the browser then clears out in lumps, and the turning stops for a moment each time.
    .linkDirectionalParticleSpeed(16.7 / 1100).linkDirectionalParticleThreeObject(new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })))
    // A title is pointed at only when the mouse moved onto it. As the cloud turns, titles drift in under a mouse that lies still:
    // those are left alone, or the turning would brake every other second. And a title that is held stays held when another passes in front.
    .onNodeHover(n => {
      under = n || null;
      if (finger || !under) hover = null; else if (performance.now() - moved < 300) hover = under; else return;
      relight();
    })
    .onNodeClick(n => setFocus(n === focus ? null : n))
    .onBackgroundClick(() => setFocus(null))
    .onNodeDrag(() => { touched(); })
    .onNodeDragEnd(n => { n.fx = n.fy = n.fz = undefined; rest(); })
    .cooldownTime(reduce ? 0 : 25000).warmupTicks(reduce ? 300 : 0)
    .d3AlphaMin(0.001); // the layout is at rest after some 300 steps; working it for the full 25 seconds cost one frame in three on a 120 Hz screen

  // Forces. Gravity is weaker across than down on a wide window and the other way on a tall one,
  // so the cloud becomes a disc on a laptop and a column on a phone. It turns around the upright axis either way.
  const ASPECT = W / H, G = 0.05;
  Graph.d3Force("link").distance(l => l.dotted ? 120 : 34).strength(l => l.dotted ? 0.02 : 0.5);
  Graph.d3Force("charge").strength(d => -(45 + Math.min(d.deg, 30) * 6)).distanceMax(480);
  Graph.d3Force("collide", forceCollide(d => d.r + 3));
  const FLAT = ASPECT > 1 ? [0.5, 1.3] : [0.9, 2];
  Graph.d3Force("x", forceX(0).strength(G / ASPECT ** FLAT[0]));
  Graph.d3Force("z", forceZ(0).strength(G / ASPECT ** FLAT[0]));
  Graph.d3Force("y", forceY(0).strength(G * ASPECT ** FLAT[1]));
  Graph.graphData({ nodes, links });

  const BLOOM = innerWidth < 500 ? 0.4 : 0.7; // the glow is wider on a small screen, so it gets less strength there
  const scene = Graph.scene(), cam = Graph.camera(), controls = Graph.controls(), Quat = cam.quaternion.constructor; // the bundle's THREE has no Quaternion of its own
  scene.fog = new THREE.FogExp2(0x000000, 0.001);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), BLOOM, 0.5, 0);
  Graph.postProcessingComposer().addPass(bloom);

  // Dust: faint points far out, so the depth shows when the cloud turns.
  const dustAt = [];
  for (let i = 0; i < 1600; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * 6.2832, d = 500 + Math.cbrt(Math.random()) * 1500, s = Math.sqrt(1 - u * u);
    dustAt.push(d * s * Math.cos(a), d * u, d * s * Math.sin(a));
  }
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(dustAt, 3)),
    new THREE.PointsMaterial({ color: 0x8a8a8a, size: 1.2 * Math.min(devicePixelRatio || 1, 2), sizeAttenuation: false, transparent: true, opacity: 0.28, depthWrite: false, fog: false }));
  dust.raycast = () => {}; // the pointer is looked for among the balls only: not in the dust, and not along the lines (see the frame loop)
  scene.add(dust);

  // ---- Camera: turns slowly by itself, and keeps the whole cloud in view until the visitor takes over ----
  // Trackball: the cloud can be rolled any way, over the top and on, as far as the visitor likes. "Up" rolls along with it,
  // and the page's own turning and nodding go around that up, so they keep making sense after a roll.
  controls.rotateSpeed = 3; controls.dynamicDampingFactor = 0.12; // a drag across the screen is about a half turn; let go and it glides to rest
  controls.keys = ["", "", ""]; // no keys switch the drag to zoom or pan: letters are typed in the search box
  controls.minDistance = 30; controls.maxDistance = 3200;
  const TILT = ASPECT > 1 ? 0.5 : 0.14; // radians above the disc's plane
  Graph.cameraPosition({ x: 0, y: 220 * Math.sin(TILT), z: 220 * Math.cos(TILT) }, { x: 0, y: 0, z: 0 });
  let busy = false, autoFit = true, flightEnds = 0, restTimer = 0, homeR = 800; // homeR = the distance that last held the whole cloud
  const hint = document.getElementById("hint");
  function touched() { busy = true; autoFit = false; flight = null; clearTimeout(restTimer); hint.style.display = "none"; }
  function rest() { clearTimeout(restTimer); restTimer = setTimeout(() => { busy = false; }, 3500); }
  controls.addEventListener("start", touched);
  // A finger leaves no pointer behind, but the library keeps the spot it last touched as hovered.
  // That title would stay lit and the turning would stay off for good, so a touch never counts as hovering.
  stage.addEventListener("pointerdown", e => { closeFind(); closePicture(); finger = e.pointerType === "touch"; if (finger && hover) { hover = null; relight(); } }, true);
  stage.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    finger = false; moved = performance.now();
    if (hover !== under) { hover = under; relight(); } // the mouse moved while a title lay under it: now it is pointed at
  }, true);
  controls.addEventListener("end", rest);

  // ---- Light: what is lit, pulses along the lines, a decree from the top ----
  function relight() {
    const c = centre();
    lit = null; path = new Set();
    if (c) { lit = new Set(c.near); lit.add(c); }
    if (focus) for (let n = focus; n.boss; n = n.boss) { path.add(n.up); lit.add(n); lit.add(n.boss); }
    Graph.linkColor(Graph.linkColor()).linkWidth(Graph.linkWidth());
    stage.style.cursor = hover ? "pointer" : "";
    showTip();
  }
  // A pulse takes TRAVEL ms to cross a line. The library moves pulses per frame, so the frame loop below sets the speed from the screen's own rate.
  const TRAVEL = 1100, popping = new Set();
  let flying = 0, decreed = 0; // for ?debug: pulses on their way, and when the last decree set off
  function pulse(n, flash) {
    if (!n.up || document.hidden) return;
    Graph.emitParticle(n.up); flying++;
    setTimeout(() => { flying--; n.glow = Math.max(n.glow, flash); }, TRAVEL);
  }
  // A word from `from` travels down through everyone below, one level at a time.
  function decree(from) {
    decreed = performance.now();
    from.glow = 1.4;
    (function down(n, level) {
      n.kids.forEach(k => { setTimeout(() => pulse(k, 0.9), level * TRAVEL); down(k, level + 1); });
    })(from, 0);
  }
  if (!reduce) {
    setInterval(() => { if (!lit) pulse(anyone(), 0.3); }, 140);
    // Now and then one of the best connected titles pops: it swells and flashes, then settles. Not while a title is chosen.
    const hubs = [...nodes].sort((a, b) => b.deg - a.deg).slice(0, 60);
    setInterval(() => {
      const n = hubs[Math.floor(Math.random() * hubs.length)];
      if (focus || document.hidden || n.pop) return;
      n.pop = 1; popping.add(n); n.glow = Math.max(n.glow, 1);
    }, 450);
    setTimeout(() => { decree(root); setInterval(() => { if (!focus && !document.hidden) decree(root); }, 18000); }, 5000);
  }

  // A flight starts and ends at rest. The library's own starts at full speed, so the page moves the camera itself; with reduced motion it jumps.
  let flight = null;
  // upright: the flight also turns "up" back to the world's up, and swings round the target instead of cutting through the cloud.
  function fly(to, at, upright) {
    if (reduce) { if (upright) cam.up.set(0, 1, 0); Graph.cameraPosition(to, at, 0); return; }
    flight = { from: cam.position.clone(), to: new THREE.Vector3(to.x, to.y, to.z), sees: controls.target.clone(), willSee: new THREE.Vector3(at.x, at.y, at.z), t0: performance.now() };
    if (upright) {
      const a = flight.from.clone().sub(flight.sees), b = flight.to.clone().sub(flight.willSee);
      Object.assign(flight, { up: cam.up.clone().normalize(), right: new Quat().setFromUnitVectors(cam.up.clone().normalize(), new THREE.Vector3(0, 1, 0)), dir: a.clone().normalize(), turn: new Quat().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()), r0: a.length(), r1: b.length() });
    }
  }
  // Statistics (stats.js): which title is chosen and how, and which is shared. The values are what the reports show. Nothing is sent if Google's script is blocked.
  const tell = (event, about) => window.gtag && gtag("event", event, about);
  function setFocus(n, how = "tittel") {
    focus = n; autoFit = false; hint.style.display = "none";
    if (n) tell("select_content", { content_type: how, content_id: n.name });
    if (n !== portrait) { portrait = null; shot = null; face.hidden = true; } // the picture belongs to the title it got
    history.replaceState(null, "", n ? "#" + linkTo(n) : location.pathname + location.search); // the address follows the choice, without adding to the back button's list
    relight();
    if (n) {
      // Fly in along the line of sight and stop where the title and those it is tied to fill the view; the camera then turns around it.
      let reach = 0;
      n.near.forEach(m => { reach = Math.max(reach, Math.hypot(m.x - n.x, m.y - n.y, m.z - n.z)); });
      const half = cam.fov * Math.PI / 360, narrow = Math.min(Math.tan(half), Math.tan(half) * W / H); // the tighter of the two view angles
      let d = Math.max(160, Math.min(700 / Math.min(1, W / H), reach * 0.75 / narrow + 40));
      if (n === portrait) d = Math.max(160, H / 2 / Math.tan(half) * 34 / (face.offsetWidth * 0.8)); // near enough that the boss and those under come clear of the picture: a link is 34 long, and lands at 1.6 times the picture's radius
      const o = cam.position.clone().sub(new THREE.Vector3(n.x, n.y, n.z)).normalize().multiplyScalar(d);
      fly({ x: n.x + o.x, y: n.y + o.y, z: n.z + o.z }, { x: n.x, y: n.y, z: n.z });
      if (!reduce) setTimeout(() => focus === n && decree(n), 700);
    } else {
      // Back out to where the whole cloud was in view, the right way up again after any roll: from the side the camera is on,
      // at the height it starts at. Then let the camera frame it again.
      const o = cam.position.clone().sub(controls.target), side = Math.hypot(o.x, o.z) > 1e-3 * o.length() ? Math.atan2(o.x, o.z) : 0;
      fly({ x: homeR * Math.cos(TILT) * Math.sin(side), y: homeR * Math.sin(TILT), z: homeR * Math.cos(TILT) * Math.cos(side) }, { x: 0, y: 0, z: 0 }, true);
      autoFit = true;
    }
    flightEnds = performance.now() + 1700;
  }
  addEventListener("keydown", e => {
    if (e.key === "Escape") { if (!closeFind() && !closePicture() && focus) setFocus(null); }
    else if (e.key === "/" && find.hidden) { e.preventDefault(); openFind(); }
  });

  // ---- Search: "Søk" in the footer, or the / key, opens a box at the top. Up to six titles match as you type, and choosing one flies there. ----
  const find = document.getElementById("find"), ask = find.querySelector("input"), hits = document.getElementById("hits");
  const plain = s => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, ""); // secretaire finds secrétaire
  const held = new Map(); // how many hold each title: a title several hold is listed with its boss
  nodes.forEach(n => { n.plain = plain(n.name); held.set(n.name, (held.get(n.name) || 0) + 1); });
  let found = [], at = 0;
  function search() {
    const q = plain(ask.value.trim());
    // Best first: a title that starts with what is typed, then one with a word that does, then the rest; the best connected first within each.
    const rank = n => { const i = n.plain.indexOf(q); return i === 0 ? 0 : /[\s(-]/.test(n.plain[i - 1]) ? 1 : 2; };
    // Several with the same title under the same boss are one line: nothing tells them apart.
    const seen = new Set(), once = n => { const k = n.name + "|" + (n.boss && n.boss.id); return !seen.has(k) && seen.add(k); };
    found = q ? nodes.filter(n => n.plain.includes(q)).sort((a, b) => rank(a) - rank(b) || b.deg - a.deg).filter(once).slice(0, 6) : [];
    at = 0;
    list();
  }
  function list() {
    hits.replaceChildren(...found.map((n, i) => {
      const hit = document.createElement("button");
      hit.type = "button"; hit.className = i === at ? "on" : "";
      hit.append(Object.assign(document.createElement("b"), { textContent: n.name }));
      if (held.get(n.name) > 1 && n.boss) hit.append(Object.assign(document.createElement("small"), { textContent: "under " + n.boss.name }));
      hit.onclick = () => pick(n);
      return hit;
    }));
    if (ask.value.trim() && !found.length) hits.append(Object.assign(document.createElement("p"), { textContent: "Ingen treff" }));
  }
  function openFind() { closePicture(); find.hidden = false; hint.style.display = "none"; ask.value = ""; search(); ask.focus(); }
  function closeFind() { if (find.hidden) return false; find.hidden = true; ask.blur(); return true; }
  function pick(n) { closeFind(); setFocus(n); }
  ask.addEventListener("input", search);
  ask.addEventListener("keydown", e => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" || !found.length) return;
    e.preventDefault();
    at = (at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length;
    list();
  });
  find.addEventListener("submit", e => { e.preventDefault(); if (found[at]) pick(found[at]); });
  document.getElementById("seek").onclick = e => { e.preventDefault(); openFind(); };

  // ---- A link to a title: org.html#direktor-fungerende. A title several hold names its boss too: #soussjef/disponent. ----
  // ponytail: several with one title under one boss share a link, and it opens the first of them
  const slug = s => plain(s).replace(/ø/g, "o").replace(/æ/g, "ae").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const linkTo = n => slug(n.name) + (held.get(n.name) > 1 && n.boss ? "/" + slug(n.boss.name) : "");
  const urlTo = n => location.origin + location.pathname + "#" + linkTo(n); // what is shared: made from the title itself, not read from the address bar
  function fromLink() {
    let a = "", b;
    try { [a, b] = decodeURIComponent(location.hash.slice(1)).split("/"); } catch (e) {} // a mangled link opens the whole chart
    return a && nodes.find(n => slug(n.name) === a && (!b || n.boss && slug(n.boss.name) === b)) || null;
  }
  addEventListener("hashchange", () => { const n = fromLink(); if (n !== focus) setFocus(n); });
  const linked = fromLink(); // the frame loop flies to it once the cloud has found its shape

  // The icon in the box of a chosen title: a phone opens its own sharing sheet, anything else gets the link on the clipboard.
  const shared = (n, method) => tell("share", { method, content_type: "tittel", content_id: n.name, item_id: n.name }); // counted when it has happened, so not for a sheet that was closed
  document.getElementById("share").onclick = async () => {
    if (portrait) return sharePicture();
    const url = urlTo(focus);
    if (coarse && navigator.share) { try { await navigator.share({ title: focus.name + " · Løv AS", url }); shared(focus, "delingsark"); } catch (e) {} return; } // a closed sheet is no error
    try { await navigator.clipboard.writeText(url); shared(focus, "lenke kopiert"); tip.lastChild.textContent = "Lenken er kopiert"; setTimeout(showTip, 1600); }
    catch (e) { prompt("Kopier lenken", url); } // no clipboard (old browser, or not https)
  };

  // ---- Visualiser: a picture from the visitor gets a title. All of it happens in this browser; the picture is never sent anywhere. ----
  const picture = document.getElementById("picture"), file = picture.querySelector("input"), face = document.getElementById("face");
  const ASK = "Velg et bilde, så finner kartet tittelen din. Bildet blir i nettleseren din og sendes ingen steder.";
  let portrait = null; // the title the picture got, for as long as the picture is shown
  let shot = null; // the picture itself and the part of it that shows: the middle of the square, and the zoom
  let hinting = 0; // the timer that ends the hint about cropping
  let sitter = null; // the title a picture is being chosen for, from the icon in its box; none when the picture is to choose
  function closePicture() { if (picture.hidden) return false; picture.hidden = true; return true; }
  document.getElementById("see").onclick = e => { e.preventDefault(); closeFind(); picture.firstChild.textContent = ASK; picture.hidden = false; hint.style.display = "none"; };
  picture.querySelector("button").onclick = () => { sitter = null; file.click(); };
  document.getElementById("portray").onclick = () => { sitter = focus; file.click(); }; // the icon in the box: a picture for the title already chosen
  file.onchange = () => { const f = file.files[0]; file.value = ""; if (f) visualise(f, sitter); }; // emptied, so the same picture can be chosen again
  // The part of the picture that shows, in grey: a square around shot.x, shot.y, the whole short side wide at zoom 1. Returns how light each of 8 by 8 cells is.
  function paint() {
    const { img, x, y, z } = shot, g = face.getContext("2d", { willReadFrequently: true }), side = Math.min(img.naturalWidth, img.naturalHeight) / z, cell = new Array(64).fill(0);
    g.fillRect(0, 0, 512, 512);
    g.drawImage(img, x - side / 2, y - side / 2, side, side, 0, 0, 512, 512);
    const px = g.getImageData(0, 0, 512, 512), d = px.data;
    for (let i = 0, at = 0; i < d.length; i += 4, at++) {
      const grey = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
      d[i] = d[i + 1] = d[i + 2] = grey;
      cell[(at >> 15) * 8 + (at >> 6 & 7)] += grey; // 8 by 8 cells of 64 by 64 points
    }
    g.putImageData(px, 0, 0);
    return cell;
  }
  // Cropping: drag the picture to move it within its circle, pinch or scroll to zoom. The square never leaves the picture.
  function crop(dx, dy, k) { // moved dx, dy points on the screen, zoomed k times
    const w = shot.img.naturalWidth, h = shot.img.naturalHeight;
    shot.z = Math.min(8, Math.max(1, shot.z * k));
    const side = Math.min(w, h) / shot.z, per = side / face.offsetWidth; // points of the picture per point on the screen
    shot.x = Math.min(w - side / 2, Math.max(side / 2, shot.x - dx * per));
    shot.y = Math.min(h - side / 2, Math.max(side / 2, shot.y - dy * per));
    paint(); // ponytail: the whole square is greyed again on every move, 262 144 points; paint once per frame if a phone stutters
    if (hinting) { clearTimeout(hinting); hinting = 0; showTip(); }
  }
  const fingers = new Map(); // the fingers (or the mouse button) on the picture, each with where it last was
  face.onpointerdown = e => { face.setPointerCapture(e.pointerId); fingers.set(e.pointerId, e); };
  face.onpointermove = e => {
    const was = fingers.get(e.pointerId), far = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    if (!was) return;
    fingers.set(e.pointerId, e);
    const other = [...fingers.values()].find(f => f !== e); // a second finger: the two zoom, and each moves the picture half its way
    crop((e.clientX - was.clientX) / (other ? 2 : 1), (e.clientY - was.clientY) / (other ? 2 : 1), other ? far(e, other) / (far(was, other) || 1) : 1);
  };
  face.onpointerup = face.onpointercancel = e => fingers.delete(e.pointerId);
  face.onwheel = e => { e.preventDefault(); crop(0, 0, Math.exp(-e.deltaY / 300)); };
  async function visualise(blob, n) {
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    try { await img.decode(); }
    catch (e) { // said where the picture was asked for: in the box at the top, or in the title's own box
      const no = "Det bildet lot seg ikke åpne. Prøv et annet.";
      if (picture.hidden) { tip.lastChild.textContent = no; setTimeout(showTip, 2500); } else picture.firstChild.textContent = no;
      return;
    } finally { URL.revokeObjectURL(img.src); }
    // To begin with, the square in the middle of the picture. The title comes from that square, however the picture is cropped afterwards.
    shot = { img, x: img.naturalWidth / 2, y: img.naturalHeight / 2, z: 1 };
    const cell = paint();
    // The title comes from the picture: each of the 64 cells is lighter or darker than the average, and that pattern picks one of the titles.
    // So the same picture always gets the same title, also after a phone has saved it anew.
    const mean = cell.reduce((a, b) => a + b) / 64;
    let h = 2166136261;
    for (const c of cell) h = Math.imul(h ^ (c > mean ? 1 : 2), 16777619);
    portrait = n || nodes[(h >>> 0) % nodes.length]; // from the icon in a title's box, the title is given
    closePicture(); face.hidden = false;
    setFocus(portrait, "bilde");
    clearTimeout(hinting); hinting = setTimeout(() => { hinting = 0; showTip(); }, 8000); // how to crop is said in the title's box, until it is done or the time is up
  }
  // One picture of it all, to share: the chart as it looks now, the portrait in the middle and the title underneath.
  function snapshot(n) {
    const gl = Graph.renderer().domElement, c = Object.assign(document.createElement("canvas"), { width: gl.width, height: gl.height }), g = c.getContext("2d");
    const k = gl.width / W, x = c.width / 2, y = c.height / 2 + sink * k, r = face.offsetWidth / 2 * k, ring = () => { g.beginPath(); g.arc(x, y, r, 0, 7); };
    Graph.postProcessingComposer().render(); // the chart's own canvas can only be read right after it is drawn
    g.drawImage(gl, 0, 0);
    g.drawImage(labels, 0, 0, c.width, c.height);
    for (const [blur, a] of [[140, 0.14], [60, 0.3], [18, 0.45]]) { g.save(); g.shadowColor = `rgba(255,255,255,${a})`; g.shadowBlur = blur * k; ring(); g.fill(); g.restore(); } // the glow, in the same layers as on the screen
    g.save(); ring(); g.clip(); g.drawImage(face, x - r, y - r, 2 * r, 2 * r); g.restore();
    g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = k; ring(); g.stroke();
    const shade = g.createLinearGradient(0, c.height - 190 * k, 0, c.height); // darker towards the bottom, so the words can be read
    shade.addColorStop(0, "rgba(0,0,0,0)"); shade.addColorStop(0.5, "rgba(0,0,0,0.8)");
    g.fillStyle = shade; g.fillRect(0, c.height - 190 * k, c.width, 190 * k);
    const write = (text, size, weight, alpha, up) => {
      g.font = weight + " " + size * k + "px" + FONT.slice(FONT.indexOf(" "));
      const fit = Math.min(1, (c.width - 48 * k) / g.measureText(text).width); // a long title is set smaller, never cut
      if (fit < 1) g.font = weight + " " + size * k * fit + "px" + FONT.slice(FONT.indexOf(" "));
      g.fillStyle = "rgba(255,255,255," + alpha + ")"; g.fillText(text, x, c.height - up * k);
    };
    const top = g.createLinearGradient(0, 0, 0, 150 * k); // darker towards the top too, for the name
    top.addColorStop(0.4, "rgba(0,0,0,0.8)"); top.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = top; g.fillRect(0, 0, c.width, 150 * k);
    // The name as on the front page: thin, with air between the letters. Set letter by letter, since older Safari has no letterSpacing on a canvas.
    const spaced = (text, size, weight, alpha, down, gap) => {
      g.font = weight + " " + size * k + "px" + FONT.slice(FONT.indexOf(" "));
      const air = gap * size * k, wide = ch => g.measureText(ch).width;
      let at = x - ([...text].reduce((w, ch) => w + wide(ch), 0) + air * (text.length - 1)) / 2;
      g.fillStyle = "rgba(255,255,255," + alpha + ")";
      for (const ch of text) { g.fillText(ch, at, down * k); at += wide(ch) + air; }
    };
    g.textAlign = "left";
    spaced("LØV AS", 22, 200, 0.92, 60, 0.5);
    spaced("PRIVAT INVESTERINGSSELSKAP", 7.5, 400, 0.5, 82, 0.34);
    g.textAlign = "center";
    write(n.name, 24, "bold", 0.92, 96);
    write((n.boss ? "Rapporterer til " + n.boss.name : "Rapporterer ikke til noen") + " · " + n.deg + (n.deg === 1 ? " forbindelse" : " forbindelser"), 13, "normal", 0.55, 70);
    write("løv.net", 10, "normal", 0.4, 30);
    return c;
  }
  async function sharePicture() {
    const n = portrait, shot = snapshot(n), name = "lov-as-" + slug(n.name) + ".jpg";
    const blob = await new Promise(done => shot.toBlob(done, "image/jpeg", 0.9)), made = new File([blob], name, { type: "image/jpeg" });
    const pack = { files: [made], title: n.name + " · Løv AS", text: n.name + " · Løv AS\n" + urlTo(n) }; // the link to the title goes in the text: a url beside files is dropped by some apps
    if (coarse && navigator.canShare && navigator.canShare(pack)) { try { await navigator.share(pack); shared(n, "bilde delt"); } catch (e) {} return; } // a closed sheet is no error
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name }); // anything else: the picture is saved as a file
    a.click(); shared(n, "bilde lagret");
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---- Tooltip ----
  let mouse = null;
  stage.addEventListener("pointermove", e => { mouse = e.pointerType === "mouse" ? e : null; placeTip(); });
  stage.addEventListener("pointerleave", () => { mouse = null; });
  function showTip() {
    const n = centre();
    tip.style.display = n ? "block" : "none";
    if (!n) return;
    tip.classList.toggle("shares", n === focus && !(hover && mouse)); // the sharing icon only in the box at the bottom, for the chosen title
    tip.firstChild.textContent = n.name;
    tip.lastChild.textContent = hinting && n === portrait ? "Dra i bildet for å flytte det. " + (coarse ? "Knip" : "Rull") + " for å zoome." : (n.boss ? "Rapporterer til " + n.boss.name : "Rapporterer ikke til noen") + " · " + n.deg + (n.deg === 1 ? " forbindelse" : " forbindelser");
    placeTip();
  }
  function placeTip() {
    const n = centre();
    if (!n) return;
    // Beside the mouse while it points at a title; otherwise (a chosen title, or a finger) at the bottom, out of the way.
    let x = (innerWidth - tip.offsetWidth) / 2, y = innerHeight - 64 - tip.offsetHeight;
    if (hover && mouse) { x = mouse.clientX + 14; y = mouse.clientY + 16; }
    tip.style.left = Math.max(16, Math.min(x, innerWidth - tip.offsetWidth - 16)) + "px";
    tip.style.top = Math.max(16, Math.min(y, innerHeight - tip.offsetHeight - 16)) + "px";
  }

  // ---- Titles: drawn flat, above the scene ----
  const labels = document.getElementById("labels"), ctx = labels.getContext("2d");
  const FONT = '11px "Helvetica Neue", Helvetica, Arial, sans-serif';
  const v = new THREE.Vector3(), w = new THREE.Vector3(), up = new THREE.Vector3();
  function drawLabels(dt = 16) {
    ctx.clearRect(0, 0, W, H);
    const px = H / (2 * Math.tan(cam.fov * Math.PI / 360)); // pixels per unit, one unit away
    const hub = W < 500 ? 17 : 9, near = 300, list = [], passers = [];
    for (const n of nodes) {
      if (n.x === undefined) continue;
      v.set(n.x, n.y, n.z);
      const dist = cam.position.distanceTo(v);
      v.project(cam);
      if (v.z > 1 || Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05) continue;
      let a, rank = n.deg;
      const was = n.passing || 0; // how visible its title was as a passer-by, last frame
      n.passing = 0;
      if (n === hover || n === focus) { a = 1; rank = 1e4; }
      else if (lit && lit.has(n)) { a = 0.9; rank = 1e3 + n.deg; }
      else if (lit) {
        // Around a chosen title the others drift past. Those in view and clear of the box at the bottom may get a faint title, below.
        if (focus && !hover && Math.abs(v.x) < 0.85 && v.y < 0.8 && v.y > (W < 500 ? -0.5 : -0.75))
          passers.push({ n, was, dist, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H - n.r * px / dist - 7 });
        continue;
      }
      // Hubs keep their title, fading with distance like the scene; anything close to the camera gets one.
      else a = Math.max(n.deg >= hub ? 0.35 + 0.6 * Math.exp(-((scene.fog.density * dist) ** 2)) : 0, Math.min(1, (near - dist) / near * 1.8));
      if (a < 0.05) continue;
      list.push({ n, a, rank, b: n.r * px / dist, x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H - n.r * px / dist - 7 });
    }
    list.sort((p, q) => q.rank - p.rank);
    const placed = [], balls = [];
    if (portrait) { const r = face.offsetWidth / 2 + 6; placed.push([W / 2 - r, H / 2 + sink - r, W / 2 + r, H / 2 + sink + r]); } // no title half hidden behind the picture
    ctx.font = FONT; ctx.textAlign = "center"; ctx.shadowColor = "#000"; ctx.shadowBlur = 6;
    for (const l of list) {
      const half = (l.n.tw ??= ctx.measureText(l.n.name).width) / 2 + 5, box = [l.x - half, l.y - 12, l.x + half, l.y + 4];
      if (l.rank >= 1e3) balls.push([l.x - l.b - 4, l.y + 3, l.x + l.b + 4, l.y + 11 + 2 * l.b]); // a lit ball: no passer's title across it
      if (placed.some(p => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) continue; // no title on top of another
      placed.push(box);
      ctx.fillStyle = "rgba(217,217,217," + l.a.toFixed(3) + ")";
      ctx.fillText(l.n.name, l.x, l.y);
    }
    // Passers-by get their title, about as faint as their balls and fading in and out as they come and go:
    // three in front of the chosen title and three behind it. A title stays while its ball is in view;
    // a free place goes to the ball nearest the camera, and no title is shown twice.
    const chosen = focus ? cam.position.distanceTo(v.set(focus.x, focus.y, focus.z)) : 0, shown = [0, 0], names = new Set();
    placed.push(...balls);
    passers.sort((p, q) => (q.was > 0.02) - (p.was > 0.02) || p.dist - q.dist);
    for (const l of passers) {
      const side = l.dist < chosen ? 0 : 1;
      if (shown[side] >= PASSERS && !l.was) continue;
      const half = (l.n.tw ??= ctx.measureText(l.n.name).width) / 2 + 5, box = [l.x - half, l.y - 12, l.x + half, l.y + 4];
      const free = !placed.some(p => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1]), wanted = free && shown[side] < PASSERS && !names.has(l.n.name);
      if (wanted) { shown[side]++; names.add(l.n.name); }
      l.n.passing = l.was + ((wanted ? (side ? 0.18 : 0.26) : 0) - l.was) * (1 - Math.exp(-dt / 350)); // those behind a little fainter, like their balls
      if (!free || l.n.passing < 0.02) { if (!free) l.n.passing = 0; continue; }
      placed.push(box);
      ctx.fillStyle = "rgba(217,217,217," + l.n.passing.toFixed(3) + ")";
      ctx.fillText(l.n.name, l.x, l.y);
    }
  }

  function resize() {
    W = innerWidth - 24; H = innerHeight - 24;
    Graph.width(W).height(H);
    controls.handleResize?.();
    if (sink) cam.setViewOffset(W, H, 0, -sink, W, H);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    labels.width = W * dpr; labels.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", resize);
  resize();

  // ---- Every frame ----
  // ROOM: the framing below counts on the worst angle of a whole turn, so most of the time the cloud is well inside it. A wide window has the most to spare.
  const ROOM = ASPECT > 1 ? 1.25 : 1.06;
  const GAIN = 1.8, NOD = 0.1, PASSERS = 3, HALF_TURN = Array.from({ length: 13 }, (_, i) => [Math.cos(i * Math.PI / 12), Math.sin(i * Math.PI / 12)]);
  let last = performance.now(), frames = 0, since = last, lean = 0, spin = 0, away = null, slide = 0, stalls = 0, longest = 0, pace = 16.7, own = 0; const late = []; // away = where the camera looked before a held title moved that point
  requestAnimationFrame(function frame(now) {
    // For ?debug: frames that came late, after the start, each with what went on then: pulses on their way (p), seconds since the last decree (d)
    // and how long this script took in the frame before (js). pace is what a frame takes on this screen.
    const began = performance.now();
    if (frames > 300) {
      if (now - last > pace * 1.6) {
        stalls++; longest = Math.max(longest, now - last);
        late.push(`${(now / 1000).toFixed(0)}s ${(now - last).toFixed(0)}ms p${flying} d${((now - decreed) / 1000).toFixed(0)} js${own.toFixed(0)}`);
        if (late.length > 8) late.shift();
      } else pace += (now - last - pace) * 0.05;
    }
    const dt = Math.min(50, now - last); last = now;
    if (++frames === 45) {
      Graph.linkDirectionalParticleSpeed((now - since) / 45 / TRAVEL);
      // The library looks for the pointer among all 1452 lines twenty times a second. No line can be pointed at, so they step aside.
      scene.traverse(o => { if (o.isLine) o.constructor.prototype.raycast = () => {}; });
    }
    if (frames === (reduce ? 3 : 160) && linked && !focus) setFocus(linked, "delt lenke"); // a link to a title: the layout moves one step per frame and is all but at rest by then (measured: 4 units left to go, on average)

    // Brightness eases towards its target; a pulse that arrives leaves a flash.
    for (const n of nodes) {
      const target = lit ? (lit.has(n) ? Math.max(n.base, 0.8) : n.base * 0.02) : n.base; // the screen shows the square root of this, roughly: 0.02 is a sixth of white for the largest ball
      n.b += (target - n.b) * (1 - Math.exp(-dt / 130));
      n.glow *= Math.exp(-dt / 420);
      // A pulse through a title outside the chosen ones is turned down with it, or the pulses light the background up again.
      // A pop behind a hovered title still shows, as a short flash of its own.
      const dimmed = lit && !lit.has(n);
      if (n.mat) n.mat.color.setScalar(n.b * GAIN + n.glow * (dimmed ? 0.05 : 1.5) + (dimmed && n.pop ? 0.3 * Math.sin(Math.PI * (1 - n.pop)) : 0));
    }

    // A pop lasts 700 ms: up fast to about 1.6 times the size, then slowly back.
    for (const n of popping) {
      n.pop = Math.max(0, n.pop - dt / 700);
      const t = 1 - n.pop;
      if (n.ball) n.ball.scale.setScalar(n.r * (1 + 1.1 * Math.sin(Math.PI * t) * (1 - t)));
      if (!n.pop) popping.delete(n);
    }

    if (flight) {
      const t = Math.min(1, (now - flight.t0) / 1600), e = t * t * (3 - 2 * t);
      controls.target.lerpVectors(flight.sees, flight.willSee, e);
      if (flight.up) {
        cam.up.copy(flight.up).applyQuaternion(new Quat().slerp(flight.right, e)); // turned, not blended: upside down blends through nothing
        cam.position.copy(flight.dir).applyQuaternion(new Quat().slerp(flight.turn, e)).multiplyScalar(flight.r0 + (flight.r1 - flight.r0) * e).add(controls.target);
      } else cam.position.lerpVectors(flight.from, flight.to, e);
      cam.lookAt(controls.target);
      if (t === 1) flight = null;
    }

    cam.updateMatrixWorld();
    // Fog follows the camera, whatever the distance: the near side is fully lit and the far side fades to a tenth.
    // GAIN on the balls and brighter lines make up for what the thicker fog takes from the middle.
    // The cap is what a close-up gets: thicker than 0.003 and the line of bosses up to the owner fades out.
    scene.fog.density = Math.min(0.003, 1.25 / cam.position.distanceTo(controls.target));
    const idle = !busy && now > flightEnds;
    // The turning speeds up and slows down gently, around the camera's up. 60 / speed = seconds per turn; negative: the near side moves to the left.
    // A title under the mouse is held still on the screen, so it can be read. With the whole cloud in view the rest keeps turning, slowly, around it;
    // closer in, the turning stops.
    const whole = cam.position.distanceTo(controls.target) > homeR * 0.7;
    spin += ((!reduce && idle ? (hover ? (whole ? -0.4 : 0) : focus ? -0.5 : -60 / 55) : 0) - spin) * (1 - Math.exp(-dt / 900));
    up.copy(cam.up).normalize();
    if (!flight && Math.abs(spin) > 0.004) {
      const turn = -2 * Math.PI * spin / 60 * dt / 1000;
      if (hover && hover.x !== undefined) {
        // Around the upright line through the held title: the camera and the point it looks at go round together, and the title stays put.
        away ??= controls.target.clone();
        w.set(hover.x, hover.y, hover.z);
        controls.target.sub(w).applyAxisAngle(up, turn).add(w);
        cam.position.sub(w).applyAxisAngle(up, turn).add(w);
      } else {
        v.copy(cam.position).sub(controls.target).applyAxisAngle(up, turn);
        cam.position.copy(controls.target).add(v);
      }
    }
    if (flight) away = null; // a flight has its own place to look at
    else if (away && !hover) {
      // Let go of: the view slides back to where it looked before the held title moved it.
      w.copy(away).sub(controls.target);
      slide = Math.min(1, slide + dt / 1500); // sets off gently, and takes its time: no faster than the turning itself
      if (w.length() < 0.5) away = null;
      else { w.multiplyScalar((1 - Math.exp(-dt / 2500)) * slide); controls.target.add(w); cam.position.add(w); }
    } else slide = 0;
    if (idle && !hover && (autoFit || !reduce)) {
      // A slow nod up and down on top of the turning, and breathing: the cloud comes a little closer and glows, then backs off and dims.
      // With reduced motion only the framing below runs.
      const breath = reduce ? 0 : Math.sin(now * 0.0013);
      v.copy(cam.position).sub(controls.target);
      let r = v.length();
      // lean = how far the nod has tipped the camera down from where it rests; it follows a slow sine, at no more than twice the sine's top speed.
      // Heights and the nod are measured along the camera's up, which is the world's up until the visitor rolls the cloud.
      const high = Math.max(-1, Math.min(1, v.dot(up) / r)), rests = Math.asin(high) + lean;
      const want = Math.max(-dt * 0.000032, Math.min(dt * 0.000032, (reduce ? 0 : NOD * Math.sin(now * 0.00016)) - lean));
      const phi = Math.acos(high), nod = Math.max(0.2, Math.min(2.94, phi + want)) - phi; // never right over or under: there "up" has no side to point to
      lean += nod;
      if (autoFit) {
        // Far enough back to hold the whole cloud at every angle of its turn and its nod, so the distance stays put while it moves:
        // each title is tried at 13 places on its half circle around the up axis (the other half mirrors it),
        // seen from the top, the middle and the bottom of the nod, and the worst one decides how much of the window is filled.
        // Then ease towards a good fill.
        const tan = Math.tan(cam.fov * Math.PI / 360);
        let fill = 0;
        for (const tip of reduce ? [0] : [-NOD, 0, NOD]) {
          const sinE = Math.sin(rests + tip), cosE = Math.cos(rests + tip);
          for (const n of nodes) {
            if (n.x === undefined) continue;
            w.set(n.x, n.y, n.z).sub(controls.target);
            const y = w.dot(up), rho = Math.sqrt(Math.max(0, w.lengthSq() - y * y));
            for (const [c, t] of HALF_TURN) {
              const d = r - rho * c * cosE - y * sinE; // how far in front of the camera
              if (d <= 0) { fill = 2; break; } // a title behind the camera: back off
              fill = Math.max(fill, rho * t / (d * tan * cam.aspect) / (0.92 * ROOM), Math.abs(y * cosE - rho * c * sinE) / (d * tan) / (0.86 * ROOM));
            }
          }
        }
        r += (r * fill * (1 + 0.006 * breath) - r) * (reduce ? 1 : 1 - Math.exp(-dt / 500)); // the breath in size is barely there; the glow carries it
        homeR = r;
      }
      if (nod) v.applyAxisAngle(w.crossVectors(up, v).normalize(), nod); // tips the camera away from up by nod
      cam.position.copy(controls.target).add(v.setLength(r));
      if (!reduce) { bloom.strength = BLOOM * (1 - 0.3 * breath); dust.rotation.y += dt * 0.000012; }
    }

    // With a picture, the chosen title is drawn a tenth of the height below the middle, so the line of bosses above it has room.
    // The view is shifted, not the camera, so the turning still goes around the title; the picture slides down with it.
    // On a wide window the whole cloud is seen from above and its near edge hangs low, so it is lifted a little to sit in the middle.
    const low = portrait ? Math.round(H * 0.1) : !focus && ASPECT > 1 ? -Math.round(H * 0.07) : 0;
    if (sink !== low) {
      sink += (low - sink) * (1 - Math.exp(-dt / 250));
      if (Math.abs(low - sink) < 0.5) sink = low;
      if (sink) cam.setViewOffset(W, H, 0, -sink, W, H); else cam.clearViewOffset();
      face.style.transform = `translate(-50%, calc(-50% + ${sink.toFixed(1)}px))`;
    }

    cam.updateMatrixWorld();
    drawLabels(dt);
    own = performance.now() - began;
    requestAnimationFrame(frame);
  });

  if (still) {
    const a = document.createElement("a");
    a.href = "#"; a.textContent = reduce ? "Slå på bevegelse" : "Slå av bevegelse";
    a.onclick = e => { e.preventDefault(); try { localStorage.lovMotion = reduce ? "1" : "0"; } catch (e) {} location.reload(); };
    document.getElementById("lang").before(a, " · "); // the language link stays last
  }
  if (dbg) {
    let seen = 0;
    setInterval(() => {
      dbg.textContent = `build 2026-12-06d  fps ${(frames - seen) * 2}\n`
        + `os-reduce ${still}  reduce ${reduce}  coarse ${coarse}  finger ${finger}  hidden ${document.hidden}\n`
        + `busy ${busy}  autoFit ${autoFit}  hover ${hover && hover.name}  focus ${focus && focus.name}\n`
        + `spin ${spin.toFixed(2)}  up ${cam.up.toArray().map(c => c.toFixed(2)).join(" ")}  r ${cam.position.length().toFixed(0)}  pops ${popping.size}\n`
        + `late ${stalls} (over ${(pace * 1.6).toFixed(0)} ms)  longest ${longest.toFixed(0)} ms  geometries ${Graph.renderer().info.memory.geometries}\n` + late.join("\n") + err;
      seen = frames;
    }, 500);
  }

  hint.textContent = coarse
    ? "Dra for å snu · Knip for å zoome · Trykk på en tittel"
    : "Dra for å snu · Rull for å zoome · Klikk på en tittel";

  // Each light is drawn once, with noise in it, and from then on only moved. A gradient this dark has some ten grey levels to go through
  // and shows them as rings; the noise blends each level into the next, and the light fades out along a curve with no edge to it.
  for (const c of document.querySelectorAll("canvas[data-peak]")) {
    const w = c.width = 960, h = c.height = 720, g = c.getContext("2d"), image = g.createImageData(w, h), px = image.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const fall = Math.cos(Math.min(1, Math.hypot((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1)) * Math.PI / 2);
      px[i] = px[i + 1] = px[i + 2] = 255;
      px[i + 3] = c.dataset.peak * 255 * fall * fall + Math.random() - 0.5; // rounded to a whole level on the way in: up or down by chance, right on average
    }
    g.putImageData(image, 0, 0);
  }

  // The light in the panel follows the mouse while it is on the page (same as index.html).
  if (!reduce) {
    const html = document.documentElement, frame = 12;
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      html.style.setProperty("--mx", (e.clientX - frame) / (innerWidth - 2 * frame) * 100 + "%");
      html.style.setProperty("--my", (e.clientY - frame) / (innerHeight - 2 * frame) * 100 + "%");
      html.classList.add("pointer");
    });
    html.addEventListener("pointerleave", () => html.classList.remove("pointer"));
  }

  window.__org = { Graph, nodes, links, setFocus, decree, visualise, snapshot, get state() { return { autoFit, busy, hover: hover && hover.id, focus: focus && focus.id }; } }; // for the console and for tests
})();
</script>
</body>
</html>
