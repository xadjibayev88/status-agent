// «Klip»: qo'shiq subtitri uchun noodatiy, matnsiz harakatli fonlar (egasi 2027-01-02: «fonlarni ham noodatiy qil motion qilib»).
// Oltita sahna, hammasi kod bilan chizilgan va qo'shiq zarbiga sezgir. Yozuv zonasi (tepadan 24–42%) doim sokin va to'q.
import { THREE, Kino, W, H, clamp, lerp, seg, ss, eio, rng, kuch, zarb, silkit, GLSL_SHOVQIN } from '../lib/kino.js';

// [to'q, o'rta, yorug', urg'u]
const RANG = {
  tun: ['#050818', '#1c2c6e', '#7d9bff', '#ffd9a0'], gul: ['#12040f', '#6a1a4e', '#ff86b8', '#ffe0c4'], dengiz: ['#020d14', '#0d4a5c', '#5fd6d8', '#fff0c9'],
  olov: ['#0f0504', '#7a2412', '#ff8a4a', '#ffe6a8'], binafsha: ['#0a0418', '#4a1f8a', '#b78bff', '#ffc2ea'], kumush: ['#07080c', '#3a4256', '#c6d2ea', '#fff3dc'],
};
export const ranglar = Object.keys(RANG);
const TO = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const V3 = (c) => { const k = new THREE.Color(c); return new THREE.Vector3(k.r, k.g, k.b); };
const SKY = `vec3 yul(vec2 p,float tt){vec2 g=p*vec2(46.,82.),i=floor(g),q=fract(g)-.5;float h=hs(i);return vec3(step(.92,h)*smoothstep(.16,0.,length(q-(vec2(hs(i+1.),hs(i+2.))-.5)*.6))*(.45+.55*sin(tt*(1.+3.*hs(i+3.))+h*90.)));}`;

/** To'liq ekranli shader sahna. fs: void main(), uniformlar: tt, z (zarb), e (kuch), c0..c3, sd (urug'), D. */
function tekis(ish, fs, op = {}) {
  const P = RANG[ish.rang].map(V3), r = rng(ish.urug || 3), K = new Kino({ blur: 2, qopqoq: 0.5, fps: ish.fps, bloom: 0.5, chegara: 0.85, vinyet: 0.36, don: 0.03, abber: 0.0014, ...op }), ku = kuch(ish), za = zarb(ish, 4);
  const u = { tt: { value: 0 }, z: { value: 0 }, e: { value: 0 }, sd: { value: r() * 50 }, D: { value: ish.uzunlik }, c0: { value: P[0] }, c1: { value: P[1] }, c2: { value: P[2] }, c3: { value: P[3] } };
  const m = new THREE.ShaderMaterial({ depthTest: false, uniforms: u, vertexShader: TO, fragmentShader: `varying vec2 v;uniform float tt,z,e,sd,D;uniform vec3 c0,c1,c2,c3;${GLSL_SHOVQIN}${SKY}\n${fs}` });
  return (t) => K.kadr(t, (s, target) => { u.tt.value = s; u.z.value = za(s); u.e.value = ku(s); K.pass(m, target); });
}

const ESHIK = `
  // dengiz ustida turgan ochiq eshik: ichidan yorug'lik chiqadi
  const float UF=.33;
  float quti(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
  vec3 dunyo(vec2 p){float h=clamp((p.y-UF)/(1.-UF),0.,1.);vec3 s=mix(c1*.55,c0,smoothstep(0.,.5,h));s+=c2*.1*exp(-h*9.);s+=yul(p,tt)*smoothstep(.06,.4,h)*.7;
    float cl=fbm(vec2(p.x*2.2+tt*.02+sd,p.y*8.));s=mix(s,c1*.5+c2*.05,smoothstep(.55,.9,cl)*smoothstep(.0,.15,h)*smoothstep(.6,.2,h)*.5);
    vec2 q=(p-vec2(.5,UF+.088))*vec2(1.,1.7778);float d=quti(q,vec2(.082,.168)),nur=1.+.35*z+.3*e;
    s+=(c3*.5+c2*.25)*exp(-max(d,0.)*9.)*.55*nur;float a=atan(q.y+.02,q.x);float shu=pow(vn(vec2(a*7.+sd,tt*.25))*vn(vec2(a*15.-sd,tt*.4)),1.3);s+=c3*shu*exp(-max(d,0.)*4.2)*.85*nur*step(0.,d)*mix(1.,.3,smoothstep(.56,.66,p.y));
    if(d<0.){vec2 w=q*3.;float bul=fbm(w*1.4+vec2(tt*.08,-tt*.05));vec3 ic=mix(c3*1.5,c2*1.15,smoothstep(.35,.8,bul));s=ic*(1.05+.35*nur);}
    float r=abs(d-.008)-.008;s=mix(s,c0*.4+c1*.12,smoothstep(.0014,-.0014,r));
    // ochilgan tabaqa (o'ngga qaragan, perspektivada)
    float x=(q.x-.098)/.085;if(x>0.&&x<1.){float yk=mix(.168,.196,x);if(abs(q.y+.004*x)<yk){vec3 t=mix(c1*.9,c0*.8,x);float in1=step(.16,x)*step(x,.84)*(step(.03,q.y)*step(q.y,yk-.035)+step(-yk+.035,q.y)*step(q.y,-.03));t*=mix(1.,.62,in1);t+=c3*.35*exp(-x*3.5)*nur;t+=c3*1.2*smoothstep(.014,.0,length((vec2(x,q.y)-vec2(.9,-.01))*vec2(.085,1.)));s=t;}}
    return s;}
  void main(){vec2 k=(v-vec2(.5,.40))*mix(1.05,.86,smoothstep(0.,1.,tt/D))+vec2(.5,.40);k.x+=.006*sin(tt*.35);vec3 s;
    if(k.y>UF)s=dunyo(k);else{float d=UF-k.y,o=d/UF;float y=pow(d+.012,.52)*62.;float w=fbm(vec2(k.x*6.+sd,y-tt*.9))-.5;float hal=sin(length(vec2((k.x-.5)*2.2,d*9.))*26.-tt*5.)*exp(-d*7.)*.25*z;
      vec2 p=vec2(k.x+(w+hal)*(.01+.11*o),UF+d*1.02+(w+hal)*(.01+.07*o));s=dunyo(p)*mix(.9,.34,o);float yt=smoothstep(.6,.82,vn(vec2(k.x*30.,pow(d+.008,.5)*150.-tt*1.9)));float ust=exp(-pow((k.x-.5)/(.07+.2*o),2.));s+=c3*yt*ust*(.5+.5*z)*smoothstep(0.,.03,d);s+=c2*.06*yt;}
    // eshikdan uchib chiqayotgan uchqunlar
    for(int i=0;i<26;i++){float f=float(i),h=hs(vec2(f,sd)),ph=fract(tt*(.05+.06*h)+hs(vec2(sd,f)));vec2 o=vec2(.5+(hs(vec2(f,7.))-.5)*(.1+ph*.95)+.03*sin(tt*.8+f*3.),UF+.07+ph*(.2+.45*h));float l=length((k-o)*vec2(1.,1.7778));s+=c3*(.00004/(l*l+.00003))*sin(ph*3.14)*(.35+.9*h);}
    gl_FragColor=vec4(s,1.);}`;

const PLASTINKA = `
  // dengizdan chiqayotgan oy — aylanayotgan plastinka
  const float UF=.37;
  vec3 disk(vec2 q,float R,out float a){float l=length(q);a=smoothstep(R,R-.0025,l);if(l>R)return vec3(0.);float n=l/R,an=atan(q.y,q.x);
    float yo=.5+.5*sin(l*900.);yo=mix(.7,1.,yo)*mix(.82,1.,step(.5,hs(vec2(floor(n*9.),3.))));vec3 s=c0*.7+c1*.06;
    float b1=pow(abs(cos(an-.9+.05*sin(tt*.7))),26.),b2=pow(abs(cos(an+.75)),34.);s+=(c2*.75+c3*.2)*(b1+.55*b2)*yo*smoothstep(.34,.42,n)*(.65+.5*z);s+=c1*.16*yo;
    s+=c2*.9*smoothstep(.955,1.,n);s*=1.-.75*smoothstep(.004,.0,abs(n-.62))*.5;
    float ay=an-tt*1.9;if(n<.355){s=mix(c2*.9,c3*1.05,smoothstep(-.3,.3,q.y/R));s*=.82+.18*smoothstep(.0,.06,abs(n-.3));float m=step(abs(mod(ay,2.0944)-1.0472),.34)*step(.14,n)*step(n,.24);s=mix(s,c1*.5,m*.8);float kr=fbm(vec2(cos(ay),sin(ay))*n*16.+4.);s*=.86+.24*kr;}
    if(n<.035)s=c0;return s;}
  vec3 dunyo(vec2 p){float h=clamp((p.y-UF)/(1.-UF),0.,1.);vec3 s=mix(c1*.6,c0*.9,smoothstep(0.,.55,h));s+=yul(p,tt)*smoothstep(.05,.4,h)*.65;float ch=smoothstep(0.,.7,tt/D);vec2 m=vec2(.5,UF+mix(.02,.1,ch)),q=(p-m)*vec2(1.,1.7778);float R=.30;float l=length(q);
    s+=(c2*.32+c3*.1)*exp(-max(l-R,0.)*7.)*(.75+.5*z);for(int i=0;i<3;i++){float ph=fract(tt*.35+float(i)/3.);s+=c2*.16*smoothstep(.006,0.,abs(l-R-ph*.34))*(1.-ph)*(.4+e);}float a;vec3 d=disk(q,R,a);s=mix(s,d,a);
    float cl=fbm(vec2(p.x*2.+tt*.03+sd,p.y*10.));s=mix(s,c1*.55+c2*.1,smoothstep(.56,.86,cl)*smoothstep(0.,.03,h)*smoothstep(.34,.08,h)*.7);return s;}
  void main(){vec2 k=(v-vec2(.5,.42))*mix(1.03,.92,smoothstep(0.,1.,tt/D))+vec2(.5,.42);vec3 s;if(k.y>UF)s=dunyo(k);else{float d=UF-k.y,o=d/UF;float w=fbm(vec2(k.x*5.+sd,pow(d+.012,.52)*56.-tt*.8))-.5;float hal=sin(d*130.-tt*7.)*exp(-d*8.)*.16*z;vec2 p=vec2(k.x+(w+hal)*(.012+.1*o),UF+d*1.02+(w+hal)*(.01+.06*o));s=dunyo(p)*mix(.8,.3,o);float yt=smoothstep(.62,.82,vn(vec2(k.x*28.,pow(d+.008,.5)*140.-tt*1.7)));s+=(c3*.5+c2*.5)*yt*exp(-pow((k.x-.5)/(.2+.16*o),2.))*(.45+.5*z)*smoothstep(0.,.03,d);s+=c2*.14*exp(-d*80.);}gl_FragColor=vec4(s,1.);}`;

const YOL = `
  // yomg'irli tungi yo'l: chiroqlar yonimizdan oqib o'tadi, ho'l asfaltda aks etadi
  const float UF=.43;
  void main(){vec2 p=(v-vec2(.5+.012*sin(tt*.4),UF))*vec2(1.,1.7778);float rl=.018*sin(tt*.31);p=vec2(p.x*cos(rl)-p.y*sin(rl),p.x*sin(rl)+p.y*cos(rl));vec3 s;float tz=tt*9.+1.5*sin(tt*.2);
    float h=max(p.y,0.);s=mix(c1*.5,c0*.8,smoothstep(0.,.45,h));s+=c2*.2*exp(-h*11.)*(1.+.4*z);
    for(int k=0;k<3;k++){float kk=float(k),n=26.-7.*kk,bi=floor(p.x*n+kk*.37+tt*.02*kk),by=(.02+.085*hs(vec2(bi,kk+sd))*hs(vec2(bi+3.,kk)))*(1.+.15*kk);float ic=step(0.,p.y)*step(p.y,by);vec2 wq=vec2(fract(p.x*n+kk*.37+tt*.02*kk)*4.,p.y*190.);float yn=step(.66,hs(floor(wq)+bi*9.+kk*5.))*step(.25,fract(wq.x))*step(.3,fract(wq.y));s=mix(s,mix(c1*.28,c0,.3*kk)+c3*yn*.55*(1.-.2*kk),ic);}
    if(p.y<0.){float d=-p.y,Z=.16/max(d,.0015);float X=p.x*Z/.16*1.0;float yo=smoothstep(3.1,2.7,abs(X*.16*6.));vec3 as=mix(c0*.7,c1*.18,yo*.5);float tx=vn(vec2(X*3.,(Z*6.+tz)*2.));as*=.8+.4*tx;float ch=step(abs(X),.03)*step(.55,fract((Z*6.+tz)*.55));as+=c3*.28*ch*smoothstep(0.,.06,d);float ck=smoothstep(.06,.03,abs(abs(X)-2.35));as+=c2*.3*ck*smoothstep(0.,.05,d);s=mix(s,as,smoothstep(0.,.012,d));s+=c2*.1*exp(-d*26.);}
    float ho=fbm(vec2(p.x*16.,p.y*9.+tt*.3));
    for(int i=0;i<9;i++){float f=float(i);float zz=mod(f*4.2-mod(tz*.62,37.8)+37.8,37.8)+.55;float am=smoothstep(37.,24.,zz)*smoothstep(.55,1.3,zz);for(int k=0;k<2;k++){float yn=k==0?-1.:1.;vec2 q=vec2(yn*2.5/zz*.36,.92/zz*.36+.0);vec2 dl=p-q;float R=.013/zz+.0012;float l=length(dl);vec3 c=mix(c3,c2,step(.72,hs(vec2(f+floor(tz*.62/37.8),yn+sd))));
        s+=c*am*(R*R*26./(l*l+R*R*2.5)*.11+.07*exp(-l*15.)/(1.+zz*.12))*(1.+.7*z);float ust=smoothstep(.0035/zz*1.4,0.,abs(p.x-q.x-yn*.003))*step(-.16/zz*1.,p.y)*step(p.y,q.y);s=mix(s,c0*.6,ust*.8*am);
        if(p.y<0.){float yy=-q.y-.32/zz*.36;float dx=(p.x-q.x)+(ho-.5)*.05*(-p.y*3.+.2);s+=c*am*exp(-pow(dx*(120./(1.+5./zz)),2.))*exp(-abs(p.y-yy)*(5.5))*.17*(1.+.6*z)*smoothstep(0.,-.02,p.y);}}}
    for(int k=0;k<3;k++){float m=9.+float(k)*7.;vec2 y=vec2(v.x*m*3.+v.y*1.4,v.y*2.2+tt*(3.6-.6*float(k)));float h1=hs(floor(y)+float(k)*17.);s+=(c2*.5+.2)*step(.8,h1)*smoothstep(.07,0.,abs(fract(y.x)-.5))*smoothstep(0.,.4,fract(y.y))*smoothstep(1.,.6,fract(y.y))*.13;}
    gl_FragColor=vec4(s,1.);}`;

/** Ters shahar: pastda va tepada ikki shahar, kamera orasidan uchadi va sekin ag'dariladi. */
function shahar(ish) {
  const P = RANG[ish.rang].map(V3), r = rng(ish.urug || 3), D = ish.uzunlik, K = new Kino({ blur: 3, qopqoq: 0.5, fps: ish.fps, bloom: 0.55, chegara: 0.8, vinyet: 0.4, don: 0.03, abber: 0.0012 }), ku = kuch(ish), za = zarb(ish, 4);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, W / H, 0.2, 130), N = 1500, L = 120, ge = new THREE.BoxGeometry(1, 1, 1); ge.translate(0, 0.5, 0);
  const u = { tt: { value: 0 }, z: { value: 0 }, e: { value: 0 }, c0: { value: P[0] }, c1: { value: P[1] }, c2: { value: P[2] }, c3: { value: P[3] }, L: { value: L }, cz: { value: 0 } };
  const ia = new Float32Array(N * 4), ib = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const yon = r() < 0.5 ? -1 : 1, x = yon * (3.4 + Math.pow(r(), 1.5) * 34), w = 1.3 + r() * 2.2; ia.set([x, r() * L, w, 1.3 + r() * 2.2], i * 4); ib.set([2 + Math.pow(r(), 2.4) * (Math.abs(x) < 9 ? 7.5 : 11), i % 2 ? 1 : -1, r() * 99, r()], i * 4); }
  const g = new THREE.InstancedBufferGeometry(); g.index = ge.index; g.attributes = { ...ge.attributes }; g.instanceCount = N; g.setAttribute('ia', new THREE.InstancedBufferAttribute(ia, 4)); g.setAttribute('ib', new THREE.InstancedBufferAttribute(ib, 4));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: 'attribute vec4 ia,ib;uniform float L,cz;varying vec3 w,n;varying vec4 b;varying float uz;void main(){float z=-mod(ia.y-cz,L);vec3 q=position*vec3(ia.z,ib.x,ia.w);q.y=ib.y*(q.y-10.5);w=vec3(q.x+ia.x,q.y,position.z*ia.w+ia.y);n=normal;b=ib;vec4 m=viewMatrix*vec4(q.x+ia.x,q.y,q.z+z,1.);uz=-m.z;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 w,n;varying vec4 b;varying float uz;uniform float tt,z,e,L;uniform vec3 c0,c1,c2,c3;${GLSL_SHOVQIN}void main(){float yon=abs(n.x);vec2 q=vec2(yon>.5?w.z:w.x,w.y)*vec2(2.6,2.2);vec2 i=floor(q),f=fract(q);float h=hs(i+b.z),on=step(.63-.14*e,h)*step(abs(n.y),.5);float mil=.7+.3*sin(tt*(1.+4.*hs(i+b.z+2.))+h*50.);float dr=smoothstep(.2,.26,f.x)*smoothstep(.8,.74,f.x)*smoothstep(.22,.3,f.y)*smoothstep(.8,.72,f.y);float ux=exp(-uz*.02);vec3 ran=mix(c3,c2,step(.7,hs(i.yx+b.z)));vec3 s=c0*.55+c1*.1*(1.-yon*.5)+ran*on*mix(.34,dr,ux)*mil*(.62+.75*z*step(.86,h));float tp=smoothstep(.35,.0,abs(abs(w.y)-10.5+b.x));s+=c2*.35*tp*step(.72,b.w)*(.5+z);float t=1.-exp(-uz*uz*.00052);gl_FragColor=vec4(mix(s,c1*.85+c2*.2*(1.+.35*z),t),1.);}` });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; sc.add(me);
  const fon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...u, ag: { value: 0 } }, vertexShader: TO, fragmentShader: `varying vec2 v;uniform float tt,z,ag;uniform vec3 c0,c1,c2,c3;void main(){vec2 p=(v-vec2(.5,.47))*vec2(1.,1.7778);p=vec2(p.x*cos(ag)-p.y*sin(ag),p.x*sin(ag)+p.y*cos(ag));float l=length(p);vec3 s=c1*.85+c2*.2*(1.+.35*z);s=mix(c1*.6,s,exp(-p.y*p.y*30.));s+=c3*(smoothstep(.1,.094,l)*.85+.3*exp(-l*7.)*(1.+.5*z));gl_FragColor=vec4(s,1.);}` })); fon.renderOrder = -1; fon.frustumCulled = false; sc.add(fon);
  return (t) => K.kadr(t, (s, target, j) => { const k = ss(clamp(s / D)), ag = lerp(-0.14, 0.5, k) + 0.05 * Math.sin(s * 0.35); u.tt.value = s; u.z.value = za(s); u.e.value = ku(s); u.cz.value = s * 4.2 + 30; fon.material.uniforms.ag.value = ag; cam.position.set(Math.sin(s * 0.23) * 0.9, Math.sin(s * 0.31) * 0.8, 0); cam.rotation.set(-0.035 + 0.02 * Math.sin(s * 0.27), -0.05 * Math.sin(s * 0.23), ag); silkit(cam, j); cam.updateProjectionMatrix(); K.r.setRenderTarget(target); K.r.setClearColor(0, 1); K.r.clear(); K.r.render(sc, cam); });
}

/** Meduzalar: zarbda qisqarib suzadi, dumlari oqimda to'lqinlanadi. */
function meduza(ish) {
  const P = RANG[ish.rang].map(V3), r = rng(ish.urug || 3), D = ish.uzunlik, K = new Kino({ blur: 3, qopqoq: 0.6, fps: ish.fps, bloom: 0.7, chegara: 0.55, vinyet: 0.42, don: 0.03 }), ku = kuch(ish), za = zarb(ish, 3);
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 80); cam.position.z = 16; const U = { tt: { value: 0 }, z: { value: 0 }, e: { value: 0 }, c0: { value: P[0] }, c1: { value: P[1] }, c2: { value: P[2] }, c3: { value: P[3] } };
  const fon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: TO, fragmentShader: `varying vec2 v;uniform float tt,z,e;uniform vec3 c0,c1,c2,c3;${GLSL_SHOVQIN}void main(){vec2 p=v*vec2(1.,1.7778);vec3 s=mix(c0*.7,c1*.42,smoothstep(.1,1.1,v.y));float a=atan(p.x-.55,2.35-p.y);float n=vn(vec2(a*13.+tt*.12,1.))*vn(vec2(a*29.-tt*.17,4.));s+=c2*n*.3*smoothstep(.05,1.,v.y)*(.8+.4*z);s+=c1*.16*fbm(p*3.+vec2(tt*.05,-tt*.04));gl_FragColor=vec4(s*mix(1.,.55,smoothstep(.5,.62,v.y)*smoothstep(.82,.7,v.y)),1.);}` })); fon.renderOrder = -2; fon.frustumCulled = false; sc.add(fon);
  const mB = (o) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, q: o.q, k: { value: o.k || 1 } }, vertexShader: 'uniform float q;varying vec3 n,e;varying vec3 o;void main(){o=position;vec3 p=position;float y=clamp(1.-p.y,0.,1.3);float s=1.+q*(.24*y-.1)+.035*sin(atan(p.z,p.x)*8.)*y*y;p.xz*=s;p.y*=1.-.22*q;vec4 m=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);e=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec3 n,e,o;uniform float tt,z,k;uniform vec3 c1,c2,c3;${GLSL_SHOVQIN}void main(){float f=pow(1.-abs(dot(n,e)),2.1);float a=atan(o.z,o.x);float ch=pow(.5+.5*cos(a*8.),9.)*smoothstep(1.,.5,o.y);vec3 s=c2*f*.95+c1*.22+c3*ch*.32*(.6+.8*z);s+=c3*.55*exp(-pow((o.y-.02)*9.,2.))*(.5+z*.7);s+=c2*.5*smoothstep(.75,.0,length(o.xz)*1.5)*smoothstep(.3,1.,o.y);gl_FragColor=vec4(s*k,1.);}` });
  const qub = new THREE.SphereGeometry(1, 72, 40, 0, Math.PI * 2, 0, Math.PI * 0.54), M = [];
  const JOY = [[0.25, -1.55, 0, 1.42], [-2.35, 2.1, -6, 0.9], [2.5, -4.2, -4, 0.8], [-2.1, -4.3, -8, 0.95], [3.1, 4.4, -10, 0.9]];
  JOY.forEach(([x, y, z, s], i) => { const g = new THREE.Group(), q = { value: 0 }, yor = i ? 0.5 : 1; g.add(new THREE.Mesh(qub, mB({ q, k: yor }))); const ic = new THREE.Mesh(qub, mB({ q, k: yor * 0.55 })); ic.scale.set(0.62, 0.7, 0.62); ic.position.y = -0.04; g.add(ic);
    const dum = [], nd = i ? 10 : 18; for (let k = 0; k < nd; k++) { const keng = k % 3 === 0 && k < 15, n = 46, geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 2 * 3), al = new Float32Array(n * 2), idx = []; for (let j = 0; j < n; j++) { al[j * 2] = al[j * 2 + 1] = 1 - j / (n - 1); if (j < n - 1) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); } geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('al', new THREE.BufferAttribute(al, 1)); geo.setIndex(idx); const me = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, k: { value: yor * (keng ? 0.5 : 0.8) } }, vertexShader: 'attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float a;uniform float k,z;uniform vec3 c2,c3;void main(){gl_FragColor=vec4(mix(c2,c3,a*.45)*a*a*.62*k*(1.+.5*z),1.);}' })); me.frustumCulled = false; g.add(me); dum.push({ geo, pos, n, a: (k / nd) * 6.283 + r() * 0.3, R: keng ? 0.3 + r() * 0.2 : 0.8 + r() * 0.12, L: (keng ? 2.3 : 3.4) + r() * 1.5, w: keng ? 0.1 : 0.016, f: r() * 9 }); }
    sc.add(g); M.push({ g, q, x, y, z, s, f: r() * 6, dum }); });
  const NP = 260, pp = new Float32Array(NP * 3), ps = new Float32Array(NP), pr0 = Array.from({ length: NP }, () => [r(), r(), r(), r()]); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pr0.forEach((a, i) => { ps[i] = a[3] > 0.93 ? 26 + 30 * a[0] : 3 + 6 * a[3]; }); pg.setAttribute('s', new THREE.BufferAttribute(ps, 1)); const pt = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: 'attribute float s;varying float k;void main(){k=s>20.?.1:.7;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=s;}', fragmentShader: 'varying float k;uniform vec3 c3;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c3*k*smoothstep(1.,0.,d)*.7,1.);}' })); pt.frustumCulled = false; sc.add(pt);
  const pulsi = (t, f) => { const x = ((t * 0.62 + f) % 1); return x < 0.28 ? ss(x / 0.28) : 1 - ss((x - 0.28) / 0.72); };
  return (t) => K.kadr(t, (s, target, j) => { U.tt.value = s; U.z.value = za(s); U.e.value = ku(s); M.forEach((m, i) => { const p = pulsi(s, m.f), b = clamp(p + 0.25 * za(s)); m.q.value = -b; m.g.scale.setScalar(m.s); m.g.position.set(m.x + Math.sin(s * 0.22 + m.f) * 0.5, m.y + (s - D / 2) * (i ? 0.05 : 0.028) + 0.28 * Math.sin((s * 0.62 + m.f) * 6.283 - 1.4), m.z); m.g.rotation.set(0.24 + 0.1 * Math.sin(s * 0.3 + m.f), s * 0.1, 0.16 * Math.sin(s * 0.25 + m.f * 2));
      for (const d of m.dum) { const ca = Math.cos(d.a), sa = Math.sin(d.a), rr = d.R * (1 - 0.18 * b); for (let k = 0; k < d.n; k++) { const l = k / (d.n - 1), y = -0.05 - l * d.L * (1 + 0.1 * b), am = l * l * 0.55, x = ca * rr * (1 - 0.25 * l) + Math.sin(l * 6 - s * 1.7 + d.f) * am, zz = sa * rr * (1 - 0.25 * l) + Math.cos(l * 5 - s * 1.4 + d.f * 2) * am, w = d.w * (1 - l * 0.7) * (1 + (d.w > 0.05 ? 0.5 * Math.sin(l * 22 - s * 2 + d.f) : 0)); d.pos.set([x - w, y, zz, x + w, y, zz], k * 6); } d.geo.attributes.position.needsUpdate = true; } });
    pr0.forEach((a, i) => { pp[i * 3] = (a[0] - 0.5) * 13 + Math.sin(s * 0.3 + a[3] * 9) * 0.3; pp[i * 3 + 1] = ((a[1] * 18 + s * (0.12 + 0.25 * a[2])) % 18) - 9; pp[i * 3 + 2] = -6 + a[2] * 12; }); pg.attributes.position.needsUpdate = true; cam.position.x = Math.sin(s * 0.17) * 0.5; cam.lookAt(0, 0, 0); silkit(cam, j); cam.updateProjectionMatrix(); K.r.setRenderTarget(target); K.r.setClearColor(0, 1); K.r.clear(); K.r.render(sc, cam); });
}

/** Yorug'lik guli: minglab zarra oltin burchak bo'yicha gul bo'lib ochiladi, zarbda nafas oladi, yaproqlari shamolda uchadi. */
function gulSahna(ish) {
  const P = RANG[ish.rang].map(V3), r = rng(ish.urug || 3), D = ish.uzunlik, K = new Kino({ blur: 3, qopqoq: 0.8, fps: ish.fps, bloom: 0.75, chegara: 0.45, vinyet: 0.45, don: 0.03 }), ku = kuch(ish), za = zarb(ish, 3.5);
  const N = 24000, a = new Float32Array(N * 4); for (let i = 0; i < N; i++) a.set([i / N, r(), r(), r()], i * 4); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4));
  const U = { tt: { value: 0 }, z: { value: 0 }, e: { value: 0 }, och: { value: 0 }, c0: { value: P[0] }, c1: { value: P[1] }, c2: { value: P[2] }, c3: { value: P[3] }, yp: { value: 5 + Math.floor(r() * 4) } };
  const pt = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, blending: THREE.AdditiveBlending, uniforms: U, vertexShader: `attribute vec4 a;uniform float tt,z,e,och,yp;uniform vec3 c1,c2,c3;varying vec3 c;
    void main(){float q=floor(a.x*4.),n=fract(a.x*4.),an=a.y*6.28318+q*.5,pt=pow(abs(cos(an*yp*.5)),.55);float l=sqrt(a.z);float oc=clamp(och*1.6-q*.16,0.,1.);oc=oc*oc*(3.-2.*oc);float R=(1.05+q*.62)*mix(.28,1.,oc)*pt*l;float kot=mix(1.35,.16+.16*q,oc)*(1.+.12*z);vec3 p;float eg=kot*l*l;p.xy=vec2(cos(an),sin(an))*R*cos(eg*.9);p.z=(1.6-q*.35)*sin(eg)*l*1.1+.14*(a.w-.5);
      float ay=tt*.13+q*.12;p.xy=mat2(cos(ay),-sin(ay),sin(ay),cos(ay))*p.xy;p*=1.+.055*z+.03*sin(tt*1.2);
      float uch=step(.9,a.w),ph=fract(tt*(.05+.05*a.y)+a.z*7.);if(uch>.5){vec3 d=vec3(cos(an)*1.2+ph*3.2,sin(an)*1.2+ph*(1.5+3.*a.y)-1.,1.+2.*sin(an*3.));p=mix(p,p+d*1.6+vec3(sin(tt+an*4.),cos(tt*.8+an*5.),0.)*.3,ph);}
      float eg2=-.72;p=vec3(p.x,p.y*cos(eg2)-p.z*sin(eg2),p.y*sin(eg2)+p.z*cos(eg2));p.y-=1.25;float Z=9.5-p.z;gl_Position=vec4(p.x/Z*3.65,p.y/Z*3.65*.5625,0.,1.);
      float qir=smoothstep(.72,1.,l);float mil=.6+.4*sin(tt*(1.5+3.*a.w)+a.y*90.);c=mix(mix(c1*1.1,c2,l),c3,qir*.55+smoothstep(.25,.0,l)*.8)*mil*(.34+.85*qir+.5*smoothstep(.3,0.,l))*(1.+.8*z);if(uch>.5)c*=sin(ph*3.14)*2.2;gl_PointSize=(a.w>.975?15.:uch>.5?6.:4.6+2.6*qir)*9.5/Z;if(a.w>.975)c*=.3;}`, fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c*exp(-d*d*2.6)*(1.-d),1.);}' })); pt.frustumCulled = false;
  const sc = new THREE.Scene(), fon = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, uniforms: U, vertexShader: TO, fragmentShader: `varying vec2 v;uniform float tt,z,e;uniform vec3 c0,c1,c2;${GLSL_SHOVQIN}${SKY}void main(){vec2 p=(v-vec2(.5,.4))*vec2(1.,1.7778);float l=length(p);vec3 s=c0*.7+c1*.3*exp(-l*3.2)*(1.+.5*z);float t=fbm(vec2(atan(p.y,p.x)*1.5,l*3.-tt*.08)+4.);s+=c1*.2*t*exp(-l*1.8);s+=yul(v,tt)*.3*c2;gl_FragColor=vec4(s,1.);}` })); fon.renderOrder = -1; fon.frustumCulled = false; sc.add(fon, pt); const cam = new THREE.Camera();
  return (t) => K.kadr(t, (s, target) => { U.tt.value = s; U.z.value = za(s); U.e.value = ku(s); U.och.value = lerp(0.5, 1, ss(clamp(s / Math.min(9, D * 0.55)))); K.r.setRenderTarget(target); K.r.setClearColor(0, 1); K.r.clear(); K.r.render(sc, cam); });
}

const SAHNA = { shahar, meduza, gul: gulSahna, eshik: (i) => tekis(i, ESHIK), plastinka: (i) => tekis(i, PLASTINKA), yol: (i) => tekis(i, YOL, { bloom: 0.6 }) };
export const sahnalar = Object.keys(SAHNA);
export async function qur(ish) {
  if (!SAHNA[ish.sahna]) throw new Error("sahna noma'lum: " + ish.sahna); if (!RANG[ish.rang]) throw new Error("rang noma'lum: " + ish.rang); const kadr = SAHNA[ish.sahna](ish);
  return { D: ish.uzunlik, J: { muallif: ish.uzunlik * 0.5 }, kadr };
}
