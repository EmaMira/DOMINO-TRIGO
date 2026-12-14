/* Estado local deste jogador (o estado da partida fica no Firebase). */

const state = {
  maxPlayers: 2,                                                   // escolhido na tela inicial
  roomId: new URLSearchParams(window.location.search).get("sala"), // código da sala
  mySlot: null,                                                    // posição deste jogador na sala
  selectedTileIdx: null,                                           // peça selecionada na mão
  roomData: null,                                                  // última cópia da sala vinda do Firebase
  timerInterval: null
};

/* Atalho para document.getElementById. */
function $(id) {
  return document.getElementById(id);
}
