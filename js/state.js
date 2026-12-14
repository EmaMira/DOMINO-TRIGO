/* Estado local deste jogador (o estado da partida fica no banco). */

const state = {
  maxPlayers: 2,                                                   // escolhido no menu
  roomId: new URLSearchParams(window.location.search).get("sala"), // código da sala
  isHost: false,                                                   // true para quem criou a sala
  playerName: "",                                                  // nome usado na partida
  mySlot: null,                                                    // posição deste jogador na sala
  selectedTileIdx: null,                                           // peça selecionada na mão
  deckId: DEFAULT_DECK,                                             // assunto do baralho (veja DECKS)
  flipped: new Set(),                                              // peças da mão que o jogador girou (por tileId)
  roomData: null,                                                  // última cópia da sala vinda do banco
  timerInterval: null
};

/* Atalho para document.getElementById. */
function $(id) {
  return document.getElementById(id);
}

/* Lê e grava no navegador sem quebrar se o armazenamento estiver bloqueado. */
const storage = {
  get(key) {
    try { return localStorage.getItem(`dominoTrigo.${key}`); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(`dominoTrigo.${key}`, value); } catch { /* sem armazenamento */ }
  }
};
