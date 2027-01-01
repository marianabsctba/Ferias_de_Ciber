// O arquipélago: forma do relevo, cais e lugares de cada ilha. Sem three.js, para dar para testar no Node.
export const MAR = { x: -560, z: -480, L: 1320 };
const fr = (x) => x - Math.floor(x), sv = (t) => t * t * (3 - 2 * t);
export const limita = (x, a, b) => Math.max(a, Math.min(b, x)), mistura = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, x) => sv(limita((x - a) / (b - a), 0, 1));
const sorte2 = (x, z) => fr(Math.sin(x * 127.1 + z * 311.7) * 43758.5453);
export function ruido(x, z) {
  const i = Math.floor(x), j = Math.floor(z), u = sv(x - i), v = sv(z - j);
  return mistura(mistura(sorte2(i, j), sorte2(i + 1, j), u), mistura(sorte2(i, j + 1), sorte2(i + 1, j + 1), u), v);
}
export const nuvem = (x, z) => ruido(x, z) * 0.55 + ruido(x * 2.1 + 9, z * 2.1) * 0.28 + ruido(x * 4.3, z * 4.3 + 5) * 0.17;
export function dado(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// plano: [dx, dz, raio, altura] deixa o chão nivelado para construir. cais: direção em graus (0 = leste, 90 = sul).
export const ILHAS = [
  { id: 'wifi', nome: 'Ilha do Wi-Fi Grátis', x: 0, z: 0, R: 95, cais: 62, hora: 'manha', morro: 11, palmas: 75,
    plano: [[-8, -12, 24, 3.6], [30, 12, 13, 3]], rede: [-44, 42], coco: [14, 42],
    p: { recepcao: [-8, -14], npc: [-4, -3], piscina: [30, 12], e0: [-46, -14], e1: [22, -42], e2: [54, -12], e3: [-34, 24], e4: [44, 36] } },
  { id: 'qr', nome: 'Ilha do QR Coco', x: 330, z: -130, R: 92, cais: 118, hora: 'dia', morro: 4, palmas: 85,
    lagoa: [18, -16, 36], plano: [[-34, 34, 15, 2.7]], rede: [-58, 2], coco: [-26, 40],
    p: { npc: [-34, 32], q0: [-50, 20], q1: [-58, -20], q2: [-32, -48], q3: [16, 48], q4: [48, 40], q5: [6, -68] } },
  { id: 'vulcao', nome: 'Vulcão dos Logs', x: 540, z: 220, R: 128, cais: 165, hora: 'tarde', morro: 6, palmas: 80,
    cone: [26, -12, 74, 62], plano: [[-72, 26, 23, 3.6]], rede: [-70, 64], coco: [-88, 2],
    p: { npc: [-72, 12], arena: [-72, 28] } },
  { id: 'ransom', nome: 'Enseada do Ransom', x: 200, z: 420, R: 108, cais: 250, hora: 'ouro', morro: 15, palmas: 75,
    enseada: [-28, -74, 46], plano: [[10, 2, 15, 3.4]], rede: [70, 24], coco: [34, -30],
    p: { npc: [10, 2], navio: [-4, -58], b0: [-66, 20], b1: [-22, 66], b2: [46, 52], b3: [74, -16] } },
  { id: 'luau', nome: 'Luau da Engenharia Social', x: -200, z: 340, R: 84, cais: 320, hora: 'noite', morro: 7, palmas: 75,
    plano: [[6, 8, 21, 2.9]], rede: [-50, 10], coco: [24, -16],
    p: { npc: [6, 0], fogueira: [6, 9], c0: [-4, 2], c1: [-5, 15], c2: [6, 20], c3: [17, 15], c4: [17, 2] } },
  { id: 'sem', nome: 'Ilha Sem Sinal', x: -390, z: -70, R: 82, cais: 25, hora: 'aurora', morro: 5, palmas: 60,
    pico: [-16, -10, 54, 30], plano: [[-16, -10, 7, 31]], rede: [34, 34], coco: [50, -8],
    p: { topo: [-16, -10], npc: [44, 12] } },
];
export const ILHA = Object.fromEntries(ILHAS.map((i) => [i.id, i]));
export const lugar = (i, k) => { const q = Array.isArray(k) ? k : i.p[k] || i[k]; return [i.x + q[0], i.z + q[1]]; };

function alturaIlha(i, x, z) {
  const dx = x - i.x, dz = z - i.z, d = Math.hypot(dx, dz); if (d > i.R * 2.3) return -18;
  const ux = d ? dx / d : 1, uz = d ? dz / d : 0, r = d / (i.R * (0.82 + 0.36 * nuvem(ux * 1.5 + i.x * 0.1 + 7, uz * 1.5 + i.z * 0.1 + 7)));
  let h = r < 0.72 ? 2.9 : r < 1 ? 2.9 * (1 - sv((r - 0.72) / 0.28)) + 0.0 : r < 1.3 ? -3 * sv((r - 1) / 0.3) : mistura(-3, -18, sv(limita((r - 1.3) / 0.95, 0, 1)));
  const dentro = 1 - suave(0.45, 0.85, r);
  h += dentro * (nuvem(x * 0.022 + 3, z * 0.022) - 0.34) * i.morro * 1.6 * (nuvem(x * 0.022 + 3, z * 0.022) > 0.34 ? 1 : 0.2) + dentro * (ruido(x * 0.12, z * 0.12) - 0.5) * 0.5;
  if (i.cone) { const [cx, cz, cr, ch] = i.cone, q = Math.hypot(dx - cx, dz - cz) / cr; if (q < 1) { const s = (nuvem(x * 0.05, z * 0.05) - 0.5) * 7 * q, c = ch * (1 - q) ** 1.45 + s * suave(1, 0.75, q); h += q < 0.17 ? ch * 0.83 ** 1.45 - 13 * sv(1 - q / 0.17) + s : c; } }
  if (i.pico) { const [cx, cz, cr, ch] = i.pico, q = Math.hypot(dx - cx, dz - cz) / cr; if (q < 1) h += ch * sv(1 - q) ** 0.9 * (0.94 + 0.12 * ruido(x * 0.09, z * 0.09)); }
  if (i.lagoa) { const [lx, lz, lr] = i.lagoa, q = Math.hypot(dx - lx, dz - lz) / lr; h = mistura(-2.6, h, suave(0.55, 1.12, q)); const a = Math.atan2(dz - lz, dx - lx); if (Math.abs(a + 0.5) < 0.42 && q > 0.5) h = Math.min(h, mistura(-2.6, 3, suave(0.22, 0.42, Math.abs(a + 0.5)))); }
  if (i.enseada) { const [lx, lz, lr] = i.enseada, q = Math.hypot(dx - lx, dz - lz) / lr; h = mistura(-3.4, h, suave(0.6, 1.15, q)); }
  for (const [px, pz, pr, ph] of i.plano) { const q = Math.hypot(dx - px, dz - pz); h = mistura(ph, h, suave(pr * 0.72, pr * 1.45, q)); }
  return h;
}
export function altura(x, z) { let h = -18; for (const i of ILHAS) { if (Math.abs(x - i.x) > i.R * 2.3 || Math.abs(z - i.z) > i.R * 2.3) continue; h = Math.max(h, alturaIlha(i, x, z)); } return h; }
export function ilhaPerto(x, z) { let m = null, b = 1e9; for (const i of ILHAS) { const d = Math.hypot(x - i.x, z - i.z) - i.R; if (d < b) { b = d; m = i; } } return [m, b]; }

// Cais: nasce na areia e avança até ter fundo para o barco.
for (const i of ILHAS) {
  const a = i.cais * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a); let d = i.R * 1.5; while (altura(i.x + ux * d, i.z + uz * d) < 0.9 && d > 10) d -= 0.5;
  const d0 = d - 2; let e = d; while (altura(i.x + ux * e, i.z + uz * e) > -2.3) e += 0.5; const fim = Math.max(e + 3, d0 + 16);
  i.pier = { a, ux, uz, x0: i.x + ux * d0, z0: i.z + uz * d0, x1: i.x + ux * fim, z1: i.z + uz * fim, L: fim - d0, y: 1.35, meia: 1.5,
    barco: [i.x + ux * (fim - 3) - uz * 4.3, i.z + uz * (fim - 3) + ux * 4.3], desce: [i.x + ux * (fim - 4), i.z + uz * (fim - 4)] };
}
// Altura onde o pé apoia: chão ou tábua do cais.
export function piso(x, z) {
  let h = altura(x, z); for (const i of ILHAS) { const p = i.pier, dx = x - p.x0, dz = z - p.z0, s = dx * p.ux + dz * p.uz, l = Math.abs(-dx * p.uz + dz * p.ux); if (s > -1.5 && s < p.L + 0.3 && l < p.meia) h = Math.max(h, p.y); } return h;
}
