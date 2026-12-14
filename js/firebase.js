/* Acesso ao Firebase. É o único arquivo que conversa com o banco:
   o resto do jogo usa só readRoom, createRoom, updateRoom e watchRoom. */

const FIREBASE_VERSION = "11.0.0";
const FIREBASE_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;

// Carrega o Firebase uma única vez, na primeira vez que for preciso.
const firebaseReady = (async () => {
  const { initializeApp } = await import(`${FIREBASE_CDN}/firebase-app.js`);
  const database = await import(`${FIREBASE_CDN}/firebase-database.js`);
  const app = initializeApp(firebaseConfig);
  return { db: database.getDatabase(app), ...database };
})();

async function roomRef() {
  const fb = await firebaseReady;
  return fb.ref(fb.db, `salas/${state.roomId}`);
}

/* Lê a sala uma vez. Retorna null se ela não existir. */
async function readRoom() {
  const fb = await firebaseReady;
  const snap = await fb.get(await roomRef());
  return snap.exists() ? snap.val() : null;
}

async function createRoom(data) {
  const fb = await firebaseReady;
  await fb.set(await roomRef(), data);
}

async function updateRoom(updates) {
  const fb = await firebaseReady;
  await fb.update(await roomRef(), updates);
}

/* Chama callback(sala) a cada mudança na sala. */
async function watchRoom(callback) {
  const fb = await firebaseReady;
  fb.onValue(await roomRef(), snap => callback(snap.val()));
}
