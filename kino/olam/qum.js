// «Qum»: dengiz bo'yi, tepadan. So'zlar qumga barmoq bilan yoziladi; oxirida to'lqin kelib yuvib ketadi — video uzluksiz aylanadi.
import { THREE, Kino, W, H, clamp, lerp, seg, ss, eo, eio, rng, kuch, zarb, GLSL_SHOVQIN } from '../lib/kino.js';
import { yozma } from '../lib/yozma.js';

const RANG = {
  oltin: { q1: '#ead3aa', q2: '#c9a678', nur: '#ffe3b8', soya: '#75606a', s1: '#6fc2b4', s2: '#0e4f63', kop: '#fff6e8', L: [-0.72, 0.5, 0.36] },
  kunduz: { q1: '#f3e7d0', q2: '#dcc7a4', nur: '#fff4dc', soya: '#6d6a86', s1: '#7fe0dc', s2: '#0b7fa6', kop: '#ffffff', L: [-0.6, 0.62, 0.5] },
  oqshom: { q1: '#dcb0a4', q2: '#a87683', nur: '#ffc9a8', soya: '#4a3a66', s1: '#8d86c9', s2: '#2a2360', kop: '#ffe6ea', L: [-0.8, 0.34, 0.3] },
};
export const ranglar = Object.keys(RANG);
const kol = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };

/** Chig'anoq, dengiz yulduzi va toshlar (rang + alfa), soyasi shaderda. */
function buyumlar(r, xol) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const joy = [[0.12, 0.735], [0.87, 0.7], [0.9, 0.105], [0.1, 0.115], [0.8, 0.775]].sort(() => r() - 0.5);
  const chig = (x, y, s, a, t) => { g.save(); g.translate(x, y); g.rotate(a); const n = 13; for (let i = 0; i < n; i++) { const q = lerp(-1.18, 1.18, i / (n - 1)), w = 0.115; const L = g.createRadialGradient(0, s * 0.5, s * 0.1, 0, s * 0.5, s * 1.5); L.addColorStop(0, t[0]); L.addColorStop(0.55, t[1]); L.addColorStop(0.75, t[0]); L.addColorStop(1, t[2]); g.fillStyle = L; g.beginPath(); g.moveTo(0, s * 0.5); g.lineTo(Math.sin(q - w) * s * 1.35, s * 0.5 - Math.cos(q - w) * s * 1.35); g.quadraticCurveTo(Math.sin(q) * s * 1.52, s * 0.5 - Math.cos(q) * s * 1.52, Math.sin(q + w) * s * 1.35, s * 0.5 - Math.cos(q + w) * s * 1.35); g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,30,20,.32)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, s * 0.5); g.lineTo(Math.sin(q + w) * s * 1.38, s * 0.5 - Math.cos(q + w) * s * 1.38); g.stroke(); } g.fillStyle = t[1]; g.beginPath(); g.moveTo(-s * 0.42, s * 0.42); g.lineTo(s * 0.42, s * 0.42); g.lineTo(s * 0.2, s * 0.66); g.lineTo(-s * 0.2, s * 0.66); g.fill(); g.restore(); };
  const yul = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#d9653b'; g.strokeStyle = '#d9653b'; g.lineJoin = 'round'; g.lineWidth = s * 0.2; g.beginPath(); for (let i = 0; i < 10; i++) { const q = i * Math.PI / 5, R = i % 2 ? s * 0.34 : s; g.lineTo(Math.sin(q) * R, -Math.cos(q) * R); } g.closePath(); g.stroke(); g.fill(); g.fillStyle = 'rgba(255,214,170,.85)'; for (let k = 0; k < 5; k++) for (let i = 1; i < 8; i++) { const q = k * Math.PI * 2 / 5, R = i * s * 0.125; g.beginPath(); g.arc(Math.sin(q) * R, -Math.cos(q) * R, s * 0.035 * (1.3 - i * 0.09), 0, 7); g.fill(); if (i < 5) for (const e of [-1, 1]) { g.beginPath(); g.arc(Math.sin(q + e * 0.22 * (1.4 - i * 0.12)) * R, -Math.cos(q + e * 0.22 * (1.4 - i * 0.12)) * R, s * 0.022, 0, 7); g.fill(); } } g.restore(); };
  const tosh = (x, y, s) => { g.save(); g.translate(x, y); g.rotate(r() * 6); const L = g.createRadialGradient(-s * 0.3, -s * 0.3, s * 0.1, 0, 0, s * 1.1); const b = 90 + r() * 90; L.addColorStop(0, `rgb(${b + 70},${b + 64},${b + 60})`); L.addColorStop(1, `rgb(${b - 30},${b - 34},${b - 30})`); g.fillStyle = L; g.beginPath(); g.ellipse(0, 0, s, s * (0.6 + r() * 0.25), 0, 0, 7); g.fill(); g.restore(); };
  const T = [['#fbe9d6', '#e9b796', '#fff8ef'], ['#f6dfe2', '#d892a0', '#fff6f7'], ['#f4ead2', '#c9a06a', '#fffaf0']];
  joy.slice(0, 3).forEach(([x, y], i) => { const X = x * W, Y = y * H; if (i === 0) yul(X, Y, 62 + r() * 16, r() * 6); else chig(X, Y, 40 + r() * 18, (r() - 0.5) * 2.4, T[Math.floor(r() * 3)]); for (let k = 0; k < 4; k++) tosh(X + (r() - 0.5) * 210, Y + 60 + (r() - 0.5) * 120, 6 + r() * 12); });
  for (let k = 0; k < 26; k++) tosh(r() * W, r() * H, 2 + r() * 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}

export async function qur(ish) {
  const P = RANG[ish.rang] || RANG.oltin, r = rng(ish.urug || 21), D = ish.uzunlik;
  const K = new Kino({ blur: 1, fps: ish.fps, bloom: 0.28, chegara: 0.95, vinyet: 0.3, don: 0.024, ekspozitsiya: 1.06, toyinganlik: 0.9 });
  const Y = await yozma(ish, { shrift: ish.shrift || (r() < 0.5 ? '/kino/shrift/MarckScript-400.ttf' : '/kino/shrift/Caveat-700.ttf'), r, cy: 740, bh: 820, maxS: 262, lh: 1.04, qalin: 0.034, boshi: 0.85 }), { J, g } = Y, ku = kuch(ish), za = zarb(ish);
  const mt = new THREE.CanvasTexture(Y.cv); mt.generateMipmaps = true; mt.minFilter = THREE.LinearMipmapLinearFilter; mt.colorSpace = THREE.NoColorSpace;
  const iz = [];
  const izChiz = () => { g.fillStyle = 'rgb(0,150,0)'; for (const q of iz) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(q.o * 0.92, 0.92); g.beginPath(); g.ellipse(0, -26, 21, 31, 0.1, 0, 7); g.ellipse(4, 34, 16, 22, 0, 0, 7); g.ellipse(4, 6, 12, 26, 0, 0, 7); g.fill(); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(-15 + k * 9, -66 + k * k * 1.5, 6.6 - k * 0.8, 8 - k, 0, 0, 7); g.fill(); } g.restore(); } };
  const u = { mt: { value: mt }, bt: { value: buyumlar(r) }, tt: { value: 0 }, F: { value: 0 }, Hl: { value: 0 }, er: { value: 0 }, q1: { value: kol(P.q1) }, q2: { value: kol(P.q2) }, nur: { value: kol(P.nur) }, soya: { value: kol(P.soya) }, s1: { value: kol(P.s1) }, s2: { value: kol(P.s2) }, kop: { value: kol(P.kop) }, L: { value: new THREE.Vector3(...P.L).normalize() }, sd: { value: r() * 50 } };
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: u, vertexShader: 'out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `in vec2 v;out vec4 chiq;uniform sampler2D mt,bt;uniform float tt,F,Hl,er,sd;uniform vec3 q1,q2,nur,soya,s1,s2,kop,L;${GLSL_SHOVQIN}
    float wor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y);vec2 o=vec2(hs(i+g),hs(i+g+17.3));o=.5+.42*sin(tt*.7+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
    float old(float x){return .017*sin(x*4.7+tt*.5+sd)+.011*sin(x*10.3-tt*.8+2.)+.016*(vn(vec2(x*9.+sd,tt*.35))-.5)+.007*(vn(vec2(x*34.,tt*.6))-.5);}
    float bal(vec2 q,float k){vec4 a=textureLod(mt,q,1.6),b=textureLod(mt,q,4.4);float t=smoothstep(.12,.8,a.r)*k;float e=smoothstep(.03,.5,textureLod(mt,q,3.6).r)*(1.-smoothstep(.12,.7,a.r))*k;vec4 c=textureLod(mt,q,2.6);float o=smoothstep(.1,.5,c.g);float oe=smoothstep(.02,.24,textureLod(mt,q,4.6).g)*(1.-o);
      vec2 p=vec2(q.x,q.y/.5625);vec2 pr=mat2(.809,.588,-.588,.809)*p;float n=fbm(pr*6.+sd)*.5+fbm(pr*21.+fbm(p*5.)*2.)*.13;return -t*.9+e*.36-o*.62+oe*.3+n*.62;}
    void main(){vec2 p=vec2(v.x,v.y/.5625);float fr=F+old(v.x);float d=fr-v.y;float suvda=step(0.,d);float k=1.-er*smoothstep(.0,.16,d+.02);
      vec2 rf=suvda*vec2(vn(p*9.+tt*.6)-.5,vn(p*9.-tt*.5+7.)-.5)*.012*smoothstep(0.,.1,d);vec2 q=v+rf;
      vec2 e=vec2(2./1080.,2./1920.);float h=bal(q,k);vec2 G=vec2(bal(q+vec2(e.x,0.),k)-h,bal(q+vec2(0.,e.y),k)-h);vec3 N=normalize(vec3(-G*2.6,.42));
      // yorug'lik va harf ichidagi soya
      float nl=max(dot(N,L),0.);float sh=0.;for(int i=1;i<6;i++){vec2 o=q+L.xy*vec2(1.,.5625)*float(i)*.0042;sh=max(sh,(bal(o,k)-h)-float(i)*.085);}sh=smoothstep(.02,.42,sh);
      float dona=hs(floor(q*vec2(1080.,1920.)));float dona2=hs(floor(q*vec2(540.,960.))+3.);vec3 qum=mix(q2,q1,.45+.5*fbm(p*3.+sd))*(.86+.2*dona+.1*dona2);qum=mix(qum,qum*vec3(.55,.5,.5),step(.985,dona2)*.8);
      vec4 hm=textureLod(mt,q,1.);float ich=smoothstep(.16,.66,hm.r)*k;vec3 c=qum*(soya*.95+nur*mix(nl,.62,ich*.8)*1.75*(1.-sh*.82*(1.-ich*.75)));c+=nur*step(.9978,dona)*nl*1.4;
      float cheti=smoothstep(.05,.45,textureLod(mt,q-L.xy*vec2(1.,.5625)*-.004,3.).r)*(1.-ich)*k;float ust=smoothstep(.1,.7,textureLod(mt,q+L.xy*vec2(1.,.5625)*.0042,1.6).r);c*=mix(vec3(1.),mix(vec3(.37,.32,.34),vec3(.21,.18,.21),1.-ust),ich);c*=1.+.20*cheti;
      // buyumlar
      vec2 so=v-L.xy*vec2(1.,.5625)*-.011;float bs=textureLod(bt,v+L.xy*vec2(1.,.5625)*.011,3.2).a;c*=1.-.62*bs*(1.-suvda*.5);vec4 B=texture(bt,v+rf*.6);c=mix(c,B.rgb/max(B.a,.001)*(soya*.6+nur*1.08),B.a);
      // nam qum
      float nam=smoothstep(Hl+.03,Hl-.012,v.y-old(v.x)*.8);c=mix(c,c*vec3(.52,.5,.55)+mix(s1,nur,.5)*.055,nam*.88);
      if(d>-.02){// ko'pik soyasi
        c*=1.-.35*smoothstep(-.012,0.,d)*(1.-suvda);}
      if(suvda>.5){float ch=smoothstep(0.,.42,d);vec3 sv=mix(s1,s2,smoothstep(.03,.62,d));float ca=pow(1.-clamp(wor(p*7.+fbm(p*3.+tt*.1)*1.4)*1.35,0.,1.),5.);
        c=mix(c*mix(vec3(1.),s1*1.35,smoothstep(0.,.1,d)),sv,clamp(.18+ch*1.05,0.,.93));c+=nur*ca*.34*smoothstep(.02,.1,d)*(1.-ch*.7);
        vec2 w=vec2(vn(p*vec2(16.,26.)+vec2(0.,tt*1.2)),vn(p*vec2(30.,44.)-vec2(tt*.7,0.)));c+=nur*pow(max(w.x*w.y,0.),6.)*7.*smoothstep(.05,.2,d);
        // ko'pik: oldingi zich chiziq + to'rsimon izlar
        float to=wor(p*22.+fbm(p*6.)*2.),t2=wor(p*48.+4.);float ol=smoothstep(.034+.016*vn(vec2(v.x*22.,tt)),.0,d);float bir=ol*(.62+.6*smoothstep(.34,.02,t2));
        float iz1=smoothstep(.055,.0,abs(d-.095-.03*vn(vec2(v.x*6.,tt*.3))))*smoothstep(.17,.03,to);float iz2=smoothstep(.09,.0,abs(d-.235-.05*vn(vec2(v.x*4.+3.,tt*.2))))*smoothstep(.13,.02,to);float iz3=smoothstep(.5,.85,fbm(p*4.+vec2(0.,tt*.22)))*smoothstep(.12,.02,to)*smoothstep(.2,.4,d)*.8;
        float f=clamp(bir+iz1*.95+iz2*.8+iz3,0.,1.);c=mix(c,kop*(.72+.4*nur)*(.86+.2*t2),f*.97);}
      chiq=vec4(max(c,0.),1.);}` });
  // to'lqin fronti: boshida hammasi suv ostida — chekinadi; keyin past to'lqinlar; oxirida yana qoplaydi
  const TOP = 1.16, T1 = 1.25, T2 = D - 2.0, per = 5.2, past = (t) => { const f = ((t + 1.6) % per) / per, s = f < 0.34 ? ss(f / 0.34) : 1 - ss((f - 0.34) / 0.66); return lerp(0.075, 0.205, s); };
  const front = (t) => { if (t < T1) return lerp(TOP, past(T1), eo(seg(t, 0, T1))); if (t > T2) return lerp(past(T2), TOP, eio(seg(t, T2, D - 0.12))); return past(t); };
  const holl = (t) => { let m = 0; for (let k = 0; k < 40; k++) { const s = t - k * 0.12; if (s < 0) break; m = Math.max(m, front(s) - k * 0.0035); } return t < 4.7 ? Math.max(m, TOP - seg(t, 0.7, 6.5) * 1.1) : m; };
  J.tola = Math.min(J.tugash + 1.2, T2 - 0.4);
  return { D, J, kadr: (t) => { K.f.qora.value = 0; K.kadr(t, (s, target) => { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; izChiz(); Y.chiz(s); mt.needsUpdate = true; u.tt.value = s; u.F.value = front(s); u.Hl.value = holl(s); u.er.value = s > T2 ? 1 : 0; K.pass(mat, target); }); } };
}
