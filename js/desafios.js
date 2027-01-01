// Desafios sorteados a cada tentativa. Tudo aqui é puro, para os testes provarem que há uma única solução.
const pega = (r, l) => l[Math.floor(r() * l.length)];
export const baralha = (r, l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const hex = (r, n) => Array.from({ length: n }, () => '0123456789abcdef'[Math.floor(r() * 16)]).join('');

// 1. Cinco antenas com o mesmo nome. Quatro batem com a ficha (com exceções registradas); uma não bate em um único campo.
export const LOCAIS = ['caixa de som', 'barril de coco', 'prancha fincada', 'vaso de planta', 'abacaxi inflável'];
export function wifi(r) {
  const fab = baralha(r, ['3c:5a:b4', 'f0:9f:c2', '74:83:c2', 'a4:2b:b0']), dig = hex(r, 8), horaQueda = 3 + Math.floor(r() * 5), agora = 14 + Math.floor(r() * 4), lig = agora - horaQueda, ex = baralha(r, [0, 1, 2, 3, 4]), [novo, longe, mal] = ex;
  const A = LOCAIS.map((onde, i) => ({ onde, mac: fab[0] + ':' + hex(r, 2) + ':' + hex(r, 2) + ':' + hex(r, 2), canal: pega(r, [1, 6, 11]), seg: 'WPA3-Enterprise', cert: dig, ligada: lig }));
  A[novo].mac = fab[1] + A[novo].mac.slice(8); A[longe].canal = 13; A[longe].ligada = lig + 200 + Math.floor(r() * 90);
  const tipo = pega(r, ['mac', 'canal', 'cert', 'ligada', 'seg']), m = A[mal];
  if (tipo === 'mac') m.mac = fab[1] + m.mac.slice(8);                       // o fabricante da exceção, no lugar errado
  if (tipo === 'canal') m.canal = 13;
  if (tipo === 'cert') { const k = 2 + Math.floor(r() * 4); m.cert = dig.slice(0, k) + (dig[k] === '8' ? 'b' : '8') + dig.slice(k + 1); if (m.cert === dig) m.cert = dig.slice(0, k) + '0' + dig.slice(k + 1); }
  if (tipo === 'ligada') m.ligada = lig + pega(r, [2, 3, 5]);
  if (tipo === 'seg') m.seg = 'WPA2-Enterprise';
  const ficha = [`Fabricante: ${fab[0]} em todas as antenas.`, `Exceção: a da ${LOCAIS[novo]} foi trocada e usa ${fab[1]}.`.replace('da barril', 'do barril').replace('da vaso', 'do vaso').replace('da abacaxi', 'do abacaxi'), `Canais: 1, 6 ou 11. Só a mais próxima do gerador (${LOCAIS[longe]}) usa o 13, e ela tem bateria: não caiu na queda de luz.`, `Segurança: WPA3-Enterprise. Certificado: ${dig}.`, `Faltou luz hoje às ${horaQueda}h. Agora são ${agora}h.`];
  return { A, mal, ficha, tipo };
}
// Confere a ficha de forma independente do sorteio (usado nos testes).
export function suspeitas(d) { const t = d.ficha.join(' '), fab = /Fabricante: (\S+)/.exec(t)[1], novo = /usa (\w\w:\w\w:\w\w)/.exec(t)[1], on = /Exceção: a d[ao] (.+?) foi/.exec(t)[1], g = /gerador \((.+?)\)/.exec(t)[1], cert = /Certificado: (\w+)/.exec(t)[1], [, q, a] = /às (\d+)h\. Agora são (\d+)h/.exec(t); return d.A.map((x, i) => i).filter((i) => { const x = d.A[i]; return x.mac.slice(0, 8) !== (x.onde === on ? novo : fab) || !(x.onde === g ? x.canal === 13 : [1, 6, 11].includes(x.canal)) || x.seg !== 'WPA3-Enterprise' || x.cert !== cert || (x.onde === g ? x.ligada <= a - q : x.ligada !== a - q); }); }

// 2. Adesivos QR. Site oficial: zerodia.example. Redirecionamento aberto conta como falso.
export const QRS = [
  ['https://zerodia.example/mergulho', 1, 'Domínio oficial, sem enfeite.'],
  ['https://cardapio.zerodia.example/coco', 1, 'Subdomínio do site oficial.'],
  ['https://a.b.c.zerodia.example/x?u=coco-gratis', 1, 'Feio, mas termina no domínio oficial. O resto é só parâmetro.'],
  ['https://ZeroDia.EXAMPLE/lancha', 1, 'Maiúscula não muda o domínio.'],
  ['https://zerodia.example./horarios', 1, 'O ponto no final é a raiz do DNS. É o mesmo domínio.'],
  ['https://zerodia.example:443/reservas', 1, '443 é a porta normal do https.'],
  ['https://zerodia.example/@coco-gratis.example', 1, 'O @ está depois da barra: é caminho, não usuário.'],
  ['https://zerodia.example/?site=https://zerodia.example/mapa', 1, 'O parâmetro aponta para o próprio site.'],
  ['https://zerodia.example.coco-gratis.example/pegar', 0, 'O dono é quem está no final: coco-gratis.example.'],
  ['https://zerodia.example@trilha.example/mapa', 0, 'O que vem antes do @ é usuário. O site é trilha.example.'],
  ['https://zerodia.example%2Fmapa@trilha.example', 0, 'O %2F não é barra de verdade: tudo antes do @ vira usuário.'],
  ['https://zer0dia.example/pagar', 0, 'Zero no lugar da letra "o".'],
  ['https://zerodıa.example/wifi', 0, 'O "i" não tem pingo: é outra letra, outro domínio.'],
  ['https://xn--zeroda-t9a.example/promo', 0, 'O prefixo xn-- esconde uma letra acentuada. Não é o oficial.'],
  ['https://zerodia-example.example/bar', 0, 'Hífen não é ponto: o domínio é zerodia-example.example.'],
  ['https://zerodia.example/sair?ir=//coco-gratis.example', 0, 'Começa no oficial, mas o parâmetro manda para fora. É redirecionamento aberto.'],
  ['https://example/zerodia.example/cadeira', 0, 'O site é só "example". O resto é caminho.'],
  ['https://zerodia.exarnple/toalha', 0, '"rn" junto parece "m".'],
].map(([u, bom, x]) => ({ u, bom, x }));
export function qrs(r) { const b = baralha(r, QRS.filter((q) => q.bom)), f = baralha(r, QRS.filter((q) => !q.bom)), n = 2 + Math.floor(r() * 3); return baralha(r, [...b.slice(0, 6 - n), ...f.slice(0, n)]); }

// 3. Alertas do vulcão: a diferença está no detalhe.
export const PEDRAS = [
  ['Word abriu o PowerShell com texto codificado', 1], ['Conta de serviço fez login na tela de um notebook', 1], ['Mesmo usuário: Recife às 9h, Oslo às 9h20', 1], ['Registro de eventos foi limpo às 2h', 1], ['lsass.exe lido por um programa da pasta Temp', 1], ['svchost.exe rodando na pasta Downloads', 1], ['Consulta DNS de 200 letras a cada 5 segundos', 1], ['Regra nova move "fatura" para Lixeira', 1], ['40 negativas de MFA e depois 1 aprovação', 1], ['Cópias de sombra apagadas no servidor', 1], ['Estação pedindo réplica do Active Directory', 1], ['Chave SSH nova no root, sem chamado', 1],
  ['PowerShell assinado rodou o inventário das 8h', 0], ['svchost.exe rodando em System32', 0], ['Usuário errou a senha 2 vezes e acertou', 0], ['Varredura de portas do nosso scanner', 0], ['Controlador de domínio pediu réplica a outro', 0], ['MFA negado 1 vez e aprovado em seguida', 0], ['Login às 3h de quem está no plantão', 0], ['Consulta DNS repetida do atualizador', 0], ['Antivírus leu o lsass.exe', 0], ['Chave SSH trocada, chamado 4412 aprovado', 0], ['Registro de eventos girou por tamanho', 0], ['Regra nova move "promoção" para Promoções', 0],
];

// 4. Seis baús. Só três formam uma corrente: o completo e dois incrementais, cada um apontando para o anterior.
export function backups(r) {
  const h = []; while (h.length < 7) { const x = hex(r, 4); if (!h.includes(x)) h.push(x); } const perto = (x) => x.slice(0, 2) + x[3] + x[2], troca = (x) => { const y = perto(x); return y === x ? x.slice(0, 3) + (x[3] === '0' ? '8' : '0') : y; };
  const B = [{ tipo: 'completo', dia: 'dom', h: h[0], ant: '—', ord: 0 }, { tipo: 'incremental', dia: 'seg', h: h[1], ant: h[0], ord: 1 }, { tipo: 'incremental', dia: 'ter', h: h[2], ant: h[1], ord: 2 },
    { tipo: 'completo', dia: 'dom', h: troca(h[0]), ant: '—', ord: -1 }, { tipo: 'incremental', dia: 'seg', h: h[4], ant: h[5], ord: -1 }, { tipo: 'incremental', dia: 'ter', h: h[2] === h[6] ? h[3] : h[6], ant: troca(h[1]), ord: -1 }];
  return { B: baralha(r, B), alvo: h[2] };
}
// Segue a corrente de trás para frente a partir do alvo.
export function corrente(d) { const s = []; let a = d.alvo; while (a !== '—') { const l = d.B.filter((b) => b.h === a); if (l.length !== 1) return null; s.unshift(l[0]); a = l[0].ant; if (s.length > 6) return null; } return s; }

// 5. Luau: cinco pessoas chegaram em ordem. Duas são cúmplices e mentem em tudo; as outras três só dizem a verdade.
const PERM = (() => { const o = [], f = (a, l) => { if (!l.length) o.push(a); l.forEach((x, i) => f([...a, x], l.filter((_, j) => j !== i))); }; f([], [0, 1, 2, 3, 4]); return o; })();   // p[i] = lugar de i na fila
const DUPLAS = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) DUPLAS.push([a, b]);
const TIPOS = {
  antes: [(p, a, b) => p[a] < p[b], (n, a, b, eu) => `${a === eu ? 'Cheguei' : n[a] + ' chegou'} antes ${b === eu ? 'de mim' : 'de ' + n[b]}.`],
  junto: [(p, a, b) => Math.abs(p[a] - p[b]) === 1, (n, a, b, eu) => `Ninguém chegou entre ${a === eu ? 'mim' : n[a]} e ${b === eu ? 'mim' : n[b]}.`],
  lugar: [(p, a, k) => p[a] === k, (n, a, k, eu) => `${a === eu ? 'Fui' : n[a] + ' foi'} ${['a primeira pessoa', 'a segunda pessoa', 'a terceira pessoa', 'a quarta pessoa', 'a última pessoa'][k]} a chegar.`],
  naoLugar: [(p, a, k) => p[a] !== k, (n, a, k, eu) => `${a === eu ? 'Não fui' : n[a] + ' não foi'} ${['a primeira pessoa', 'a segunda pessoa', 'a terceira pessoa', 'a quarta pessoa', 'a última pessoa'][k]} a chegar.`],
};
const mente = (F, L, p) => { for (let i = 0; i < 5; i++) for (const [t, a, b] of F[i]) if (TIPOS[t][0](p, a, b) === L.includes(i)) return false; return true; };
export const resolveLuau = (F) => DUPLAS.filter((L) => PERM.some((p) => mente(F, L, p)));
export function luau(r, n) {
  for (let t = 0; t < 4000; t++) {
    const p = pega(r, PERM), L = pega(r, DUPLAS), F = [0, 1, 2, 3, 4].map((i) => { const v = !L.includes(i), l = []; let g = 0; while (l.length < 2 && g++ < 200) { const k = pega(r, ['antes', 'antes', 'junto', 'junto', 'lugar', 'naoLugar']), a = Math.floor(r() * 5); let b = Math.floor(r() * 5); if ((k === 'antes' || k === 'junto') && a === b) continue; if (TIPOS[k][0](p, a, b) === v && !l.some((x) => x[1] === a && x[2] === b || x[0] === k)) l.push([k, a, b]); } return l; });
    if (F.every((l) => l.length === 2) && resolveLuau(F).length === 1) return { L, F, falas: F.map((l, i) => l.map(([k, a, b]) => TIPOS[k][1](n, a, b, i)).join(' ')) };
  }
}

// 6. Regras da resposta automática (base: RFC 3834). Só estas três param o laço dos dois lados.
export const REGRAS = [
  ['Marcar o que envio com "Auto-Submitted: auto-replied"', 1], ['Não responder a quem traz "Auto-Submitted" diferente de "no"', 1], ['Enviar com remetente de retorno vazio: "Return-Path: <>"', 1],
  ['Esperar 5 segundos antes de responder', 0], ['Responder só das 9h às 18h', 0], ['Trocar o "Olá!" por "Prezados"', 0], ['Assinar a resposta com DKIM', 0], ['Marcar o que envio com "X-Priority: 1"', 0], ['Bloquear a palavra "férias" no assunto', 0],
];
