/* Ponto de entrada: liga os botões e abre a tela certa. */

setupPlayerCountOptions();

// Quem chega por um link de convite vai direto para a tela de nome.
if (state.roomId) showScreen("screenName");

$("btnCreateRoom").onclick = onCreateRoom;
$("btnEnterGame").onclick = onEnterGame;

$("btnPlayLeft").onclick = () => executeMove("left");
$("btnPlayRight").onclick = () => executeMove("right");
$("btnPassTurn").onclick = async () => {
  const playerName = state.roomData.players[state.mySlot].name;
  await passTurnInDb(`${playerName} passou a vez.`);
};

$("btnPlayAgain").onclick = () => {
  window.location.href = window.location.pathname;
};

window.addEventListener("resize", () => {
  if (state.roomData && state.roomData.board) renderSnakeBoard(state.roomData.board);
});
