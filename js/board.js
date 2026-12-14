/* Desenho da mesa em formato de cobra: segue para a direita, desce,
   volta para a esquerda, desce de novo e assim por diante.
   As duas pontas abertas ficam destacadas, com as etiquetas Esquerda e Direita. */

const TILE_GAP = 4;

/* Tamanho das peças, definido no CSS (--tile-long e --tile-short). */
function tileSize() {
  const style = getComputedStyle($("screenGame"));
  return {
    long: parseFloat(style.getPropertyValue("--tile-long")) || 128,
    short: parseFloat(style.getPropertyValue("--tile-short")) || 60,
    arena: parseFloat(style.getPropertyValue("--arena-height")) || 300
  };
}

function renderSnakeBoard(board) {
  const arena = $("tableArena");
  arena.innerHTML = "";
  if (!board.length) return;

  const { long: LONG, short: SHORT, arena: minHeight } = tileSize();
  const arenaWidth = Math.max(arena.clientWidth || 960, LONG + SHORT * 2 + 40);
  const GAP = TILE_GAP;

  let cursorX = 36;
  let cursorY = 64;
  let direction = "RIGHT";
  let verticalSteps = 0;
  let maxBottom = 260;
  let singleRow = true;   // a cobra ainda não dobrou
  const boxes = [];

  const lastIdx = board.length - 1;

  board.forEach((tile, tileIdx) => {
    const isDouble = tile.leftKey === tile.rightKey;
    const node = document.createElement("div");
    node.className = "tile-board";
    let swapped = false;   // na volta para a esquerda, a peça aparece invertida

    let orientation = "horizontal";
    let topText = tile.leftLabel;
    let bottomText = tile.rightLabel;

    if (direction === "RIGHT") {
      if (isDouble) {
        orientation = "vertical";
        node.style.left = `${cursorX}px`;
        node.style.top = `${cursorY - (LONG - SHORT) / 2}px`;
        cursorX += SHORT + GAP;
      } else {
        orientation = "horizontal";
        node.style.left = `${cursorX}px`;
        node.style.top = `${cursorY}px`;
        cursorX += LONG + GAP;
      }

      if (cursorX + LONG + SHORT > arenaWidth - 28) {
        singleRow = false;
        direction = "DOWN_RIGHT";
        verticalSteps = 0;
        cursorX = cursorX - SHORT - GAP;
        cursorY = cursorY + SHORT + GAP;
      }
    } else if (direction === "DOWN_RIGHT") {
      orientation = "vertical";
      node.style.left = `${cursorX}px`;
      node.style.top = `${cursorY}px`;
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
      swapped = true;

      if (isDouble) {
        orientation = "vertical";
        node.style.left = `${cursorX + (LONG - SHORT)}px`;
        node.style.top = `${cursorY - (LONG - SHORT) / 2}px`;
        cursorX -= SHORT + GAP;
      } else {
        orientation = "horizontal";
        node.style.left = `${cursorX}px`;
        node.style.top = `${cursorY}px`;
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
      node.style.left = `${cursorX}px`;
      node.style.top = `${cursorY}px`;
      cursorY += LONG + GAP;
      verticalSteps++;

      if (verticalSteps >= 2) {
        direction = "RIGHT";
        cursorX = cursorX + SHORT + GAP;
        cursorY = cursorY - SHORT - GAP;
      }
    }

    node.classList.add(orientation);
    const first = tileHalf(topText);
    const second = tileHalf(bottomText);
    node.append(first, second);
    arena.appendChild(node);

    const leftHalf = swapped ? second : first;
    const rightHalf = swapped ? first : second;
    const box = {
      left: parseFloat(node.style.left),
      top: parseFloat(node.style.top),
      width: orientation === "vertical" ? SHORT : LONG,
      height: orientation === "vertical" ? LONG : SHORT
    };
    boxes.push(box);

    if (tileIdx === 0) markOpenEnd(arena, leftHalf, box, "left");
    if (tileIdx === lastIdx) markOpenEnd(arena, rightHalf, box, "right");

    const bottomEdge = box.top + box.height + 40;
    if (bottomEdge > maxBottom) maxBottom = bottomEdge;
  });

  if (singleRow) centerSingleRow(arena, boxes, arenaWidth, minHeight);
  else arena.style.height = `${Math.max(minHeight, maxBottom)}px`;
  fitLabels(arena);
}

/* Enquanto a mesa tem uma fileira só, ela fica no centro do feltro. */
function centerSingleRow(arena, boxes, arenaWidth, height) {
  const left = Math.min(...boxes.map(b => b.left));
  const right = Math.max(...boxes.map(b => b.left + b.width));
  const top = Math.min(...boxes.map(b => b.top));
  const bottom = Math.max(...boxes.map(b => b.top + b.height));
  const dx = Math.max(0, (arenaWidth - (right - left)) / 2 - left);
  const dy = (height - (bottom - top)) / 2 - top;

  [...arena.children].forEach(child => {
    child.style.left = `${parseFloat(child.style.left) + dx}px`;
    child.style.top = `${parseFloat(child.style.top) + dy}px`;
  });
  arena.style.height = `${height}px`;
}

/* Metade de uma peça. Rótulos compridos ganham letra menor para caber. */
function tileHalf(text, tag = "div") {
  const half = el(tag, "half");
  // Pontos de quebra depois de "·" e "/", para rótulos como 2·sen(x)·cos(x).
  // O texto fica num span: dentro do flex da metade, cada pedaço viraria um item separado.
  const label = el("span", "half-label");
  text.split(/(?<=[·/])/).forEach((part, i) => {
    if (i > 0) label.appendChild(document.createElement("wbr"));
    label.appendChild(document.createTextNode(part));
  });
  half.appendChild(label);
  if (text.length >= 12) half.classList.add("xlong");
  else if (text.length >= 9) half.classList.add("long");
  return half;
}

/* Diminui a letra das metades que ainda não cabem na peça. */
const MIN_LABEL_PX = 9;

const LABEL_MARGIN_PX = 2;   // folga entre o texto e a borda da metade

function fitLabels(container) {
  container.querySelectorAll(".half").forEach(half => {
    const label = half.querySelector(".half-label");
    if (!label) return;
    half.style.fontSize = "";
    const style = getComputedStyle(half);
    const innerWidth = half.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - LABEL_MARGIN_PX;
    const innerHeight = half.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    let size = parseFloat(style.fontSize);
    // Mede as linhas do texto em si (a caixa do span ocupa a largura toda quando quebra).
    const range = document.createRange();
    range.selectNodeContents(label);
    const overflows = () => {
      const text = range.getBoundingClientRect();
      return label.scrollWidth > label.clientWidth || text.width > innerWidth || text.height > innerHeight;
    };
    while (overflows() && size > MIN_LABEL_PX) {
      size -= 0.5;
      half.style.fontSize = `${size}px`;
    }
  });
}

/* Destaca a metade aberta e põe a etiqueta da ponta: acima das peças deitadas;
   nas peças em pé, do lado da metade aberta (em cima ou embaixo). */
function markOpenEnd(arena, half, box, side) {
  half.classList.add("open-end");
  half.dataset.side = side;   // alvo para soltar a peça (js/drag.js)

  const isFirstHalf = half === half.parentElement.firstElementChild;
  const horizontal = box.width > box.height;
  const below = !horizontal && !isFirstHalf;
  const centerX = horizontal
    ? box.left + (isFirstHalf ? box.width / 4 : (box.width * 3) / 4)
    : box.left + box.width / 2;

  const tag = el("span", "end-tag");
  tag.dataset.side = side;
  tag.append(iconEl(side === "left" ? "left" : "right"), side === "left" ? "Esquerda" : "Direita");
  tag.style.left = `${centerX}px`;
  tag.style.top = below ? `${box.top + box.height + 6}px` : `${box.top - 24}px`;
  arena.appendChild(tag);
}
