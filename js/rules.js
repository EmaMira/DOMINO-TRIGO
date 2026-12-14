/* Regras do dominó: pontas da mesa, encaixe e passagem de vez. */

/* A mesma peça, girada (esquerda e direita trocadas). */
function flipTile(tile) {
  return { leftLabel: tile.rightLabel, leftKey: tile.rightKey, rightLabel: tile.leftLabel, rightKey: tile.leftKey };
}

/* Chaves das duas pontas abertas da mesa. */
function boardEnds(board) {
  return { leftKey: board[0].leftKey, rightKey: board[board.length - 1].rightKey };
}

/* Retorna a peça já virada para encaixar no lado pedido, ou null se não encaixa. */
function fitTile(tile, side, board) {
  const { leftKey, rightKey } = boardEnds(board);

  if (side === "left") {
    if (tile.rightKey === leftKey) return tile;
    if (tile.leftKey === leftKey) return flipTile(tile);
  } else {
    if (tile.leftKey === rightKey) return tile;
    if (tile.rightKey === rightKey) return flipTile(tile);
  }
  return null;
}

function nextTurnOf(room) {
  return (room.turn + 1) % room.maxPlayers;
}

/* Campos que começam uma vez nova. */
function freshTurn() {
  return {
    chancesLeft: MAX_CHANCES,
    turnDeadline: Date.now() + TURN_DURATION * 1000
  };
}

function remainingSeconds(room) {
  return Math.max(0, Math.ceil((room.turnDeadline - Date.now()) / 1000));
}

async function passTurnInDb(alertMessage = "") {
  state.selectedTileIdx = null;
  await updateRoom({
    turn: nextTurnOf(state.roomData),
    ...freshTurn(),
    lastAlert: alertMessage
  });
}
