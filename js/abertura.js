// Tela inicial: aparece na hora, com fotos prontas, enquanto o 3D é montado por trás.
const $ = (i) => document.getElementById(i); let salvo = null; try { salvo = JSON.parse(localStorage.getItem('ferias-de-ciber')); } catch { /* sem jogo salvo */ }
export const abre = { salvo, rosto: salvo?.rosto || 'iara', total: 1, feito: 0, pediu: null };
let soltar; export const pedido = new Promise((r) => { soltar = r; });
const bs = [...document.querySelectorAll('.rostos button')], marca = () => bs.forEach((b) => b.setAttribute('aria-pressed', b.dataset.r === abre.rosto)); bs.forEach((b) => { b.onclick = () => { abre.rosto = b.dataset.r; marca(); }; }); marca();
export function progresso(t, k) { abre.k = Math.max(abre.k || 0, k); if (abre.pediu) { $('carrega').hidden = false; $('carrega-t').textContent = t; } $('carrega-b').style.width = Math.round(abre.k * 100) + '%'; }
const vai = (continua) => { if (abre.pediu) return; abre.pediu = { continua }; for (const b of [$('b-vai'), $('b-zero'), ...bs]) b.disabled = true; progresso('Enchendo o mar…', 0.03); soltar(abre.pediu); };
if (salvo?.t > 5) { $('b-vai').textContent = 'Continuar as férias'; $('b-zero').hidden = false; $('b-vai').onclick = () => vai(true); $('b-zero').onclick = () => vai(false); } else $('b-vai').onclick = () => vai(false);
// Divide o trabalho em fatias, para a página continuar respondendo.
const canal = new MessageChannel(), fila = []; canal.port1.onmessage = () => fila.shift()?.(); export const respira = () => new Promise((r) => { fila.push(r); canal.port2.postMessage(0); });
// O rosto escolhido já vem vindo; o jogo só começa a ser montado depois que esta tela foi pintada.
for (const x of ['.json', '.bin.gz']) { const l = document.createElement('link'); l.rel = 'preload'; l.as = 'fetch'; l.crossOrigin = ''; l.href = 'gente/' + abre.rosto + x; document.head.append(l); }
await Promise.race([new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30))), new Promise((r) => setTimeout(r, 400))]);
import('./principal.js').catch((x) => { console.error(x); abre.pediu ||= {}; progresso('O jogo não carregou. Confira a internet e recarregue a página.', 0); });
