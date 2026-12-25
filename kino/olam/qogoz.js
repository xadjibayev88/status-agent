// «Qog'oz»: qatlamma-qatlam kesilgan rangli qog'ozlar. Teshiklar zarbda ochiladi, ichida — kechki Samarqand, ustida qog'oz harflar.
import { THREE, Kino, W, H, clamp, lerp, seg, ss, eo, prujina, rng, joyla, reja, kuch, zarb, okina, GLSL_SHOVQIN } from '../lib/kino.js';

const RANG = {
  samarqand: { q: ['#e9b45a', '#3fa7c4', '#256fb0', '#1c4a92', '#142c6b'], os: ['#0d1a4a', '#3a6bb8'], oy: '#ffe9b0', sh: ['#3f6cb4', '#23488f', '#122a5e'], ch: '#ffc766', harf: '#fff6e2', parcha: '#ffffff', tur: 'qor' },
  anor: { q: ['#f3b08a', '#e2655a', '#bf2f42', '#8c1734', '#5b0d28'], os: ['#3a0a24', '#a03a50'], oy: '#ffd9a6', sh: ['#a83e55', '#702038', '#3f0f22'], ch: '#ffb45a', harf: '#fff1e4', parcha: '#ffc2a8', tur: 'barg' },
  chinor: { q: ['#f4c673', '#e0913a', '#b7601f', '#7f3b16', '#4d210f'], os: ['#331611', '#a2562c'], oy: '#ffe2a0', sh: ['#a65a2e', '#6e351b', '#391a0d'], ch: '#ffd070', harf: '#fff4df', parcha: '#f0a23c', tur: 'barg' },
  bahor: { q: ['#fbd3dc', '#f093ab', '#5fae9a', '#2f7d80', '#1b5264'], os: ['#12385a', '#4a95a6'], oy: '#fff0d6', sh: ['#4c93a0', '#2a6677', '#14394c'], ch: '#ffd58c', harf: '#fffaf4', parcha: '#ffd3e0', tur: 'gul' },
};
export const ranglar = Object.keys(RANG);
const kol = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
const kanvas = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };

function shahar(r) { // 3 qatlam: qizil = shakl, yashil = derazadagi chiroq
  const Y = 1330, out = []; const gumbaz = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x - w / 2, y); g.bezierCurveTo(x - w * 0.66, y - h * 0.5, x - w * 0.3, y - h * 0.82, x, y - h); g.bezierCurveTo(x + w * 0.3, y - h * 0.82, x + w * 0.66, y - h * 0.5, x + w / 2, y); g.fill(); g.fillRect(x - 2.5, y - h - 26, 5, 30); g.beginPath(); g.arc(x, y - h - 28, 6, 0, 7); g.fill(); g.fillRect(x - w * 0.46, y - 2, w * 0.92, 44); };
  const minora = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w * 0.34, y - h); g.lineTo(x + w * 0.34, y - h); g.lineTo(x + w / 2, y); g.fill(); g.fillRect(x - w * 0.56, y - h - 14, w * 1.12, 18); g.fillRect(x - w * 0.3, y - h - 46, w * 0.6, 36); g.beginPath(); g.moveTo(x - w * 0.42, y - h - 44); g.quadraticCurveTo(x, y - h - 86, x + w * 0.42, y - h - 44); g.fill(); };
  const ravoq = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h * 0.55); g.quadraticCurveTo(x - w / 2, y - h * 0.86, x, y - h); g.quadraticCurveTo(x + w / 2, y - h * 0.86, x + w / 2, y - h * 0.55); g.lineTo(x + w / 2, y); g.fill(); };
  const R = '#f00', G = '#0f0', S = '#ff0';
  { const [c, g] = kanvas(); g.fillStyle = R; g.beginPath(); g.moveTo(0, H); const f = r() * 9; for (let x = 0; x <= W; x += 6) g.lineTo(x, Y - 150 - 90 * Math.abs(Math.sin(x * 0.0042 + f)) - 46 * Math.abs(Math.sin(x * 0.0117 + f * 2)) - 14 * Math.sin(x * 0.041)); g.lineTo(W, H); g.fill(); for (const [x, w, h] of [[250, 120, 96], [820, 140, 112]]) { gumbaz(g, x, Y - 120, w, h); g.fillRect(x - w * 0.6, Y - 90, w * 1.2, 200); } minora(g, 390, Y - 60, 34, 210); minora(g, 690, Y - 60, 30, 180); out.push(tex(c)); }
  { const [c, g] = kanvas(); g.fillStyle = R; const X = 540; g.fillRect(0, Y + 60, W, H); for (const s of [-1, 1]) { minora(g, X + s * 262, Y + 70, 46, 330); gumbaz(g, X + s * 172, Y - 96, 118, 124); g.fillRect(X + s * 172 - 74, Y - 62, 148, 150); minora(g, X + s * 432, Y + 90, 38, 236); g.fillRect(X + s * 360 - 66, Y - 6, 132, 120); } g.fillRect(X - 118, Y - 236, 236, 330); g.globalCompositeOperation = 'destination-out'; ravoq(g, X, Y + 70, 156, 262, '#000'); g.globalCompositeOperation = 'source-over'; ravoq(g, X, Y + 70, 150, 250, S); ravoq(g, X, Y + 70, 78, 132, R); for (const s of [-1, 1]) { for (let k = 0; k < 2; k++) ravoq(g, X + s * (144 + k * 58), Y + 40, 34, 66, S); for (let k = 0; k < 3; k++) ravoq(g, X + s * (318 + k * 42), Y + 52, 22, 42, S); } out.push(tex(c)); }
  { const [c, g] = kanvas(); g.fillStyle = R; g.strokeStyle = R; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, Y + 150 - 34 * Math.sin(x * 0.0075 + r()) * 0.6 - 12 * Math.sin(x * 0.03)); g.lineTo(W, H); g.fill(); const shox = (x, y, a, L, w, d) => { if (d > 7) return; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (d > 3) { g.beginPath(); g.ellipse(x2, y2, 9 + r() * 11, 6 + r() * 7, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < (d < 2 ? 3 : 2); i++) shox(x2, y2, a + (i - (d < 2 ? 1 : 0.5)) * (0.55 + r() * 0.25) + (r() - 0.5) * 0.25, L * (0.72 + r() * 0.1), w * 0.66, d + 1); }; shox(112, Y + 190, -1.42, 128, 26, 0); shox(980, Y + 200, -1.7, 116, 24, 0); for (let k = 0; k < 6; k++) { const x = 250 + k * 120 + r() * 40, y = Y + 172, w = 74 + r() * 26; g.fillRect(x - w / 2, y - 44, w, 90); ravoq(g, x + (r() - 0.5) * 20, y + 6, 14, 26, S); g.fillStyle = R; } out.push(tex(c)); }
  return out;
}

export async function qur(ish) {
  const P = RANG[ish.rang] || RANG.samarqand, r = rng(ish.urug || 5), D = ish.uzunlik, NQ = 5, ff = new FontFace('Qog', `url(${ish.shrift || '/kino/shrift/Playfair-800.ttf'})`); document.fonts.add(await ff.load());
  const K = new Kino({ blur: 1, fps: ish.fps, bloom: 0.26, chegara: 0.95, vinyet: 0.26, don: 0.02, ekspozitsiya: 1.12, toyinganlik: 0.86 });
  const [cv, g] = kanvas(); g.font = '100px Qog'; const len = (s) => g.measureText(s).width / 100, J0 = joyla(okina(ish.matn), len, 800, ish.muallif ? 590 : 680, 1.12, 168, 6), sz = J0.size, y0 = 775 - (J0.n * 1.12 * sz) / 2 + sz * 0.84, soz = [];
  J0.qator.forEach(([a, b], k) => { const ln = J0.words.slice(a, b), full = len(ln.join(' ')) * sz; let x = W / 2 - full / 2; ln.forEach((w) => { const e = len(w) * sz; soz.push({ w, x, y: y0 + k * 1.12 * sz, e, f: sz }); x += e + len(' ') * sz; }); });
  const J = reja(ish, soz.length, { boshi: 0.25 }); soz.forEach((s, i) => { s.t = J.T[i]; }); if (ish.muallif) { const w = '— ' + okina(ish.muallif), f = Math.min(54, 560 / len(w)); soz.push({ w, x: W / 2 - len(w) * f / 2, y: y0 + (J0.n - 1) * 1.12 * sz + f * 1.9, e: len(w) * f, f, t: J.muallif }); }
  const ku = kuch(ish), za = zarb(ish), mt = tex(cv), sh = shahar(r), PN = 40, bit = Array.from({ length: PN }, () => ({ x: r() * W, y: r() * H, s: lerp(9, 30, r() * r()), v: lerp(50, 150, r()), a: r() * 7, w: lerp(-1.6, 1.6, r()), k: r() }));
  const parcha = (b, t) => { const y = ((b.y + b.v * t) % (H + 90)) - 45, x = b.x + Math.sin(t * 0.8 + b.a) * 42, s = b.s, c = Math.cos(t * b.w * 1.3 + b.a * 3); g.save(); g.translate(x, y); g.rotate(b.a + t * b.w * 0.6); g.scale(1, 0.35 + 0.65 * Math.abs(c)); if (P.tur === 'qor') { g.lineWidth = Math.max(2, s * 0.15); g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s); g.moveTo(0, -s * 0.62); g.lineTo(s * 0.27, -s * 0.88); g.moveTo(0, -s * 0.62); g.lineTo(-s * 0.27, -s * 0.88); g.stroke(); } } else if (P.tur === 'barg') { g.beginPath(); g.moveTo(0, -s * 1.1); g.quadraticCurveTo(s * 0.85, -s * 0.2, 0, s); g.quadraticCurveTo(-s * 0.85, -s * 0.2, 0, -s * 1.1); g.fill(); } else { for (let i = 0; i < 5; i++) { g.rotate(Math.PI * 0.4); g.beginPath(); g.ellipse(0, -s * 0.5, s * 0.3, s * 0.48, 0, 0, 7); g.fill(); } } g.restore(); };
  const u = { mt: { value: mt }, a0: { value: sh[0] }, a1: { value: sh[1] }, a2: { value: sh[2] }, tt: { value: 0 }, zz: { value: 0 }, ee: { value: 0 }, op: { value: new Float32Array(NQ) }, qc: { value: P.q.map(kol) }, o1: { value: kol(P.os[0]) }, o2: { value: kol(P.os[1]) }, oy: { value: kol(P.oy) }, sc: { value: P.sh.map(kol) }, ch: { value: kol(P.ch) }, hc: { value: kol(P.harf) }, pc: { value: kol(P.parcha) }, fz: { value: Array.from({ length: NQ }, () => new THREE.Vector4(r() * 7, r() * 7, r() * 7, r() * 7)) }, cm: { value: new THREE.Vector2() }, ox: { value: lerp(0.36, 0.64, r()) } };
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: u, vertexShader: 'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `in vec2 v;out vec4 chiq;uniform sampler2D mt,a0,a1,a2;uniform float tt,zz,ee,ox;uniform float op[${NQ}];uniform vec3 qc[${NQ}],sc[3],o1,o2,oy,ch,hc,pc;uniform vec4 fz[${NQ}];uniform vec2 cm;${GLSL_SHOVQIN}
    const vec2 S=vec2(-.0085,.0068);
    float tesh(vec2 p,int i){float f=float(i);vec4 z=fz[i];vec2 R=mix(vec2(.545,.99),vec2(.405,.70),f/${(NQ - 1).toFixed(1)})*op[i]*(1.+.006*zz);vec2 q=p/max(R,vec2(.0001));float a=atan(q.y,q.x);float k=1.+.05*sin(a*3.+z.x+tt*.10)+.036*sin(a*5.-z.y-tt*.08)+.022*sin(a*9.+z.z)+.012*sin(a*17.+z.w);return (k-length(q))*min(R.x,R.y);}
    float qog(vec2 p){return .93+.1*fbm(p*vec2(120.,150.))+.05*vn(p*vec2(28.,420.))-.05*vn(p*vec2(400.,22.));}
    float soya(sampler2D s,vec2 q,float k){return textureLod(s,q-S*k,2.2+k).r;}
    void main(){vec2 p=vec2((v.x-.5),(v.y-.585)/.5625);float tek=qog(vec2(v.x,v.y/.5625));vec3 c;float s=1.;
      // eng ichkari: osmon va oy
      vec2 c0=v+cm*.25;vec2 om=vec2(c0.x-ox,(c0.y-.862)/.5625);float dl=length(om);c=mix(o2,o1,smoothstep(-.25,.62,p.y))*(.95+.08*tek);
      for(int i=4;i>0;i--){float R=.062+float(i)*.040;float d=dl-R*(1.+.02*ee);c=mix(c,mix(c,oy,.13),smoothstep(.0012,-.0012,d));c*=1.-.16*smoothstep(.016,.0,d)*step(0.,d);}
      c=mix(c,oy*1.12*(.92+.1*tek),smoothstep(.0012,-.0012,dl-.062));c+=oy*.07*exp(-dl*6.)*(1.+.3*ee);
      // yulduzlar
      vec2 g=p*26.+cm*4.;vec2 gi=floor(g);float h=hs(gi);if(h>.86&&p.y>-.05){vec2 o=(vec2(hs(gi+3.),hs(gi+9.))-.5)*.6;float tw=.55+.45*sin(tt*(1.+h*2.)+h*60.);c+=oy*smoothstep(.07*(h-.8)*5.,.0,length(fract(g)-.5-o))*tw*1.2*smoothstep(.1,.2,dl);}
      // shahar qatlamlari
      vec2 q0=v+cm*.4,q1=v+cm*.75,q2=v+cm*1.15;vec4 A=texture(a0,q0),B=texture(a1,q1),C=texture(a2,q2);
      c*=1.-.5*soya(a0,q0,1.)*(1.-A.r);c=mix(c,sc[0]*tek*(1.05-.25*(1.-v.y)),A.r);
      c*=1.-.55*soya(a1,q1,1.)*(1.-B.r);c=mix(c,sc[1]*tek,B.r);float lk=.8+.2*sin(tt*3.+v.x*40.)*.4+.25*ee;c=mix(c,ch*.92*lk,B.g*B.r);
      c+=ch*.10*textureLod(a1,q1,5.5).g;c*=1.-.6*soya(a2,q2,1.4)*(1.-C.r);c=mix(c,sc[2]*tek,C.r);c=mix(c,ch*.98*lk,C.g*C.r);
      // qog'oz halqalar: ichkaridan oldinga
      for(int i=${NQ - 1};i>=0;i--){vec2 pp=p+cm*(1.5+.45*float(${NQ - 1}-i));float d=tesh(pp,i);float ds=tesh(pp-vec2(S.x,S.y/.5625)*2.1,i);
        c*=1.-.62*smoothstep(.03,-.012,ds)*step(0.,d);float in_=smoothstep(-.0009,.0009,d);
        vec3 k=qc[i]*qog(vec2(v.x,v.y/.5625)+float(i)*3.7)*(.86+.2*v.y+.1*(1.-v.x));k+=qc[i]*.1*exp(d*9.);
        float qir=smoothstep(.0052,.0006,abs(d+.0026));vec2 n=normalize(vec2(tesh(pp+vec2(.002,0.),i)-d,tesh(pp+vec2(0.,.002),i)-d)+1e-6);k=mix(k,k*1.25+vec3(.16),qir*(.35+.65*max(0.,dot(n,normalize(vec2(.7,-.7))))));
        c=mix(k,c,in_);}
      // parchalar va harflar
      float ps=textureLod(mt,v-S*1.6,3.2).g,pa=texture(mt,v).g;c*=1.-.4*ps*(1.-pa);c=mix(c,pc*(.8+.25*tek),pa*.96);
      float hs1=textureLod(mt,v-S*1.25,3.1).r,hs2=textureLod(mt,v-S*.5,1.6).r,ha=texture(mt,v).r;c*=1.-.62*hs1*(1.-ha);c*=1.-.4*hs2*(1.-ha);
      vec2 e=vec2(1.5/1080.,1.5/1920.);vec2 gr=vec2(textureLod(mt,v+vec2(e.x,0.),1.).r-textureLod(mt,v-vec2(e.x,0.),1.).r,textureLod(mt,v+vec2(0.,e.y),1.).r-textureLod(mt,v-vec2(0.,e.y),1.).r);
      vec3 hk=hc*(.96+.12*(tek-.95)*2.)*(1.+.16*dot(gr,vec2(.7,-.7)));c=mix(c,hk*1.02,ha);
      chiq=vec4(max(c,0.),1.);}` });
  const chizK = (t) => {
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.fillStyle = g.strokeStyle = '#0f0'; bit.forEach((b) => parcha(b, t)); g.fillStyle = '#f00'; g.textBaseline = 'alphabetic';
    for (const s of soz) { const x = t - s.t + 0.06; if (x <= 0) continue; const k = clamp(prujina(x, 9, 0.66), 0, 1.12), q = 1 - seg(t, D - 0.9, D - 0.35); if (k * q <= 0.01) continue; g.save(); g.translate(s.x + s.e / 2, s.y); g.transform(1, 0, (1 - k) * 0.5, 1, 0, 0); g.scale(1, k * q); g.font = `${s.f}px Qog`; g.textAlign = 'center'; g.globalCompositeOperation = 'source-over'; g.fillText(s.w, 0, 0); g.restore(); }
    mt.needsUpdate = true;
  };
  return { D, J, kadr: (t) => { K.f.qora.value = 0; K.kadr(t, (s, target) => { chizK(s); u.tt.value = s; u.zz.value = za(s); u.ee.value = ku(s); const yop = seg(s, D - 0.7, D); for (let i = 0; i < NQ; i++) u.op.value[i] = clamp(prujina(s + 0.32 - i * 0.1, 5.2, 0.72), 0, 1.2) * (1 - ss(clamp(yop * 1.6 - (NQ - 1 - i) * 0.1))) + 0.0001; u.cm.value.set(Math.sin(s * 0.23) * 0.012, Math.cos(s * 0.19) * 0.008); K.pass(mat, target); }); } };
}
