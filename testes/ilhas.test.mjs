import test from 'node:test'; import assert from 'node:assert/strict';
import { ILHAS, altura, piso, lugar, ilhaPerto } from '../js/ilhas.js';
// Busca em largura: dá para ir a pé do cais até cada ponto, sem nadar nem escalar parede?
function alcanca(i) {
  const passo = 1.5, vis = new Set(), k = (a, b) => a + ',' + b, [sx, sz] = i.pier.desce, fila = [[0, 0]]; vis.add('0,0');
  while (fila.length) { const [a, b] = fila.pop(), x = sx + a * passo, z = sz + b * passo, h = piso(x, z); for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = a + p, d = b + q, g = piso(sx + c * passo, sz + d * passo); if (vis.has(k(c, d)) || g < 0.15 || (g - h) / passo > 1.05 || Math.hypot(c, d) > 200) continue; vis.add(k(c, d)); fila.push([c, d]); } }
  return (x, z) => { const a = Math.round((x - sx) / passo), b = Math.round((z - sz) / passo); for (let p = -2; p <= 2; p++) for (let q = -2; q <= 2; q++) if (vis.has(k(a + p, b + q))) return true; return false; };
}
for (const i of ILHAS) test(i.nome, () => {
  assert.ok(altura(...i.pier.barco) < -1.2, 'barco encalhado: ' + altura(...i.pier.barco)); assert.equal(ilhaPerto(i.x, i.z)[0], i);
  const ok = alcanca(i); for (const [n, q] of [...Object.entries(i.p), ['rede', i.rede], ['coco', i.coco]]) { if (n === 'navio') continue; const [x, z] = lugar(i, q); assert.ok(altura(x, z) > 0.5, `${n} na água: ${altura(x, z).toFixed(1)}`); assert.ok(ok(x, z), n + ' sem caminho'); }
});
