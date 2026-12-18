// Records a scripted walkthrough of a web page as 1920x1080 30fps H.264 with a visible cursor.
// Usage: node scripts/video-record.mjs <scenes.json> <out.mp4>
// Writes video/timeline.json: real start/end of every scene and mark, in seconds from video start.
// Capture uses the CDP screencast Playwright's recordVideo is built on, but feeds ffmpeg directly
// (30fps, high-quality JPEG frames) instead of recordVideo's fixed 25fps / 1 Mbit VP8 webm.
import { chromium } from 'playwright';
import { spawn, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const [scenesPath, outPath] = process.argv.slice(2);
if (!scenesPath || !outPath) { console.error('usage: node scripts/video-record.mjs <scenes.json> <out.mp4>'); process.exit(2); }
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const spec = JSON.parse(readFileSync(scenesPath, 'utf8'));
const W = 1920, H = 1080, FPS = 30;
// Optional spec.viewport = CSS size (e.g. 1440x810); it is rendered at W x H device pixels, so text is larger in the video.
const VW = spec.viewport?.width ?? W, VH = spec.viewport?.height ?? Math.round(VW * H / W);
const toUrl = u => /^[a-z]+:/i.test(u) ? u : pathToFileURL(resolve(dirname(resolve(scenesPath)), u)).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Runs inside every page: cursor overlay, click ripple, highlight, eased scroll.
function overlay() {
  const S = 1.6, HOT = S; // pointer drawn on a 15x21 grid with its tip at (1,1)
  const at = (x, y, s = 1) => `translate(${x - HOT}px,${y - HOT}px) scale(${s})`;
  const top = (el, z, css) => { Object.assign(el.style, { position: 'fixed', left: 0, top: 0, zIndex: z, pointerEvents: 'none' }, css); document.documentElement.append(el); return el; };
  let cur;
  const cursor = () => {
    if (cur?.isConnected) return cur;
    cur = document.createElement('div');
    cur.innerHTML = `<svg width="${15 * S}" height="${21 * S}" viewBox="0 0 15 21" style="display:block"><path d="M1 1v16.2l3.9-3.7 2.5 5.9 2.8-1.2-2.5-5.8h5.4z" fill="#141414" stroke="#fff" stroke-width="1.15" stroke-linejoin="round"/></svg>`;
    return top(cur, 2147483647, { transformOrigin: `${HOT}px ${HOT}px`, filter: 'drop-shadow(0 1.5px 2px rgba(0,0,0,.32))', willChange: 'transform' });
  };
  window.__vc = {
    place(x, y) { cursor().style.transform = at(x, y); },
    async move(x0, y0, x1, y1, ms) {
      const c = cursor(), dx = x1 - x0, dy = y1 - y0, n = 24;
      const cx = x0 + dx / 2 - dy * 0.1, cy = y0 + dy / 2 + dx * 0.1; // off-axis control point: a hand-moved mouse arcs slightly
      const frames = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { transform: at(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1) }; });
      const a = c.animate(frames, { duration: ms, easing: 'cubic-bezier(.3,.1,.15,1)', fill: 'forwards' });
      await a.ready; const s = Date.now(); await a.finished; c.style.transform = at(x1, y1); a.cancel();
      return [s, Date.now()];
    },
    async click(x, y) {
      const r = top(document.createElement('div'), 2147483646, { left: x - 20 + 'px', top: y - 20 + 'px', width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(20,20,20,.10)', boxShadow: 'inset 0 0 0 1.5px rgba(20,20,20,.28)' });
      cursor().animate([{ transform: at(x, y) }, { transform: at(x, y, .86) }, { transform: at(x, y) }], { duration: 240, easing: 'ease-out' });
      const a = r.animate([{ transform: 'scale(.35)', opacity: 1 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' });
      await a.ready; const s = Date.now(); await a.finished; r.remove();
      return [s, Date.now()];
    },
    async highlight(el, ms) {
      const b = el.getBoundingClientRect(), p = 10, rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 4;
      const h = top(document.createElement('div'), 2147483645, { left: b.left - p + 'px', top: b.top - p + 'px', width: b.width + 2 * p + 'px', height: b.height + 2 * p + 'px', borderRadius: rad + p + 'px', boxShadow: '0 0 0 2px rgba(255,255,255,.95), 0 0 0 6px rgba(255,255,255,.28), 0 0 0 100vmax rgba(14,16,20,.30)' });
      await h.animate([{ opacity: 0 }, { opacity: 1, offset: .18 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out' }).finished;
      h.remove();
    },
    // Centers `el` (or goes to scrollTop `y`) in its scroll container with an ease-in-out curve.
    scroll(el, y, box, ms) {
      const root = document.scrollingElement;
      if (!box && el) { box = el.parentElement; while (box && !(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement; }
      box ||= root;
      if (el) { const r = el.getBoundingClientRect(), f = box === root ? { top: 0, height: innerHeight } : box.getBoundingClientRect(); y = box.scrollTop + r.top - f.top - (f.height - r.height) / 2; }
      const from = box.scrollTop, d = Math.max(0, Math.min(y, box.scrollHeight - box.clientHeight)) - from;
      ms ??= Math.min(1600, Math.max(600, 400 + Math.abs(d) * 0.6));
      return new Promise(done => {
        const t0 = performance.now(), s = Date.now();
        const step = now => {
          const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
          box.scrollTo({ top: from + d * e, behavior: 'instant' });
          p < 1 ? requestAnimationFrame(step) : done([s, Date.now()]);
        };
        requestAnimationFrame(step);
      });
    },
  };
}

const tag = `--vc-recorder=${process.pid}`; // inert switch that lets us find our own Chrome processes
// Headless screencast frames are DIP-sized under emulation alone; the forced scale makes them W x H device pixels.
const browser = await chromium.launch({ channel: 'chrome', args: [tag, `--force-device-scale-factor=${W / VW}`] });
const context = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: W / VW, reducedMotion: 'no-preference' });
await context.addInitScript(overlay);
const page = await context.newPage();
let mouse = { x: VW * 0.62, y: VH * 0.72 };
page.on('domcontentloaded', () => page.evaluate(([x, y]) => window.__vc.place(x, y), [mouse.x, mouse.y]).catch(() => {}));

const loc = sel => page.locator(sel).first();
const moves = []; // [start, end] wall-clock windows (reported by the page) of continuous motion, checked for capture stalls at the end
const motion = async p => { const w = await p; if (w) moves.push(w.map(t => t / 1000)); };
async function glide(sel) {
  const l = loc(sel);
  await l.waitFor({ state: 'visible', timeout: 10000 });
  if (!await l.evaluate(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })) await motion(l.evaluate(el => window.__vc.scroll(el)));
  const b = await l.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, d = Math.hypot(x - mouse.x, y - mouse.y);
  if (d > 2) await motion(page.evaluate(a => window.__vc.move(...a), [mouse.x, mouse.y, x, y, Math.min(900, Math.max(450, 350 + d * 0.35))]));
  await page.mouse.move(x, y); // real pointer follows so :hover styles appear on arrival
  mouse = { x, y };
}
async function click(sel, after = 350) {
  await glide(sel);
  await sleep(110);
  const fx = motion(page.evaluate(([x, y]) => window.__vc.click(x, y), [mouse.x, mouse.y]).catch(() => {})); // page may navigate away mid-ripple
  await page.mouse.click(mouse.x, mouse.y);
  await Promise.race([fx, sleep(600)]);
  await sleep(after);
}

let t0; // video time zero = first captured frame (browser wall clock, seconds)
const now = () => Date.now() / 1000 - t0;
const timeline = { fps: FPS, width: W, height: H, scenes: [], marks: [] };
let scene;
const steps = {
  goto: s => page.goto(toUrl(s.goto), { waitUntil: 'load' }),
  wait: s => sleep(s.wait),
  click: s => click(s.click, s.after),
  hover: async s => { await glide(s.hover); await sleep(s.ms ?? 600); },
  type: async s => {
    await click(s.type, 150);
    const cps = s.cps ?? 14;
    for (const ch of s.text) { await page.keyboard.type(ch); await sleep(1000 / cps * (0.55 + Math.random() * 0.9) + (ch === ' ' ? 45 : 0)); }
  },
  scroll: s => motion(typeof s.scroll === 'number'
    ? page.evaluate(([y, inSel, ms]) => window.__vc.scroll(null, y, inSel && document.querySelector(inSel), ms), [s.scroll, s.in, s.ms])
    : loc(s.scroll).evaluate((el, ms) => window.__vc.scroll(el, 0, null, ms), s.ms ?? null)),
  highlight: s => loc(s.highlight).evaluate((el, ms) => window.__vc.highlight(el, ms), s.ms ?? 1500),
  eval: s => page.evaluate(s.eval),
  mark: s => { timeline.marks.push({ name: s.mark, scene: scene.id, t: +now().toFixed(3) }); },
};
async function run(step, where) {
  const kind = Object.keys(steps).find(k => k in step);
  if (!kind) throw new Error(`${where}: unknown step ${JSON.stringify(step)}`);
  try { await steps[kind](step); } catch (e) { throw new Error(`${where} (${kind}): ${e.message.split('\n')[0]}`); }
}

// Pass 1 only stream-copies the screencast JPEGs (near-zero CPU, so Chrome keeps its frame rate); pass 2 encodes.
const capture = outPath + '.capture.mkv';
const ff = spawn('ffmpeg', ['-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', 'pipe:0', '-c:v', 'copy', '-y', capture],
  { stdio: ['pipe', 'inherit', 'inherit'] });
const ffDone = new Promise(r => ff.on('close', r));
ff.stdin.on('error', () => {}); // a dead ffmpeg is reported by its exit code below
let last, lastTs = 0, written = 0, stopped = false;
const stamps = [];
// Repeat the previous frame until the frame count matches wall time (cumulative, so no drift).
const fill = t => { for (const n = Math.round((t - t0) * FPS); written < n; written++) ff.stdin.write(last); };

try {
  if (spec.url) await page.goto(toUrl(spec.url), { waitUntil: 'load' });
  // shortcut: Windows-only; raise our Chrome (browser + renderer/GPU children) above other busy apps so frames are not starved.
  if (process.platform === 'win32') spawnSync('powershell', ['-NoProfile', '-Command', `$b = Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | ? { $_.CommandLine -like '*${tag}*' }; Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | ? { $_.ProcessId -in $b.ProcessId -or $_.ParentProcessId -in $b.ProcessId } | % { try { (Get-Process -Id $_.ProcessId).PriorityClass = 'AboveNormal' } catch {} }`]);
  for (const [i, s] of (spec.before ?? []).entries()) await run(s, `before[${i}]`);
  await page.evaluate(() => document.fonts.ready);
  await sleep(300);

  const cdp = await context.newCDPSession(page);
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    if (stopped || metadata.timestamp < lastTs) return; // frames occasionally arrive out of order
    lastTs = metadata.timestamp;
    if (t0 === undefined) t0 = lastTs; else fill(lastTs);
    last = Buffer.from(data, 'base64');
    stamps.push(lastTs);
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H });
  for (let i = 0; t0 === undefined; i++) { if (i > 300) throw new Error('no screencast frame'); await sleep(10); }

  for (scene of spec.scenes) {
    const start = now();
    for (const [i, s] of scene.steps.entries()) await run(s, `scene ${scene.id} step ${i}`);
    const pad = (scene.minDuration ?? 0) - (now() - start);
    if (pad > 0) await sleep(pad * 1000);
    timeline.scenes.push({ id: scene.id, say: scene.say ?? '', start: +start.toFixed(3), end: +now().toFixed(3) });
    console.log(`${scene.id}: ${start.toFixed(2)}s - ${now().toFixed(2)}s`);
  }
  const end = Date.now() / 1000;
  stopped = true;
  await cdp.send('Page.stopScreencast');
  fill(end);
  ff.stdin.end();
  if (await ffDone !== 0) throw new Error('ffmpeg capture failed');
} catch (e) {
  console.error(`FAILED: ${e.message}`);
  ff.kill(); await browser.close(); rmSync(capture, { force: true }); process.exit(1);
}
await browser.close();

const enc = spawnSync('ffmpeg', ['-v', 'error', '-i', capture, '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
  '-r', String(FPS), '-movflags', '+faststart', '-y', outPath], { stdio: 'inherit' });
rmSync(capture);
if (enc.status !== 0) { console.error('FAILED: ffmpeg encode'); process.exit(1); }

timeline.duration = +(written / FPS).toFixed(3);
writeFileSync(resolve(ROOT, 'video/timeline.json'), JSON.stringify(timeline, null, 2));
console.log(`wrote ${outPath} (${timeline.duration}s, ${written} frames, ${stamps.length} captured) and video/timeline.json`);
if (timeline.duration > 180) console.warn(`WARNING: ${timeline.duration}s is over the 180s limit`);
// Gaps between captured frames inside motion windows = visible stutter in the output.
const stalls = moves.flatMap(([a, b]) => stamps.filter(t => t >= a && t <= b).flatMap((t, i, w) => i && t - w[i - 1] > 0.1 ? [[w[i - 1] - t0, t - w[i - 1]]] : []));
console.log(stalls.length ? `smoothness: ${stalls.length} stall(s) > 100ms during motion, at ${stalls.map(([at, g]) => `${at.toFixed(1)}s (${Math.round(g * 1000)}ms)`).join(', ')}; re-record if visible` : 'smoothness: no capture stalls > 100ms during motion');
