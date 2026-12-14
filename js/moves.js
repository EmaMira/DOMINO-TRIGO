/* Jogada do jogador: encaixar a peça selecionada em um dos lados. */

async function executeMove(side) {
  const room = state.roomData;
  const board = [...room.board];
  const playerObj = room.players[state.mySlot];
  const myHand = [...(playerObj.hand || [])];
  const tile = myHand[state.selectedTileIdx];
  if (!tile) return;

  const placedTile = fitTile(tile, side, board);
  if (!placedTile) {
    await registerWrongMove(room, playerObj);
    return;
  }

  if (side === "left") board.unshift(placedTile);
  else board.push(placedTile);

  myHand.splice(state.selectedTileIdx, 1);
  state.selectedTileIdx = null;

  const isWin = myHand.length === 0;
  const earnedPoints = POINTS.hit + remainingSeconds(room) + (isWin ? POINTS.win : 0);

  await updateRoom({
    board,
    [`players/${state.mySlot}/hand`]: myHand,
    [`players/${state.mySlot}/score`]: (playerObj.score || 0) + earnedPoints,
    [`players/${state.mySlot}/hits`]: (playerObj.hits || 0) + 1,
    turn: nextTurnOf(room),
    ...freshTurn(),
    lastAlert: "",
    winner: isWin ? playerObj.name : null
  });
}

/* Encaixe errado: perde pontos e uma chance; sem chances, a vez passa. */
async function registerWrongMove(room, playerObj) {
  const newChances = (room.chancesLeft || MAX_CHANCES) - 1;
  const playerName = playerObj.name;

  const baseUpdates = {
    [`players/${state.mySlot}/errors`]: (playerObj.errors || 0) + 1,
    [`players/${state.mySlot}/score`]: Math.max(0, (playerObj.score || 0) - POINTS.error)
  };

  if (newChances <= 0) {
    state.selectedTileIdx = null;
    await updateRoom({
      ...baseUpdates,
      turn: nextTurnOf(room),
      ...freshTurn(),
      lastAlert: `❌ ${playerName} usou as ${MAX_CHANCES} chances e errou! Vez passada para o próximo jogador.`
    });
  } else {
    await updateRoom({
      ...baseUpdates,
      chancesLeft: newChances,
      lastAlert: `⚠️ Encaixe incorreto de ${playerName} (-${POINTS.error} pts)! Restam ${newChances} chance(s).`
    });
  }
}
