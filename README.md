# Férias de Ciber

Jogo de aventura em 3D, no navegador. Três anos de férias vencidas, seis ilhas, um barco chamado Modo Avião, uma gata clandestina na mala e um plantão que não larga do seu pé.

**Jogar:** https://marianabsctba.github.io/Ferias_de_Ciber/

![Barco no mar ao entardecer, com uma ilha ao fundo](capa.jpg)

Enquanto você tenta descansar, alguém dispara quatro milhões de e-mails por hora contra a empresa. O estagiário batizou o atacante de APT-FÉRIAS. Cada ilha resolvida dá uma pista.

## As ilhas

| Ilha | O desafio |
|---|---|
| Ilha do Wi-Fi Grátis | achar a antena impostora comparando cinco com a ficha técnica |
| Ilha do QR Coco | dizer quais endereços são mesmo do site oficial |
| Vulcão dos Logs | separar alerta grave de alarme falso enquanto as pedras caem |
| Enseada do Ransom | montar a corrente certa de backups, com caranguejos de vigia |
| Luau da Engenharia Social | descobrir por lógica quem são os dois golpistas |
| Ilha Sem Sinal | entender o incidente inteiro |

É difícil de propósito. Os desafios são sorteados a cada tentativa, errar custa descanso e, sem descanso, você desaba e a missão recomeça. Há três finais, 18 conchas e um cartão-postal por ilha para baixar.

## Controles

| Tecla | O que faz |
|---|---|
| W A S D ou setas | anda e pilota |
| Shift, espaço | corre, pula |
| E | usa, conversa, embarca |
| 1, 2, 3 | responde ao celular |
| M, C, P, Esc | mapa, caderno, postais, menu |
| arrastar o mouse | olha em volta |

No celular há manche e botões na tela. O progresso fica só no seu navegador.

## Rodar no seu computador

Precisa do Node.js 22 ou mais novo. Não há nada para compilar.

```
node scripts/servidor.mjs
```

Depois abra http://localhost:8388. Testes: `node --test "testes/*.test.mjs"`. Eles conferem que todo desafio sorteado tem uma única solução e que dá para chegar a pé a cada lugar. O arquivo `testes/robo.js` joga as missões no navegador e contém a lógica das respostas.

## Fontes e licenças

O código é livre, com licença MIT. Sites, pessoas e empresas do jogo são inventados.

- [three.js](https://threejs.org), licença MIT.
- Rostos: gerados com [MakeHuman](http://www.makehumancommunity.org)/MPFB, só com peças CC0. Vieram do [Apogeu](https://github.com/marianabsctba/Apogeu), assim como a gata Pantera.
- Ilhas, mar, céu, corpos, construções e música: feitos por código.
- Regras de resposta automática: [RFC 3834](https://www.rfc-editor.org/rfc/rfc3834).
