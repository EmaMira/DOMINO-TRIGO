/* Bot do modo de 1 jogador. Ocupa a posição 1: compra do monte até ter
   uma peça que encaixe e joga a primeira que servir, tentando primeiro
   a direita e depois a esquerda. */

const BOT_SLOT = 1;
const BOT_DELAY_MS = 900;

let botTurnScheduled = false;

/* Agenda a jogada do bot uma única vez, mesmo que a sala mude várias vezes. */
function scheduleBotTurn() {
  if (botTurnScheduled) return;
  botTurnScheduled = true;
  setTimeout(async () => {
    try {
      await playBotTurn();
    } finally {
      botTurnScheduled = false;
    }
  }, BOT_DELAY_MS);
}

async function playBotTurn() {
  const room = state.roomData;
  if (room.turn !== BOT_SLOT || room.winner) return;

  const board = [...room.board];
  const pile = [...(room.pile || [])];
  const botObj = room.players[BOT_SLOT];
  const botHand = [...(botObj.hand || [])];

  // Compra até ter uma peça que encaixe (ou o monte acabar).
  let bought = 0;
  while (!botHand.some(t => canFit(t, board)) && pile.length) {
    botHand.push(pile.pop());
    bought++;
  }

  let scored = 0;
  let hit = 0;
  let match = "";

  for (const side of ["right", "left"]) {
    const idx = botHand.findIndex(t => fitTile(t, side, board));
    if (idx === -1) continue;

    const placed = fitTile(botHand[idx], side, board);
    match = matchText(placed, side, board);
    if (side === "left") board.unshift(placed);
    else board.push(placed);
    botHand.splice(idx, 1);
    scored = POINTS.botHit;
    hit = 1;
    break;
  }

  const isWin = botHand.length === 0;
  if (isWin) scored += POINTS.win;
  const newScore = (botObj.score || 0) + scored;
  const players = playersWith(room.players, BOT_SLOT, { hand: botHand, score: newScore });

  await updateTurn(room, {
    board,
    pile,
    [`players/${BOT_SLOT}/hand`]: botHand,
    [`players/${BOT_SLOT}/score`]: newScore,
    [`players/${BOT_SLOT}/hits`]: (botObj.hits || 0) + hit,
    turn: 0,
    ...freshTurn(),
    ...botNotice(botObj.name, bought, match),
    winner: isWin ? botObj.name : null,
    ...(isWin ? {} : endIfBlocked(board, players, pile))
  });
}

/* Aviso do que o bot fez: comprou, encaixou ou passou. */
function botNotice(name, bought, match) {
  const parts = [];
  if (bought) parts.push(`comprou ${bought} peça${bought > 1 ? "s" : ""}`);
  parts.push(match ? `encaixou ${match}` : "passou a vez");
  return notice(match ? "success" : "info", `${name} ${parts.join(" e ")}`);
}
