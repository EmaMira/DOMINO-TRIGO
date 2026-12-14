/* Ponto de entrada: liga os botões e abre a tela certa. */

setupDialog();
setupHomeMenu();
setupPlayerCountOptions();
setupDeckOptions();
setupVisibilityOptions();
setupJoinForm();
setupKeyboard();
fillRules();

$("btnBrand").onclick = onBrandClick;
$("btnLeave").onclick = confirmLeaveGame;
$("btnCreateRoom").onclick = onCreateRoom;
$("formName").onsubmit = onEnterGame;
$("btnCopyLink").onclick = event => copyInviteLink(event.currentTarget);
$("btnCopyLinkWaiting").onclick = event => copyInviteLink(event.currentTarget);

setupTapToPlace();
$("btnRotate").onclick = () => {
  if (state.selectedTileIdx !== null && isMyTurnNow()) rotateTile(state.selectedTileIdx);
};
$("btnDraw").onclick = drawFromPile;
$("btnPassTurn").onclick = () => {
  const playerName = state.roomData.players[state.mySlot].name;
  noteMissedMove("pass");
  passTurnInDb(`${playerName} passou a vez.`);
};
$("btnCloseLesson").onclick = clearCurrentLesson;
$("btnLessonMore").onclick = toggleLessonDetails;

$("btnPlayAgain").onclick = restartSolo;
$("btnGoHome").onclick = () => {
  window.location.href = window.location.pathname;
};

window.addEventListener("resize", () => {
  if (state.roomData && state.roomData.board) renderSnakeBoard(state.roomData.board);
});

if (state.roomId) openInviteLink();
else showScreen("screenHome");
