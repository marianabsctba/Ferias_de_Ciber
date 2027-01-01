// Chão e vegetação das ilhas.
import * as T from '../lib/three.module.min.js';
import { ILHAS, altura, nuvem, ruido, dado, lugar, suave } from './ilhas.js';
import { Monta, FOLHA, MAT } from './pecas.js';
export const vento = { value: 0 };
const AREIA = new T.Color('#ffeec6'), MOLHADA = new T.Color('#c9ab78'), GRAMA = new T.Color('#84b944'), GRAMA2 = new T.Color('#4b8f3a'), PEDRA = new T.Color('#8b7c6c'), BASALTO = new T.Color('#4a3f3c'), FERRO = new T.Color('#8a4a34');
const matChao = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
matChao.onBeforeCompile = (h) => {
  h.uniforms.uT = vento; h.vertexShader = 'varying vec3 vW;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  h.fragmentShader = `varying vec3 vW;uniform float uT;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rr(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n` + h.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float g1=rr(vW.xz*7.)*.5+rr(vW.xz*19.)*.5,g2=rr(vW.xz*.6);diffuseColor.rgb*=.86+.2*g1+.1*g2;
float am=smoothstep(.04,.14,diffuseColor.r-diffuseColor.g+.02)*step(.3,diffuseColor.r);diffuseColor.rgb*=1.-am*.09*smoothstep(.55,.9,sin(vW.x*2.2+vW.z*1.1+rr(vW.xz*.5)*7.)*.5+.5);
diffuseColor.rgb*=mix(1.,.72,smoothstep(.42,.12,vW.y+.12*sin(vW.x*.3+uT*.8)));
if(vW.y<0.){vec2 q=vW.xz*.9;float a=abs(sin(q.x+rr(q+uT*.5)*5.)+sin(q.y*1.1+rr(q*1.2-uT*.4)*5.));diffuseColor.rgb*=1.+.75*pow(max(0.,1.-a),3.)*smoothstep(-7.,-.3,vW.y);}`); };
const balanca = (m, k) => { m.onBeforeCompile = (h) => { h.uniforms.uT = vento; h.vertexShader = 'uniform float uT;\n' + h.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vec2 wp=instanceMatrix[3].xz;
#else
vec2 wp=vec2(0.);
#endif
float kk=${k};transformed.x+=sin(uT*1.3+wp.x*.2+wp.y*.1+position.y)*kk;transformed.z+=cos(uT*1.05+wp.y*.2+position.x)*kk*.8;`); }; return m; };
function coqueiro(s) {
  const r = dado(s), A = 6.4 + r() * 2.6, inc = 0.8 + r() * 2, tr = new Monta(), nA = 16, rd = 8, P = [], I = [], C = [], cor = new T.Color(), eixo = (t) => [inc * t * t, A * t * (1 - 0.06 * t)];
  for (let i = 0; i <= nA; i++) { const t = i / nA, [cx, cy] = eixo(t), R = 0.23 * (1 - t * 0.5) + (t < 0.08 ? 0.12 * (1 - t / 0.08) : 0) + (i & 1 ? 0.018 : 0); cor.set(i & 1 ? '#8d7355' : '#a88d6b'); for (let k = 0; k <= rd; k++) { const a = k / rd * 6.2832; P.push(cx + Math.cos(a) * R, cy, Math.sin(a) * R); C.push(cor.r, cor.g, cor.b); } }
  for (let i = 0; i < nA; i++) for (let k = 0; k < rd; k++) { const a = i * (rd + 1) + k, b = a + rd + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const gt = new T.BufferGeometry(); gt.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gt.setAttribute('color', new T.Float32BufferAttribute(C, 3)); gt.setIndex(I); gt.computeVertexNormals();
  const [tx, ty] = eixo(1); for (let i = 0; i < 5; i++) tr.bo(0.17, i % 2 ? '#7a9a3a' : '#8a6238', tx + Math.cos(i * 1.3) * 0.27, ty - 0.18, Math.sin(i * 1.3) * 0.27, [1, 1.15, 1]);
  const V = [], N = [], U = [], J = [], F = 15; for (let f = 0; f < F; f++) { const az = f / F * 6.2832 * 2.0 + r() * 0.5, cam = f / F, L = 3.3 + r() * 0.8, sobe = 0.95 - cam * 1.15, cai = 1.5 + cam * 0.9, b = V.length / 3, S = 8; for (let i = 0; i <= S; i++) { const t = i / S, d = L * t * (1 - 0.12 * t), y = ty + sobe * d * 0.75 - cai * t * t * 1.25, w = 0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.5 + 0.04; for (const l of [-1, 0, 1]) { V.push(tx + Math.cos(az) * d - Math.sin(az) * l * w, y - Math.abs(l) * w * 0.42, Math.sin(az) * d + Math.cos(az) * l * w); N.push(Math.cos(az) * 0.3, 0.9, Math.sin(az) * 0.3); U.push(t, 0.5 + l * 0.5); } if (i < S) { const q = b + i * 3; J.push(q, q + 3, q + 1, q + 1, q + 3, q + 4, q + 1, q + 4, q + 2, q + 2, q + 4, q + 5); } } }
  const gf = new T.BufferGeometry(); gf.setAttribute('position', new T.Float32BufferAttribute(V, 3)); gf.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); gf.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); gf.setIndex(J); return { tronco: gt, coco: tr.geo(), folha: gf };
}
function moita(s) { const r = dado(s), V = [], N = [], U = [], J = []; for (let f = 0; f < 16; f++) { const az = r() * 6.28, L = 0.9 + r() * 0.9, sb = 0.5 + r() * 1.1, b = V.length / 3; for (let i = 0; i <= 4; i++) { const t = i / 4, d = L * t, y = sb * d - t * t * 0.75, w = 0.3; for (const l of [-1, 1]) { V.push(Math.cos(az) * d - Math.sin(az) * l * w, y, Math.sin(az) * d + Math.cos(az) * l * w); N.push(Math.cos(az) * 0.4, 0.85, Math.sin(az) * 0.4); U.push(t, 0.5 + l * 0.5); } if (i < 4) { const q = b + i * 2; J.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(J); return g; }
function tufo() { const V = [], N = [], C = [], a = new T.Color('#4d8433'), b = new T.Color('#a9cf5a'), r = dado(3); for (let i = 0; i < 7; i++) { const z = r() * 6.28, h = 0.28 + r() * 0.3, x = Math.cos(z) * 0.12 * r(), y = Math.sin(z) * 0.12 * r(), c = Math.cos(z) * 0.035, s = Math.sin(z) * 0.035; V.push(x - c, -0.05, y - s, x + c, -0.05, y + s, x + Math.cos(z + 1) * 0.16, h, y + Math.sin(z + 1) * 0.16); N.push(0, 1, 0, 0, 1, 0, 0, 1, 0); C.push(a.r, a.g, a.b, a.r, a.g, a.b, b.r, b.g, b.b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; }
function flor() { const m = new Monta(); for (let k = 0; k < 5; k++) { const a = k * 1.257; m.poe(new T.SphereGeometry(0.085, 8, 6), '#ffffff', Math.cos(a) * 0.085, 0.42, Math.sin(a) * 0.085, 0, -a, 0.35, [1, 0.22, 0.72]); } m.bo(0.045, '#ffd34d', 0, 0.44, 0); m.ci(0.012, 0.012, 0.4, '#4d8433', 0, 0.2, 0); return m.geo(); }
function pedra(s) { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.5 * nuvem(x * 1.3 + s * 9 + z, y * 1.3 + z * 0.7); p.setXYZ(i, x * k, y * k * 0.75, z * k); } g.computeVertexNormals(); return g; }

export function fazIlha(i, leve, livre) {
  const G = new T.Group(), lado = i.R * 3.1, n = Math.round(lado / (leve ? 2.3 : 1.5)), g = new T.PlaneGeometry(lado, lado, n, n); g.rotateX(-Math.PI / 2); const p = g.attributes.position, C = new Float32Array(p.count * 3), c = new T.Color(), q = new T.Color();
  for (let k = 0; k < p.count; k++) p.setY(k, altura(i.x + p.getX(k), i.z + p.getZ(k))); g.computeVertexNormals(); const nr = g.attributes.normal;
  for (let k = 0; k < p.count; k++) { const x = i.x + p.getX(k), z = i.z + p.getZ(k), y = p.getY(k), inc = 1 - nr.getY(k), r = nuvem(x * 0.06, z * 0.06); c.copy(AREIA); if (y < 0.1) c.lerp(MOLHADA, suave(0.1, -2, y) * 0.8);
    let gr = suave(2.35, 3.3, y + (r - 0.5) * 2.2); const pl = i.plano.find(([a, b, R]) => Math.hypot(x - i.x - a, z - i.z - b) < R * 0.95); if (pl) gr *= 0.12; q.copy(GRAMA).lerp(GRAMA2, suave(0.3, 0.7, nuvem(x * 0.035 + 20, z * 0.035))); c.lerp(q, gr); const vul = i.cone && y > 9; c.lerp(vul ? (r > 0.5 ? BASALTO : q.copy(BASALTO).lerp(FERRO, 0.5)) : PEDRA, y > 1.5 ? Math.max(suave(0.2, 0.38, inc), vul ? suave(13, 24, y + r * 8) : 0) : 0); C.set([c.r, c.g, c.b], k * 3); }
  g.setAttribute('color', new T.BufferAttribute(C, 3)); const chao = new T.Mesh(g, matChao); chao.position.set(i.x, 0, i.z); chao.receiveShadow = true; G.add(chao);
  const r = dado(i.R * 97 + i.x), obst = [], D = new T.Object3D(), pts = { pal: [], moi: [], tuf: [], flo: [], ped: [] }; const alto = (x, z) => altura(x, z), incl = (x, z) => Math.hypot(altura(x + 1, z) - altura(x - 1, z), altura(x, z + 1) - altura(x, z - 1)) / 2;
  const sorteia = (qt, f) => { let t = 0; for (let k = 0; k < qt && t < qt * 30; t++) { const a = r() * 6.2832, d = Math.sqrt(r()) * i.R * 1.12, x = i.x + Math.cos(a) * d, z = i.z + Math.sin(a) * d, y = alto(x, z); if (f(x, z, y)) k++; } };
  sorteia(i.palmas, (x, z, y) => { if (y < 1.1 || y > 15 || incl(x, z) > 0.7 || !livre(x, z, 3.2) || pts.pal.some((o) => Math.hypot(o[0] - x, o[2] - z) < 3.4)) return; pts.pal.push([x, y - 0.1, z]); obst.push([x, z, 0.35]); return 1; });
  sorteia(leve ? 110 : 190, (x, z, y) => { if (y < 2.2 || y > 22 || incl(x, z) > 0.95 || !livre(x, z, 2.4)) return; pts.moi.push([x, y - 0.1, z]); return 1; });
  sorteia(leve ? 1600 : 6500, (x, z, y) => { if (y < 2.4 || y > 20 || incl(x, z) > 0.8 || i.plano.some(([a, b, R]) => Math.hypot(x - i.x - a, z - i.z - b) < R * 0.95)) return; pts.tuf.push([x, y, z]); return 1; });
  sorteia(leve ? 200 : 420, (x, z, y) => { if (y < 2.6 || y > 16 || incl(x, z) > 0.7 || nuvem(x * 0.09, z * 0.09) < 0.5 || i.plano.some(([a, b, R]) => Math.hypot(x - i.x - a, z - i.z - b) < R * 1.2) || !livre(x, z, 1)) return; pts.flo.push([x, y, z]); return 1; });
  sorteia(34, (x, z, y) => { if (y < -1.6 || y > 12 || !livre(x, z, 4)) return; const e = 0.35 + r() ** 3 * 2.2; pts.ped.push([x, y + e * 0.1, z, e]); if (e > 0.6) obst.push([x, z, e * 0.8]); return 1; });
  const inst = (geo, mat, l, f, som = true) => { if (!l.length) return; const m = new T.InstancedMesh(geo, mat, l.length); l.forEach((o, k) => { D.position.set(o[0], o[1], o[2]); D.rotation.set(0, (o[0] * 7.3 + o[2] * 3.1) % 6.28, 0); D.scale.setScalar(1); f?.(D, o, k, m); D.updateMatrix(); m.setMatrixAt(k, D.matrix); }); m.castShadow = som; m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); return m; };
  for (let v = 0; v < 3; v++) { const l = pts.pal.filter((_, k) => k % 3 === v), e = (d, o) => d.scale.setScalar(0.82 + fra(o[0] * 1.7) * 0.4); inst(PAL[v].tronco, MAT, l, e); inst(PAL[v].coco, MAT, l, e); inst(PAL[v].folha, matFolha, l, e); }
  inst(MOITA, matMoita, pts.moi, (d, o) => d.scale.setScalar(0.7 + fra(o[2] * 2.3) * 0.9)); const tf = inst(TUFO, matTufo, pts.tuf, (d, o) => d.scale.setScalar(0.5 + fra(o[0] * 3.3) * 0.6), false); const CF = ['#ff5d73', '#ffb52e', '#ff8fb8', '#fff4e0', '#e2442f'].map((x) => new T.Color(x)); inst(FLOR, matTufo, pts.flo, (d, o, k, m) => { m.setColorAt(k, CF[Math.floor(nuvem(o[0] * 0.03, o[2] * 0.03) * 9) % 5]); d.scale.setScalar(0.65 + fra(o[0]) * 0.5); }, false);
  const cp = new T.Color(i.cone ? '#5a4c48' : '#9a8d7d'); inst(PEDR, new T.MeshStandardMaterial({ color: cp, roughness: 0.9 }), pts.ped, (d, o) => { d.scale.setScalar(o[3]); d.rotation.x = o[0]; });
  return { G, obst, palmas: pts.pal, detalhe: [tf] };
}
const fra = (x) => Math.abs(x) % 1, PAL = [1, 2, 3].map(coqueiro), MOITA = moita(5), TUFO = tufo(), FLOR = flor(), PEDR = pedra(1);
const matFolha = balanca(new T.MeshStandardMaterial({ map: FOLHA, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.6 }), 'smoothstep(.0,1.,uv.x)*.16+.03'), matMoita = balanca(new T.MeshStandardMaterial({ map: FOLHA, color: '#b9dca0', alphaTest: 0.35, side: T.DoubleSide, roughness: 0.7 }), 'uv.x*.07'), matTufo = balanca(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.8 }), 'max(position.y,0.)*.16');
matFolha.defines = { ...matFolha.defines, FOLHA: 1 }; matMoita.customProgramCacheKey = () => 'moita'; matTufo.customProgramCacheKey = () => 'tufo'; matFolha.customProgramCacheKey = () => 'folha';
