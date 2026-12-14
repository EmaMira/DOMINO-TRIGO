/* Ações do jogador na sua vez: encaixar a peça selecionada ou comprar do monte. */

async function executeMove(side) {
  const room = state.roomData;
  const slot = state.mySlot;
  const board = [...room.board];
  const playerObj = room.players[slot];
  const myHand = [...(playerObj.hand || [])];
  const tile = myHand[state.selectedTileIdx];
  if (!tile) return;

  const placedTile = fitOriented(tile, side, board);
  if (!placedTile) {
    addLesson(wrongMoveLesson(orientedTile(tile), side, board));
    await registerWrongMove(room, playerObj);
    return;
  }

  clearCurrentLesson();

  const message = `${playerObj.name} encaixou ${matchText(placedTile, side, board)}`;

  if (side === "left") board.unshift(placedTile);
  else board.push(placedTile);

  myHand.splice(state.selectedTileIdx, 1);
  state.selectedTileIdx = null;
  state.flipped.delete(tileId(tile));

  const isWin = myHand.length === 0;
  const earnedPoints = POINTS.hit + remainingSeconds(room) + (isWin ? POINTS.win : 0);
  const newScore = (playerObj.score || 0) + earnedPoints;
  const players = playersWith(room.players, slot, { hand: myHand, score: newScore });

  await updateTurn(room, {
    board,
    [`players/${slot}/hand`]: myHand,
    [`players/${slot}/score`]: newScore,
    [`players/${slot}/hits`]: (playerObj.hits || 0) + 1,
    turn: nextTurnOf(room),
    ...freshTurn(),
    ...notice("success", message),
    winner: isWin ? playerObj.name : null,
    ...(isWin ? {} : endIfBlocked(board, players, room.pile))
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
    await updateTurn(room, {
      ...baseUpdates,
      turn: nextTurnOf(room),
      ...freshTurn(),
      ...notice("error", `${playerName} errou ${MAX_CHANCES} vezes. A vez passou para o próximo.`)
    });
  } else {
    await updateTurn(room, {
      ...baseUpdates,
      chancesLeft: newChances,
      ...notice("error", `Encaixe errado de ${playerName}: -${POINTS.error} pontos. ${newChances === 1 ? "Resta 1 chance" : `Restam ${newChances} chances`}.`)
    });
  }
}

/* Compra uma peça do monte. A vez continua: o jogador pode tentar encaixá-la. */
async function drawFromPile() {
  const room = state.roomData;
  const slot = state.mySlot;
  const pile = [...(room.pile || [])];
  if (!pile.length) return;

  const playerObj = room.players[slot];
  const hand = [...(playerObj.hand || []), pile.pop()];
  const players = playersWith(room.players, slot, { hand });

  await updateTurn(room, {
    pile,
    [`players/${slot}/hand`]: hand,
    ...notice("info", `${playerObj.name} comprou uma peça do monte.`),
    ...endIfBlocked(room.board, players, pile)
  });
}
