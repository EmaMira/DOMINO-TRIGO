/* Escolhe onde a sala fica guardada: localBackend (solo) ou
   firebaseBackend (online). O resto do jogo usa só as funções abaixo. */

let backend = null;

function useBackend(chosen) {
  backend = chosen;
}

/* Lê a sala uma vez. Retorna null se ela não existir. */
function readRoom() {
  return backend.read();
}

function createRoom(data) {
  return backend.create(data);
}

/* Aceita caminhos como "players/0/score". */
function updateRoom(updates) {
  return backend.update(updates);
}

/* Chama callback(sala) a cada mudança na sala. */
function watchRoom(callback) {
  return backend.watch(callback);
}

/* Muda a sala de forma atômica: change(sala) recebe a versão mais nova
   e devolve a sala alterada, ou undefined para desistir.
   Retorna { committed, room }. */
function transactRoom(change) {
  return backend.transact(change);
}

/* Avisa que este jogador está na sala (e, no online, marca quando ele sai). */
function joinPresence(slot) {
  return backend.presence ? backend.presence(slot) : undefined;
}

/* Chama callback(true/false) quando a conexão com o servidor cai ou volta. */
function watchConnection(callback) {
  if (backend.connection) backend.connection(callback);
}

/* ---------- Salas públicas ----------
   Ficam numa lista separada (publicas/CODIGO), com só o necessário para
   mostrar a sala: as salas privadas continuam impossíveis de listar.
   No modo solo não há lista. */

function setListing(code, entry) {
  return backend.setListing ? backend.setListing(code, entry) : undefined;
}

/* Tira a sala da lista quando a conexão de quem chamou cair. */
function removeListingOnDisconnect(code) {
  return backend.removeListingOnDisconnect ? backend.removeListingOnDisconnect(code) : undefined;
}

/* Hora do servidor. No online corrige a diferença entre os relógios dos aparelhos. */
function serverNow() {
  return Date.now() + (backend?.clockOffset?.() || 0);
}

/* Aplica atualizações com caminhos ("players/0/hand") numa cópia da sala. */
function applyPathUpdates(room, updates) {
  for (const [path, value] of Object.entries(updates)) {
    const keys = path.split("/");
    const last = keys.pop();
    let target = room;
    for (const key of keys) {
      if (target[key] === undefined || target[key] === null) target[key] = {};
      target = target[key];
    }
    target[last] = value === undefined ? null : JSON.parse(JSON.stringify(value));
  }
  return room;
}

/* Grava uma jogada só se a sala não mudou desde que o jogador a viu.
   Cada jogada aumenta o contador rev; se outra escrita chegou antes
   (dois cliques rápidos, o tempo acabando ao mesmo tempo), esta é descartada.
   Retorna true se gravou. */
async function updateTurn(seenRoom, updates) {
  const seenRev = seenRoom.rev || 0;
  const { committed } = await transactRoom(room => {
    if (!room || (room.rev || 0) !== seenRev || room.winner) return undefined;
    return applyPathUpdates(room, { ...updates, rev: seenRev + 1 });
  });
  return committed;
}
