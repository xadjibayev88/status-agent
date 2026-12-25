// «Kino» — @h6yotiy va ilova reels'lari uchun umumiy sahna kutubxonasi.
// Hamma narsa faqat t (soniya) dan hisoblanadi: istalgan kadr alohida chizilsa ham bir xil chiqadi.
import * as THREE from 'three';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
export { THREE };

export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ss = (x) => x * x * (3 - 2 * x);
export const eo = (x) => 1 - Math.pow(1 - x, 3);
export const eo5 = (x) => 1 - Math.pow(1 - x, 5);
export const ei = (x) => x * x * x;
export const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** So'nuvchi prujina: 0 → 1, ozgina oshib qaytadi. */
export const prujina = (x, w = 9, z = 0.62) => (x <= 0 ? 0 : 1 - Math.exp(-z * w * x) * (Math.cos(w * Math.sqrt(1 - z * z) * x) + (z / Math.sqrt(1 - z * z)) * Math.sin(w * Math.sqrt(1 - z * z) * x)));
export const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const okina = (s) => s.replace(/([oOgG])['’`‘]/g, '$1ʻ').replace(/(\p{L})['’`‘](?=\p{L})/gu, '$1ʼ');

/** Matnni n qatorga teng bo'ladi (eng uzun qator eng qisqa bo'lsin). */
export function qatorlar(words, n, len) {
  const m = words.length, w = words.map(len), sp = len(' '), INF = 1e9;
  const L = (i, j) => w.slice(i, j).reduce((a, b) => a + b, 0) + sp * (j - i - 1);
  const best = Array.from({ length: n + 1 }, () => Array(m + 1).fill([INF, 0])); best[0][0] = [0, 0];
  for (let k = 1; k <= n; k++) for (let j = k; j <= m; j++) for (let i = k - 1; i < j; i++) {
    const c = Math.max(best[k - 1][i][0], L(i, j)); if (c < best[k][j][0]) best[k][j] = [c, i];
  }
  if (best[n][m][0] >= INF) return null;
  const out = []; for (let k = n, j = m; k > 0; k--) { const i = best[k][j][1]; out.unshift([i, j]); j = i; }
  return { eni: best[n][m][0], qator: out };
}

/** Eng katta o'lchamdagi joylashuv: matn (bw × bh) qutiga sig'adi. len — 1 birlikdagi matn eni. */
export function joyla(text, len, bw, bh, lh = 1.18, maxSize = 1e9, maxN = 8) {
  const words = okina(text).split(/\s+/).filter(Boolean); let top = null;
  for (let n = 1; n <= Math.min(maxN, words.length); n++) {
    const q = qatorlar(words, n, len); if (!q) continue;
    const size = Math.min(bw / q.eni, bh / (n * lh), maxSize); if (!top || size > top.size) top = { size, n, qator: q.qator };
  }
  return { ...top, words, lh };
}

export async function shrift(url) { return new FontLoader().parse(await new TTFLoader().loadAsync(url)); }
export const eni = (font) => (s) => { const g = font.data.glyphs, r = font.data.resolution; let x = 0; for (const c of s) x += (g[c] || g['?'] || { ha: r * 0.5 }).ha / r; return x; };

/** Har so'z alohida 3D geometriya. Qaytadi: [{geo, x, y, w, qator, i, matn}], markazi (0,0). */
export function matn3d(font, text, { bw, bh, lh = 1.2, depth = 0.3, bevel = 0.03, maxSize = 1e9, maxN = 8, seg: cs = 8 }) {
  const len = eni(font), J = joyla(text, len, bw, bh, lh, maxSize, maxN), out = [];
  J.qator.forEach(([a, b], k) => {
    const ln = J.words.slice(a, b), full = ln.reduce((s, w) => s + len(w), 0) + len(' ') * (ln.length - 1); let x = -full / 2 * J.size;
    ln.forEach((w, i) => {
      const geo = new TextGeometry(w, { font, size: J.size * 0.72 / 0.72, depth: depth * J.size, curveSegments: cs, bevelEnabled: bevel > 0, bevelThickness: bevel * J.size, bevelSize: bevel * 0.6 * J.size, bevelSegments: 3 });
      const ww = len(w) * J.size; geo.translate(-ww / 2, -0.35 * J.size, -depth * J.size / 2);
      out.push({ geo, w: ww, x: x + ww / 2, y: ((J.n - 1) / 2 - k) * lh * J.size, qator: k, i: a + i, matn: w }); x += ww + len(' ') * J.size;
    });
  });
  return { sozlar: out, size: J.size, n: J.n };
}

/** So'zlarning chiqish vaqti: musiqa zarblariga mos, birinchi ibora darrov, oxirgi so'zdan keyin o'qishga vaqt qoladi. */
export function reja(ish, nWords, { boshi = 0.25 } = {}) {
  const D = ish.uzunlik, belgi = ish.matn.length, oqish = clamp(belgi / 14 + 2.2, 4, 9);
  const tugash = Math.max(boshi + 0.22 * nWords, Math.min(D - oqish - 2.4, boshi + 0.62 * nWords + 0.8));
  const z = (ish.zarb || []).filter((b) => b > boshi - 0.05 && b < tugash + 0.3); let yarim = [];
  for (let i = 0; i < z.length; i++) { yarim.push(z[i]); if (i + 1 < z.length) yarim.push((z[i] + z[i + 1]) / 2); }
  const T = []; let last = -1;
  for (let i = 0; i < nWords; i++) {
    const ideal = lerp(boshi, tugash, nWords > 1 ? i / (nWords - 1) : 0); let t = ideal;
    if (yarim.length) { const c = yarim.reduce((p, b) => (Math.abs(b - ideal) < Math.abs(p - ideal) ? b : p), yarim[0]); if (Math.abs(c - ideal) < 0.45) t = c; }
    t = Math.max(t, last + 0.12); T.push(+t.toFixed(3)); last = t;
  }
  return { T, tugash: last, muallif: last + 0.7, final: Math.max(last + oqish, D * 0.62), D };
}
/** Musiqaning shu ondagi kuchi 0..1 (silliqlangan). */
export const kuch = (ish) => { const k = ish.kuch || []; return (t) => { if (!k.length) return 0.5; const x = clamp(t * 10, 0, k.length - 1.001), i = Math.floor(x); return lerp(k[i], k[i + 1] ?? k[i], x - i); }; };
/** Oxirgi zarbdan beri so'nuvchi turtki 1 → 0. */
export const zarb = (ish, so = 5) => (t) => { let v = 0; for (const b of ish.zarb || []) { if (b > t) break; v = Math.exp(-(t - b) * so); } return v; };

const TEP = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const kv = (fragmentShader, uniforms, extra = {}) => new THREE.ShaderMaterial({ vertexShader: TEP, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
const N = (v = null) => ({ value: v });

/** Kadr quvuri: kichik siljishli kadrlar yig'indisi (haqiqiy motion blur + silliq qirra) → bloom → rang → don. */
export class Kino {
  constructor({ blur = 4, qopqoq = 0.5, fps = 30, bloom = 0.55, chegara = 0.9, ekspozitsiya = 1, vinyet = 0.32, don = 0.035, abber = 0.0012, toyinganlik = 1.05, kontrast = 1.04, scale = 1 } = {}) {
    Object.assign(this, { blur, qopqoq, fps });
    this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(1); this.r.setSize(W, H); this.r.toneMapping = THREE.NoToneMapping; this.r.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.append(this.r.domElement);
    const rt = (w, h, d = false) => new THREE.WebGLRenderTarget(Math.round(w), Math.round(h), { type: THREE.HalfFloatType, depthBuffer: d, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.sw = Math.round(W * scale); this.sh = Math.round(H * scale);
    this.sahna = rt(this.sw, this.sh, true); this.acc = rt(this.sw, this.sh); this.mip = [2, 4, 8, 16, 32].map((k) => rt(W / k, H / k)); this.up = [2, 4, 8, 16].map((k) => rt(W / k, H / k));
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q);
    this.mAdd = kv('varying vec2 v;uniform sampler2D a;uniform float k;void main(){gl_FragColor=vec4(min(texture2D(a,v).rgb,vec3(40.))*k,1.);}', { a: N(), k: N(1) }, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
    this.mDown = kv('varying vec2 v;uniform sampler2D a;uniform vec2 p;uniform float c;void main(){vec3 s=texture2D(a,v).rgb*4.;s+=texture2D(a,v+p).rgb;s+=texture2D(a,v-p).rgb;s+=texture2D(a,v+vec2(p.x,-p.y)).rgb;s+=texture2D(a,v+vec2(-p.x,p.y)).rgb;s/=8.;if(c>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(c*.6,c*1.6,l);}gl_FragColor=vec4(s,1.);}', { a: N(), p: N(new THREE.Vector2()), c: N(0) });
    this.mUp = kv('varying vec2 v;uniform sampler2D a,b;uniform vec2 p;uniform float k;void main(){vec3 s=texture2D(a,v+vec2(p.x*2.,0.)).rgb+texture2D(a,v-vec2(p.x*2.,0.)).rgb+texture2D(a,v+vec2(0.,p.y*2.)).rgb+texture2D(a,v-vec2(0.,p.y*2.)).rgb;s+=2.*(texture2D(a,v+p).rgb+texture2D(a,v-p).rgb+texture2D(a,v+vec2(p.x,-p.y)).rgb+texture2D(a,v+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(texture2D(b,v).rgb+s/12.*k,1.);}', { a: N(), b: N(), p: N(new THREE.Vector2()), k: N(0.9) });
    this.mFin = kv(`varying vec2 v;uniform sampler2D a,b;uniform float bl,ex,vi,dn,ab,ty,kn,s,qora,pr;
      float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 d=v-.5;vec3 c=vec3(texture2D(a,v-d*ab).r,texture2D(a,v).g,texture2D(a,v+d*ab).b);
        c+=texture2D(b,v).rgb*bl;c*=ex*(1.-vi*smoothstep(.15,.95,dot(d*vec2(1.15,1.),d*vec2(1.15,1.))*2.6));c=aces(c);
        float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,ty);c=clamp((c-.5)*kn+.5,0.,1.);c=pow(c,vec3(1./2.2));
        c+=(h(v*vec2(1080.,1920.)+s)-.5)*dn*(1.1-l)+(h(v*vec2(1920.,1080.)-s)-.5)/255.;c*=1.-qora;c=mix(c,vec3(1.),pr);gl_FragColor=vec4(c,1.);}`,
    { a: N(this.acc.texture), b: N(this.up[0].texture), bl: N(bloom), ex: N(ekspozitsiya), vi: N(vinyet), dn: N(don), ab: N(abber), ty: N(toyinganlik), kn: N(kontrast), s: N(0), qora: N(0), pr: N(0) });
    this.chegara = chegara; this.f = this.mFin.uniforms;
  }
  pass(mat, target) { this.q.material = mat; this.r.setRenderTarget(target); this.r.render(this.qs, this.cam); }
  /** chiz(t, target, jitter): sahnani t holatiga qo'yib, target'ga chizadi. */
  kadr(t, chiz) {
    const r = this.r, n = this.blur; r.setRenderTarget(this.acc); r.setClearColor(0, 1); r.clear();
    for (let i = 0; i < n; i++) {
      const j = [((i * 0.754877666 + 0.5) % 1) - 0.5, ((i * 0.569840291 + 0.5) % 1) - 0.5];
      chiz(Math.max(0, t + ((i + 0.5) / n - 0.5) * this.qopqoq / this.fps), this.sahna, j);
      this.mAdd.uniforms.a.value = this.sahna.texture; this.mAdd.uniforms.k.value = 1 / n; r.autoClear = false; this.pass(this.mAdd, this.acc); r.autoClear = true;
    }
    let src = this.acc; this.mip.forEach((m, i) => { this.mDown.uniforms.a.value = src.texture; this.mDown.uniforms.p.value.set(1 / src.width, 1 / src.height); this.mDown.uniforms.c.value = i ? 0 : this.chegara; this.pass(this.mDown, m); src = m; });
    let hi = this.mip[4]; for (let i = 3; i >= 0; i--) { this.mUp.uniforms.a.value = hi.texture; this.mUp.uniforms.b.value = this.mip[i].texture; this.mUp.uniforms.p.value.set(1 / hi.width, 1 / hi.height); this.pass(this.mUp, this.up[i]); hi = this.up[i]; }
    this.f.s.value = (t * 7.13) % 1; this.pass(this.mFin, null);
  }
}
/** Kamerani yarim pikselgacha siljitadi (silliq qirra uchun). */
export const silkit = (cam, [jx, jy], w = W, h = H) => { cam.setViewOffset(w, h, jx, jy, w, h); };
export const hdr = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);

/** Pastdagi kanal nomi va muallif: 2D qatlam (o'qilishi aniq). */
export function yozuv(ish) {
  const d = document.createElement('div'); d.id = 'ust'; d.innerHTML = `<div id="kanal">${ish.kanal || ''}</div>`; document.body.append(d); return d;
}
export const GLSL_SHOVQIN = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;
