/* Parte de ensino: o valor de cada chave, como calcular cada rótulo
   e as lições mostradas a cada erro e na revisão do fim da partida. */

/* Valor de cada chave, escrito como aparece nas peças. */
const VALUE_TEXT = {
  "csc": "csc(x)",
  "30deg": "30°",
  "1/2": "1/2",
  "r3/2": "√3/2",
  "r3/3": "√3/3",
  "1": "1",
  "-1": "-1",
  "0": "0",
  "45deg": "45°",
  "r2/2": "√2/2",
  "-r2/2": "-√2/2",
  "120deg": "120°",
  "-1/2": "-1/2",
  "-r3/2": "-√3/2",
  "-r3/3": "-√3/3",
  "r3": "√3",
  "-r3": "-√3",
  "270deg": "270°",
  "2": "2",
  "-2": "-2",
  "150deg": "150°",
  "225deg": "225°",
  "300deg": "300°",
  "330deg": "330°",
  "tg": "tg(x)",
  "cotg": "cotg(x)",
  "sec2": "sec²(x)",

  // Graus e radianos
  "180deg": "180°", "60deg": "60°", "90deg": "90°", "135deg": "135°",
  "210deg": "210°", "240deg": "240°", "315deg": "315°", "360deg": "360°",
  "15deg": "15°", "18deg": "18°", "36deg": "36°", "72deg": "72°", "75deg": "75°",

  // Valores notáveis
  "r2": "√2", "-r2": "-√2", "2r3/3": "2√3/3", "-2r3/3": "-2√3/3",

  // Identidades
  "sec": "sec(x)", "csc2": "csc²(x)", "sen2": "sen²(x)", "cos2": "cos²(x)",
  "tg2": "tg²(x)", "cotg2": "cotg²(x)", "sen2x": "sen(2x)", "cos2x": "cos(2x)",
  "senx": "sen(x)", "cosx": "cos(x)", "-senx": "-sen(x)", "-cosx": "-cos(x)",
  "-tg": "-tg(x)", "2sen2": "2sen²(x)"
};

/* Como chegar ao valor de cada rótulo que não é o próprio valor. */
const EXPLANATIONS = {
  "csc(x)": "A cossecante é o inverso do seno: csc(x) = 1/sen(x).",
  "1/sen(x)": "O inverso do seno é a cossecante: 1/sen(x) = csc(x).",
  "π/6 rad": "π rad = 180°, então π/6 rad = 180° ÷ 6 = 30°.",
  "sen(30°)": "Valor notável: sen(30°) = 1/2.",
  "cos(30°)": "Valor notável: cos(30°) = √3/2.",
  "tg(30°)": "tg(30°) = sen(30°)/cos(30°) = (1/2)/(√3/2) = 1/√3 = √3/3.",
  "sen²x + cos²x": "Relação fundamental: sen²x + cos²x = 1 para qualquer x.",
  "cos(180°)": "180° é o ponto (-1, 0) do círculo trigonométrico. O cosseno é a coordenada x, então cos(180°) = -1.",
  "sen(180°)": "180° é o ponto (-1, 0) do círculo trigonométrico. O seno é a coordenada y, então sen(180°) = 0.",
  "π/4 rad": "π rad = 180°, então π/4 rad = 180° ÷ 4 = 45°.",
  "cos(45°)": "Valor notável: cos(45°) = √2/2.",
  "cos(135°)": "135° está no 2º quadrante, onde o cosseno é negativo. Ângulo de referência: 180° - 135° = 45°. Então cos(135°) = -cos(45°) = -√2/2.",
  "2π/3 rad": "π/3 rad = 60°, então 2π/3 rad = 2 · 60° = 120°.",
  "cos(120°)": "120° está no 2º quadrante, onde o cosseno é negativo. Ângulo de referência: 180° - 120° = 60°. Então cos(120°) = -cos(60°) = -1/2.",
  "sen(240°)": "240° está no 3º quadrante, onde o seno é negativo. Ângulo de referência: 240° - 180° = 60°. Então sen(240°) = -sen(60°) = -√3/2.",
  "tg(150°)": "150° está no 2º quadrante, onde a tangente é negativa. Ângulo de referência: 180° - 150° = 30°. Então tg(150°) = -tg(30°) = -√3/3.",
  "tg(60°)": "tg(60°) = sen(60°)/cos(60°) = (√3/2)/(1/2) = √3.",
  "tg(120°)": "120° está no 2º quadrante, onde a tangente é negativa. Ângulo de referência: 60°. Então tg(120°) = -tg(60°) = -√3.",
  "3π/2 rad": "π/2 rad = 90°, então 3π/2 rad = 3 · 90° = 270°.",
  "2·sen(90°)": "sen(90°) = 1, então 2·sen(90°) = 2 · 1 = 2.",
  "sen270°-cos0°": "sen(270°) = -1 e cos(0°) = 1, então sen(270°) - cos(0°) = -1 - 1 = -2.",
  "5π/6 rad": "π/6 rad = 30°, então 5π/6 rad = 5 · 30° = 150°.",
  "5π/4 rad": "π/4 rad = 45°, então 5π/4 rad = 5 · 45° = 225°.",
  "5π/3 rad": "π/3 rad = 60°, então 5π/3 rad = 5 · 60° = 300°.",
  "11π/6 rad": "π/6 rad = 30°, então 11π/6 rad = 11 · 30° = 330°.",
  "sen(x)/cos(x)": "Por definição, a tangente é seno sobre cosseno: tg(x) = sen(x)/cos(x).",
  "cos(x)/sen(x)": "Por definição, a cotangente é cosseno sobre seno: cotg(x) = cos(x)/sen(x).",
  "1 + tg²(x)": "Dividindo sen²x + cos²x = 1 por cos²x, fica tg²x + 1 = 1/cos²x, que é sec²x.",

  // Valores notáveis
  "sen(90°)": "90° é o ponto (0, 1) do círculo trigonométrico. O seno é a coordenada y, então sen(90°) = 1.",
  "cos(90°)": "90° é o ponto (0, 1) do círculo trigonométrico. O cosseno é a coordenada x, então cos(90°) = 0.",
  "sen(45°)": "Valor notável: sen(45°) = √2/2.",
  "sen(60°)": "Valor notável: sen(60°) = √3/2.",
  "cos(60°)": "Valor notável: cos(60°) = 1/2.",
  "sen(210°)": "210° está no 3º quadrante, onde o seno é negativo. Ângulo de referência: 210° - 180° = 30°. Então sen(210°) = -sen(30°) = -1/2.",
  "cos(150°)": "150° está no 2º quadrante, onde o cosseno é negativo. Ângulo de referência: 180° - 150° = 30°. Então cos(150°) = -cos(30°) = -√3/2.",
  "sec(60°)": "A secante é o inverso do cosseno: sec(60°) = 1/cos(60°) = 1/(1/2) = 2.",
  "sec(30°)": "sec(30°) = 1/cos(30°) = 1/(√3/2) = 2/√3 = 2√3/3.",
  "sec(135°)": "sec(135°) = 1/cos(135°) = 1/(-√2/2) = -2/√2 = -√2.",
  "csc(45°)": "A cossecante é o inverso do seno: csc(45°) = 1/sen(45°) = 1/(√2/2) = 2/√2 = √2.",
  "csc(210°)": "csc(210°) = 1/sen(210°) = 1/(-1/2) = -2.",
  "csc(240°)": "csc(240°) = 1/sen(240°) = 1/(-√3/2) = -2/√3 = -2√3/3.",

  // Identidades
  "sec(x)": "A secante é o inverso do cosseno: sec(x) = 1/cos(x).",
  "1/cos(x)": "O inverso do cosseno é a secante: 1/cos(x) = sec(x).",
  "1 + cotg²(x)": "Dividindo sen²x + cos²x = 1 por sen²x, fica 1 + cotg²x = 1/sen²x, que é csc²x.",
  "1 - cos²(x)": "Da relação sen²x + cos²x = 1, isolando o seno: sen²x = 1 - cos²x.",
  "1 - sen²(x)": "Da relação sen²x + cos²x = 1, isolando o cosseno: cos²x = 1 - sen²x.",
  "sec²(x) - 1": "Da relação 1 + tg²x = sec²x, isolando a tangente: tg²x = sec²x - 1.",
  "csc²(x) - 1": "Da relação 1 + cotg²x = csc²x, isolando a cotangente: cotg²x = csc²x - 1.",
  "2·sen(x)·cos(x)": "Seno do arco duplo: sen(2x) = sen(x + x) = sen x·cos x + cos x·sen x = 2·sen(x)·cos(x).",
  "cos²(x) - sen²(x)": "Cosseno do arco duplo: cos(2x) = cos(x + x) = cos x·cos x - sen x·sen x = cos²x - sen²x.",
  "1 - cos(2x)": "Como cos(2x) = cos²x - sen²x = 1 - 2sen²x, temos 1 - cos(2x) = 2sen²(x).",
  "cos(90° - x)": "Ângulos complementares: o cosseno de um é o seno do outro, então cos(90° - x) = sen(x).",
  "sen(90° - x)": "Ângulos complementares: o seno de um é o cosseno do outro, então sen(90° - x) = cos(x).",
  "cos(180° - x)": "Ângulos suplementares têm cossenos opostos: cos(180° - x) = -cos(x).",
  "sen(-x)": "O seno é uma função ímpar: sen(-x) = -sen(x).",
  "tg(-x)": "A tangente é uma função ímpar: tg(-x) = sen(-x)/cos(-x) = -sen(x)/cos(x) = -tg(x)."
};

/* Explicação de cada ângulo em radianos que ainda não tem uma escrita à mão:
   "aπ/b rad" vira a · (180° ÷ b). */
for (const deck of [ANGLES_CHAIN, FULL_DECK.flatMap(t => [[t.leftKey, "", t.leftLabel], [t.rightKey, "", t.rightLabel]])]) {
  for (const [, , label] of deck) {
    const match = /^(\d*)π(?:\/(\d+))? rad$/.exec(label);
    if (!match || EXPLANATIONS[label]) continue;
    const times = Number(match[1] || 1);
    const parts = Number(match[2] || 1);
    const unit = 180 / parts;
    const total = times * unit;
    const unitText = parts === 1 ? "π rad = 180°" : `π/${parts} rad = 180° ÷ ${parts} = ${unit}°`;
    EXPLANATIONS[label] = times === 1
      ? (parts === 1 ? "Meia volta: π rad = 180°." : `π rad = 180°, então ${unitText}.`)
      : `${unitText}, então ${label} = ${times} · ${unit}° = ${total}°.`;
  }
}

const SIDE_NAME = { left: "esquerda", right: "direita" };

function valueText(key) {
  return VALUE_TEXT[key] || key;
}

/* "cos(135°) = -√2/2", ou só "1/2" quando o rótulo já é o valor. */
function describeLabel(label, key) {
  const value = valueText(key);
  return label === value ? value : `${label} = ${value}`;
}

/* Rótulo e chave da ponta aberta de um lado da mesa. */
function boardEnd(board, side) {
  return side === "left"
    ? { label: board[0].leftLabel, key: board[0].leftKey }
    : { label: board[board.length - 1].rightLabel, key: board[board.length - 1].rightKey };
}

/* Explicações (sem repetir) dos rótulos que precisam de conta. */
function explanationsFor(labels) {
  return [...new Set(labels)].map(label => EXPLANATIONS[label]).filter(Boolean);
}

/* Lição de um encaixe errado. A peça vem como o jogador a via:
   leftLabel é a metade de cima (a que encosta na ponta). */
function wrongMoveLesson(tile, side, board) {
  const end = boardEnd(board, side);
  const otherSide = side === "left" ? "right" : "left";
  const top = describeLabel(tile.leftLabel, tile.leftKey);
  const bottom = describeLabel(tile.rightLabel, tile.rightKey);
  const tips = explanationsFor([end.label, tile.leftLabel, tile.rightLabel]);

  // A metade de baixo era a certa: a peça só estava virada.
  if (tile.rightKey === end.key) {
    return {
      type: "error",
      title: "Peça virada",
      lines: [
        `Ponta da ${SIDE_NAME[side]}: ${describeLabel(end.label, end.key)}`,
        `Em cima estava ${top}, que não encaixa.`,
        `A metade de baixo, ${bottom}, encaixava. Gire a peça antes de soltar.`
      ],
      tips
    };
  }

  const fitsOther = fitTile(tile, otherSide, board) !== null;
  const otherNeedsRotation = fitsOther && tile.leftKey !== boardEnd(board, otherSide).key;
  const otherHint = !fitsOther
    ? ""
    : ` Essa peça encaixa na ponta da ${SIDE_NAME[otherSide]}${otherNeedsRotation ? ", girada" : ""}.`;

  return {
    type: "error",
    title: `Não encaixa na ponta da ${SIDE_NAME[side]}`,
    lines: [
      `Ponta da ${SIDE_NAME[side]}: ${describeLabel(end.label, end.key)}`,
      `Sua peça: ${top} (em cima)  e  ${bottom} (embaixo)`,
      `Nenhuma metade vale ${valueText(end.key)}.${otherHint}`
    ],
    tips
  };
}

/* Primeira jogada possível com a mão (ou null). */
function findPlayableMove(hand, board) {
  for (const tile of hand) {
    for (const side of ["left", "right"]) {
      const placed = fitTile(tile, side, board);
      if (placed) return { tile, side, placed };
    }
  }
  return null;
}

/* Lição de quando o jogador passou a vez (ou o tempo acabou) tendo jogada. */
function missedMoveLesson(hand, board, reason) {
  const move = findPlayableMove(hand, board);
  if (!move) return null;

  const end = boardEnd(board, move.side);
  const touching = move.side === "left" ? move.placed.rightLabel : move.placed.leftLabel;
  return {
    type: "missed",
    title: reason === "timeout" ? "O tempo acabou, mas havia jogada" : "Você passou a vez, mas havia jogada",
    lines: [
      `A peça ${move.tile.leftLabel} | ${move.tile.rightLabel} encaixava na ponta da ${SIDE_NAME[move.side]}, com ${touching} em cima:`,
      `${touching} = ${end.label} (as duas valem ${valueText(end.key)}).`
    ],
    tips: explanationsFor([touching, end.label])
  };
}

/* ---------- Lições desta partida (só deste jogador) ---------- */

const lessons = {
  current: null,   // lição mostrada agora no cartão
  history: []      // todas as lições, para a revisão do fim
};

function addLesson(lesson) {
  if (!lesson) return;
  lessons.current = lesson;
  lessons.history.push(lesson);
  renderLesson();
}

function clearCurrentLesson() {
  lessons.current = null;
  renderLesson();
}

function resetLessons() {
  lessons.current = null;
  lessons.history = [];
  renderLesson();
}

/* Antes de passar a vez: avisa se havia uma peça que encaixava. */
function noteMissedMove(reason) {
  const room = state.roomData;
  const hand = room.players[state.mySlot].hand || [];
  const lesson = missedMoveLesson(hand, room.board, reason);
  if (lesson) addLesson(lesson);
  else clearCurrentLesson();
}
