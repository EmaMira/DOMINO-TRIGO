/* Sala: criar a partida (distribuir as peças) ou entrar numa que já existe. */

/* Entra na sala de state.roomId, criando-a se ainda não existir.
   Retorna false se não foi possível entrar. */
async function enterRoom(playerName) {
  const existing = await readRoom();
  if (!existing && !state.isHost) {
    showRoomNotFound();
    return false;
  }
  if (!existing) {
    await createNewRoom(playerName);
    return true;
  }
  return joinExistingRoom(playerName);
}

function showRoomNotFound() {
  showDialog({ title: "Sala não encontrada", text: `Não existe sala com o código ${state.roomId}. Confira o código e tente de novo.`, kind: "warn" });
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
      id: i === 0 ? myPlayerId() : "",
      hand: shuffled.slice(i * perPlayer, (i + 1) * perPlayer),
      score: 0,
      hits: 0,
      errors: 0
    });
  }

  state.mySlot = 0;
  const room = {
    maxPlayers: totalSeats,
    isSolo,
    isPublic: !isSolo && state.isPublic,
    createdAt: serverNow(),
    deckId: isDeckId(state.deckId) ? state.deckId : DEFAULT_DECK,
    board: [startTile],
    pile,
    players,
    turn: 0,
    ...freshTurn(),
    ...NO_NOTICE,
    winner: null
  };
  await createRoom(room);
  await syncListing(room);
}

/* Mantém a sala na lista de "Salas abertas" enquanto ela for pública e
   tiver lugar; tira quando enche ou acaba. Quem criou a sala também deixa
   combinado com o servidor tirar a sala da lista se a conexão cair. */
async function syncListing(room) {
  if (!room || !room.isPublic) return;
  const joined = room.players.filter(p => p.joined).length;
  const open = joined < room.maxPlayers && !room.winner;
  const entry = open
    ? { host: room.players[0].name, deck: room.deckId || DEFAULT_DECK, maxPlayers: room.maxPlayers, joined, createdAt: room.createdAt || serverNow() }
    : null;
  try {
    await setListing(state.roomId, entry);
    if (open && state.mySlot === 0) await removeListingOnDisconnect(state.roomId);
  } catch (error) {
    console.warn("Não foi possível atualizar a lista de salas abertas.", error);
  }
}

/* Ocupa um lugar na sala. Quem já tinha lugar (recarregou a página)
   volta para ele; os outros pegam o primeiro lugar livre. É uma
   transação: dois jogadores entrando juntos nunca pegam o mesmo lugar. */
async function joinExistingRoom(playerName) {
  const id = myPlayerId();
  let outcome = "full";

  const { committed, room } = await transactRoom(current => {
    if (!current) { outcome = "missing"; return undefined; }
    const players = current.players;

    const mine = players.findIndex(p => p.joined && p.id === id);
    if (mine !== -1) {
      outcome = "back";
      return current;   // nada muda: o jogador só volta ao lugar dele
    }

    const free = players.findIndex(p => !p.joined);
    if (free === -1) { outcome = "full"; return undefined; }

    outcome = "joined";
    players[free] = { ...players[free], name: playerName, joined: true, id };
    // O cronômetro só começa quando o último jogador entra.
    if (players.every(p => p.joined)) Object.assign(current, freshTurn());
    return current;
  });

  if (!committed || !room) {
    if (outcome === "missing" || !room) showRoomNotFound();
    else showDialog({ title: "Sala cheia", text: `A sala ${state.roomId} já está com todos os jogadores.`, kind: "warn" });
    return false;
  }

  state.mySlot = room.players.findIndex(p => p.joined && p.id === id);
  if (outcome === "back") state.playerName = room.players[state.mySlot].name;
  if (state.mySlot === -1) return false;
  await syncListing(room);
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
