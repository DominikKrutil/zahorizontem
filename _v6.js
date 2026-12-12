const fs = require("fs");
const http = require("http");
const { spawn } = require("child_process");
function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (r) => { let d = ""; r.on("data", (c) => (d += c)); r.on("end", () => resolve(d)); }).on("error", reject);
  });
}
(async () => {
  const chrome = "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe";
  const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--remote-debugging-port=9248", "about:blank"], { stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 900));
  const list = JSON.parse(await get("http://127.0.0.1:9248/json/list"));
  const page = list.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  ws.onmessage = (ev) => { const msg = JSON.parse(ev.data); if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(JSON.stringify(msg.error))) : p.resolve(msg.result); } };
  const send = (m, p = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { resolve: res, reject: rej }); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  const evalJs = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true })).result.value;
  await new Promise((r) => (ws.onopen = r));
  await send("Page.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  const expr = `(() => {
    const b = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { t: Math.round(r.top), b: Math.round(r.bottom), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width) }; };
    const label = document.querySelector('.text-link-label');
    const range = document.createRange();
    range.selectNodeContents(label);
    const ink = range.getBoundingClientRect();
    const img = document.querySelector('.screen-photo');
    const btn = b('.btn-white');
    const r2 = b('.r2'); const r1 = b('.r1');
    const phone = b('.device');
    const l1 = b('.l1'); const l2 = b('.l2');
    const header = b('.site-header');
    const overlap = !(r2.b < btn.t || r1.t > btn.b || r2.r < btn.l || r1.l > btn.r);
    const phoneOverlap = !(l2.b < phone.t || l1.t > phone.b || l2.r < phone.l || l1.l > phone.r);
    return JSON.stringify({
      photo: img.naturalWidth + 'x' + img.naturalHeight,
      shown: Math.round(img.getBoundingClientRect().width) + 'x' + Math.round(img.getBoundingClientRect().height),
      line: Math.round(label.getBoundingClientRect().width), ink: Math.round(ink.width),
      gapTop: l1.t - header.b, gapAbove: phone.t - l2.b, gapBelow: r1.t - phone.b, gapBtn: btn.t - r2.b,
      btnT: btn.t, overlap, phoneOverlap, head: l1.t < header.b, cta: btn.b < innerHeight,
      scale: getComputedStyle(document.querySelector('.device')).transform
    });
  })()`;
  for (const [w, h] of [[1440, 900], [390, 844], [390, 700], [320, 568]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 3, mobile: w < 700 });
    await send("Page.navigate", { url: "http://127.0.0.1:4189/?v=" + w });
    await new Promise((r) => setTimeout(r, 900));
    console.log(w + "x" + h, await evalJs(expr));
  }
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await send("Page.navigate", { url: "http://127.0.0.1:4189/?shot" });
  await new Promise((r) => setTimeout(r, 1000));
  const dev = JSON.parse(await evalJs(`JSON.stringify(document.querySelector('.phone-float').getBoundingClientRect())`));
  const s = await send("Page.captureScreenshot", { format: "png", clip: { x: Math.max(0, dev.x - 24), y: Math.max(0, dev.y - 4), width: dev.width + 48, height: dev.height + 70, scale: 1 } });
  fs.writeFileSync("C:/Users/Admin/Desktop/Za Horizontem/_phone.png", Buffer.from(s.data, "base64"));
  const link = JSON.parse(await evalJs(`JSON.stringify(document.querySelector('.text-link').getBoundingClientRect())`));
  const s2 = await send("Page.captureScreenshot", { format: "png", clip: { x: Math.max(0, link.x - 4), y: Math.max(0, link.y - 4), width: link.width + 12, height: link.height + 12, scale: 1 } });
  fs.writeFileSync("C:/Users/Admin/Desktop/Za Horizontem/_link.png", Buffer.from(s2.data, "base64"));
  ws.close();
  proc.kill();
})().catch((e) => { console.error(e); process.exit(1); });
