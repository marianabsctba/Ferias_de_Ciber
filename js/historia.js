// Textos do jogo. rosto: qual modelo usar; se for o rosto de quem joga, troca por outro.
export const GENTE = {
  nalu: { nome: 'Nalu', papel: 'recepção do resort', rosto: 'lucia', camisa: ['#f2f0e6', '#e5533d'], calca: '#2f5d62', flor: 1 },
  coco: { nome: 'Seu Zé do Coco', papel: 'quiosque', rosto: 'teo', camisa: ['#f4b942', '#0f7173'], calca: '#e8dcc4', chapeu: 'palha', pelo: '#b9b4ae' },
  magma: { nome: 'Dra. Ígnea', papel: 'vulcanóloga de logs', rosto: 'iara', camisa: ['#d96c3f', '#ffe1a8'], calca: '#4b4038', pelo: '#a3452c', oculos: 1 },
  ransom: { nome: 'Capitão Ransom', papel: 'pirata de dados', rosto: 'davi', camisa: ['#7c1f2c', '#f2e2c4'], calca: '#22222a', chapeu: 'pirata', tapa: 1 },
  mare: { nome: 'Dona Maré', papel: 'anfitriã do luau', rosto: 'lucia', camisa: ['#7a3e9d', '#ffd166'], calca: '#f2e9dc', pelo: '#d8d4d0', flor: 1 },
  bia: { nome: 'Bia', papel: 'convidada', rosto: 'iara', camisa: ['#1b9aaa', '#ffffff'], calca: '#f2d0a9', pelo: '#2b2020' },
  otto: { nome: 'Otto', papel: 'convidado de óculos escuros', rosto: 'davi', camisa: ['#20222c', '#ef476f'], calca: '#d8cbb3', oculos: 1 },
  marcos: { nome: 'Marcos do Suporte', papel: 'convidado', rosto: 'teo', camisa: ['#5fa8d3', '#1b4965'], calca: '#3b3b3b' },
  celia: { nome: 'Célia', papel: 'convidada curiosa', rosto: 'lucia', camisa: ['#ef6f6c', '#fff1d0'], calca: '#465775', oculos: 1 },
  tino: { nome: 'Tino', papel: 'convidado que dança', rosto: 'davi', camisa: ['#6ab547', '#fff3b0'], calca: '#f5f5f5', chapeu: 'palha' },
  ermita: { nome: 'Ermitão', papel: 'ex-administrador de sistemas', rosto: 'teo', camisa: ['#d9cdb4', '#8a7350'], calca: '#8a7350', pelo: '#e6e2dc', chapeu: 'palha' },
  enzo: { nome: 'Enzo', papel: 'estagiário, por telefone', rosto: 'davi', fone: 1, camisa: ['#39424e', '#9aa5b1'] },
  chefe: { nome: 'Rogério', papel: 'seu chefe, por telefone', rosto: 'teo', fone: 1, camisa: ['#e9eef2', '#9db4c0'] },
  pantera: { nome: 'Pantera', papel: 'clandestina na mala', gata: 1 },
  voce: { nome: 'Você', papel: 'de férias, em tese' },
};

// Mensagens do trabalho. d: descanso, e: confiança do Enzo.
export const RECADOS = [
  { de: 'enzo', t: 'oii desculpa incomodar nas férias!! onde fica o botão de desligar o alerta? é o vermelho que pisca', op: [['É o alerta que pisca, Enzo. Lê o que ele diz e decide você.', 4, 1, 'li. era a porta do rack aberta. fechei a porta. ME SINTO PODEROSO'], ['Espera, eu entro aí e resolvo.', -8, -1, 'ufa!! vou te chamar sempre então'], ['(virar o celular para baixo)', 5, 0, '']] },
  { de: 'chefe', t: 'Curte as férias! Zero pressão. Só uma perguntinha rápida de umas duas horas: pode entrar numa reunião?', op: [['Estou de férias. Fala com o Enzo, ele está por dentro.', 6, 1, 'Justo. Chamei o Enzo. Ele levou slides!'], ['Entro, mas com a câmera desligada.', -12, 0, 'Estou ouvindo o mar. Que fundo sonoro bacana, qual aplicativo é?'], ['👍 (e não entrar)', 3, 0, 'Você entrou? Você está mudo.']] },
  { de: 'enzo', t: 'o antivírus achou um vírus num arquivo chamado "virus_teste_NAO_ABRIR". eu abri', op: [['Tira da rede, avisa o time e anota o horário. Você sabe fazer.', 3, 2, 'feito! era o teste que VOCÊ deixou em 2024. mas eu isolei a máquina em 3 minutos!!'], ['VOCÊ O QUÊ?', -9, -1, 'era um teste seu!! calma!! respira!!'], ['(respirar fundo e olhar o mar)', 4, 0, '']] },
  { de: 'chefe', t: 'O auditor chegou. Ele pediu a política de senhas. A gente tem política de senhas?', op: [['Pasta Políticas, primeiro arquivo. O Enzo que escreveu.', 3, 1, 'Achei! Ficou boa. O auditor pediu para copiar.'], ['Deixa que eu escrevo uma agora.', -12, -1, 'Ótimo! Aproveita e faz a de backup.'], ['A senha é "temos sim".', 2, 0, 'Ele não riu.']] },
  { de: 'enzo', t: 'gente do céu o gráfico tá subindo MUITO. quatro milhões de e-mails por hora. batizei o atacante de APT-FÉRIAS', op: [['Bom nome. Separa por remetente e me conta o que achou, sem pressa.', 3, 2, 'boa!! o remetente é interno. que frio na barriga. continuo cavando'], ['Vou largar tudo e olhar.', -12, -1, 'não!! volta pro mar!! (mas olha também)'], ['Silenciar conversa por 8 horas', 6, 0, '']] },
  { de: 'chefe', t: 'O fornecedor está reclamando que a gente mandou e-mail demais. Falei que é carinho.', op: [['Interessante. Passa isso para o Enzo, pode ser pista.', 3, 2, 'Passei. Ele gritou "É PISTA!" e saiu correndo.'], ['Pode deixar, peço desculpas a ele.', -7, 0, 'Obrigado! Ele respondeu na mesma hora. Que rápido, ele.'], ['É carinho mesmo.', 3, 0, 'Sabia.']] },
  { de: 'enzo', t: 'posso reiniciar o servidor?', op: [['Qual servidor, por quê e com qual plano de volta?', 2, 2, 'nossa, respondendo isso eu percebi que não preciso reiniciar. quanta sabedoria'], ['NÃO ENCOSTA.', -6, -1, 'não encostei. só olhei. de longe'], ['Pode.', 1, -1, 'reiniciei. era o servidor do café. andar 3 em luto']] },
  { de: 'enzo', t: 'juro que é a última. quando você volta? pergunto por motivos de curiosidade e leve desespero', op: [['Dia 11. Até lá, o plantão é seu, e você está indo bem.', 5, 2, 'printei isso. vou emoldurar'], ['Amanhã, se precisar.', -12, -2, 'precisa não!! mas se vier traz café'], ['(mandar foto de coco)', 6, 1, 'que coco lindo. fiquei em paz']] },
];

export const CONCHAS = [
  'A nuvem é o computador de outra pessoa. A rede é o descanso da sua.',
  'Senha boa é igual a férias: longa, só sua e não se repete.',
  'Quem diz "é só um clique" nunca respondeu a um incidente.',
  'Backup que nunca foi testado é pensamento positivo.',
  'O melhor firewall para sexta às 18h é o modo avião.',
  'Não existe rede grátis. A não ser esta aqui, entre dois coqueiros.',
  'Log sem ninguém para ler é diário.',
  'Todo "temporário" em produção já fez aniversário.',
  'O phishing mais perigoso chega quando você está com fome.',
  'Atualizar é chato. Explicar por que não atualizou é pior.',
  'A planilha "senhas_novo_FINAL2" existe. Ela sabe que você sabe.',
  'Ninguém te pede código por telefone para o seu bem.',
  'O alerta toca para todo mundo. Atender é que é rodízio.',
  'Porta aberta é ótima para brisa e péssima para servidor.',
  'Duplo fator: protetor solar e sombra.',
  'Se está tudo verde no painel, confira se o painel está ligado.',
  'O plantão passa. A marca do relógio fica.',
  'Menor privilégio: leve só o chinelo.',
];
export const PISTAS = {
  wifi: 'Os e-mails começaram na sexta, às 18h. O minuto em que você saiu de férias.',
  qr: 'Não há link nem anexo. Toda mensagem começa com um educado "Olá!".',
  vulcao: 'O remetente é interno, com conta válida. Ninguém invadiu nada.',
  ransom: 'O "atacante" responde em menos de um segundo, até às 3 da manhã.',
  luau: 'Do outro lado, o fornecedor também responde em menos de um segundo. Também com um "Olá!".',
};
