// Take the README pictures of the Løv AS site: one headless Chrome, one tab, pages in series, closed at the end.
// node docs/shoot.mjs <out dir> <base url> <profile dir> [phone]
// <base url> serves site/, for example http://127.0.0.1:8765 from `python3 -m http.server 8765 --bind 127.0.0.1` run in site/.
// <profile dir> is an empty folder for Chrome to keep its profile in. `phone` takes only the phone pictures.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const [, , out, base, profile, only] = process.argv;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ["--headless=new", "--remote-debugging-port=9333", "--user-data-dir=" + profile, "--no-first-run", "--hide-scrollbars", "--window-size=1440,900", "about:blank"], { stdio: "ignore" });
try {
  let target;
  for (let i = 0; i < 60 && !target; i++) { try { target = (await (await fetch("http://127.0.0.1:9333/json")).json()).find(t => t.type === "page"); } catch (e) {} if (!target) await sleep(250); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => { ws.onopen = r; });
  let id = 0; const waiting = new Map();
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; waiting.set(i, d => d.error ? rej(new Error(method + ": " + d.error.message)) : res(d.result)); ws.send(JSON.stringify({ id: i, method, params })); });
  const run = async body => {
    const r = await send("Runtime.evaluate", { expression: `(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), o = window.__org, $ = id => document.getElementById(id); ${body} })()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 600));
    return r.result.value;
  };
  const view = async (width, height, deviceScaleFactor, mobile) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile });
    await send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
  };
  const go = async (path, ms) => { await send("Page.navigate", { url: base + path }); await sleep(ms); };
  // Headless Chrome rests its pointer in a corner, and a ball there counts as pointed at: move the pointer until it points at nothing.
  let desk = true;
  const calm = async () => {
    if (!desk || !(await run(`return !!(o && o.state && o.state.hover);`))) return;
    for (const [x, y] of [[720, 60], [60, 450], [1380, 450], [300, 120], [1140, 120], [300, 700], [1140, 700], [720, 250]]) {
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y }); await sleep(600);
      if (!(await run(`return !!o.state.hover;`))) return;
    }
    throw new Error("the pointer is on a ball everywhere");
  };
  const shot = async name => { await calm(); writeFileSync(out + "/" + name, Buffer.from((await send("Page.captureScreenshot", { format: "jpeg", quality: 86 })).data, "base64")); console.log(name); };
  const wink = `const a = document.querySelector("a.quiet").getAnimations().find(x => x.animationName === "wink"); a.pause(); a.currentTime = 3100;`; // the Org link in the middle of a wink
  const choose = name => `o.setFocus(o.nodes.find(n => n.name === ${JSON.stringify(name)})); await wait(5000); return o.state.focus;`;
  // A stand-in for a visitor's picture: a grey head and shoulders, taller than wide.
  const sitter = `const cv = document.createElement("canvas"); cv.width = 600; cv.height = 800; const g = cv.getContext("2d");
    const sky = g.createLinearGradient(0, 0, 0, 800); sky.addColorStop(0, "#8a8a8a"); sky.addColorStop(1, "#3a3a3a"); g.fillStyle = sky; g.fillRect(0, 0, 600, 800);
    g.fillStyle = "#e4e4e4"; g.beginPath(); g.arc(300, 330, 120, 0, 7); g.fill(); g.beginPath(); g.ellipse(300, 760, 230, 260, 0, 0, 7); g.fill();
    const blob = await new Promise(r => cv.toBlob(r, "image/png"));`;
  await send("Page.enable");

  const titles = [["Gruvedirektør", "org-gruvedirektor"], ["Gruvesjef", "org-gruvesjef"], ["Sjef for sjeldne jordarter", "org-sjeldne-jordarter"], ["Teknologidirektør (CTO)", "org-teknologidirektor"],
    ["Chief AI Officer (CAIO)", "org-chief-ai-officer"], ["Utviklingssjef", "org-utviklingssjef"], ["Sjeføkonom", "org-sjefokonom"], ["People and Operations", "org-people-and-operations"],
    ["Oldermann", "org-oldermann"], ["Hoffmarskalk", "org-hoffmarskalk"], ["Rector magnificus", "org-rector-magnificus"], ["Sportssjef", "org-sportssjef"],
    ["Innovasjonsdirektør (CINO)", "org-innovasjonsdirektor"], ["Investeringsdirektør (CIO)", "org-investeringsdirektor"], ["Eiendomsdirektør", "org-eiendomsdirektor"], ["Arrangementsdirektør (CEvO)", "org-arrangementsdirektor"]];

  await view(1440, 900, 2, false);
  {
    if (only !== "phone") {
    await go("/index.html", 3000); await run(wink); await sleep(300); await shot("forside.jpg");
    await go("/org.html", 8000); await shot("org-oversikt.jpg");
    for (const [name, file] of titles) { const got = await run(choose(name)); if (got !== name && !String(got).startsWith(name)) throw new Error("not chosen: " + name + " / " + got); await shot(file + ".jpg"); }
    await go("/org-2d.html", 7000); await shot("org-2d.jpg");
    }

    desk = false;
    await view(390, 844, 3, true);
    await go("/index.html", 3000); await run(wink); await sleep(300); await shot("forside-mobil.jpg");
    await go("/org.html", 8000); console.log("coarse", await run(`return matchMedia("(pointer: coarse)").matches;`)); await shot("org-mobil.jpg");
    await run(choose("Sologründer")); await shot("org-mobil-valgt.jpg");
    await run(`$("seek").click(); await wait(200); const a = $("find").querySelector("input"); a.value = "sjef"; a.dispatchEvent(new Event("input", { bubbles: true })); await wait(400);`); await shot("org-mobil-sok.jpg");
    await run(`$("see").click(); await wait(400);`); await shot("org-mobil-bildeboks.jpg");
    console.log("picture gave", await run(`${sitter} await o.visualise(blob); await wait(4200); return o.state.focus + " | " + $("tip").lastChild.textContent;`)); await shot("org-mobil-visualiser.jpg");
    // Cropped: zoomed in on the head and moved up a little, the way a finger would.
    await run(`const f = $("face"); f.setPointerCapture = () => {}; f.dispatchEvent(new WheelEvent("wheel", { deltaY: -105, bubbles: true, cancelable: true }));
      const r = f.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, ev = (t, dy) => f.dispatchEvent(new PointerEvent(t, { pointerId: 1, clientX: x, clientY: y + dy, bubbles: true, pointerType: "touch" }));
      ev("pointerdown", 0); ev("pointermove", 22); ev("pointerup", 22); await wait(500);`); await shot("org-mobil-beskaret.jpg");
    const share = await run(`const n = o.nodes.find(n => n.id === o.state.focus); return o.snapshot(n).toDataURL("image/jpeg", 0.86);`);
    writeFileSync(out + "/org-delebilde.jpg", Buffer.from(share.split(",")[1], "base64")); console.log("org-delebilde.jpg");
  }
  ws.close();
} finally { chrome.kill(); }
