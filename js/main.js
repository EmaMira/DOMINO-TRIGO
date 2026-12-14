/* Ponto de entrada: liga os botões e abre a tela certa. */

setupPlayerCountOptions();

if (state.roomId) openInviteLink();

$("btnCreateRoom").onclick = onCreateRoom;
$("btnEnterGame").onclick = onEnterGame;

$("btnPlayLeft").onclick = () => executeMove("left");
$("btnPlayRight").onclick = () => executeMove("right");
$("btnDraw").onclick = drawFromPile;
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
