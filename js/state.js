/* Estado local deste jogador (o estado da partida fica no banco). */

const state = {
  maxPlayers: 2,                                                   // escolhido no menu
  roomId: new URLSearchParams(window.location.search).get("sala"), // código da sala
  isHost: false,                                                   // true para quem criou a sala
  playerName: "",                                                  // nome usado na partida
  mySlot: null,                                                    // posição deste jogador na sala
  selectedTileIdx: null,                                           // peça selecionada na mão
  deckId: DEFAULT_DECK,
  isPublic: false,                                                 // sala aparece em "Salas abertas"                                             // assunto do baralho (veja DECKS)
  flipped: new Set(),                                              // peças da mão que o jogador girou (por tileId)
  roomData: null,                                                  // última cópia da sala vinda do banco
  timerInterval: null
};

/* Identificação deste navegador, guardada para o jogador voltar ao
   mesmo lugar da sala se recarregar a página. */
function myPlayerId() {
  let id = storage.get("jogador");
  if (!id) {
    id = Math.random().toString(36).slice(2, 12);
    storage.set("jogador", id);
  }
  return id;
}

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
