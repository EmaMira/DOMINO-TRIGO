/* Sala: criar a partida (distribuir as peças) ou entrar numa que já existe. */

/* Entra na sala de state.roomId, criando-a se ainda não existir.
   Retorna false se não foi possível entrar. */
async function enterRoom(playerName) {
  const existing = await readRoom();
  if (!existing) {
    await createNewRoom(playerName);
    return true;
  }
  return joinExistingRoom(existing, playerName);
}

async function createNewRoom(playerName) {
  const doubleIdx = FULL_DECK.findIndex(t => t.leftKey === t.rightKey);
  const startIdx = doubleIdx !== -1 ? doubleIdx : 0;
  const startTile = FULL_DECK[startIdx];
  const rest = FULL_DECK.filter((_, idx) => idx !== startIdx);
  const shuffled = rest.sort(() => Math.random() - 0.5);

  const isSolo = state.maxPlayers === 1;
  const totalSeats = isSolo ? 2 : state.maxPlayers;
  const perPlayer = Math.floor(shuffled.length / totalSeats);

  const players = [];
  for (let i = 0; i < totalSeats; i++) {
    players.push({
      name: i === 0 ? playerName : (isSolo ? "Computador (Bot)" : ""),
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
    board: [startTile],
    players,
    turn: 0,
    ...freshTurn(),
    lastAlert: "",
    winner: null
  });
}

async function joinExistingRoom(room, playerName) {
  const freeIndex = room.players.findIndex(p => !p.joined);
  if (freeIndex === -1) {
    alert("Esta sala já está cheia!");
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
      setTimeout(playBotTurn, BOT_DELAY_MS);
    }
  });
}
