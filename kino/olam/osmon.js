// «Osmon»: dengiz ustidagi osmon bitta videoda tongdan tungacha o'zgaradi, so'zlar esa birma-bir xiradan tiniqlashadi.
// Usul egasi 2027-01-01 yuborgan namunalardan (status-videos/docs/motion-vexio-usullari.md: «osmon kayfiyati» va «xiralikdan tiniqlashish»).
import { THREE, Kino, W, H, clamp, lerp, seg, ss, eo, eio, rng, joyla, reja, kuch, zarb, okina, GLSL_SHOVQIN } from '../lib/kino.js';

// palitra: [tepa, o'rta, ufq, quyuq, nur], quyosh balandligi (baland bo'lsa — matndan tepada), yulduz, quyosh/oy kuchi
const VAQT = {
  tong: [['#33508c', '#a56f9c', '#f0a878', '#2c2f55', '#ffd9a0'], -0.004, 0.06, 1],
  kun: [['#1a4f92', '#3a7db8', '#8fbcd4', '#1e4560', '#fff1c8'], 0.565, 0, 0.8],
  shom: [['#2b2560', '#8a3f78', '#e8784a', '#1f1738', '#ffb866'], -0.008, 0.15, 1],
  tun: [['#060b26', '#122050', '#2c3f78', '#070a1c', '#dfe6ff'], 0.565, 1, 0.5],
};
const TARTIB = { tong: ['tong', 'kun', 'shom'], shom: ['kun', 'shom', 'tun'], tun: ['shom', 'tun', 'tong'] };
export const ranglar = Object.keys(TARTIB);

export async function qur(ish) {
  const q = TARTIB[ish.rang] || TARTIB.tong, r = rng(ish.urug || 3), D = ish.uzunlik, ff = new FontFace('Osmon', `url(${ish.shrift || '/kino/shrift/Playfair-800.ttf'})`); document.fonts.add(await ff.load());
  const K = new Kino({ blur: 2, qopqoq: 0.5, fps: ish.fps, bloom: 0.36, chegara: 1.05, vinyet: 0.34, don: 0.03, abber: 0.0008 });
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.font = '100px Osmon'; const len = (s) => g.measureText(s).width / 100;
  const J0 = joyla(okina(ish.matn), len, 900, ish.muallif ? 800 : 880, 1.2, 168, 8), sz = J0.size, y0 = 760 - (J0.n * 1.2 * sz) / 2 + sz * 0.86, soz = [];
  J0.qator.forEach(([a, b], k) => { const ln = J0.words.slice(a, b), full = len(ln.join(' ')) * sz; let x = W / 2 - full / 2; for (const w of ln) { const e = len(w) * sz; soz.push({ w, x, y: y0 + k * 1.2 * sz, e, s: sz }); x += e + len(' ') * sz; } });
  const J = reja(ish, soz.length, { boshi: 0.15 }), ku = kuch(ish), za = zarb(ish); soz.forEach((s, i) => { s.t = J.T[i]; });
  if (ish.muallif) { const w = '— ' + okina(ish.muallif), s2 = Math.min(58, 660 / len(w)), e = len(w) * s2; soz.push({ w, x: W / 2 - e / 2, y: y0 + (J0.n - 1) * 1.2 * sz + sz * 0.4 + s2 * 1.5, e, s: s2, t: J.muallif }); }
  const mt = new THREE.CanvasTexture(cv); mt.generateMipmaps = false; mt.minFilter = THREE.LinearFilter; mt.colorSpace = THREE.NoColorSpace;
  // R — harf, G — ostidagi yumshoq soya. Har so'z 0,7 s da xiradan tiniqqa o'tadi, keyin joyida qimirlamaydi.
  let tayyor = -1; const yoz = (t) => {
    const n = soz.filter((s) => t > s.t + 0.75).length, jon = soz.some((s) => t > s.t - 0.12 && t <= s.t + 0.75); if (!jon && tayyor === n) return; tayyor = jon ? -1 : n;
    g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (const s of soz) { const p = eo(seg(t, s.t - 0.12, s.t + 0.6)); if (p <= 0) continue; const x = 1 - p, k = 1 + 0.16 * x; g.save(); g.translate(s.x + s.e / 2, s.y - s.s * 0.35); g.scale(k, k); g.font = `${s.s}px Osmon`; const qx = -s.e / 2, qy = s.s * 0.35; g.globalAlpha = p * 0.8; g.filter = `blur(${16 + 12 * x}px)`; g.fillStyle = '#0f0'; g.fillText(s.w, qx, qy + 5); g.globalAlpha = Math.min(1, p * 1.25); g.filter = x > 0.015 ? `blur(${(26 * x).toFixed(2)}px)` : 'none'; g.fillStyle = '#f00'; g.fillText(s.w, qx, qy); g.restore(); }
    mt.needsUpdate = true;
  };
  const kol = (c) => { const v = new THREE.Color(c); return new THREE.Vector3(v.r, v.g, v.b); }, L = q.map((n) => ({ c: VAQT[n][0].map(kol), b: VAQT[n][1], y: VAQT[n][2], k: VAQT[n][3], tun: n === 'tun' ? 1 : 0 }));
  const u = { mt: { value: mt }, c: { value: Array.from({ length: 5 }, () => new THREE.Vector3()) }, qy: { value: 0 }, yl: { value: 0 }, qk: { value: 1 }, oy: { value: 0 }, tt: { value: 0 }, e: { value: 0 }, f: { value: r() * 50 }, qx: { value: 0.5 } }, qx0 = lerp(0.4, 0.6, r()), yon = r() < 0.5 ? -1 : 1;
  const mat = new THREE.ShaderMaterial({ depthTest: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D mt;uniform vec3 c[5];uniform float qy,yl,qk,oy,tt,e,f,qx;${GLSL_SHOVQIN}
    const float UF=.3;
    vec3 osmon(vec2 p){float h=clamp((p.y-UF)/(1.-UF),0.,1.);vec3 s=mix(c[2],c[1],smoothstep(0.,.42,h));s=mix(s,c[0],smoothstep(.3,1.,h));
      vec2 a=vec2(p.x,p.y*1.7778),m=vec2(qx,(UF+.012+qy)*1.7778);float l=length(a-m);float dsk=smoothstep(.083,.078,l);
      vec2 g=p*vec2(46.,82.),i=floor(g),q=fract(g)-.5;float h1=hs(i);float yz=step(.9,h1)*smoothstep(.2*hs(i+5.)+.05,0.,length(q-(vec2(hs(i+1.),hs(i+2.))-.5)*.6))*(.5+.5*sin(tt*(1.+3.*hs(i+3.))+h1*90.));s+=yz*yl*smoothstep(.12,.5,h)*(1.-dsk)*.9;
      float kr=oy*.28*fbm(a*22.);s+=c[4]*qk*(dsk*(1.15-kr)+.3*exp(-l*5.)+.13*exp(-l*1.7)*(1.+.5*e));
      float b1=fbm(vec2(p.x*1.5+tt*.012+f,p.y*6.5)),b2=fbm(vec2(p.x*2.6+tt*.021-f,p.y*11.+3.));float b=smoothstep(.5,.86,b1)*.75+smoothstep(.56,.9,b2)*.45;b*=smoothstep(.02,.2,h)*smoothstep(1.,.45,h);vec3 bc=mix(c[2],c[4],.35+.4*exp(-l*2.6));s=mix(s,bc*(1.-oy*.72),clamp(b,0.,1.)*.62);
      return s;}
    void main(){vec3 s;if(v.y>UF)s=osmon(v);else{float d=UF-v.y,o=d/UF;float w=(fbm(vec2(v.x*5.,pow(d+.02,.55)*46.-tt*.7))-.5);vec2 p=vec2(v.x+w*(.012+.07*o),UF+d*1.06+w*(.01+.05*o));s=mix(osmon(p)*mix(.8,.5,o),c[3],.25+.3*o);float yt=smoothstep(.62,.8,vn(vec2(v.x*26.,pow(d+.01,.5)*130.-tt*1.5)));float ust=exp(-pow((v.x-qx)*(5.-2.4*o),2.));s+=c[4]*qk*yt*ust*(.55+.3*e)*smoothstep(0.,.05,d);s+=c[2]*.25*exp(-d*90.);}
      vec2 m=texture2D(mt,v).rg;s*=1.-.62*m.g;s=mix(s,vec3(1.,.975,.93),smoothstep(.02,.98,m.r));gl_FragColor=vec4(s,1.);}` });
  const holat = (t) => { const x = clamp((t - 0.05 * D) / (0.82 * D)) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)), k = ss(clamp((x - i - 0.18) / 0.64)), a = L[i], b = L[i + 1]; u.c.value.forEach((v, j) => v.lerpVectors(a.c[j], b.c[j], k)); const alm = a.tun !== b.tun; // quyosh botib, o'rniga oy chiqadi
    u.qy.value = alm ? (k < 0.5 ? lerp(a.b, -0.13, eio(k * 2)) : lerp(-0.13, b.b, eio(k * 2 - 1))) : lerp(a.b, b.b, k); u.qx.value = qx0 + yon * 0.72 * Math.sin(Math.PI * clamp(u.qy.value / 0.565)); /* matn ortidan o'tmaydi: chetdan aylanadi */ u.oy.value = alm ? (k < 0.5 ? a.tun : b.tun) : a.tun; u.yl.value = lerp(a.y, b.y, k); u.qk.value = lerp(a.k, b.k, k); u.tt.value = t; u.e.value = ku(t) * 0.6 + za(t) * 0.4; };
  return { D, J, kadr: (t) => { K.f.qora.value = eio(seg(t, D - 0.7, D)) * 0.9; yoz(t); K.kadr(t, (s, target) => { holat(s); K.pass(mat, target); }); } };
}
