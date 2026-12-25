// «Deraza»: yomg'irli kecha, terlagan oynaga barmoq bilan yozilgan so'zlar. Harfdan tomchi oqadi, tokchada issiq choy.
import { THREE, Kino, W, H, clamp, lerp, seg, ss, eo, eio, rng, joyla, reja, kuch, zarb, okina, GLSL_SHOVQIN } from '../lib/kino.js';

const RANG = {
  kecha: { fon: ['#050b1c', '#0a1a3a'], tum: '#7f9cc4', ch: ['#ffb15a', '#ff7a3c', '#ffd89a', '#6fb7ff', '#ff4f5e', '#9fe0ff'], k: 1 },
  neon: { fon: ['#0d0420', '#1c0a3d'], tum: '#a58bd6', ch: ['#ff3fa4', '#8a5bff', '#2fe0ff', '#ff8ad0', '#5affc8', '#ffb347'], k: 1.05 },
  ormon: { fon: ['#0a1a14', '#1d3a2c'], tum: '#a3c4ae', ch: ['#ffe7a8', '#ffc56b', '#bfe8b0', '#8fd6a0', '#fff3cf', '#e0ffb8'], k: 0.85 },
  qor: { fon: ['#0c1428', '#24344f'], tum: '#b8c8e2', ch: ['#ffd18a', '#ffb560', '#ffe9c4', '#cfe2ff', '#ffc27a', '#ffffff'], k: 0.95 },
};
export const ranglar = Object.keys(RANG);
const kol = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };

/** Paxta gulli piyola (kanvasda, ozgina xira — old plandagi buyum). */
function piyola(rang) {
  const c = document.createElement('canvas'); c.width = 520; c.height = 340; const g = c.getContext('2d'); g.filter = 'blur(2.2px)';
  const L = g.createLinearGradient(40, 0, 480, 0); L.addColorStop(0, '#6d7f99'); L.addColorStop(0.28, '#e9eef6'); L.addColorStop(0.55, '#c6d0df'); L.addColorStop(1, '#4a5871');
  const kosa = () => { g.beginPath(); g.moveTo(50, 70); g.bezierCurveTo(60, 210, 140, 285, 190, 296); g.lineTo(330, 296); g.bezierCurveTo(380, 285, 460, 210, 470, 70); g.closePath(); };
  kosa(); g.fillStyle = L; g.fill(); g.save(); kosa(); g.clip();
  const K = '#1d3f8f'; g.fillStyle = K; g.strokeStyle = K; g.fillRect(0, 84, 520, 9); g.fillRect(0, 246, 520, 14);
  for (let i = 0; i < 5; i++) { const x = 60 + i * 100, y = 168; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 44, 0, 7); g.stroke(); for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k - 1) * 1.05; g.beginPath(); g.ellipse(x + Math.cos(a) * 19, y + Math.sin(a) * 19, 17, 11, a, 0, 7); g.fillStyle = '#f7f9fd'; g.fill(); g.lineWidth = 4; g.stroke(); } g.fillStyle = K; g.beginPath(); g.arc(x, y + 22, 7, 0, 7); g.fill(); }
  const S = g.createLinearGradient(0, 60, 0, 300); S.addColorStop(0, 'rgba(6,10,24,.1)'); S.addColorStop(1, 'rgba(6,10,24,.72)'); g.fillStyle = S; g.fillRect(0, 60, 520, 260); const Q = g.createLinearGradient(50, 0, 470, 0); Q.addColorStop(0, 'rgba(4,8,20,.75)'); Q.addColorStop(0.3, 'rgba(4,8,20,.05)'); Q.addColorStop(0.62, 'rgba(4,8,20,.25)'); Q.addColorStop(1, 'rgba(4,8,20,.85)'); g.fillStyle = Q; g.fillRect(0, 60, 520, 260); g.restore();
  g.beginPath(); g.ellipse(260, 70, 210, 26, 0, 0, 7); g.fillStyle = '#dfe6f0'; g.fill(); g.beginPath(); g.ellipse(260, 73, 194, 20, 0, 0, 7); const C = g.createLinearGradient(70, 0, 450, 0); C.addColorStop(0, '#3c1a08'); C.addColorStop(0.5, '#a5561c'); C.addColorStop(1, '#2c1206'); g.fillStyle = C; g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function qur(ish) {
  const P = RANG[ish.rang] || RANG.kecha, r = rng(ish.urug || 11), D = ish.uzunlik;
  const ff = new FontFace('Qolda', `url(${ish.shrift || '/kino/shrift/Caveat-700.ttf'})`); document.fonts.add(await ff.load());
  const K = new Kino({ blur: 1, fps: ish.fps, bloom: 0.42, chegara: 0.8, vinyet: 0.45, don: 0.04, ekspozitsiya: 1.12, abber: 0.0018 });
  // --- yozuv: niqob kanvasi
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: false }), FS = 100;
  g.font = `${FS}px Qolda`; const len = (s) => g.measureText(s).width / FS, matn = okina(ish.matn).replace(/[ʻʼ]/g, '’');
  const J0 = joyla(matn, len, 860, ish.muallif ? 780 : 860, 0.98, 250, 7), sz = J0.size, y0 = 780 - (J0.n * 0.98 * sz) / 2 + sz * 0.72, soz = [];
  J0.qator.forEach(([a, b], k) => { const ln = J0.words.slice(a, b), full = len(ln.join(' ')) * sz; let x = W / 2 - full / 2 + (r() - 0.5) * 40; ln.forEach((w, i) => { const e = len(w) * sz; soz.push({ w, x, y: y0 + k * 0.98 * sz + (r() - 0.5) * 12, e, a: (r() - 0.5) * 0.035 }); x += e + len(' ') * sz; }); });
  const J = reja(ish, soz.length, { boshi: 0.1 }), ku = kuch(ish), za = zarb(ish); soz.forEach((s, i) => { s.t = J.T[i]; s.d = clamp(s.w.length * 0.055, 0.2, 0.5); s.oq = Array.from({ length: r() < 0.62 ? 1 : 2 }, () => ({ x: s.x + s.e * lerp(0.12, 0.9, r()), y: s.y - sz * lerp(0, 0.12, r()), L: lerp(90, 330, r() * r()), t: s.t + s.d + lerp(0.3, 1.6, r()), f: r() * 9, v: lerp(1.6, 4, r()) })); });
  const mt = new THREE.CanvasTexture(cv); mt.generateMipmaps = false; mt.minFilter = THREE.LinearFilter; mt.colorSpace = THREE.NoColorSpace; mt.flipY = true;
  const yurakT = J.final - 0.6;
  const yoz = (t) => {
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.lineJoin = g.lineCap = 'round'; g.font = `${sz}px Qolda`; g.textBaseline = 'alphabetic';
    for (const s of soz) { const p = eio(seg(t, s.t - 0.05, s.t + s.d)) * 0.999; if (p <= 0) continue; g.save(); if (p < 0.998) { g.beginPath(); const X = s.x - 20 + (s.e + 40) * p; g.moveTo(s.x - 40, 0); g.lineTo(X + 26, 0); g.lineTo(X - 26, H); g.lineTo(s.x - 40, H); g.clip(); } g.translate(s.x, s.y); g.rotate(s.a); g.strokeStyle = g.fillStyle = '#f00'; g.lineWidth = sz * 0.058; g.strokeText(s.w, 0, 0); g.fillText(s.w, 0, 0); g.restore();
      for (const o of s.oq) { const q = eo(seg(t, o.t, o.t + o.v)); if (q <= 0) continue; g.strokeStyle = '#0f0'; g.fillStyle = '#0f0'; g.lineWidth = 9; g.beginPath(); g.moveTo(o.x, o.y); const n = 12; let X = o.x, Y = o.y; for (let i = 1; i <= n; i++) { Y = o.y + o.L * q * i / n; X = o.x + Math.sin(Y * 0.018 + o.f) * 5; g.lineTo(X, Y); } g.stroke(); g.beginPath(); g.ellipse(X, Y, 10, 14, 0, 0, 7); g.fill(); } }
    if (ish.muallif) { const p = eio(seg(t, J.muallif, J.muallif + 0.7)); if (p > 0) { const s2 = Math.min(92, 700 / len('— ' + ish.muallif)); g.save(); g.font = `${s2}px Qolda`; const e = len('— ' + ish.muallif) * s2, x = W / 2 - e / 2, y = y0 + (J0.n - 1) * 0.98 * sz + s2 * 1.5; g.beginPath(); g.rect(0, 0, x + (e + 30) * p, H); g.clip(); g.strokeStyle = g.fillStyle = '#f00'; g.lineWidth = 6; g.strokeText('— ' + okina(ish.muallif).replace(/[ʻʼ]/g, '’'), x, y); g.fillText('— ' + okina(ish.muallif).replace(/[ʻʼ]/g, '’'), x, y); g.restore(); } }
    else { const p = eio(seg(t, yurakT, yurakT + 0.9)); if (p > 0) { const cx = W / 2 + 6, cy = y0 + (J0.n - 1) * 0.98 * sz + 150; g.save(); g.strokeStyle = '#f00'; g.lineWidth = 22; g.beginPath(); const n = 60; for (let i = 0; i <= n * p; i++) { const a = (i / n) * Math.PI * 2 + 0.12, x = cx + 62 * Math.pow(Math.sin(a), 3) * 1.06, y = cy - 4.1 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore(); } }
    mt.needsUpdate = true;
  };
  // --- tashqaridagi shahar: yorug'lik doiralari
  const NB = 92, qor = ish.rang === 'qor', B = Array.from({ length: NB }, (_, i) => { const past = i < NB * 0.62; return { x: lerp(-0.1, 1.1, r()), y: past ? lerp(0.12, 0.5, Math.pow(r(), 0.8)) : lerp(0.42, 0.98, r()), s: past ? lerp(0.02, 0.062, r()) : lerp(0.012, 0.036, r()), c: kol(P.ch[Math.floor(r() * P.ch.length)]), k: lerp(0.1, 0.62, r() * r()) * (past ? 0.62 : 0.85), v: i % 9 === 0 ? lerp(-0.035, 0.035, r()) : lerp(-0.002, 0.002, r()), f: r() * 9 }; });
  const bg = new THREE.InstancedBufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); bg.setIndex([0, 1, 2, 0, 2, 3]); bg.instanceCount = NB;
  const ia = new THREE.InstancedBufferAttribute(new Float32Array(NB * 4), 4), ic = new THREE.InstancedBufferAttribute(new Float32Array(NB * 3), 3); bg.setAttribute('ia', ia); bg.setAttribute('ic', ic);
  const bs = new THREE.Scene(), bm = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthTest: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute vec4 ia;attribute vec3 ic;varying vec2 q;varying vec4 c;void main(){q=position.xy;c=vec4(ic,ia.w);gl_Position=vec4((ia.xy*2.-1.)+position.xy*vec2(ia.z*2.,ia.z*2.*.5625),0.,1.);}', fragmentShader: 'varying vec2 q;varying vec4 c;void main(){float a=atan(q.y,q.x);float k=cos(3.14159/7.)/cos(mod(a+.3,6.28318/7.)-3.14159/7.);float d=length(q)/mix(1.,k,.55);float f=smoothstep(1.,.9,d)*(.62+.38*smoothstep(.5,.98,d));gl_FragColor=vec4(c.rgb*c.a*f,1.);}' })); bm.frustumCulled = false; bs.add(bm);
  const rt = (w) => new THREE.WebGLRenderTarget(w, w * 16 / 9, { type: THREE.HalfFloatType, depthBuffer: false }), sh = rt(540), xi = [rt(270), rt(135), rt(68), rt(34)], xu = [rt(270), rt(135), rt(68)], cam = K.cam;
  const u = { sh: { value: sh.texture }, xi: { value: xu[0].texture }, mt: { value: mt }, pt: { value: piyola() }, tt: { value: 0 }, f1: { value: kol(P.fon[0]) }, f2: { value: kol(P.fon[1]) }, tm: { value: kol(P.tum) }, e: { value: 0 }, so: { value: 0 }, qr: { value: qor ? 1 : 0 }, kk: { value: P.k } };
  const oyna = new THREE.ShaderMaterial({ depthTest: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D sh,xi,mt,pt;uniform vec3 f1,f2,tm;uniform float tt,e,so,qr,kk;${GLSL_SHOVQIN}
    vec3 h3(vec2 p){vec3 q=vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9)));return fract(sin(q)*43758.5453);}
    vec3 fon(vec2 p,float x){vec3 c=mix(f2,f1,smoothstep(.1,.85,p.y));return c+(x>.5?texture2D(xi,p).rgb:texture2D(sh,p).rgb);}
    // turgan mayda tomchilar: xy — normal, z — niqob
    vec3 turgan(vec2 p,float sc,float sd,float zich){vec2 g=p*sc,i=floor(g),f=fract(g)-.5;vec3 h=h3(i+sd);if(h.z<zich)return vec3(0.);float um=fract(tt*.05+h.x*7.);float R=(.1+.26*h.y*h.y)*smoothstep(0.,.12,um)*smoothstep(1.,.85,um);vec2 o=(h.xy-.5)*.5;vec2 d=(f-o)*vec2(1.,.86);float l=length(d);return vec3(d/max(R,.001),smoothstep(R,R*.72,l))*step(l,R);}
    // oqib tushayotgan tomchi: xy — normal, z — tomchi, w — tozalangan iz
    vec4 oqar(vec2 p,float n,float sd){vec2 g=vec2(p.x*n,p.y);float i=floor(g.x);float fx=fract(g.x)-.5;vec3 h=h3(vec2(i,sd));float per=lerpf(7.,15.,h.x);float q=(tt+h.y*per)/per;float k=floor(q);q-=k;vec3 h2=h3(vec2(i+k*17.,sd+3.));if(h2.z<.42)return vec4(0.);
      float yy=1.9-2.1*(q+.055*sin(q*37.+h.z*6.)+.03*sin(q*71.));float xo=(h2.x-.5)*.55+.1*sin(p.y*17.+h2.y*9.)+.05*sin(p.y*41.);float R=.13+.12*h2.y;vec2 d=vec2(fx-xo,(p.y-yy)*n*.82);float l=length(d);float t=smoothstep(R,R*.7,l);
      float iz=smoothstep(R*.75,R*.3,abs(fx-xo))*step(yy,p.y)*exp(-(p.y-yy)*2.2);return vec4(d/R*t,t,iz);}
    void main(){vec2 p=vec2(v.x,v.y/.5625);
      vec3 N=vec3(0.);float toza=0.;
      vec3 a=turgan(p,26.,1.,.7),b=turgan(p,54.,5.,.74),c=turgan(p+.37,15.,9.,.84);N=a.z>0.?a:(c.z>0.?c:b);
      vec4 o1=oqar(p,7.,2.),o2=oqar(p+vec2(.05,0.),11.,8.);if(o1.z>0.)N=o1.xyz;else if(o2.z>0.)N=o2.xyz;toza=max(o1.w,o2.w*.8);if(toza>.35&&o1.z+o2.z<=0.)N*=step(.6,hs(floor(p*46.)));
      vec2 w=(vec2(vn(p*24.),vn(p*24.+7.))-.5)*.0052;vec2 e1=vec2(1.6/1080.,1.6/1920.);vec4 m=texture2D(mt,v+w);float T=smoothstep(.28,.62,m.r),Dq=smoothstep(.3,.6,m.g);
      vec2 gr=vec2(texture2D(mt,v+w+vec2(e1.x*3.,0.)).r-texture2D(mt,v+w-vec2(e1.x*3.,0.)).r,texture2D(mt,v+w+vec2(0.,e1.y*3.)).r-texture2D(mt,v+w-vec2(0.,e1.y*3.)).r);
      vec2 gd=vec2(texture2D(mt,v+w+vec2(e1.x*3.,0.)).g-texture2D(mt,v+w-vec2(e1.x*3.,0.)).g,texture2D(mt,v+w+vec2(0.,e1.y*3.)).g-texture2D(mt,v+w-vec2(0.,e1.y*3.)).g);
      float yozuv=max(T,Dq)*(1.-so);
      float par=.5+.5*fbm(p*3.+vec2(0.,tt*.015));vec3 xira=fon(v+vec2(0.,.004),1.);
      vec3 tum=(xira*1.05+tm*(.21+.2*par)*kk)*(1.+.1*e)+tm*.022*(hs(v*vec2(1080.,1920.))-.5);
      vec3 toz=fon(v+w*2.-gr*.02,0.)*.62;
      vec3 col=mix(tum,mix(xira,toz,.55),clamp(toza*.85,0.,.85));
      // yozilgan joy: toza oyna, chetida suv bo'rtig'i
      vec3 ich=toz*1.05+f2*.32;ich+=tm*.55*max(0.,dot(normalize(gr+1e-5),vec2(-.6,.8)))*smoothstep(.12,.7,length(gr))*.9;col=mix(col,ich,yozuv);
      col=mix(col,fon(v-gd*.05,0.)*1.1+tm*.35*max(0.,dot(normalize(gd+1e-5),vec2(-.6,.8)))*step(.05,length(gd)),Dq*(1.-T)*(1.-so)*.85);
      if(N.z>0.&&yozuv<.45){vec2 q=N.xy;float z=sqrt(max(0.,1.-dot(q,q)));vec3 rf=fon(v-q*vec2(.05,.045)*(1.4-z),0.);vec3 td=rf*1.5+tm*.07+xira*.22;td+=vec3(1.)*pow(max(0.,dot(normalize(vec3(q*vec2(1.,1.),z)),normalize(vec3(-.5,.62,.6)))),26.)*.9;td*=.6+.4*z;col=mix(col,td,N.z*.86);}
      // qor (tashqarida)
      if(qr>0.){for(int k=0;k<3;k++){float s=10.+float(k)*9.;vec2 q=vec2(p.x+.05*sin(tt*.6+p.y*3.+float(k)),p.y+tt*(.13-.03*float(k)))*s;vec2 i=floor(q);vec2 f=fract(q)-.5;vec3 h=h3(i+float(k)*31.);float l=length(f-(h.xy-.5)*.6);col+=vec3(.55,.62,.75)*smoothstep(.2*h.z+.05,0.,l)*(1.-yozuv*.4)*.42*step(.55,h.z);}}
      // tokcha va piyola
      float ty=.172;float tk=smoothstep(ty+.0016,ty,v.y);vec3 yog=mix(vec3(.028,.017,.012),vec3(.11,.062,.035),smoothstep(0.,ty,v.y)*(.6+.5*vn(vec2(p.x*3.,p.y*70.))));yog+=xira*.16*smoothstep(ty-.05,ty,v.y);col=mix(col,yog,tk);
      vec2 pq=(v-vec2(.075,.118))/vec2(.30,.1104);if(pq.x>0.&&pq.x<1.&&pq.y>0.&&pq.y<1.){vec4 c4=texture2D(pt,pq);vec3 pc=c4.rgb*(.42+.55*texture2D(xi,vec2(.2,.35)).rgb+.08*e);col=mix(col,pc,c4.a);}
      vec2 bq=(v-vec2(.225,.2))*vec2(1.,1.777);float by=bq.y;if(by>0.&&by<.52){float eg=.03*sin(by*13.-tt*1.5)+.03*(vn(vec2(by*9.-tt*.9,3.))-.5);float n=fbm(vec2((bq.x-eg)*15.,by*6.-tt*.62));float st=smoothstep(.075+by*.12,0.,abs(bq.x-eg))*smoothstep(.36,.75,n)*smoothstep(0.,.05,by)*smoothstep(.52,.12,by);col+=(tm*.42+vec3(.1,.075,.05))*st*.75*(1.-yozuv*.6);}
      gl_FragColor=vec4(max(col,0.),1.);}`.replace('lerpf(7.,15.,h.x)', 'mix(7.,15.,h.x)') });
  const chiz = (t, target) => {
    B.forEach((b, i) => { let x = b.x + b.v * t; x = ((x + 0.15) % 1.3 + 1.3) % 1.3 - 0.15; ia.setXYZW(i, x + 0.012 * Math.sin(t * 0.1), b.y, b.s, b.k * (0.86 + 0.14 * Math.sin(t * (0.7 + b.f * 0.3) + b.f * 5)) * (0.9 + 0.22 * ku(t) + 0.16 * za(t))); ic.setXYZ(i, b.c.x, b.c.y, b.c.z); }); ia.needsUpdate = ic.needsUpdate = true;
    const R = K.r; R.setRenderTarget(sh); R.setClearColor(0, 1); R.clear(); R.render(bs, cam);
    let s = sh; xi.forEach((x) => { K.mDown.uniforms.a.value = s.texture; K.mDown.uniforms.p.value.set(1.5 / s.width, 1.5 / s.height); K.mDown.uniforms.c.value = 0; K.pass(K.mDown, x); s = x; });
    for (let i = 2; i >= 0; i--) { K.mUp.uniforms.a.value = s.texture; K.mUp.uniforms.b.value = xi[i].texture; K.mUp.uniforms.p.value.set(1.4 / s.width, 1.4 / s.height); K.mUp.uniforms.k.value = 1.5; K.pass(K.mUp, xu[i]); s = xu[i]; } K.mUp.uniforms.k.value = 0.9;
    u.tt.value = t; u.e.value = ku(t); u.so.value = ss(seg(t, D - 1.5, D - 0.2)); yoz(t); K.pass(oyna, target);
  };
  return { D, J, kadr: (t) => { K.f.qora.value = 0; K.kadr(t, chiz); } };
}
