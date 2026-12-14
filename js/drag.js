/* Arrastar uma peça da mão até uma ponta da mesa (mouse, caneta ou toque).
   Também dá para tocar na peça e depois tocar na ponta. */

const DRAG_THRESHOLD = 6;    // px que o ponteiro precisa andar para virar arraste
const DROP_RADIUS = 70;      // folga em volta da ponta que ainda conta como soltar nela
const EDGE_SCROLL = 48;      // perto da borda, a mesa (ou a página) rola sozinha

let drag = null;
let suppressNextClick = false;

/* Liga o arraste a uma peça da mão (idx = posição na mão). */
function attachTileDrag(button, idx) {
  button.addEventListener("pointerdown", event => {
    if (!isMyTurnNow() || event.button !== 0) return;
    drag = {
      idx,
      button,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      ghost: null,
      offsetX: 0,
      offsetY: 0,
      target: null
    };
    window.addEventListener("pointermove", onDragMove);
    window.addEventListener("pointerup", onDragEnd);
    window.addEventListener("pointercancel", cancelDrag);
  });
}

function startDrag(event) {
  const rect = drag.button.getBoundingClientRect();
  drag.active = true;
  drag.offsetX = event.clientX - rect.left;
  drag.offsetY = event.clientY - rect.top;

  const ghost = drag.button.cloneNode(true);
  ghost.className = "tile-hand tile-ghost";
  ghost.removeAttribute("id");
  ghost.style.width = `${rect.width}px`;
  ghost.style.height = `${rect.height}px`;
  document.body.appendChild(ghost);
  drag.ghost = ghost;

  drag.button.classList.add("dragging");
  document.body.classList.add("is-dragging");
}

function onDragMove(event) {
  if (!drag) return;
  if (!drag.active) {
    const moved = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
    if (moved < DRAG_THRESHOLD) return;
    startDrag(event);
  }
  event.preventDefault();

  moveGhost(event.clientX, event.clientY);
  autoScroll(event.clientX, event.clientY);
  setDropTarget(findDropSide(event.clientX, event.clientY));
}

function moveGhost(x, y) {
  drag.ghost.style.transform =
    `translate(${x - drag.offsetX}px, ${y - drag.offsetY}px) rotate(-4deg) scale(1.06)`;
}

/* Ponta mais perto do ponteiro, se estiver dentro da folga. */
function findDropSide(x, y) {
  let best = null;
  let bestDistance = DROP_RADIUS;
  document.querySelectorAll("#tableArena [data-side]").forEach(node => {
    const r = node.getBoundingClientRect();
    const dx = Math.max(r.left - x, 0, x - r.right);
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    const distance = Math.hypot(dx, dy);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = node.dataset.side;
    }
  });
  return best;
}

function setDropTarget(side) {
  if (drag.target === side) return;
  drag.target = side;
  document.querySelectorAll("#tableArena [data-side]").forEach(node => {
    node.classList.toggle("drop-hover", node.dataset.side === side);
  });
}

/* Rola a mesa (ou a página) quando a peça chega perto da borda. */
function autoScroll(x, y) {
  const arena = $("tableArena");
  const r = arena.getBoundingClientRect();
  if (x >= r.left && x <= r.right) {
    if (y < r.top + EDGE_SCROLL && y > r.top - EDGE_SCROLL) arena.scrollTop -= 12;
    else if (y > r.bottom - EDGE_SCROLL && y < r.bottom + EDGE_SCROLL) arena.scrollTop += 12;
  }
  if (y < EDGE_SCROLL) window.scrollBy(0, -12);
  else if (y > window.innerHeight - EDGE_SCROLL) window.scrollBy(0, 12);
}

function onDragEnd(event) {
  if (!drag) return;
  const { active, target, idx } = drag;

  if (!active) {        // foi só um toque: o clique na peça cuida da seleção
    endDrag();
    return;
  }

  event.preventDefault();
  suppressNextClick = true;
  setTimeout(() => { suppressNextClick = false; }, 0);

  if (target && isMyTurnNow()) {
    endDrag();
    state.selectedTileIdx = idx;
    executeMove(target);
  } else {
    returnGhost();
  }
}

/* Soltou fora das pontas: a peça volta para a mão. */
function returnGhost() {
  const current = drag;
  const finish = () => { if (drag === current) endDrag(); };
  const { ghost, button } = drag;
  if (document.contains(button)) {
    const rect = button.getBoundingClientRect();
    ghost.classList.add("returning");
    ghost.style.transform = `translate(${rect.left}px, ${rect.top}px)`;
    ghost.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 300);   // caso a transição não dispare
  } else {
    endDrag();
  }
}

function cancelDrag() {
  if (drag && drag.active) returnGhost();
  else endDrag();
}

function endDrag() {
  if (!drag) return;
  const rotated = drag.rotated;
  drag.ghost?.remove();
  drag.button.classList.remove("dragging");
  document.body.classList.remove("is-dragging");
  document.querySelectorAll("#tableArena .drop-hover").forEach(node => node.classList.remove("drop-hover"));
  window.removeEventListener("pointermove", onDragMove);
  window.removeEventListener("pointerup", onDragEnd);
  window.removeEventListener("pointercancel", cancelDrag);
  drag = null;
  if (rotated && state.roomData) render();   // mostra na mão o giro feito durante o arraste
}

/* Gira a peça no meio do arraste (tecla R): troca a metade de cima também no fantasma. */
function rotateDraggedTile() {
  const hand = state.roomData.players[state.mySlot]?.hand || [];
  const tile = hand[drag.idx];
  if (!tile) return;
  toggleFlip(tile);
  drag.rotated = true;
  const [top, bottom] = drag.ghost.querySelectorAll(".half");
  drag.ghost.insertBefore(bottom, top);
  drag.ghost.classList.remove("spin");
  void drag.ghost.offsetWidth;   // reinicia a animação
  drag.ghost.classList.add("spin");
}

/* Tocar numa ponta com uma peça selecionada encaixa a peça ali. */
function setupTapToPlace() {
  $("tableArena").addEventListener("click", event => {
    const end = event.target.closest("[data-side]");
    if (!end || state.selectedTileIdx === null || !isMyTurnNow()) return;
    executeMove(end.dataset.side);
  });
}
