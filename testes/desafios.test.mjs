import test from 'node:test'; import assert from 'node:assert/strict';
import { dado } from '../js/ilhas.js'; import { wifi, suspeitas, qrs, QRS, PEDRAS, backups, corrente, luau, resolveLuau, REGRAS } from '../js/desafios.js';
test('wi-fi: a ficha aponta uma única antena falsa', () => { const tipos = new Set(); for (let s = 0; s < 3000; s++) { const d = wifi(dado(s)); tipos.add(d.tipo); assert.deepEqual(suspeitas(d), [d.mal], 'semente ' + s + ' ' + d.tipo); } assert.equal(tipos.size, 5); });
test('qr: o gabarito concorda com o leitor de URL do próprio Node', () => {
  for (const q of QRS) { let h; try { h = new URL(q.u).hostname.replace(/\.$/, ''); } catch { h = 'inválido'; } const of = h === 'zerodia.example' || h.endsWith('.zerodia.example'), sai = /[?&]\w+=(https?:)?\/\/(?!zerodia\.example)/.test(q.u); assert.equal(+(of && !sai), q.bom, q.u + ' → ' + h); }
  for (let s = 0; s < 500; s++) { const l = qrs(dado(s)); assert.equal(new Set(l.map((q) => q.u)).size, 6); assert.ok(l.some((q) => q.bom) && l.some((q) => !q.bom)); } });
test('backups: uma única corrente de três', () => { for (let s = 0; s < 3000; s++) { const d = backups(dado(s)), c = corrente(d); assert.ok(c, 'semente ' + s); assert.deepEqual(c.map((b) => b.ord), [0, 1, 2]); assert.equal(new Set(d.B.map((b) => b.h)).size, 6); } });
test('luau: uma única dupla possível', () => { for (let s = 0; s < 150; s++) { const d = luau(dado(s), ['Bia', 'Otto', 'Marcos', 'Célia', 'Tino']); assert.ok(d, 'semente ' + s); assert.deepEqual(resolveLuau(d.F), [d.L]); assert.equal(d.falas.length, 5); } });
test('alertas e regras', () => { assert.equal(PEDRAS.filter((p) => p[1]).length, 12); assert.equal(PEDRAS.length, 24); assert.equal(REGRAS.filter((x) => x[1]).length, 3); });
