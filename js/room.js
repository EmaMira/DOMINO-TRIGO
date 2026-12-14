/* Sala: criar a partida (distribuir as peças) ou entrar numa que já existe. */

/* Entra na sala de state.roomId, criando-a se ainda não existir.
   Retorna false se não foi possível entrar. */
async function enterRoom(playerName) {
  const existing = await readRoom();
  if (!existing && !state.isHost) {
    showDialog({ title: "Sala não encontrada", text: `Não existe sala com o código ${state.roomId}. Confira o código e tente de novo.`, kind: "warn" });
    return false;
  }
  if (!existing) {
    await createNewRoom(playerName);
    return true;
  }
  return joinExistingRoom(existing, playerName);
}

/* Embaralhamento de Fisher-Yates: toda ordem tem a mesma chance. */
function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function createNewRoom(playerName) {
  const deckTiles = getDeck(state.deckId).tiles;
  const doubleIdx = deckTiles.findIndex(t => t.leftKey === t.rightKey);
  const startIdx = doubleIdx !== -1 ? doubleIdx : 0;
  const startTile = deckTiles[startIdx];
  const shuffled = shuffle(deckTiles.filter((_, idx) => idx !== startIdx));

  const isSolo = state.maxPlayers === 1;
  const totalSeats = isSolo ? 2 : state.maxPlayers;
  const perPlayer = Math.floor(shuffled.length / totalSeats);

  // As peças que sobram da divisão vão para o monte de compra.
  const pile = shuffled.slice(perPlayer * totalSeats);

  const players = [];
  for (let i = 0; i < totalSeats; i++) {
    players.push({
      name: i === 0 ? playerName : (isSolo ? "Computador" : ""),
      joined: i === 0 || isSolo,
      hand: shuffled.slice(i * perPlayer, (i + 1) * perPlayer),
      score: 0,
      hits: 0,
      errors: 0
    });
  }

  state.mySlot = 0;
  await createRoom({
    maxPlayers: totalSeats,
    isSolo,
    deckId: isDeckId(state.deckId) ? state.deckId : DEFAULT_DECK,
    board: [startTile],
    pile,
    players,
    turn: 0,
    ...freshTurn(),
    ...NO_NOTICE,
    winner: null
  });
}

async function joinExistingRoom(room, playerName) {
  const freeIndex = room.players.findIndex(p => !p.joined);
  if (freeIndex === -1) {
    showDialog({ title: "Sala cheia", text: `A sala ${state.roomId} já está com todos os jogadores.`, kind: "warn" });
    return false;
  }

  state.mySlot = freeIndex;
  const updates = {
    [`players/${freeIndex}/name`]: playerName,
    [`players/${freeIndex}/joined`]: true
  };

  // O cronômetro só começa quando o último jogador entra.
  const willBeFull = room.players.filter((p, idx) => p.joined || idx === freeIndex).length === room.maxPlayers;
  if (willBeFull) Object.assign(updates, freshTurn());

  await updateRoom(updates);
  return true;
}

/* Passa a escutar a sala: redesenha a tela e aciona o bot quando é a vez dele. */
function listenRoom() {
  watchRoom(room => {
    state.roomData = room;
    if (!room) return;
    render();

    if (room.isSolo && room.turn === BOT_SLOT && !room.winner) {
      scheduleBotTurn();
    }
  });
}

/* Nova partida contra o computador, sem sair da tela. */
async function restartSolo() {
  $("winnerModal").classList.add("hidden");
  state.selectedTileIdx = null;
  state.flipped.clear();
  resetLessons();
  state.maxPlayers = 1;
  await createNewRoom(state.playerName);
}
