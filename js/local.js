/* Banco local, na memória do navegador, usado no modo solo.
   Imita o Firebase: aceita caminhos como "players/0/hand" no update
   e avisa quem está escutando a cada mudança. */

let localRoom = null;
const localWatchers = [];

/* Cópia independente, para ninguém alterar a sala sem passar pelo update. */
function cloneRoom(room) {
  return room === null ? null : JSON.parse(JSON.stringify(room));
}

function notifyLocalWatchers() {
  const snapshot = cloneRoom(localRoom);
  localWatchers.forEach(callback => setTimeout(() => callback(cloneRoom(snapshot)), 0));
}

const localBackend = {
  async read() {
    return cloneRoom(localRoom);
  },

  async create(data) {
    localRoom = cloneRoom(data);
    notifyLocalWatchers();
  },

  async update(updates) {
    for (const [path, value] of Object.entries(updates)) {
      const keys = path.split("/");
      const last = keys.pop();
      let target = localRoom;
      for (const key of keys) target = target[key];
      target[last] = value === undefined ? null : cloneRoom(value);
    }
    notifyLocalWatchers();
  },

  async watch(callback) {
    localWatchers.push(callback);
    if (localRoom) setTimeout(() => callback(cloneRoom(localRoom)), 0);
  }
};
