// Kino render: node kino/render.mjs <ish.json> <chiqish.mp4> [--ishchi 2] [--fps 30] [--rasm 0.5,3,8 (faqat kadrlar)] [--dan 0 --gacha 5]
// Sahna brauzerda (WebGL, protsessorda) chiziladi, kadrlar to'g'ridan-to'g'ri ffmpeg'ga oqadi — diskka yozilmaydi.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const KINO = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(KINO), NM = [process.env.KINO_MODULES, path.join(ROOT, 'node_modules'), path.join(KINO, 'node_modules')].filter(Boolean).find((p) => fs.existsSync(path.join(p, 'three')));
if (!NM) { console.error("three topilmadi: npm i three playwright"); process.exit(2); }
let chromium; for (const b of [path.join(NM, 'x.js'), import.meta.url, '/']) { try { chromium = createRequire(b)('playwright').chromium; break; } catch { /* keyingisi */ } }
chromium ??= createRequire('/opt/node22/lib/x.js')('playwright').chromium;
const ish = JSON.parse(fs.readFileSync(A[0], 'utf8')), chiq = path.resolve(A[1]), fps = +opt('fps', ish.fps || 30); ish.fps = fps;
const MT = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.bin': 'application/octet-stream' };
const QOSH = path.resolve(path.dirname(A[0])), FF = process.env.FFMPEG || 'ffmpeg';
const srv = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/ish.json') { s.writeHead(200, { 'content-type': 'application/json' }); return s.end(JSON.stringify(ish)); }
  const [asos, qolgan] = u.startsWith('/node_modules/') ? [NM, u.slice(14)] : u.startsWith('/kino/') ? [KINO, u.slice(6)] : u.startsWith('/ish/') ? [QOSH, u.slice(5)] : [ROOT, u.slice(1)];
  const f = path.resolve(asos, qolgan); if (!f.startsWith(path.resolve(asos) + path.sep)) { s.writeHead(403); return s.end(); }
  fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); s.end(d); });
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${srv.address().port}/kino/sahna.html`;
const ARG = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'];
async function sahifa() {
  const b = await chromium.launch({ args: ARG, ...(process.env.KINO_CHROME ? { executablePath: process.env.KINO_CHROME } : {}) }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); let xato = null;
  p.on('pageerror', (e) => { xato ??= e.message; }); p.on('console', (m) => { if (m.type() === 'error') xato ??= m.text(); });
  await p.goto(URL0); await p.waitForFunction('window.READY===true', null, { timeout: 90000 }).catch(() => { throw new Error('sahna ochilmadi: ' + (xato || 'vaqt tugadi')); });
  return { b, p, xato: () => xato };
}
const t0 = Date.now(), sek = () => ((Date.now() - t0) / 1000).toFixed(1);
if (opt('rasm')) {
  const { b, p, xato } = await sahifa(); console.log('uzunlik', await p.evaluate('window.DUR'), 'reja', JSON.stringify(await p.evaluate('window.REJA')).slice(0, 260), 'ochildi', sek());
  for (const x of opt('rasm').split(',')) { const s = Date.now(); await p.evaluate((t) => window.render(t), +x); await p.screenshot({ path: chiq.replace(/\.\w+$/, '') + `_${x}.jpg`, type: 'jpeg', quality: 88 }); console.log(x, Date.now() - s + 'ms'); }
  if (xato()) console.error('XATO', xato()); await b.close(); srv.close(); process.exit(xato() ? 1 : 0);
}
const N = Math.round(((+opt('gacha', ish.uzunlik)) - (+opt('dan', 0))) * fps), F0 = Math.round(+opt('dan', 0) * fps), IS = Math.min(+opt('ishchi', Math.max(1, Math.floor(os.cpus().length / 2))), N), per = Math.ceil(N / IS), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'kino-'));
await Promise.all(Array.from({ length: IS }, async (_, w) => {
  const a = w * per, z = Math.min(N, a + per); if (a >= z) return; const { b, p, xato } = await sahifa(); if (!w) fs.writeFileSync(chiq + '.json', JSON.stringify(await p.evaluate('window.REJA')));
  const ff = spawn(FF, ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '14', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', path.join(TMP, `b${w}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const tugadi = new Promise((r, x) => { ff.on('close', (c) => (c ? x(new Error('ffmpeg ' + c)) : r())); ff.on('error', x); });
  for (let f = a; f < z; f++) { await p.evaluate((t) => window.render(t), (F0 + f) / fps); if (!ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 95 }))) await new Promise((r) => ff.stdin.once('drain', r)); if (f === a && xato()) throw new Error('sahna xatosi: ' + xato()); if ((f - a) % 90 === 0) console.log(`ishchi ${w}: ${f - a}/${z - a} ${sek()}s`); }
  ff.stdin.end(); await tugadi; await b.close();
}));
fs.writeFileSync(path.join(TMP, 'r.txt'), Array.from({ length: Math.ceil(N / per) }, (_, w) => `file 'b${w}.mp4'`).join('\n'));
execFileSync(FF, ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(TMP, 'r.txt'), '-c', 'copy', chiq], { stdio: 'inherit' }); fs.rmSync(TMP, { recursive: true, force: true }); srv.close();
console.log(`tayyor ${chiq} ${N} kadr ${sek()}s`); process.exit(0);
