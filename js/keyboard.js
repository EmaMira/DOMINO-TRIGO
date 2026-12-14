/* Teclado: setas e Esc nos menus; atalhos na partida. */

function setupKeyboard() {
  document.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (isDialogOpen()) {
      if (event.key === "Escape") closeDialog(null);
      return;
    }

    if (!$("winnerModal").classList.contains("hidden")) return;

    if (currentScreen === "screenGame") handleGameKey(event);
    else handleMenuKey(event);
  });
}

/* Setas para cima e para baixo percorrem as opções; Esc volta. */
function handleMenuKey(event) {
  if (event.key === "Escape") {
    if (currentScreen !== "screenHome") {
      event.preventDefault();
      goBack();
    }
    return;
  }

  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  if (event.target.closest(".segmented")) return;   // o seletor de jogadores trata as setas sozinho

  const items = [...$(currentScreen).querySelectorAll(".menu-item")];
  if (!items.length) return;

  event.preventDefault();
  const current = items.indexOf(document.activeElement);
  const step = event.key === "ArrowDown" ? 1 : -1;
  const next = current === -1 ? (step > 0 ? 0 : items.length - 1) : (current + step + items.length) % items.length;
  items[next].focus();
}

function handleGameKey(event) {
  if (event.target instanceof Element && event.target.matches("input, textarea")) return;
  const key = event.key.toLowerCase();

  if (key === "escape") {
    event.preventDefault();
    confirmLeaveGame();
    return;
  }

  if (key === "arrowleft" || key === "arrowright") {
    event.preventDefault();
    moveSelection(key === "arrowright" ? 1 : -1);
    return;
  }

  // E e D encaixam a peça selecionada (escolhida com as setas) na esquerda ou na direita.
  if ((key === "e" || key === "d") && isMyTurnNow() && state.selectedTileIdx !== null) {
    event.preventDefault();
    executeMove(key === "e" ? "left" : "right");
    return;
  }

  // R gira a peça que está sendo arrastada, ou a selecionada.
  if (key === "r" && isMyTurnNow()) {
    event.preventDefault();
    if (drag && drag.active) rotateDraggedTile();
    else if (state.selectedTileIdx !== null) rotateTile(state.selectedTileIdx);
    return;
  }

  const shortcuts = { c: "btnDraw", p: "btnPassTurn" };
  const button = shortcuts[key] && $(shortcuts[key]);
  if (button && !button.disabled && !button.classList.contains("hidden")) {
    event.preventDefault();
    button.click();
  }
}

/* Escolhe a peça vizinha na mão. */
function moveSelection(step) {
  if (!isMyTurnNow()) return;
  const handSize = (state.roomData.players[state.mySlot].hand || []).length;
  if (!handSize) return;

  const current = state.selectedTileIdx;
  state.selectedTileIdx = current === null
    ? (step > 0 ? 0 : handSize - 1)
    : (current + step + handSize) % handSize;
  render();
  $("handRow").children[state.selectedTileIdx]?.focus({ preventScroll: true });
}
