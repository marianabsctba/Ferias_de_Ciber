// As seis missões. Cada uma recomeça do zero, com sorteio novo, se você errar feio ou desabar de cansaço.
import { GENTE, PISTAS } from './historia.js';
import { lugar, ILHA, piso, altura, dado } from './ilhas.js';
import { wifi, qrs, backups, corrente, luau, PEDRAS, REGRAS, baralha } from './desafios.js';
import { brilho, caranguejo } from './coisas.js';
import * as T from '../lib/three.module.min.js';

export function missoes(J) {
  const { E } = J, r = dado((Math.random() * 1e9) | 0), M = {}, seta = (i, k) => () => lugar(ILHA[i], k), nome = (k) => GENTE[k].nome;
  const conclui = async (id, quem, falas) => { J.missao = null; E.feitas[id] = 1; J.desc(14); J.som.certo(); for (const f of falas) await J.fala(quem, f); await J.postal(id); await J.fala('voce', 'Anotei uma pista sobre os quatro milhões de e-mails: "' + PISTAS[id] + '"'); J.salva(); J.caderno(); const n = Object.keys(PISTAS).filter((k) => E.feitas[k]).length; if (n === 5) await J.fala('pantera', 'Mrrau. (Ela olha para o noroeste, onde fica a única ilha sem sinal. Ela também quer saber como isso acaba.)'); };
  const erro = (n, t) => { J.som.erro(); J.desc(-n); J.avisa(t, 'ruim'); };

  // 1. Wi-Fi: achar a antena impostora comparando com a ficha.
  M.wifi = { quem: 'nalu', d: null, lidas: new Set(), zera() { this.d = null; this.lidas.clear(); J.anota('wifi'); },
    sorteia() { this.d = wifi(r); this.lidas.clear(); J.anota('wifi', 'Ficha do Wi-Fi', this.d.ficha); },
    async fala() {
      if (E.feitas.wifi) return J.fala('nalu', 'Wi-Fi seguro, piscina morna e nenhum crachá à vista. Aproveita!');
      if (this.d) return J.fala('nalu', 'A ficha das antenas está no seu caderno. Uma delas não bate. Cuidado: desligar a errada derruba o resort inteiro, e aí trocamos tudo.');
      await J.fala('nalu', 'Boas-vindas ao Resort Zero-Dia! Aqui ninguém trabalha. Exceto eu. E, pelo seu jeito de olhar para o roteador, você.');
      await J.fala('nalu', 'Os hóspedes estão recebendo páginas de login esquisitas. Temos cinco antenas com o mesmo nome, e acho que uma delas não é nossa.');
      if (await J.escolhe('nalu', 'Eu tenho a ficha técnica. Você... não está de férias?', ['Estou. Me dá a ficha.', 'Estou. Tchau.'])) return;
      this.sorteia(); J.missao = this; await J.fala('nalu', 'Está no seu caderno. Leia as exceções com calma: nem tudo que é estranho é falso.');
    },
    async antena(k) {
      if (E.feitas.wifi) return J.avisa('Antena conferida. Pode tomar sol.'); if (!this.d) return J.avisa('Um objeto de praia com uma antena colada. Normal não é. Fale com a Nalu.');
      const a = this.d.A[k], q = a.ligada; this.lidas.add(k); J.anota('wifi', 'Ficha do Wi-Fi', [...this.d.ficha, '—', ...[...this.lidas].map((i) => { const x = this.d.A[i]; return `# ${x.onde}: ${x.mac} · canal ${x.canal} · ${x.seg} · cert ${x.cert} · ligada há ${x.ligada}h`; })]);
      const op = await J.painel(`Antena: ${a.onde}`, [{ dl: [['Nome da rede', 'Zero-Dia Gratis'], ['BSSID', a.mac], ['Canal', a.canal], ['Segurança', a.seg], ['Certificado', a.cert], ['Ligada há', q + ' h']] }], [['Deixar ligada'], ['Desligar: é a falsa', 1]]); if (op !== 1) return;
      if (k === this.d.mal) { J.coisas.ant[k].led.scale.setScalar(0.01); await conclui('wifi', 'nalu', ['Era ela! O dono montou a rede falsa para pegar senha de e-mail. Ele disse que era "pesquisa". Está pesquisando a saída da ilha.']); }
      else { erro(18, 'Era legítima. Caiu a internet do resort e a Nalu trocou todas as antenas.'); this.sorteia(); await J.fala('nalu', 'Essa era nossa! Tive que refazer a configuração inteira. A ficha nova está no caderno. Respira e compara campo por campo.'); }
    }, alvo() { return this.d ? null : lugar(ILHA.wifi, 'npc'); }, texto() { return this.d ? `Compare as antenas com a ficha (${this.lidas.size}/5 lidas)` : 'Fale com a Nalu, na recepção'; } };

  // 2. QR: seis adesivos, zero erro.
  M.qr = { quem: 'coco', d: null, v: [], zera() { this.d = null; this.v = []; J.anota('qr'); },
    sorteia() { this.d = qrs(r); this.v = []; },
    async fala() {
      if (E.feitas.qr) return J.fala('coco', 'Coco gelado, QR honesto. Nessa ordem.');
      if (!this.d) { await J.fala('coco', 'Chega mais! Coco é vinte, mas com o QR é de graça. Aí o pessoal lê o QR e fica sem o dinheiro e sem o coco.'); await J.fala('coco', 'Espalharam adesivo falso por cima de alguns dos meus. São seis placas. O site de verdade é zerodia.example, e só ele.'); if (await J.escolhe('coco', 'Confere as seis e volta aqui. Só vale se acertar tudo: tirar placa boa também me quebra.', ['Deixa comigo.', 'Vim só pelo coco.'])) return; this.sorteia(); J.missao = this; J.anota('qr', 'Adesivos do Seu Zé', ['Site oficial: zerodia.example e o que for dele.', 'Redirecionar para fora também conta como falso.', 'Decida as seis e volte ao quiosque.']); return; }
      if (this.v.filter((x) => x != null).length < 6) return J.fala('coco', 'Ainda falta placa. São seis, conta nos dedos. Da mão e mais um.');
      const er = this.d.filter((q, i) => q.bom !== this.v[i]); if (!er.length) return conclui('qr', 'coco', ['Seis de seis! Nem meu sobrinho, que faz faculdade disso, acertou. Ele leu o falso. Duas vezes.']);
      erro(8 + er.length * 4, `${er.length} de 6 erradas.`); await J.painel('O que passou batido', er.map((q) => ({ url: q.u, p: (q.bom ? 'Era oficial. ' : 'Era falso. ') + q.x })), [['Entendi', 1]]); this.sorteia(); await J.fala('coco', 'E enquanto a gente conversava, colaram outros. Povo trabalhador. Recomeça, chefia.');
    },
    async placa(k) { if (E.feitas.qr) return J.avisa('QR conferido.'); if (!this.d) return J.avisa('Um QR code promete coco grátis. Fale antes com o Seu Zé.'); const q = this.d[k], j = this.v[k]; const op = await J.painel('Para onde este QR leva', [{ url: q.u }, { p: j == null ? 'O dono do site é este mesmo?' : 'Você marcou: ' + (j ? 'oficial.' : 'falso.') + ' Pode mudar.' }], [['Oficial, deixar'], ['Falso, arrancar', 1], ['Decidir depois']]); if (op == null || op === 2) return; this.v[k] = op ? 0 : 1; J.avisa(`${this.v.filter((x) => x != null).length}/6 decididas`); },
    alvo() { return !this.d || this.v.filter((x) => x != null).length === 6 ? lugar(ILHA.qr, 'npc') : null; }, texto() { const n = this.v.filter((x) => x != null).length; return !this.d ? 'Fale com o Seu Zé do Coco' : n < 6 ? `Examine as placas de QR (${n}/6)` : 'Volte ao Seu Zé para conferir'; } };

  // 3. Vulcão: triagem de alertas que caem do céu.
  M.vulcao = { quem: 'magma', on: false, P: [], zera() { this.on = false; this.P.forEach((p) => this.some(p)); this.P = []; },
    some(p) { J.cena.remove(p.g, p.o); p.l.remove(); },
    async fala() {
      if (E.feitas.vulcao) return J.fala('magma', 'O vulcão está só ronronando. Três alertas por hora, todos com dono.'); if (this.on) return;
      await J.fala('magma', 'Este vulcão entra em erupção de logs. Cada pedra é um alerta. As graves, se ninguém segurar, destroem a vila. As outras só assustam.');
      await J.fala('magma', 'Leia o alerta enquanto cai. Se for grave, fique dentro do círculo para segurar. Se for inofensivo, saia do círculo: gastar gente com alarme falso também custa uma vida.');
      if (await J.escolhe('magma', 'São 24 alertas em três ondas, cada vez mais rápidas. Você aguenta três erros. Vamos?', ['Pode cair.', 'Preciso de protetor solar antes.'])) return; this.comeca();
    },
    comeca() { const g = baralha(r, PEDRAS); this.fila = g; this.n = 0; this.vida = 3; this.esp = 1.5; this.on = true; J.missao = this; const [x, z] = lugar(ILHA.vulcao, 'arena'); this.c = [x, z]; },
    passo(dt) {
      if (!this.on || J.ocupado) return; const onda = Math.min(2, Math.floor(this.n / 8)), dur = [6.4, 5.2, 4.3][onda], cad = [3.5, 2.7, 2.05][onda]; this.esp -= dt;
      if (this.esp < 0 && this.n < 24) { const [t, grave] = this.fila[this.n++]; this.esp = this.n % 8 === 0 ? 5 : cad; let x, z, k = 0; do { const a = r() * 6.28, d = 3 + r() * 10; x = this.c[0] + Math.cos(a) * d; z = this.c[1] + Math.sin(a) * d; } while (k++ < 30 && this.P.some((p) => Math.hypot(p.x - x, p.z - z) < 7)); const o = new T.Mesh(new T.DodecahedronGeometry(0.75, 1), new T.MeshStandardMaterial({ color: '#3a2724', emissive: '#ff4a12', emissiveIntensity: 0.8, roughness: 0.9 })); o.castShadow = true; const g = new T.Mesh(new T.RingGeometry(2.25, 2.55, 40), brilho('#fff4dc')); g.rotation.x = -Math.PI / 2; g.position.set(x, piso(x, z) + 0.12, z); const l = document.createElement('div'); l.textContent = t; J.rot.append(l); J.cena.add(o, g); this.P.push({ x, z, o, g, l, grave, t: 0, dur, txt: t }); if (this.n % 8 === 1 && this.n > 1) J.avisa(`Onda ${onda + 1} de 3`); }
      const [cx, cy, cz] = J.coisas.cratera; for (const p of this.P) { p.t += dt; const k = Math.min(1, p.t / p.dur), y = piso(p.x, p.z); p.o.position.set(cx + (p.x - cx) * k, cy + (y - cy) * k + Math.sin(k * 3.1416) * 42, cz + (p.z - cz) * k); p.o.rotation.x += dt * 4; p.g.scale.setScalar(1.35 - 0.35 * k); J.rotulo(p.l, p.x, y + 2.9, p.z, true); if (k >= 1) { p.fim = 1; const d = Math.hypot(J.eu.x - p.x, J.eu.z - p.z) < 2.6; J.som.queda(); J.treme = 0.35; if (d === !!p.grave) { if (d) { J.som.concha(); J.desc(1); } } else { this.vida--; erro(5, (p.grave ? 'Passou um grave: ' : 'Era inofensivo: ') + p.txt); } this.some(p); } } this.P = this.P.filter((p) => !p.fim);
      if (this.vida <= 0) { this.zera(); J.missao = null; J.desc(-6); J.fala('magma', 'Três erros. A vila virou churrasco de dados. Toma uma água e tenta de novo: a ordem muda, o raciocínio não.'); } else if (this.n >= 24 && !this.P.length) { this.on = false; conclui('vulcao', 'magma', ['Vinte e quatro alertas e a vila de pé! Você separou o que grita do que importa.']); }
    }, alvo() { return this.on ? null : lugar(ILHA.vulcao, 'npc'); }, texto() { return this.on ? `Segure só os alertas graves · ${24 - this.n + this.P.length} restantes · vidas ${'♥'.repeat(this.vida)}` : 'Fale com a Dra. Ígnea, na vila'; } };

  // 4. Enseada: recuperar a corrente de backups, com caranguejos de vigia.
  const postos = ['b0', 'b1', 'b2', 'b3', [-52, 50], [62, -48]];
  M.ransom = { quem: 'ransom', d: null, leva: null, feito: 0, C: [], lidos: new Set(), zera() { this.d = null; this.leva = null; this.feito = 0; this.C.forEach((c) => J.cena.remove(c.g)); this.C = []; this.lidos.clear(); this.poe(); J.anota('ransom'); },
    poe() { postos.forEach((q, k) => { const [x, z] = lugar(ILHA.ransom, q), b = J.coisas.baus[k]; b.visible = true; b.position.set(x, piso(x, z), z); b.rotation.y = k * 1.3; b.scale.setScalar(1); }); },
    sorteia() { this.zera(); this.d = backups(r); J.missao = this; postos.forEach((q, k) => { const [x, z] = lugar(ILHA.ransom, q); for (let n = 0; n < 2; n++) { const g = caranguejo(); J.cena.add(g); this.C.push({ g, cx: x, cz: z, x: x + (n ? 7 : -7), z: z + 4, a: r() * 6, t: r() * 5, viu: 0 }); } }); this.nota(); },
    nota() { J.anota('ransom', 'Backups do resort', [`Hash final que o sistema espera: ${this.d.alvo}`, 'Entregue na ordem de restauração: do completo ao mais novo.', 'Com um baú nas mãos você não corre.', '—', ...[...this.lidos].map((k) => { const b = this.d.B[k]; return `# baú ${k + 1}: ${b.tipo}, ${b.dia} · hash ${b.h} · anterior ${b.ant}`; })]); },
    async fala() {
      if (E.feitas.ransom) return J.fala('ransom', 'Arrr! Troquei o resgate por um salário. Tem vale-coco.');
      if (!this.d) { await J.fala('ransom', 'ARRR! Eu sou o Capitão Ransom! Cifrei as reservas, o cardápio e a lista do café da manhã!'); await J.fala('ransom', 'O problema é que... perdi a chave. E também estou sem café da manhã. Ninguém me avisou que eu estava na lista.'); if (await J.escolhe('ransom', 'Há seis baús de backup na ilha, alguns corrompidos. Meus caranguejos infectados vigiam todos. Traz a corrente certa?', ['Trago, e sem pagar resgate.', 'Não negocio com piratas.'])) return; this.sorteia(); return J.fala('ransom', 'Um completo e dois incrementais, na ordem. Cada um aponta para o anterior. Se restaurar errado, embaralha tudo. Ah, e eles enxergam longe para a frente, mas não têm pescoço.'); }
      if (this.leva == null) return J.fala('ransom', `Restaurados: ${this.feito} de 3. Traga o próximo, na ordem.`);
      const c = corrente(this.d), b = this.d.B[this.leva]; if (c[this.feito] === b) { this.leva = null; this.feito++; J.som.certo(); J.desc(3); if (this.feito === 3) { this.C.forEach((x) => J.cena.remove(x.g)); this.C = []; return conclui('ransom', 'ransom', ['As reservas voltaram! O cardápio! O MEU NOME NA LISTA DO CAFÉ! Larguei a pirataria. Alguém está contratando?']); } return J.fala('ransom', `Encaixou! ${this.feito} de 3.`); }
      erro(20, 'Restauração corrompida.'); this.sorteia(); return J.fala('ransom', 'Esse não encaixa! O sistema embaralhou tudo de novo. Segue a corrente pelo hash, marujo, não pelo dia da semana.');
    },
    async bau(k) { if (E.feitas.ransom) return J.avisa('Backup guardado e testado.'); if (!this.d) return J.avisa('Um baú com etiqueta de backup. O dono do navio deve saber mais.'); if (this.leva != null) return J.avisa('Suas mãos já estão ocupadas.'); this.lidos.add(k); this.nota(); const b = this.d.B[k], op = await J.painel(`Baú ${k + 1}`, [{ dl: [['Tipo', b.tipo], ['Dia', b.dia], ['Hash', b.h], ['Anterior', b.ant]] }], [['Deixar aqui'], ['Carregar', 1]]); if (op === 1) { this.leva = k; J.avisa('Ande fora da vista dos caranguejos.'); } },
    passo(dt) {
      if (!this.d || J.ocupado) return; const e = J.eu; if (this.leva != null) { const b = J.coisas.baus[this.leva]; b.position.set(e.x + Math.sin(e.ang) * 0.45, e.y + 0.92, e.z + Math.cos(e.ang) * 0.45); b.rotation.y = e.ang; b.scale.setScalar(0.72); } this.imune = Math.max(0, (this.imune || 0) - dt);
      for (const c of this.C) { c.t += dt; const dx = e.x - c.x, dz = e.z - c.z, d = Math.hypot(dx, dz), casa = Math.hypot(c.cx - c.x, c.cz - c.z), fr = (Math.sin(c.a) * dx + Math.cos(c.a) * dz) / (d || 1), ve = !e.barco && d < 15 && (fr > 0.55 || d < 2.6) && altura(e.x, e.z) > -0.5 && !this.imune; if (ve && casa < 24) { if (!c.viu) J.som.bip(300, 0.2, 0.1, 'square'); c.viu = 1.6; } else c.viu = Math.max(0, c.viu - dt); let al, v; if (c.viu && casa < 26) { al = Math.atan2(dx, dz); v = 7.1; } else if (casa > 11) { al = Math.atan2(c.cx - c.x, c.cz - c.z); v = 3.2; } else { al = c.a + Math.sin(c.t * 0.7 + c.cx) * dt * 2.2; v = Math.sin(c.t * 0.5) > -0.3 ? 2.4 : 0; } let da = al - c.a; da = Math.atan2(Math.sin(da), Math.cos(da)); c.a += Math.max(-dt * 4, Math.min(dt * 4, da)); const nx = c.x + Math.sin(c.a) * v * dt, nz = c.z + Math.cos(c.a) * v * dt; if (altura(nx, nz) > 0.1) { c.x = nx; c.z = nz; } else c.a += dt * 5; c.g.position.set(c.x, piso(c.x, c.z), c.z); c.g.rotation.y = c.a; c.g.scale.setScalar(c.viu ? 1.35 : 1.1); if (v) c.g.anda(c.t);
        if (d < 1.25 && ve) { this.imune = 3; if (this.leva != null) { const b = J.coisas.baus[this.leva], [x, z] = lugar(ILHA.ransom, postos[this.leva]); b.position.set(x, piso(x, z), z); b.scale.setScalar(1); this.leva = null; erro(10, 'Beliscão! O baú voltou para o lugar.'); } else erro(7, 'Beliscão!'); e.vy = 5; e.y += 0.1; e.emp = [dx / d * 9, dz / d * 9]; } }
    },
    perigo() { return this.C.map((c) => [c.x, c.z]); }, alvo() { return !this.d || this.leva != null ? lugar(ILHA.ransom, 'npc') : null; }, texto() { return !this.d ? 'Fale com o Capitão Ransom' : this.leva != null ? 'Leve o baú ao Capitão, sem ser visto' : `Investigue os baús (${this.lidos.size}/6 lidos · ${this.feito}/3 restaurados)`; } };

  // 5. Luau: duas pessoas mentem.
  const conv = ['bia', 'otto', 'marcos', 'celia', 'tino'];
  M.luau = { quem: 'mare', d: null, ouvi: new Set(), conv, zera() { this.d = null; this.ouvi.clear(); J.anota('luau'); },
    sorteia() { this.ouvi.clear(); this.d = luau(r, conv.map((k) => nome(k).split(' ')[0])); this.nota(); }, nota() { J.anota('luau', 'Luau: quem mente?', ['Cinco pessoas chegaram uma de cada vez.', 'Duas são golpistas e só mentem. As outras três só dizem a verdade.', '—', ...[...this.ouvi].map((i) => `# ${nome(conv[i])}: ${this.d.falas[i]}`)]); },
    async fala() {
      if (E.feitas.luau) return J.fala('mare', 'Festa limpa, fogueira alta. Agora dança, criatura.');
      if (!this.d) { await J.fala('mare', 'Boa noite, flor do mar. Duas pessoas nesta roda estão pedindo o código de seis números do celular dos outros. Trabalham juntas.'); await J.fala('mare', 'Sei uma coisa sobre golpista: mente até sobre a hora em que chegou. Em tudo, sempre. Os meus convidados de verdade só dizem a verdade.'); if (await J.escolhe('mare', 'Escute os cinco e me diga a dupla. Acusar inocente estraga a festa, e a história muda.', ['Vou ouvir todo mundo.', 'Vim pela comida.'])) return; this.sorteia(); J.missao = this; return; }
      if (this.ouvi.size < 5) return J.fala('mare', `Você ouviu ${this.ouvi.size} de 5. Ouça todo mundo antes de apontar o dedo.`);
      const op = await J.marca('Quem são os dois golpistas?', this.d.falas.map((f, i) => `${nome(conv[i])}: ${f}`), 2, 'Acusar'); if (!op) return; if (op.every((i) => this.d.L.includes(i))) { const [a, b] = this.d.L; return conclui('luau', 'mare', [`${nome(conv[a])} e ${nome(conv[b])}! Pegos pela lógica. Vão lavar a louça do luau. São trezentos cocos.`]); }
      erro(20, 'Dupla errada. O clima pesou.'); this.sorteia(); return J.fala('mare', 'Não eram esses. Os golpistas perceberam e combinaram outra história com todo mundo. Recomece as conversas.');
    },
    async convidado(i) { const k = conv[i]; if (E.feitas.luau) return J.fala(k, this.d?.L.includes(i) || E.dupla?.includes(i) ? 'Trezentos cocos... Eu devia ter estudado.' : 'Que noite linda! Me disseram para nunca passar código nenhum. Nem o da rifa.'); if (!this.d) return J.fala(k, ['A lua está ótima. Já o sinal, péssimo.', 'Óculos escuros à noite é estilo. E eu bati no coqueiro.', 'Trabalho com suporte. Eu sei o que parece.', 'E você, trabalha com o quê? Onde? Com quem? É só curiosidade!', 'Não para, não para, não para!'][i]); this.ouvi.add(i); this.nota(); return J.fala(k, this.d.falas[i]); },
    alvo() { return !this.d || this.ouvi.size === 5 ? lugar(ILHA.luau, 'npc') : null; }, texto() { return !this.d ? 'Fale com a Dona Maré' : this.ouvi.size < 5 ? `Ouça os convidados (${this.ouvi.size}/5)` : 'Diga a dupla à Dona Maré'; } };

  // 6. Final.
  M.sem = { quem: 'ermita', on: false, zera() { this.on = false; },
    async fala() { const f = Object.keys(PISTAS).filter((k) => !E.feitas[k]); if (E.feitas.sem) return J.fala('ermita', 'Resolveu? Ótimo. Agora desliga isso e escuta: o nome desse barulho é mar.'); await J.fala('ermita', 'Fui administrador de sistemas por vinte anos. Vim para cá em 2009, por duas semanas.'); if (f.length) return J.fala('ermita', `No cume pega uma barrinha de sinal. Mas subir sem entender o problema é só exercício. Faltam pistas: ${f.map((k) => ILHA[k].nome).join(', ')}.`); this.on = true; J.missao = this; await J.fala('ermita', 'Cinco pistas? Então suba. No cume pega uma barrinha de sinal. Uma. É o suficiente para uma decisão ruim ou uma boa.'); },
    async topo() {
      if (E.feitas.sem) return J.avisa('Vista de 360 graus e nenhuma notificação.'); if (!this.on) return J.avisa('Uma barrinha de sinal aparece e some. O Ermitão, lá embaixo, deve saber o que é isto.');
      await J.fala('enzo', 'VOCÊ ATENDEU!! Juntei tudo: remetente interno, começou sexta às 18h, responde na hora, não dorme, é educadíssimo. Eu achei o APT-FÉRIAS. Senta que lá vem.');
      await J.fala('enzo', 'O assunto dos e-mails é... "Resposta automática: Re: Resposta automática: Re: Resposta automática: Olá! Estou de férias".');
      await J.fala('voce', '...'); await J.fala('enzo', 'É a SUA mensagem de férias. Ela está conversando com a mensagem de férias do fornecedor. Há dias. Quatro milhões por hora. Acho que elas se gostam.'); await J.fala('pantera', 'Mrrau. (A gata encara você. O incidente era você.)');
      const op = await J.escolhe('enzo', 'E agora? O chefe quer acionar a polícia federal contra você, sem saber que é você.', ['Eu arrumo a regra daqui.', 'Enzo, você arruma. Eu dito as regras.', 'Deixar o celular na beirada do penhasco, perto da gata.']);
      if (op === 2) { J.desc(6); await J.fala('pantera', 'Mrrp. (Ela olha o celular. Olha você. Estica a pata. Devagar. Sem quebrar o contato visual.)'); J.som.queda(); return this.fim('gata'); }
      for (;;) { const m = await J.marca('Quais três regras param o laço e evitam o próximo?', REGRAS.map((x) => x[0]), 3, 'Aplicar', 'As duas respostas automáticas continuam ligadas. Pense no que cada lado envia e no que cada lado ignora.'); if (!m) { J.avisa('O Enzo continua na linha. Volte ao cume quando quiser.'); return; } const c = m.filter((i) => REGRAS[i][1]).length; if (c === 3) break; erro(16, `${c} de 3 certas. Foram mais um milhão de e-mails.`); if (E.desc <= 0) return; await J.fala('enzo', 'Aplicado! Piorou! O fornecedor mandou um coração.'); }
      if (op === 1 && E.enzo < 5) { await J.fala('enzo', 'Apliquei! Espera... apliquei na cafeteira. A cafeteira está de férias agora.'); await J.fala('voce', 'Respira. Abre o servidor de e-mail. O outro. Isso.'); return this.fim('voce'); } return this.fim(op === 1 ? 'enzo' : 'voce');
    },
    async fim(k) {
      J.missao = null; this.on = false; E.feitas.sem = 1; E.final = k; J.desc(20); J.som.certo(); const F = { voce: ['O incidente era eu', 'Você parou quatro milhões de e-mails por hora com três regras, de chinelo, no alto de uma ilha. No relatório, a causa raiz traz o seu nome. O fornecedor mandou um coco.'], enzo: ['Férias de verdade', 'O Enzo aplicou tudo de primeira e assinou o relatório. O chefe o promoveu a plantonista titular. Seu celular ficou quieto, e você descobriu que o mar faz barulho de verdade.'], gata: ['Fora da área de cobertura', 'O celular caiu no mar. O Ermitão o pescou, porque lixo no mar não pode. As duas respostas automáticas seguem conversando até hoje. Dizem que vão se casar em abril.'] }[k];
      if (k === 'enzo') await J.fala('enzo', 'PAROU. O gráfico caiu a zero!! Fui eu!! Quer dizer, foi você. Quer dizer, fomos nós. Vai pra praia!!'); await J.postal('sem'); J.salva(); await J.final(F);
    }, alvo() { return lugar(ILHA.sem, this.on ? 'topo' : 'npc'); }, texto() { return this.on ? 'Suba ao cume e atenda' : 'Fale com o Ermitão'; } };
  return M;
}
