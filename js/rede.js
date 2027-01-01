// Rede falha: cada arquivo tem até quatro chances, com um intervalo que cresce.
const espera = (s) => new Promise((r) => setTimeout(r, s * 1000));
export async function insiste(f, vezes = 4, pausa = 0.4) { for (let i = 1; ; i++) try { return await f(i); } catch (e) { if (i >= vezes) throw e; await espera(pausa * i * i); } }
const pega = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u + ': ' + r.status); return r; };
export const json = (u) => insiste(async () => (await pega(u)).json());
export const binGz = (u) => insiste(async () => new Response((await pega(u)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
