# Dominó da Trigonometria

Jogo educativo de dominó para treinar trigonometria. Cada peça tem duas metades, e uma peça só encaixa na mesa quando as metades que se tocam têm o mesmo valor: `π/6 rad` encaixa em `30°`, e `sen(30°)` encaixa em `1/2`.

Projeto do curso de Ciência da Computação da UNIFAP, desenvolvido por Ema Miranda e José Olímpio de Freitas Dias Júnior. Ainda em fase de teste.

## Como abrir

Baixe o projeto e abra o arquivo `index.html` no navegador, pelo computador ou pelo celular. Não é preciso instalar nada.

O modo contra o computador funciona sem internet. O modo com amigos precisa de internet e de um banco do Firebase configurado (veja [Modo online](#modo-online)).

## Como jogar

- Na sua vez, **arraste uma peça da mão até a ponta Esquerda ou Direita** da mesa. Também dá para tocar na peça e depois na ponta.
- **A metade de cima da peça**, marcada com uma faixa dourada, **é a que encosta na ponta**. Para trocar a metade de cima, gire a peça: toque de novo nela, use o botão "Girar peça" ou aperte R, que funciona até no meio do arraste.
- Um encaixe errado custa 20 pontos e uma das 3 chances da vez. Sem chances, a vez passa.
- Sem peça que encaixe? Compre do monte. Quando o monte acabar, passe a vez.
- Cada vez dura 45 segundos. Um acerto vale 100 pontos, mais os segundos que sobraram.
- Vence quem ficar sem peças primeiro, com 200 pontos de bônus. Se ninguém conseguir jogar, vence quem tiver mais pontos.

### Explicações e revisão

A cada erro, um cartão mostra o valor de cada metade e como chegar a ele. Por exemplo: "135° está no 2º quadrante, onde o cosseno é negativo...". Quando o jogador passa a vez ou deixa o tempo acabar tendo uma jogada possível, o cartão mostra qual era. No celular, o cartão começa resumido e "Ver como calcular" abre o resto.

No fim da partida, uma revisão reúne todos os erros e jogadas perdidas.

### Controles

| Ação | Mouse ou toque | Teclado |
|---|---|---|
| Escolher a peça | Tocar na peça | ← → |
| Girar a peça | Tocar de novo na peça ou botão "Girar peça" | R |
| Encaixar | Arrastar até a ponta, ou tocar na peça e depois na ponta | E (esquerda) ou D (direita) |
| Comprar do monte | Botão "Comprar peça" | C |
| Passar a vez (quando o monte acaba) | Botão "Passar a vez" | P |
| Sair da partida ou voltar no menu | Botão "Sair" ou seta de voltar | Esc |

Nos menus, as setas e o Enter também navegam.

## Assuntos

Ao começar uma partida, escolha o assunto das peças. O jogo lembra a última escolha. Quem entra numa sala pelo convite joga com o assunto escolhido por quem criou a sala.

| Assunto | Peças | O que treina | Link direto |
|---|---|---|---|
| Graus e radianos | 22 | Converter ângulos entre graus e radianos, de 15° a 360° | `index.html?modo=angulos` |
| Valores notáveis | 20 | Seno, cosseno, tangente, secante e cossecante dos ângulos notáveis, nos quatro quadrantes | `index.html?modo=valores` |
| Identidades | 20 | Relação fundamental, inversas, arco duplo, ângulos complementares e suplementares, paridade | `index.html?modo=identidades` |
| Completo | 28 | Mistura de tudo, para revisar | `index.html?modo=completo` |

O link direto já abre com o assunto marcado, o que ajuda a mandar uma atividade específica para a turma.

## Modos de jogo

- **Contra o computador:** 1 jogador contra o bot, sem internet.
- **Com amigos:** de 2 a 4 jogadores, cada um no seu aparelho. Quem cria a sala recebe um código de 5 letras e um link de convite, e escolhe se a sala é:
  - **Pública:** aparece em "Salas abertas", no menu inicial, para qualquer pessoa entrar;
  - **Privada:** só entra quem recebe o código ou o link. É a opção que vem marcada.

"Salas abertas" mostra, em tempo real, as salas públicas que ainda têm lugar, com o nome de quem criou, o assunto e quantos jogadores já entraram. A sala sai da lista quando enche, quando quem a criou fecha a página ou depois de 30 minutos esperando.

No modo com amigos:
- quem recarrega a página volta ao próprio lugar na sala;
- quem perde a conexão aparece como "sem conexão", e a vez dessa pessoa passa sozinha;
- o cronômetro usa a hora do servidor, então funciona mesmo com o relógio do aparelho errado.

## Modo online

O modo com amigos usa o [Firebase Realtime Database](https://firebase.google.com/docs/database). Enquanto o arquivo `js/config.js` estiver com os valores de exemplo, o jogo mostra o aviso "Jogo online indisponível" e oferece o modo contra o computador.

Para ligar:

1. Crie um projeto no [console do Firebase](https://console.firebase.google.com/).
2. Em **Build > Realtime Database**, crie um banco.
3. Em **Configurações do projeto > Seus apps**, adicione um app da Web e copie o objeto `firebaseConfig`.
4. Cole os valores em `js/config.js`, no lugar de `SUA_API_KEY`, `SEU_SENDER_ID` e `SEU_APP_ID`, e confira o `databaseURL`.
5. Em **Realtime Database > Regras**, use regras que liberem só as salas e a lista de salas públicas:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "salas": {
      "$sala": {
        ".read": true,
        ".write": true,
        ".validate": "$sala.matches(/^[A-Z0-9]{5}$/)"
      }
    },
    "publicas": {
      ".read": true,
      "$sala": {
        ".write": true,
        ".validate": "$sala.matches(/^[A-Z0-9]{5}$/) && newData.hasChildren(['host', 'deck', 'maxPlayers', 'joined', 'createdAt'])",
        "host": { ".validate": "newData.isString() && newData.val().length <= 20" },
        "deck": { ".validate": "newData.isString() && newData.val().length <= 20" },
        "maxPlayers": { ".validate": "newData.isNumber() && newData.val() >= 2 && newData.val() <= 4" },
        "joined": { ".validate": "newData.isNumber() && newData.val() >= 1 && newData.val() <= 4" },
        "createdAt": { ".validate": "newData.isNumber()" },
        "$outro": { ".validate": false }
      }
    }
  }
}
```

Cada sala fica em `salas/CODIGO`, que dá para ler sabendo o código, mas não dá para listar. As salas públicas ganham também uma entrada em `publicas/CODIGO`, só com nome de quem criou, assunto e número de jogadores. É essa lista que aparece em "Salas abertas", então as salas privadas nunca aparecem.

O jogo não tem login, então qualquer pessoa com o código de uma sala pode ler e escrever nela. Para uma turma isso basta, mas não guarde dados pessoais no banco.

Para jogar online, o jogo precisa estar publicado num endereço da web, por exemplo no GitHub Pages, ou servido por um servidor local. Abrir o `index.html` direto do disco serve para o modo contra o computador.

## Ajustes

Em `js/config.js`:

| Constante | Padrão | O que faz |
|---|---|---|
| `TURN_DURATION` | 45 | Segundos por vez |
| `MAX_CHANCES` | 3 | Erros permitidos por vez |
| `POINTS.hit` | 100 | Pontos por encaixe certo (mais os segundos que sobraram) |
| `POINTS.error` | 20 | Pontos descontados por encaixe errado |
| `POINTS.win` | 200 | Bônus para quem zera a mão |
| `POINTS.botHit` | 115 | Pontos do computador por encaixe |

### Criar ou mudar um assunto

Os baralhos ficam em `js/deck.js`. Cada assunto é uma corrente de elos `[chave, valor, outra forma do mesmo valor]`, e a função `buildDeck` monta as peças. Assim, cada valor aparece em exatamente duas peças e sempre dá para usar todas.

```js
const VALUES_CHAIN = [
  ["1",    "1",    "sen(90°)"],
  ["-1/2", "-1/2", "sen(210°)"],
  ...
];
```

Use chaves diferentes para valores diferentes. Para cada chave nova, adicione o texto do valor em `VALUE_TEXT`, no arquivo `js/teaching.js`. Para cada rótulo que precisa de conta, adicione a explicação em `EXPLANATIONS`. As explicações de ângulos em radianos (`aπ/b rad`) são geradas sozinhas.

## Estrutura do projeto

| Arquivo | O que tem |
|---|---|
| `index.html` | Telas, ícones e a ordem dos scripts |
| `css/base.css` | Cores, botões, campos e diálogos |
| `css/screens.css` | Menus e telas antes da partida |
| `css/game.css` | Mesa, peças, mão, placar e resultado |
| `css/responsive.css` | Ajustes para telas pequenas |
| `js/config.js` | Tempo, pontos e configuração do Firebase |
| `js/deck.js` | Baralhos de cada assunto |
| `js/state.js` | Estado da partida e armazenamento no navegador |
| `js/icons.js` | Ícones e criação de elementos da tela |
| `js/dialog.js` | Janelas de aviso e confirmação |
| `js/rules.js` | Regras de encaixe, vez e mesa travada |
| `js/ranking.js` | Classificação dos jogadores |
| `js/teaching.js` | Valores, explicações, lições de erro e revisão |
| `js/room.js` | Criar a partida e entrar numa sala |
| `js/moves.js` | Jogadas: encaixar, errar e comprar |
| `js/bot.js` | Jogadas do computador |
| `js/timer.js` | Cronômetro da vez |
| `js/board.js` | Desenho da mesa em serpentina |
| `js/drag.js` | Arrastar e soltar as peças |
| `js/ui.js` | Placar, mão, avisos, explicações e resultado |
| `js/menus.js` | Navegação entre as telas |
| `js/keyboard.js` | Atalhos de teclado |
| `js/backend.js` | Acesso à sala, igual para os modos solo e online |
| `js/local.js` | Sala na memória, para o modo solo |
| `js/firebase.js` | Sala no Firebase, para o modo online |
| `js/main.js` | Liga os botões e abre a primeira tela |

O projeto não usa nenhuma ferramenta de build. Os scripts são carregados em ordem pelo `index.html`, e o Firebase só é baixado quando alguém entra no modo online.

## Créditos

UNIFAP, curso de Ciência da Computação. Acadêmicos: Ema Miranda e José Olímpio de Freitas Dias Júnior.

Dominó de Trigonometria foi desenvolvido como ferramenta pedagógica. É proibido o uso comercial ou lucrativo sem autorização expressa.
