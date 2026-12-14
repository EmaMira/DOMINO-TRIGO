/* Bot do modo de 1 jogador. Ocupa a posição 1 e joga a primeira peça
   que encaixar, tentando primeiro a direita e depois a esquerda. */

const BOT_SLOT = 1;
const BOT_DELAY_MS = 900;

async function playBotTurn() {
  const room = state.roomData;
  const board = [...room.board];
  const botObj = room.players[BOT_SLOT];
  const botHand = [...(botObj.hand || [])];

  let scored = 0;
  let hit = 0;

  for (const side of ["right", "left"]) {
    const idx = botHand.findIndex(t => fitTile(t, side, board));
    if (idx === -1) continue;

    const placed = fitTile(botHand[idx], side, board);
    if (side === "left") board.unshift(placed);
    else board.push(placed);
    botHand.splice(idx, 1);
    scored = POINTS.botHit;
    hit = 1;
    break;
  }

  const isWin = botHand.length === 0;
  if (isWin) scored += POINTS.win;

  await updateRoom({
    board,
    [`players/${BOT_SLOT}/hand`]: botHand,
    [`players/${BOT_SLOT}/score`]: (botObj.score || 0) + scored,
    [`players/${BOT_SLOT}/hits`]: (botObj.hits || 0) + hit,
    turn: 0,
    ...freshTurn(),
    lastAlert: "",
    winner: isWin ? botObj.name : null
  });
}
