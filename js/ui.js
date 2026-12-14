/* Atualiza a tela a partir de state.roomData: placar, ranking, avisos,
   mesa, mão, botões e tela de vitória. */

function render() {
  const { board = [], pile = [], players = [], turn, maxPlayers, winner, blocked, chancesLeft = MAX_CHANCES, lastAlert = "" } = state.roomData;
  const joinedCount = players.filter(p => p.joined).length;
  const isMyTurn = turn === state.mySlot && joinedCount === maxPlayers && !winner;
  const ranked = getSortedRanking(players);

  renderHud(players, turn, maxPlayers, joinedCount, isMyTurn, chancesLeft, pile.length);
  renderLiveRanking(ranked);
  renderToast(lastAlert);
  renderSnakeBoard(board);
  renderHand(players[state.mySlot]?.hand || [], isMyTurn);
  renderControls(isMyTurn, pile.length);
  if (winner) renderWinner(winner, ranked, blocked);
}

function renderHud(players, turn, maxPlayers, joinedCount, isMyTurn, chancesLeft, pileSize) {
  $("hudPlayers").innerText = `Jogadores: ${joinedCount}/${maxPlayers}`;
  $("hudRoom").innerText = `Sala: ${state.roomId}`;
  $("hudPile").innerText = `Monte: ${pileSize}`;
  $("hudTurn").innerText = joinedCount < maxPlayers
    ? `Aguardando jogadores (${joinedCount}/${maxPlayers})...`
    : (isMyTurn ? `🟢 Sua vez, ${players[state.mySlot].name}!` : `⏳ Vez de ${players[turn].name}`);

  const hearts = "❤️".repeat(chancesLeft) + "🖤".repeat(Math.max(0, MAX_CHANCES - chancesLeft));
  $("hudChances").innerText = `Chances: ${hearts}`;
}

function renderLiveRanking(ranked) {
  const liveBar = $("liveRankingBar");
  liveBar.innerHTML = "";
  ranked.forEach((p, pos) => {
    const chip = document.createElement("div");
    chip.className = "rank-chip" + (pos === 0 ? " leader" : "");
    chip.innerText = `${medalFor(pos)} ${p.name}: ${p.score} pts (${p.remaining} peças)`;
    liveBar.appendChild(chip);
  });
}

function renderToast(message) {
  const toastEl = $("feedbackToast");
  toastEl.innerText = message;
  toastEl.classList.toggle("hidden", !message);
}

function renderHand(hand, isMyTurn) {
  const handEl = $("handRow");
  handEl.innerHTML = "";
  hand.forEach((tile, idx) => {
    const div = document.createElement("div");
    div.className = "tile-hand" + (state.selectedTileIdx === idx ? " selected" : "");
    div.innerHTML = `<div class="half">${tile.leftLabel}</div><div class="half">${tile.rightLabel}</div>`;
    div.onclick = () => {
      if (!isMyTurn) return;
      state.selectedTileIdx = state.selectedTileIdx === idx ? null : idx;
      render();
    };
    handEl.appendChild(div);
  });
}

/* Enquanto houver peças no monte, o jogador compra; quando acabar, pode passar a vez. */
function renderControls(isMyTurn, pileSize) {
  const canPlay = isMyTurn && state.selectedTileIdx !== null;
  $("btnPlayLeft").disabled = !canPlay;
  $("btnPlayRight").disabled = !canPlay;

  const pileHasTiles = pileSize > 0;
  $("btnDraw").classList.toggle("hidden", !pileHasTiles);
  $("btnDraw").disabled = !isMyTurn;
  $("btnDraw").innerText = `Comprar Peça (${pileSize})`;
  $("btnPassTurn").classList.toggle("hidden", pileHasTiles);
  $("btnPassTurn").disabled = !isMyTurn;
}

function renderWinner(winner, ranked, blocked) {
  $("winnerText").innerText = blocked
    ? `🔒 MESA TRAVADA! ${winner.toUpperCase()} GANHOU POR PONTOS`
    : `🏆 ${winner.toUpperCase()} GANHOU!!!!`;
  const tbody = $("rankingBody");
  tbody.innerHTML = "";

  ranked.forEach((p, idx) => {
    const tr = document.createElement("tr");
    if (idx === 0) tr.className = "first-place";
    tr.innerHTML = `
      <td>${medalFor(idx, true)}</td>
      <td>${p.name}</td>
      <td>${p.score} pts</td>
      <td>${p.hits}</td>
      <td>${p.errors}</td>
      <td>${p.remaining}</td>
    `;
    tbody.appendChild(tr);
  });

  $("winnerModal").classList.remove("hidden");
}
