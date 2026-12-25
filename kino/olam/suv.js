// «Oydin suv»: so'zlar suvdan ko'tariladi, yonadi va to'lqinda aks etadi; oxirida suzgan fonarlar osmonga uchadi.
import { THREE, Kino, W, H, clamp, lerp, seg, ss, eo, eo5, eio, ei, rng, matn3d, reja, kuch, zarb, silkit, hdr, shrift, GLSL_SHOVQIN } from '../lib/kino.js';

const RANG = {
  oydin: { Z: '#01030c', M: '#07132f', U: '#24508c', N: '#8fbcff', O: '#fff0d2', S: '#01060f', harf: '#ffd49a', yon: '#c9dcff', fonar: '#ff8a2b', tog: '#081733', yul: 1, bul: 0.5, qut: 0, R: 0.078, k: 1 },
  shafaq: { Z: '#10061f', M: '#5a1638', U: '#e0592a', N: '#ffb27a', O: '#ffe3b0', S: '#12040f', harf: '#fff1dc', yon: '#ff9a6b', fonar: '#ffc14d', tog: '#3a1238', yul: 0.15, bul: 0.9, qut: 0, R: 0.1, k: 1.1 },
  qutb: { Z: '#01060b', M: '#04202a', U: '#0f5a55', N: '#66ffd0', O: '#eafff6', S: '#010a0c', harf: '#f1fff9', yon: '#6dffd6', fonar: '#ffb45e', tog: '#04191d', yul: 1, bul: 0.15, qut: 1, R: 0.055, k: 1.15 },
  tong: { Z: '#141f4d', M: '#7d3f74', U: '#e08a78', N: '#ffc9a8', O: '#fff0dc', S: '#0d1130', harf: '#fff6ea', yon: '#ff9fb4', fonar: '#ffae52', tog: '#6a4a7c', yul: 0, bul: 1, qut: 0, R: 0.08, k: 1.2 },
};
export const ranglar = Object.keys(RANG);

const OSMON = `${GLSL_SHOVQIN}
uniform vec3 cZ,cM,cU,cN,cO,oyD;uniform float oyR,yul,bul,qut,tt;
vec3 osmon(vec3 d,float aks){
  float y=max(d.y,0.);vec3 c=mix(cU,cM,smoothstep(0.,.24,y));c=mix(c,cZ,smoothstep(.12,.72,y));
  float m=max(dot(d,oyD),0.);c*=.78;c+=cN*(pow(m,6.)*.07+pow(m,40.)*.2+pow(m,220.)*.42);
  if(qut>0.){float x=atan(d.x,-d.z);for(int k=0;k<3;k++){float f=float(k);float b=.2+.1*f+.05*sin(x*2.6+tt*.22+f*1.9)+.02*sin(x*7.-tt*.3);
    float h=(y-b);float s=.45+.55*vn(vec2(x*26.+f*9.+tt*.25,f*3.));c+=mix(vec3(.1,1.,.55),vec3(.55,.25,1.),clamp(h*4.2,0.,1.))*smoothstep(-.015,.02,h)*exp(-max(h,0.)*8.)*s*(.75-.18*f)*qut;}}
  if(yul>0.&&aks<.5){vec2 p=vec2(atan(d.x,-d.z),d.y)*95.;vec2 i=floor(p),f=fract(p)-.5;float r=hs(i);if(r>.955){vec2 o=(vec2(hs(i+7.),hs(i+13.))-.5)*.6;
    float tw=.6+.4*sin(tt*(1.5+r*3.)+r*90.);c+=vec3(.9,.95,1.)*exp(-dot(f-o,f-o)*90.)*yul*tw*(r-.955)*48.*smoothstep(.06,.3,y);}}
  float a=acos(min(dot(d,oyD),1.));float disk=smoothstep(oyR,oyR*.965,a);
  if(disk>0.){vec3 u=normalize(cross(oyD,vec3(0.,1.,0.))),w=cross(u,oyD);vec2 p=vec2(dot(d,u),dot(d,w))/oyR;vec2 pm=mat2(.8,-.6,.6,.8)*p+vec2(-.12,.16);float cr=.34*exp(-dot(pm-vec2(-.28,.3),pm-vec2(-.28,.3))*7.)+.3*exp(-dot(pm-vec2(.22,.26),pm-vec2(.22,.26))*11.)+.28*exp(-dot(pm-vec2(.42,-.02),pm-vec2(.42,-.02))*13.)+.3*exp(-dot(pm-vec2(-.42,-.14),pm-vec2(-.42,-.14))*8.)+fbm(p*3.1+vec2(4.,9.))*.55+fbm(p*9.+3.)*.2;
    c=mix(c,cO*(1.02-.62*smoothstep(.4,.74,cr))*(.62+.38*sqrt(max(0.,1.-dot(p,p)))),disk*(aks>.5?.8:1.));}
  if(bul>0.){vec2 p=d.xz/(y+.16)*.85+vec2(tt*.018,0.);float n=fbm(p*vec2(.8,2.1));float k=smoothstep(.46,.86,n)*bul*smoothstep(.02,.16,y)*(1.-smoothstep(.55,.95,y));
    c=mix(c,mix(cM,cU,.35)*.75+cN*pow(m,7.)*.7,k*.78);}
  return c;}`;

export async function qur(ish) {
  const P = RANG[ish.rang] || RANG.oydin, r = rng(ish.urug || 7), oyD = new THREE.Vector3((r() < 0.5 ? -1 : 1) * lerp(0.05, 0.15, r()), 0.375, -1).normalize(), KES = { value: 0 };
  const K = new Kino({ blur: ish.blur || 3, fps: ish.fps, bloom: 0.42, chegara: 0.95, vinyet: 0.42, don: 0.03, ekspozitsiya: 1.05 });
  const font = await shrift(ish.shrift || '/kino/shrift/Playfair-800.ttf');
  const M = matn3d(font, ish.matn, { bw: 3.95, bh: ish.muallif ? 3.05 : 3.4, lh: 1.17, depth: 0.2, bevel: 0.022, maxSize: 0.92 });
  const J = reja(ish, M.sozlar.length, { boshi: 0.12 }), ku = kuch(ish), za = zarb(ish);
  const u = { cZ: { value: hdr(P.Z) }, cM: { value: hdr(P.M) }, cU: { value: hdr(P.U) }, cN: { value: hdr(P.N) }, cO: { value: hdr(P.O) }, oyD: { value: oyD }, oyR: { value: P.R }, yul: { value: P.yul }, bul: { value: P.bul }, qut: { value: P.qut }, tt: { value: 0 } };

  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, W / H, 0.05, 900);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: `varying vec3 d;${OSMON}void main(){gl_FragColor=vec4(osmon(normalize(d),0.),1.);}` }));
  dome.frustumCulled = false; dome.renderOrder = -5; sc.add(dome);

  const G = new THREE.Group(); sc.add(G);   // suvda aks etadigan hamma narsa
  // tog'lar
  for (let k = 0; k < 3; k++) {
    const s = new THREE.Shape(), z = -150 + k * 34, w = 260, h = 15 - k * 4.2; s.moveTo(-w, -1); let y = 0; const f1 = r() * 9, f2 = r() * 9;
    for (let x = -w; x <= w; x += 1.5) { const n = Math.abs(Math.sin(x * 0.021 + f1)) * 0.55 + Math.abs(Math.sin(x * 0.057 + f2)) * 0.28 + Math.abs(Math.sin(x * 0.17 + f1 * 3)) * 0.1 + r() * 0.03; y = h * (0.18 + n) * (0.55 + 0.45 * Math.min(1, Math.abs(x + oyD.x * 90) / 60)); s.lineTo(x, y); }
    s.lineTo(w, -1); const c = hdr(P.tog).lerp(hdr(P.U), 0.42 - k * 0.17); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false })); m.position.z = z; G.add(m);
  }
  // harflar
  const HV = 'varying vec3 n;varying vec3 p;varying vec3 q;void main(){n=normalize(mat3(modelMatrix)*normal);q=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const HF = 'varying vec3 n;varying vec3 p;varying vec3 q;uniform vec3 a,b,oy;uniform float k,hh,kes;void main(){if(p.y*kes>0.)discard;vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float f=smoothstep(.5,.97,N.z);vec3 v=normalize(cameraPosition-p);float rim=pow(1.-abs(dot(N,v)),2.2);vec3 yon=b*(.03+.3*pow(max(dot(N,oy),0.),1.4)+rim*.16)+a*a*k*.16;vec3 old=a*(.05+k*(.8+.4*q.y/hh));gl_FragColor=vec4(mix(yon,old,f),1.);}';
  const yb = (ish.muallif ? 0.98 : 0.42) + M.n * 1.17 * M.size / 2, soz = M.sozlar.map((s, i) => {
    const mat = new THREE.ShaderMaterial({ vertexShader: HV, fragmentShader: HF, side: THREE.DoubleSide, uniforms: { a: { value: hdr(P.harf, P.k) }, b: { value: hdr(P.yon) }, oy: { value: oyD.clone().multiply(new THREE.Vector3(1, 0.6, -0.2)).normalize() }, k: { value: 0 }, hh: { value: M.size }, kes: KES } });
    const m = new THREE.Mesh(s.geo, mat); m.position.set(s.x, yb + s.y, 0); G.add(m); return { ...s, m, mat, y0: yb + s.y, t: J.T[i] };
  });
  let mu = null;
  if (ish.muallif) { const A = matn3d(font, '— ' + ish.muallif, { bw: 3, bh: 0.34, depth: 0.16, bevel: 0.015, maxSize: 0.34, maxN: 1 }); mu = A.sozlar.map((s) => { const mat = soz[0].mat.clone(); mat.uniforms.kes = KES; mat.uniforms.a.value = hdr(P.harf, 0.8); const m = new THREE.Mesh(s.geo, mat); m.position.set(s.x, 0.55, 0.05); G.add(m); return { m, mat }; }); }
  // suzgan fonarlar
  const NF = 34, fg = new THREE.CylinderGeometry(0.2, 0.15, 0.42, 6, 1, true); fg.translate(0, 0.2, 0);
  const fm = new THREE.InstancedMesh(fg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: hdr(P.fonar) }, tt: u.tt, kes: KES }, vertexShader: 'varying float y;varying float s;varying float wy;void main(){y=position.y/.42;s=float(gl_InstanceID);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wy=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float y;varying float s;varying float wy;uniform vec3 c;uniform float tt,kes;void main(){if(wy*kes>0.)discard;float f=.86+.14*sin(tt*(5.+mod(s,4.))+s*2.1)*sin(tt*3.1+s);gl_FragColor=vec4((c*.8+vec3(.9,.5,.16)*pow(1.-y,2.)*1.25)*f*(1.25-.75*y),1.);}' }), NF);
  fm.frustumCulled = false; G.add(fm);
  const FN = Array.from({ length: NF }, (_, i) => { const yaqin = i < 7, z = yaqin ? lerp(2.2, 5.6, r()) : lerp(-34, -1.2, Math.pow(r(), 0.8)), e = 0.26 * (12 - z); const x = yaqin ? (i % 2 ? 1 : -1) * lerp(0.62, 0.95, r()) * e : lerp(-1.25, 1.25, r()) * e; return { x, z, a: r() * 6.28, v: lerp(-0.06, 0.06, r()), s: lerp(0.75, 1.15, r()), k: r(), b: lerp(0.5, 1.3, r()) }; });
  // suv
  const aks = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType }), NR = 10;
  const uw = { ...u, S: { value: hdr(P.S) }, rt: { value: aks.texture }, o: { value: new THREE.Vector2(1 / W, 1 / H) }, rp: { value: Array.from({ length: NR }, () => new THREE.Vector4(0, 0, 0, -9)) } };
  const suv = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: uw, vertexShader: 'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec3 p;uniform vec3 S;uniform sampler2D rt;uniform vec2 o;uniform vec4 rp[${NR}];${OSMON}
    void main(){vec3 V=cameraPosition-p;float D=length(V);V/=D;vec2 g=vec2(0.);float a=.05,f=1.1,an=.4;
      for(int i=0;i<9;i++){vec2 d=vec2(cos(an),sin(an));float lod=exp(-D*f*.0045);g+=d*cos(dot(d,p.xz)*f+tt*sqrt(f)*1.05+float(i)*1.7)*a*f*lod;f*=1.6;a*=.58;an+=2.399;}
      for(int i=0;i<${NR};i++){vec4 q=rp[i];float e=tt-q.w;if(e>0.&&e<4.){vec2 l=p.xz-q.xy;float r=length(l)+1e-3;float fr=e*1.25;g+=l/r*cos((r-fr)*9.)*exp(-pow((r-fr)*1.7,2.))*exp(-e*1.15)*.55*q.z;}}
      vec3 N=normalize(vec3(-g.x,1.,-g.y));vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.025+.975*pow(1.-max(dot(N,V),0.),5.);
      vec3 c=osmon(R,1.);vec2 uv=gl_FragCoord.xy*o;vec2 uo=uv+vec2(N.x,-abs(N.z)*1.4+N.z*.6)*clamp(1.1/D,.0,.24)*1.15;vec4 q=texture2D(rt,clamp(uo,.001,.999));vec4 q2=texture2D(rt,clamp(uo+vec2(0.,-.012),.001,.999));q=mix(q,q2,.35);
      c=mix(c,q.rgb/max(q.a,.001),clamp(q.a,0.,1.));
      vec3 w=S+cU*.05*max(0.,1.-D*.05);c=mix(w,c,clamp(F*1.0+.36*q.a,0.,1.));
      float m=max(dot(R,oyD),0.);c+=cO*(pow(m,1500.)*4.+pow(m,160.)*.22)*smoothstep(.0,.05,F);
      c=mix(c,osmon(normalize(vec3(-V.x,.012,-V.z)),1.)*.9,1.-exp(-D*.0055));gl_FragColor=vec4(c,1.);}` }));
  sc.add(suv);

  const bo = new THREE.Object3D(), D = ish.uzunlik;
  const holat = (t) => {
    u.tt.value = t; const chiq = ei(seg(t, D - 1.15, D - 0.1)), e = ku(t), z = za(t), fin = ss(seg(t, J.final, J.final + 5));
    soz.forEach((s) => { const a = eo5(seg(t, s.t - 0.1, s.t + 1.0)), h = M.size * 1.6 + s.y0 + 0.3; s.m.position.y = s.y0 - h * (1 - a) - h * chiq; s.m.rotation.x = -0.35 * (1 - a) * (1 - a); const yon = seg(t, s.t + 0.02, s.t + 0.3), l = yon * (1 + 0.9 * Math.exp(-Math.max(0, t - s.t - 0.25) * 4)); s.mat.uniforms.k.value = l * (0.86 + 0.16 * e + 0.12 * z) * (1 - chiq); });
    if (mu) { const a = eo(seg(t, J.muallif, J.muallif + 0.9)); mu.forEach((s) => { s.m.position.y = 0.55 - 1.4 * (1 - a) - 1.6 * chiq; s.mat.uniforms.k.value = a * 0.95 * (1 - chiq); }); }
    FN.forEach((f, i) => { const uch = clamp((t - J.final - f.k * 2.6) / 7), y = 0.02 + 0.03 * Math.sin(t * f.b * 1.6 + f.a) + (uch > 0 ? Math.pow(uch, 1.6) * lerp(7, 13, f.k) : 0); bo.position.set((f.x + f.v * t) * (1 + (f.z > 0 ? 1.1 : 0.12) * Math.sqrt(uch)) + 0.25 * uch * Math.sin(t * 0.5 + f.a), y, f.z > 0 ? f.z : Math.min(-1.1, f.z - uch * 3)); bo.rotation.set(0.05 * Math.sin(t * f.b + f.a), f.a + t * 0.12 * f.v * 10, 0.06 * Math.cos(t * f.b * 1.2 + f.a)); bo.scale.setScalar(f.s * (1 - chiq * 0.6)); bo.updateMatrix(); fm.setMatrixAt(i, bo.matrix); }); fm.instanceMatrix.needsUpdate = true;
    const ot = soz.filter((s) => s.t <= t).slice(-NR); uw.rp.value.forEach((v, i) => { const s = ot[i]; s ? v.set(s.x, 0.1, clamp(s.w, 0.5, 1.4), s.t + 0.05) : v.set(0, 0, 0, -9); });
    const a = eio(seg(t, 0, 2.2)) * (1 - eio(seg(t, D - 1.4, D))); cam.position.set(Math.sin(t * 0.21 + 0.4) * 0.55 * a, lerp(0.62, 1.5, a) + 0.25 * fin, lerp(7.9, 10.1, a) - 0.045 * Math.min(t, J.final) + 0.9 * fin);
    cam.lookAt(Math.sin(t * 0.21 + 0.4) * 0.12 * a, lerp(0.7, 2.12, a) + 0.42 * fin * (1 - seg(t, D - 1.4, D)), 0);
  };
  const cl = new THREE.Color();
  const chiz = (t, target, j) => {
    holat(t); silkit(cam, j, K.sw, K.sh); const R = K.r;
    G.scale.y = -1; G.updateMatrixWorld(true); dome.visible = suv.visible = false; KES.value = 1; R.setRenderTarget(aks); R.setClearColor(0, 0); R.clear(); R.render(sc, cam);
    G.scale.y = 1; G.updateMatrixWorld(true); dome.visible = suv.visible = true; KES.value = 0; R.setClearColor(cl, 1); R.setRenderTarget(target); R.clear(); R.render(sc, cam);
  };
  return { D, J, kadr: (t) => { K.blur = soz.some((x) => t > x.t - 0.12 && t < x.t + 0.3) || t > D - 1.1 ? 7 : ish.blur || 2; K.f.qora.value = 1 - seg(t, 0, 0.12) * (1 - seg(t, D - 0.14, D)) * 1; K.kadr(t, chiz); } };
}
