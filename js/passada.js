// Passada: o pé que pisa fica preso a um ponto do chão e a perna se dobra para alcançá-lo.
import * as T from '../lib/three.module.min.js';
const C1 = 0.4101, C2 = 0.4203, T1 = -0.0122, T2 = 0.0357, SOLA = 0.078, BOLA = 0.135, CALC = 0.055, S = Math.sin, C = Math.cos;
const lim = (v, a, b) => Math.min(b, Math.max(a, v)), su = (a, b, v) => { const k = lim((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
// Medidas de cada velocidade: comprimento do ciclo, parte dele com o pé no chão e quanto é corrida.
export function ritmo(v) { const r = su(1.9, 3.1, v), L = mix(0.6 + 0.45 * v, 1.3 + 0.38 * v, r), ap = mix(0.62, 0.9 / L, r); return { r, L, ap, s: L * ap, fr: mix(0.5, 0.38, r), pique: su(6, 9, v) }; }
export function passada(quad, pernas) {
  const est = { p: 0, w: 0, lean: 0, va: 0, pisou: false, pes: [{}, {}] }, M = new T.Matrix4(), q = new T.Vector3(); for (const [c] of pernas) c.rotation.order = 'ZXY';
  const giroPe = (u, r) => u < 0.15 ? mix(-0.3, -0.06, r) * (1 - u / 0.15) : su(mix(0.55, 0.35, r), 1, u) * mix(0.72, 0.95, r);
  return { est, para() { est.w = 0; },
    // Avança a fase pela distância andada e devolve a pose do tronco e dos braços.
    tronco(dt, v) {
      const m = est.m = ritmo(v), { r } = m; if (!est.w) { est.p = m.ap * 0.5; est.pes = [{}, {}]; est.va = v; } est.w = Math.min(1, est.w + dt / 0.14); est.p = (est.p + v * dt / m.L) % 1; est.lean += (lim((v - est.va) / Math.max(dt, 1e-3) * 0.012, -0.14, 0.14) - est.lean) * Math.min(1, dt * 8); est.va = v;
      const a = est.p * 6.28318, c = C(a), A = mix(0.36, 0.55 + m.pique * 0.25, r), mid = C(2 * (a - m.ap * Math.PI)), cot = (x) => mix(-0.22 - 0.16 * Math.max(0, x), -1.72 - 0.22 * x, r);
      return { m, c, braco: [c * A + mix(0.03, 0.2, r), -c * A + mix(0.03, 0.2, r)], cotovelo: [cot(-c), cot(c)], giro: -c * mix(0.09, 0.13, r), peito: c * mix(0.16, 0.24, r), rola: S(a) * mix(0.035, 0.025, r), x: S(a) * mix(0.022, 0.008, r), inclina: mix(0.03, 0.13 + m.pique * 0.07, r) + est.lean, y: mix(-0.03 + 0.016 * mid, -0.045 - 0.035 * mid, r) };
    },
    // Com a bacia já no lugar, acha o tornozelo de cada pé e resolve quadril, joelho e pé.
    pernas(dt, G, chao) {
      const { m, p, w, pes } = est, { r, L, ap, s, fr } = m, ang = G.rotation.y, ca = C(ang), sa = S(ang), gx = G.position.x, gz = G.position.z, gy = G.position.y, mundo = (x, z) => [gx + x * ca + z * sa, gz - x * sa + z * ca], solo = (x, z) => lim(chao(x, z) - gy, -0.55, 0.55), rampa = (x, z) => lim(Math.atan2(chao(x + sa * BOLA, z + ca * BOLA) - chao(x - sa * CALC, z - ca * CALC), BOLA + CALC), -0.7, 0.7); est.pisou = false;
      const alvos = pernas.map((_, i) => {
        const lado = i ? -1 : 1, e = pes[i], f = (p + i * 0.5) % 1, lx = lado * mix(0.082, 0.05, r); let x, z, y, g, o;
        if (f < ap) {
          const u = f / ap, zq = s * (fr - u); if (!e.no) { const [X, Z] = mundo(lx, zq); Object.assign(e, { no: true, X, Z }); if (w > 0.9) est.pisou = true; }
          let dx = e.X - gx, dz = e.Z - gz; x = dx * ca - dz * sa; z = dx * sa + dz * ca; if (Math.hypot(x - lx, z - zq) > 0.34) { const k = 0.34 / Math.hypot(x - lx, z - zq); x = lx + (x - lx) * k; z = zq + (z - zq) * k; [e.X, e.Z] = mundo(x, z); }
          y = solo(e.X, e.Z); o = rampa(e.X, e.Z); g = giroPe(u, r); Object.assign(e, { x, z, y, o });
        } else {
          const k = (f - ap) / (1 - ap); if (e.no || e.x == null) { e.no = false; e.dx = e.x ?? lx; e.dz = e.z ?? -s * (1 - fr); e.dy = e.y ?? 0; e.do = e.o ?? 0; }
          const k2 = k * k, k3 = k2 * k, tg = mix(0.25, 0.55, r); x = mix(e.dx, lx, su(0, 1, k)); z = (2 * k3 - 3 * k2 + 1) * e.dz - (k3 - 2 * k2 + k) * tg + (3 * k2 - 2 * k3) * s * fr - (k3 - k2) * tg;
          const [X, Z] = mundo(lx, s * fr); o = mix(e.do, rampa(X, Z), su(0, 1, k)); y = Math.max(mix(e.dy, solo(X, Z), k), solo(...mundo(x, z))) + S(Math.PI * k ** 0.8) * mix(0.035, 0.2 + m.pique * 0.12, r); g = mix(giroPe(1, r), giroPe(0, r), su(0.1, 0.9, k)); e.y = y; e.o = o; e.x = x; e.z = z;
        }
        const pz = g > 0 ? BOLA : -CALC; g -= o; return { x, z: z + pz * C(o) + SOLA * S(g) - pz * C(g), y: y + pz * S(o) + SOLA * C(g) + pz * S(g), g, pisa: f < ap };
      });
      // A bacia desce o necessário para a perna de apoio alcançar o chão.
      let hy = quad.position.y; for (const a of alvos) if (a.pisa) hy = Math.min(hy, a.y + 0.04 + Math.sqrt(Math.max(0.2, 0.823 ** 2 - a.z ** 2))); quad.position.y = mix(quad.position.y, Math.max(hy, 0.6), w);
      quad.updateMatrix(); M.copy(quad.matrix).invert();
      pernas.forEach(([cx, jo, pe], i) => {
        const a = alvos[i]; q.set(a.x, a.y, a.z).applyMatrix4(M).sub(cx.position); const Y = Math.hypot(q.x, q.y), d = lim(Math.hypot(Y, q.z), 0.35, 0.8295), al = Math.atan2(-q.z, Y), A = Math.acos(lim((C1 * C1 + d * d - C2 * C2) / (2 * C1 * d), -1, 1)), B = Math.acos(lim((C2 * C2 + d * d - C1 * C1) / (2 * C2 * d), -1, 1));
        const rx = al - A - T1, rj = al + B - T2 - rx, rz = Math.atan2(q.x, -q.y), pp = a.g - rx - rj - quad.rotation.x, vai = (o, x, y, z) => { o.rotation.x += (x - o.rotation.x) * w; o.rotation.y += (y - o.rotation.y) * w; o.rotation.z += (z - o.rotation.z) * w; }; vai(cx, rx, 0, rz); vai(jo, rj, 0, 0); vai(pe, pp, 0, -rz * 0.7);
      });
    } };
}
