/* Desenho da mesa em formato de cobra: segue para a direita, desce,
   volta para a esquerda, desce de novo e assim por diante. */

const TILE_LONG = 132;   // lado maior da peça na mesa (px)
const TILE_SHORT = 62;   // lado menor da peça na mesa (px)
const TILE_GAP = 4;

function renderSnakeBoard(board) {
  const arena = $("tableArena");
  arena.innerHTML = "";
  if (!board.length) return;

  const arenaWidth = Math.max(arena.clientWidth || 960, 420);
  const LONG = TILE_LONG;
  const SHORT = TILE_SHORT;
  const GAP = TILE_GAP;

  let cursorX = 36;
  let cursorY = 48;
  let direction = "RIGHT";
  let verticalSteps = 0;
  let maxBottom = 260;

  board.forEach((tile) => {
    const isDouble = tile.leftKey === tile.rightKey;
    const el = document.createElement("div");
    el.className = "tile-board";

    let orientation = "horizontal";
    let topText = tile.leftLabel;
    let bottomText = tile.rightLabel;

    if (direction === "RIGHT") {
      if (isDouble) {
        orientation = "vertical";
        el.style.left = `${cursorX}px`;
        el.style.top = `${cursorY - (LONG - SHORT) / 2}px`;
        cursorX += SHORT + GAP;
      } else {
        orientation = "horizontal";
        el.style.left = `${cursorX}px`;
        el.style.top = `${cursorY}px`;
        cursorX += LONG + GAP;
      }

      if (cursorX + LONG + SHORT > arenaWidth - 28) {
        direction = "DOWN_RIGHT";
        verticalSteps = 0;
        cursorX = cursorX - SHORT - GAP;
        cursorY = cursorY + SHORT + GAP;
      }
    } else if (direction === "DOWN_RIGHT") {
      orientation = "vertical";
      el.style.left = `${cursorX}px`;
      el.style.top = `${cursorY}px`;
      cursorY += LONG + GAP;
      verticalSteps++;

      if (verticalSteps >= 2) {
        direction = "LEFT";
        cursorX = cursorX - LONG - GAP;
        cursorY = cursorY - SHORT - GAP;
      }
    } else if (direction === "LEFT") {
      topText = tile.rightLabel;
      bottomText = tile.leftLabel;

      if (isDouble) {
        orientation = "vertical";
        el.style.left = `${cursorX + (LONG - SHORT)}px`;
        el.style.top = `${cursorY - (LONG - SHORT) / 2}px`;
        cursorX -= SHORT + GAP;
      } else {
        orientation = "horizontal";
        el.style.left = `${cursorX}px`;
        el.style.top = `${cursorY}px`;
        cursorX -= LONG + GAP;
      }

      if (cursorX < 28) {
        direction = "DOWN_LEFT";
        verticalSteps = 0;
        cursorX = cursorX + LONG + GAP;
        cursorY = cursorY + SHORT + GAP;
      }
    } else if (direction === "DOWN_LEFT") {
      orientation = "vertical";
      el.style.left = `${cursorX}px`;
      el.style.top = `${cursorY}px`;
      cursorY += LONG + GAP;
      verticalSteps++;

      if (verticalSteps >= 2) {
        direction = "RIGHT";
        cursorX = cursorX + SHORT + GAP;
        cursorY = cursorY - SHORT - GAP;
      }
    }

    el.classList.add(orientation);
    el.innerHTML = `<div class="half">${topText}</div><div class="half">${bottomText}</div>`;
    arena.appendChild(el);

    const bottomEdge = parseFloat(el.style.top) + (orientation === "vertical" ? LONG : SHORT) + 36;
    if (bottomEdge > maxBottom) maxBottom = bottomEdge;
  });

  arena.style.height = `${Math.max(330, maxBottom)}px`;
}
