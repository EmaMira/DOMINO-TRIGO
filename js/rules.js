/* Regras do dominó: pontas da mesa, encaixe e passagem de vez. */

/* A mesma peça, girada (esquerda e direita trocadas). */
function flipTile(tile) {
  return { leftLabel: tile.rightLabel, leftKey: tile.rightKey, rightLabel: tile.leftLabel, rightKey: tile.leftKey };
}

/* Chaves das duas pontas abertas da mesa. */
function boardEnds(board) {
  return { leftKey: board[0].leftKey, rightKey: board[board.length - 1].rightKey };
}

/* Retorna a peça já virada para encaixar no lado pedido, ou null se não encaixa. */
function fitTile(tile, side, board) {
  const { leftKey, rightKey } = boardEnds(board);

  if (side === "left") {
    if (tile.rightKey === leftKey) return tile;
    if (tile.leftKey === leftKey) return flipTile(tile);
  } else {
    if (tile.leftKey === rightKey) return tile;
    if (tile.rightKey === rightKey) return flipTile(tile);
  }
  return null;
}

/* ---------- Giro manual ----------
   Na mão, a metade de cima é a que encosta na ponta da mesa.
   O jogador gira a peça para escolher qual metade fica em cima. */

function tileId(tile) {
  return `${tile.leftLabel}|${tile.rightLabel}`;
}

/* A peça como o jogador a vê: leftLabel/leftKey é a metade de cima. */
function orientedTile(tile) {
  return state.flipped.has(tileId(tile)) ? flipTile(tile) : tile;
}

function toggleFlip(tile) {
  const id = tileId(tile);
  if (state.flipped.has(id)) state.flipped.delete(id);
  else state.flipped.add(id);
}

/* Encaixe respeitando o giro: só a metade de cima pode encostar na ponta.
   Retorna a peça já na posição da mesa, ou null. */
function fitOriented(tile, side, board) {
  const shown = orientedTile(tile);
  const { leftKey, rightKey } = boardEnds(board);
  if (side === "right") return shown.leftKey === rightKey ? shown : null;
  return shown.leftKey === leftKey ? flipTile(shown) : null;
}

function canFit(tile, board) {
  return fitTile(tile, "left", board) !== null || fitTile(tile, "right", board) !== null;
}

/* Cópia da lista de jogadores com mudanças em um deles. */
function playersWith(players, slot, changes) {
  return players.map((p, idx) => (idx === slot ? { ...p, ...changes } : p));
}

/* Mesa travada: o monte acabou e ninguém tem peça que encaixe. */
function isBlocked(board, players, pile) {
  if ((pile || []).length > 0) return false;
  return !players.some(p => p.joined && (p.hand || []).some(tile => canFit(tile, board)));
}

/* Campos que encerram a partida se a mesa travou (ou {} se não travou).
   Recebe a mesa, os jogadores e o monte já com a jogada aplicada. */
function endIfBlocked(board, players, pile) {
  if (!isBlocked(board, players, pile)) return {};
  const leader = getSortedRanking(players)[0];
  return {
    winner: leader.name,
    blocked: true,
    ...notice("warn", "Mesa travada: ninguém tem peça que encaixe.")
  };
}

/* Aviso mostrado a todos na mesa. kind: info, success, error ou warn. */
function notice(kind, text) {
  return { lastAlert: text, lastAlertKind: kind };
}

const NO_NOTICE = notice("info", "");

/* Texto do encaixe: as duas metades que se tocam têm o mesmo valor. */
function matchText(placedTile, side, board) {
  const touching = side === "left" ? placedTile.rightLabel : placedTile.leftLabel;
  const end = side === "left" ? board[0].leftLabel : board[board.length - 1].rightLabel;
  return touching === end ? touching : `${touching} = ${end}`;
}

function isMyTurnNow() {
  const room = state.roomData;
  if (!room || room.winner) return false;
  const joined = room.players.filter(p => p.joined).length;
  return room.turn === state.mySlot && joined === room.maxPlayers;
}

function nextTurnOf(room) {
  return (room.turn + 1) % room.maxPlayers;
}

/* Campos que começam uma vez nova. */
function freshTurn() {
  return {
    chancesLeft: MAX_CHANCES,
    turnDeadline: serverNow() + TURN_DURATION * 1000
  };
}

function remainingSeconds(room) {
  return Math.max(0, Math.ceil((room.turnDeadline - serverNow()) / 1000));
}

/* Passa a vez de quem está jogando agora. room é a sala como este
   aparelho a viu; se ela mudou nesse meio tempo, nada é gravado. */
async function passTurnInDb(message, kind = "info", room = state.roomData) {
  state.selectedTileIdx = null;
  return updateTurn(room, {
    turn: nextTurnOf(room),
    ...freshTurn(),
    ...notice(kind, message)
  });
}
