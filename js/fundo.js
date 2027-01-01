// Trabalho pesado fora da tela: profundidade do mar e pixels do mapa ilustrado.
import { MAR, altura } from './ilhas.js'; import { pixelsBase } from './mapa.js';
const f = new Float32Array(1), b = new Uint32Array(f.buffer);
function meio(v) { f[0] = v; const x = b[0], s = (x >>> 16) & 0x8000, e = ((x >>> 23) & 255) - 112; return e <= 0 ? s : s | (e << 10) | ((x >>> 13) & 1023); }
export function calcula(data) {
  if (data.tipo === 'mapa') return pixelsBase();
  const N = data.N, [a, z] = data.linhas, d = new Uint16Array(N * (z - a)); for (let j = a; j < z; j++) for (let i = 0; i < N; i++) d[(j - a) * N + i] = meio(altura(MAR.x + (i + 0.5) / N * MAR.L, MAR.z + (j + 0.5) / N * MAR.L)); return d;
}
if (typeof document === 'undefined') onmessage = ({ data }) => { const r = calcula(data); postMessage(r, [r.buffer]); };
