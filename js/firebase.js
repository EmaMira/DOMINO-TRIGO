/* Banco online (Firebase), usado nas partidas com 2 a 4 jogadores.
   O Firebase só é baixado na primeira vez que for preciso, então o
   modo solo funciona sem internet. */

const FIREBASE_VERSION = "11.0.0";
const FIREBASE_CDN = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;

/* false enquanto o config.js tiver os valores de exemplo. */
function isFirebaseConfigured() {
  return !Object.values(firebaseConfig).some(value => /^(SUA|SEU)_/.test(value));
}

let firebaseLoading = null;

function loadFirebase() {
  if (!firebaseLoading) {
    firebaseLoading = (async () => {
      const { initializeApp } = await import(`${FIREBASE_CDN}/firebase-app.js`);
      const database = await import(`${FIREBASE_CDN}/firebase-database.js`);
      const app = initializeApp(firebaseConfig);
      return { db: database.getDatabase(app), ...database };
    })();
    // Se falhar (sem internet, por exemplo), tenta de novo na próxima vez.
    firebaseLoading.catch(() => { firebaseLoading = null; });
  }
  return firebaseLoading;
}

async function firebaseRoomRef() {
  const fb = await loadFirebase();
  return { fb, ref: fb.ref(fb.db, `salas/${state.roomId}`) };
}

const firebaseBackend = {
  async read() {
    const { fb, ref } = await firebaseRoomRef();
    const snap = await fb.get(ref);
    return snap.exists() ? snap.val() : null;
  },

  async create(data) {
    const { fb, ref } = await firebaseRoomRef();
    await fb.set(ref, data);
  },

  async update(updates) {
    const { fb, ref } = await firebaseRoomRef();
    await fb.update(ref, updates);
  },

  async watch(callback) {
    const { fb, ref } = await firebaseRoomRef();
    fb.onValue(ref, snap => callback(snap.val()));
  }
};
