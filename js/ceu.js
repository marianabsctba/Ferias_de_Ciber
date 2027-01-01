// Céu, luz e mar. Cada ilha tem a sua hora do dia; no caminho, as cores se misturam.
import * as T from '../lib/three.module.js';
import { MAR, altura } from './ilhas.js';
const H = {
  manha:  { topo: '#2f86d6', hor: '#cdeaf2', sol: '#fff1d2', luz: 3.1, amb: 1.25, chao: '#d8c9a0', raso: '#5fe3d3', fundo: '#0b6fa6', el: 38, az: 120, est: 0, nuv: '#ffffff' },
  dia:    { topo: '#1670cc', hor: '#bfe6f5', sol: '#fffaf0', luz: 3.5, amb: 1.3, chao: '#e0d3ac', raso: '#66f0dc', fundo: '#0a63a8', el: 62, az: 160, est: 0, nuv: '#ffffff' },
  tarde:  { topo: '#3a78c2', hor: '#f3dfc0', sol: '#ffe2b0', luz: 3.2, amb: 1.1, chao: '#cdb48a', raso: '#63d9cc', fundo: '#12608f', el: 30, az: 245, est: 0, nuv: '#fff3e2' },
  ouro:   { topo: '#4a5fa8', hor: '#ffb877', sol: '#ffb266', luz: 2.9, amb: 1.45, chao: '#d8a888', raso: '#6fc9b8', fundo: '#24527f', el: 13, az: 265, est: 0.05, nuv: '#ffd0a6' },
  noite:  { topo: '#0b1440', hor: '#4a4a86', sol: '#a9bcff', luz: 1.5, amb: 1.7, chao: '#565a8c', raso: '#2f8f9d', fundo: '#0c1f4a', el: 42, az: 200, est: 1, nuv: '#5b5f95' },
  aurora: { topo: '#5b6fc0', hor: '#ffc9bd', sol: '#ffd3b8', luz: 2.6, amb: 1.5, chao: '#d0b0ac', raso: '#7fdcd0', fundo: '#2b6596', el: 16, az: 80, est: 0.15, nuv: '#ffe0dc' },
};
const CORES = ['topo', 'hor', 'sol', 'chao', 'raso', 'fundo', 'nuv'], NUM = ['luz', 'amb', 'el', 'az', 'est'];
for (const h of Object.values(H)) for (const c of CORES) h[c] = new T.Color(h[c]);
const RUIDO = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rd(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*rd(p);p=p*2.03+17.;a*=.5;}return s;}`;
const CEU = `uniform vec3 uTopo,uHor,uSol,uNuv,uDir;uniform float uEst,uT;${RUIDO}
vec3 ceu(vec3 d,float nuvens){float y=max(d.y,0.);vec3 c=mix(uHor,uTopo,1.-pow(1.-min(y*1.25,1.),2.2));float s=max(dot(d,uDir),0.);
c+=uSol*(pow(s,7.)*.16+pow(s,60.)*.3)*(1.-uEst*.6);
if(nuvens>.5){if(uEst>.02){vec2 q=d.xz/(d.y+.35)*70.;vec2 i=floor(q);float h=hs(i);float b=smoothstep(.42,.0,length(fract(q)-.5-.3*(vec2(hs(i+3.),hs(i+7.))-.5)));c+=vec3(.95,.97,1.)*b*step(.955,h)*uEst*(.55+.45*sin(uT*2.+h*900.))*smoothstep(.02,.25,d.y);}
c+=uSol*(smoothstep(.99935,.9996,s)*mix(9.,1.6,uEst));
vec2 p=d.xz/(d.y+.14)*1.1+uT*.006;float n=fb(p);float m=smoothstep(.5,.78,n)*smoothstep(.0,.16,d.y);float l=clamp((n-fb(p+uDir.xz*.13))*3.2+.72,.45,1.15);c=mix(c,mix(uNuv*l,uHor,.18),m*.88);}
return c;}`;
export class Ceu {
  constructor(cena, leve) {
    this.a = {}; for (const c of CORES) this.a[c] = H.manha[c].clone(); for (const n of NUM) this.a[n] = H.manha[n];
    const u = this.u = { uTopo: { value: this.a.topo }, uHor: { value: this.a.hor }, uSol: { value: this.a.sol }, uNuv: { value: this.a.nuv }, uDir: { value: new T.Vector3(0, 1, 0) }, uEst: { value: 0 }, uT: { value: 0 } };
    this.domo = new T.Mesh(new T.SphereGeometry(1800, 32, 20), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: `varying vec3 vD;${CEU}void main(){vec3 d=normalize(vD);gl_FragColor=vec4(ceu(d,1.),1.);#include <tonemapping_fragment>
#include <colorspace_fragment>
}`.replace('1.);#include', '1.);\n#include') }));
    this.domo.renderOrder = -2; this.domo.frustumCulled = false; cena.add(this.domo);
    cena.fog = this.nevoa = new T.Fog(this.a.hor, 180, 1150);
    this.sol = new T.DirectionalLight('#fff', 3); this.sol.castShadow = true; const s = this.sol.shadow; s.mapSize.setScalar(leve ? 1024 : 2048); s.camera.left = s.camera.bottom = -42; s.camera.right = s.camera.top = 42; s.camera.near = 1; s.camera.far = 260; s.bias = -0.0006; s.normalBias = 0.06; cena.add(this.sol, this.sol.target);
    this.hem = new T.HemisphereLight('#fff', '#ccc', 1); cena.add(this.hem);
    // Mapa de profundidade do arquipélago inteiro, para a cor da água e a espuma.
    const N = 1024, d = new Uint16Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = T.DataUtils.toHalfFloat(altura(MAR.x + (i + 0.5) / N * MAR.L, MAR.z + (j + 0.5) / N * MAR.L));
    const tx = new T.DataTexture(d, N, N, T.RedFormat, T.HalfFloatType); tx.minFilter = tx.magFilter = T.LinearFilter; tx.needsUpdate = true; this.fundoTex = tx;
    const g = new T.BufferGeometry(), V = [], I = [], an = leve ? 90 : 140, se = leve ? 90 : 128; V.push(0, 0, 0); for (let r = 1; r <= an; r++) { const R = 0.9 * r + 1700 * (r / an) ** 5; for (let s = 0; s < se; s++) { const a = s / se * 6.28318 + (r & 1) * 0.5 / se * 6.28318; V.push(Math.cos(a) * R, 0, Math.sin(a) * R); } }
    for (let s = 0; s < se; s++) I.push(0, 1 + (s + 1) % se, 1 + s); for (let r = 0; r < an - 1; r++) for (let s = 0; s < se; s++) { const a = 1 + r * se + s, b = 1 + r * se + (s + 1) % se, c = a + se, e = b + se; I.push(a, b, c, b, e, c); } g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex(I);
    this.mu = { ...u, uRaso: { value: this.a.raso }, uFundo: { value: this.a.fundo }, uMapa: { value: tx }, uMar: { value: new T.Vector3(MAR.x, MAR.z, MAR.L) }, uLuz: { value: 1 }, uBarco: { value: new T.Vector4() } };
    this.mar = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.mu, transparent: true, vertexShader: `uniform float uT;uniform sampler2D uMapa;uniform vec3 uMar;varying vec3 vP;varying float vA;
float fundoEm(vec2 p){vec2 q=(p-uMar.xy)/uMar.z;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return -18.;return texture2D(uMapa,q).r;}
void main(){vec4 w=modelMatrix*vec4(position,1.);float h=fundoEm(w.xz);float k=smoothstep(-.5,-7.,h);float a=sin(w.x*.11+uT*.9)*.16+sin(w.z*.14-uT*1.1+w.x*.05)*.14+sin((w.x+w.z)*.33+uT*1.7)*.05;w.y+=a*(.18+.9*k);vA=a;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `${CEU}uniform vec3 uRaso,uFundo,uMar;uniform vec4 uBarco;uniform sampler2D uMapa;uniform float uLuz;varying vec3 vP;varying float vA;
float fundoEm(vec2 p){vec2 q=(p-uMar.xy)/uMar.z;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return -18.;return texture2D(uMapa,q).r;}
float on(vec2 p){return rd(p*.55+uT*vec2(.35,.2))*.5+rd(p*1.3-uT*vec2(.3,.5))*.3+rd(p*3.1+uT*vec2(-.6,.4))*.16;}
void main(){vec3 v=cameraPosition-vP;float D=length(v);v/=D;float h=fundoEm(vP.xz),p=max(0.,vP.y-h);float det=1./(1.+D*.012);
float e=.12+D*.004;float n0=on(vP.xz);vec3 n=normalize(vec3((n0-on(vP.xz+vec2(e,0)))/e*.32*det,1.,(n0-on(vP.xz+vec2(0,e)))/e*.32*det));
float t=1.-exp(-p*.27);vec3 c=mix(uRaso,uFundo,t);float mancha=smoothstep(.45,.7,fb(vP.xz*.045))*smoothstep(1.2,3.,p)*smoothstep(13.,6.,p);c=mix(c,uFundo*.9,mancha*.4);c*=mix(.42,1.,clamp(uLuz,0.,1.));
c+=uRaso*max(vA,0.)*.35*t*uLuz;
float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 cr=ceu(normalize(r),0.);c=mix(c,cr,min(fr,.72));
float es=pow(max(dot(normalize(r),uDir),0.),280.)*2.6+pow(max(dot(normalize(r),uDir),0.),40.)*.14;c+=uSol*es*(.5+.5*uLuz);
float ru=fb(vP.xz*.7+uT*.12);float f=0.;if(p<2.2){float w=p*2.6+ru*1.9;f=smoothstep(.62,.95,sin(w-uT*.9)*.5+.5)*smoothstep(2.,.2,p)*.75;f=max(f,smoothstep(.34,.05,p+ru*.22-.08));f*=.55+.45*rd(vP.xz*5.);}
vec2 b=vP.xz-uBarco.xy;float tras=-dot(b,uBarco.zw),lat=abs(b.x*uBarco.w-b.y*uBarco.z);float vel=length(uBarco.zw);if(vel>.05&&D<160.){vec2 o=uBarco.zw/vel;tras=-dot(b,o);lat=abs(b.x*o.y-b.y*o.x);float larg=.9+tras*.2;f=max(f,smoothstep(0.,2.,tras)*smoothstep(46.*vel,2.,tras)*(smoothstep(.7,.0,abs(lat-larg))*.9+smoothstep(larg,.0,lat)*.35)*(.35+.75*rd(vP.xz*2.2+uT)));}
c=mix(c,vec3(1.)*mix(.5,1.,uLuz)*(.6+.4*uSol),clamp(f,0.,1.)*.9);
float al=max(mix(.5,.97,1.-exp(-p*.5)),f);al=max(al,fr);al*=smoothstep(0.,.05,p);
float ne=smoothstep(180.,1150.,D);c=mix(c,uHor,ne);al=mix(al,1.,ne);gl_FragColor=vec4(c,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
    this.mar.frustumCulled = false; this.mar.renderOrder = 3; cena.add(this.mar); this.quer('manha', 1);
  }
  quer(hora, k) {
    const h = H[hora], a = this.a; for (const c of CORES) a[c].lerp(h[c], k); for (const n of NUM) a[n] += (h[n] - a[n]) * k;
    const e = a.el * Math.PI / 180, z = a.az * Math.PI / 180; this.u.uDir.value.set(Math.cos(e) * Math.cos(z), Math.sin(e), Math.cos(e) * Math.sin(z)); this.u.uEst.value = a.est; this.mu.uLuz.value = Math.min(1, a.luz / 3 * (1 - a.est * 0.25));
    this.sol.color.copy(a.sol); this.sol.intensity = a.luz; this.hem.color.copy(a.hor).lerp(a.topo, 0.35); this.hem.groundColor.copy(a.chao); this.hem.intensity = a.amb; this.nevoa.color.copy(a.hor);
  }
  quadro(t, cam, foco) { this.u.uT.value = t; this.domo.position.copy(cam); this.mar.position.set(Math.round(foco.x), 0, Math.round(foco.z)); const s = this.sol, q = 84 / s.shadow.mapSize.x * 8; s.target.position.set(Math.round(foco.x / q) * q, foco.y, Math.round(foco.z / q) * q); s.position.copy(s.target.position).addScaledVector(this.u.uDir.value, 120); }
}
