// Qo'lyozma: so'zlar kanvasga barmoq yozgandek (chapdan o'ngga) chiqadi. Niqob: qizil kanal = yozuv.
import { W, H, clamp, seg, eio, joyla, okina, reja } from './kino.js';

export const tirnoq = (s) => okina(s).replace(/[ʻʼ]/g, '’'); // qo'lyozma shriftlarda ʻ ʼ yo'q
/** Qo'lyozma qalami (g.font = 100px bo'lganda chaqiriladi). ’ belgisi bu shriftlarda juda keng — «bo’ lishini» bo'lib
 *  ajralib qoladi, shuning uchun unga faqat siyohi enicha joy beriladi. joyla() belgini ʻ ga qaytaradi: uchalasi bitta. */
export function qalam(g, px = 100) {
  const am = g.measureText('’'), AL = am.actualBoundingBoxLeft / px + 0.012, AP = (am.actualBoundingBoxRight + am.actualBoundingBoxLeft) / px + 0.03, BEL = /[’ʻʼ]/;
  const len = (s) => { const q = s.split(BEL); return q.reduce((x, b) => x + g.measureText(b).width / px, 0) + AP * (q.length - 1); };
  const yoz = (w, f) => { let x = 0; w.split(BEL).forEach((b, i) => { if (i) { g.strokeText('’', x + AL * f, 0); g.fillText('’', x + AL * f, 0); x += AP * f; } g.strokeText(b, x, 0); g.fillText(b, x, 0); x += g.measureText(b).width; }); };
  return { len, yoz };
}
export async function yozma(ish, { shrift = '/kino/shrift/Caveat-700.ttf', bw = 860, bh = 860, cy = 780, lh = 0.98, maxS = 250, maxN = 7, qalin = 0.058, r, egri = 0.035, boshi = 0.1 }) {
  const nom = 'Q' + shrift.replace(/\W/g, ''), ff = new FontFace(nom, `url(${shrift})`); document.fonts.add(await ff.load());
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.font = `100px ${nom}`;
  const { len, yoz } = qalam(g);
  const J0 = joyla(tirnoq(ish.matn), len, bw, ish.muallif ? bh - 80 : bh, lh, maxS, maxN), sz = J0.size, y0 = cy - (J0.n * lh * sz) / 2 + sz * 0.72, soz = [];
  J0.qator.forEach(([a, b], k) => { const ln = J0.words.slice(a, b), full = len(ln.join(' ')) * sz; let x = W / 2 - full / 2 + (r() - 0.5) * 36; ln.forEach((w) => { const e = len(w) * sz; soz.push({ w, x, y: y0 + k * lh * sz + (r() - 0.5) * 10, e, a: (r() - 0.5) * egri }); x += e + len(' ') * sz; }); });
  const J = reja(ish, soz.length, { boshi }); soz.forEach((s, i) => { s.t = J.T[i]; s.d = clamp(s.w.length * 0.055, 0.2, 0.5); });
  const past = y0 + (J0.n - 1) * lh * sz, mu = ish.muallif ? '— ' + tirnoq(ish.muallif) : null, s2 = mu ? Math.min(92, 700 / len(mu)) : 0;
  const chiz = (t, rang = '#f00') => {
    g.lineJoin = g.lineCap = 'round'; g.textBaseline = 'alphabetic'; g.strokeStyle = g.fillStyle = rang;
    const bir = (w, x, y, a, f, p, e) => { if (p <= 0) return; g.save(); g.font = `${f}px ${nom}`; if (p < 0.998) { const X = x - 20 + (e + 40) * p; g.beginPath(); g.moveTo(x - 60, 0); g.lineTo(X + 26, 0); g.lineTo(X - 26, H); g.lineTo(x - 60, H); g.clip(); } g.translate(x, y); g.rotate(a); g.lineWidth = Math.max(f * qalin, 5.5); yoz(w, f); g.restore(); };
    for (const s of soz) bir(s.w, s.x, s.y, s.a, sz, eio(seg(t, s.t - 0.05, s.t + s.d)) * 0.999, s.e);
    if (mu) bir(mu, W / 2 - (len(mu) * s2) / 2, past + s2 * 1.5, 0, s2, eio(seg(t, J.muallif, J.muallif + 0.7)) * 0.999, len(mu) * s2);
  };
  return { cv, g, soz, sz, y0, past, J, chiz, len, nom };
}
