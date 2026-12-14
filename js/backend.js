/* Escolhe onde a sala fica guardada: localBackend (solo) ou
   firebaseBackend (online). O resto do jogo usa só estas quatro funções. */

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
