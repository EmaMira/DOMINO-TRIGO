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
let firebaseClockOffset = 0;   // servidor - este aparelho, em milissegundos
const FIRST_CONNECT_WAIT_MS = 5000;

function loadFirebase() {
  if (!firebaseLoading) {
    firebaseLoading = (async () => {
      const { initializeApp } = await import(`${FIREBASE_CDN}/firebase-app.js`);
      const database = await import(`${FIREBASE_CDN}/firebase-database.js`);
      const app = initializeApp(firebaseConfig);
      const db = database.getDatabase(app);
      // Diferença entre o relógio do servidor e o deste aparelho.
      database.onValue(database.ref(db, ".info/serverTimeOffset"), snap => {
        firebaseClockOffset = Number(snap.val()) || 0;
      });
      // A diferença de relógio chega junto com a conexão. Espera por ela
      // (até 5 segundos) para o primeiro prazo da vez já sair certo.
      await new Promise(resolve => {
        setTimeout(resolve, FIRST_CONNECT_WAIT_MS);
        database.onValue(database.ref(db, ".info/connected"), snap => {
          if (snap.val() === true) resolve();
        });
      });
      return { db, ...database };
    })();
    // Se falhar (sem internet, por exemplo), tenta de novo na próxima vez.
    firebaseLoading.catch(() => { firebaseLoading = null; });
  }
  return firebaseLoading;
}

async function firebaseRoomRef() {
  const fb = await loadFirebase();
  return { fb, db: fb.db, ref: fb.ref(fb.db, `salas/${state.roomId}`) };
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
  },

  /* O Firebase pode chamar change mais de uma vez, sempre com a versão
     mais nova da sala, até conseguir gravar sem conflito. */
  async transact(change) {
    const { fb, ref } = await firebaseRoomRef();
    const result = await fb.runTransaction(ref, room => {
      // Sem cópia local ainda: devolve null e o Firebase tenta de novo com o valor do servidor.
      if (room === null) return null;
      return change(room);
    });
    return { committed: result.committed, room: result.snapshot.val() };
  },

  /* Marca o jogador como conectado; o próprio servidor marca a saída
     quando a conexão cai (aba fechada, internet caiu). */
  async presence(slot) {
    const fb = await loadFirebase();
    const { db } = fb;
    const onlineRef = fb.ref(db, `salas/${state.roomId}/players/${slot}/online`);
    fb.onValue(fb.ref(db, ".info/connected"), async snap => {
      if (snap.val() !== true) return;
      await fb.onDisconnect(onlineRef).set(false);
      await fb.set(onlineRef, true);
    });
  },

  async connection(callback) {
    const fb = await loadFirebase();
    const { db } = fb;
    let firstValue = true;
    fb.onValue(fb.ref(db, ".info/connected"), snap => {
      // O primeiro "false" vem antes de conectar; não é queda.
      if (firstValue && snap.val() !== true) return;
      firstValue = false;
      callback(snap.val() === true);
    });
  },

  clockOffset() {
    return firebaseClockOffset;
  },

  async setListing(code, entry) {
    const fb = await loadFirebase();
    await fb.set(fb.ref(fb.db, `publicas/${code}`), entry);
  },

  async removeListingOnDisconnect(code) {
    const fb = await loadFirebase();
    await fb.onDisconnect(fb.ref(fb.db, `publicas/${code}`)).remove();
  },

  /* Chama callback(lista) a cada mudança, ou callback(null) se não der para ler.
     Retorna a função que para de escutar. */
  async watchListings(callback) {
    const fb = await loadFirebase();
    return fb.onValue(fb.ref(fb.db, "publicas"), snap => callback(snap.val() || {}), () => callback(null));
  }
};
