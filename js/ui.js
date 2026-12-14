/* Atualiza a tela a partir de state.roomData: placar, ranking, avisos,
   mesa, mão, botões e resultado. Nomes e textos entram sempre como texto,
   nunca como HTML. */

function render() {
  const room = state.roomData;
  const { board = [], pile = [], players = [], turn, maxPlayers, winner, blocked, chancesLeft = MAX_CHANCES } = room;
  const joinedCount = players.filter(p => p.joined).length;
  const waiting = joinedCount < maxPlayers;
  const isMyTurn = isMyTurnNow();
  const ranked = getSortedRanking(players);

  renderHud(room, joinedCount, isMyTurn, chancesLeft, pile.length);
  renderLiveRanking(ranked, waiting ? null : turn);
  renderToast(room.lastAlert || "", room.lastAlertKind || "info");
  renderWaiting(waiting, joinedCount, maxPlayers);
  renderSnakeBoard(board);
  renderHand(players[state.mySlot]?.hand || [], isMyTurn);
  renderControls(isMyTurn, pile.length);
  if (winner) renderWinner(winner, ranked, blocked, room.isSolo);
}

function renderHud(room, joinedCount, isMyTurn, chancesLeft, pileSize) {
  const { players, turn, maxPlayers } = room;
  $("hudPlayers").textContent = `${joinedCount}/${maxPlayers}`;
  $("hudRoom").textContent = state.roomId;
  const deck = getDeck(room.deckId);
  $("hudDeck").textContent = deck.short;
  $("hudDeckPill").title = `Assunto: ${deck.name}`;
  $("hudPile").textContent = pileSize;

  const banner = $("hudTurn");
  let text;
  if (joinedCount < maxPlayers) {
    banner.className = "turn-banner waiting";
    text = `Aguardando jogadores (${joinedCount}/${maxPlayers})`;
  } else if (isMyTurn) {
    banner.className = "turn-banner mine";
    text = `Sua vez, ${players[state.mySlot].name}`;
  } else {
    banner.className = "turn-banner other";
    text = `Vez de ${players[turn].name}`;
  }
  $("hudTurnText").textContent = text;

  const hearts = $("hudChances");
  hearts.innerHTML = "";
  for (let i = 0; i < MAX_CHANCES; i++) {
    hearts.appendChild(iconEl("heart", i < chancesLeft ? "" : "lost"));
  }
  hearts.title = `${chancesLeft} de ${MAX_CHANCES} chances nesta vez`;
}

function renderLiveRanking(ranked, turnSlot) {
  const bar = $("liveRankingBar");
  bar.innerHTML = "";
  ranked.forEach((p, pos) => {
    const offline = p.online === false;
    const chip = el("div", "rank-chip" + (p.slot === turnSlot ? " current" : "") + (offline ? " offline" : ""));
    const meta = el("span", "rank-meta", `${p.score} pts ·`);
    meta.append(iconEl("domino"), String(p.remaining));
    meta.title = `${p.remaining} peça(s) na mão`;
    chip.append(rankBadge(pos), el("span", "rank-name", p.name), meta);
    if (offline) {
      chip.appendChild(el("span", "rank-off", "sem conexão"));
      chip.title = `${p.name} está sem conexão. Quando chegar a vez de ${p.name}, ela passa sozinha.`;
    }
    bar.appendChild(chip);
  });
}

function renderToast(message, kind) {
  const toast = $("feedbackToast");
  toast.classList.toggle("hidden", !message);
  if (!message) return;
  toast.className = `toast ${kind}`;
  $("feedbackIcon").setAttribute("href", `#i-${KIND_ICONS[kind] || "info"}`);
  $("feedbackText").textContent = message;
}

function renderWaiting(waiting, joinedCount, maxPlayers) {
  $("waitingPanel").classList.toggle("hidden", !waiting);
  if (!waiting) return;
  $("waitingText").textContent = `Aguardando jogadores (${joinedCount}/${maxPlayers})`;
  $("waitingCode").textContent = state.roomId;
}

function renderHand(hand, isMyTurn) {
  const handEl = $("handRow");
  const hadFocus = handEl.contains(document.activeElement);
  handEl.innerHTML = "";

  hand.forEach((tile, idx) => {
    const shown = orientedTile(tile);   // metade de cima = a que encosta na ponta
    const selected = state.selectedTileIdx === idx;
    const button = el("button", "tile-hand" + (selected ? " selected" : ""));
    if (lastRotatedId === tileId(tile)) button.classList.add("spin");
    button.type = "button";
    button.disabled = !isMyTurn;
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute("aria-label", `Peça com ${shown.leftLabel} em cima e ${shown.rightLabel} embaixo`);
    button.append(tileHalf(shown.leftLabel, "span"), tileHalf(shown.rightLabel, "span"));
    attachTileDrag(button, idx);
    // Primeiro toque escolhe a peça; tocar de novo na peça escolhida gira.
    button.onclick = () => {
      if (suppressNextClick || !isMyTurnNow()) return;
      if (state.selectedTileIdx === idx) rotateTile(idx);
      else {
        state.selectedTileIdx = idx;
        render();
      }
      $("handRow").children[idx]?.focus({ preventScroll: true });
    };
    handEl.appendChild(button);
  });
  lastRotatedId = null;
  fitLabels(handEl);

  if (hadFocus && state.selectedTileIdx !== null) {
    handEl.children[state.selectedTileIdx]?.focus({ preventScroll: true });
  }

  document.body.classList.toggle("has-selection", isMyTurn && state.selectedTileIdx !== null);
  $("handHint").textContent = !isMyTurn
    ? "Espere a sua vez"
    : state.selectedTileIdx === null
      ? "A metade de cima é a que encaixa. Toque numa peça para escolher ou arraste até uma ponta"
      : "Toque de novo na peça para girar. Depois toque na ponta ou arraste até ela";
}

let lastRotatedId = null;   // peça que acabou de girar (para a animação)

/* Gira a peça da mão na posição idx (troca a metade de cima). */
function rotateTile(idx) {
  const hand = state.roomData.players[state.mySlot]?.hand || [];
  const tile = hand[idx];
  if (!tile) return;
  toggleFlip(tile);
  lastRotatedId = tileId(tile);
  render();
}

/* Enquanto houver peças no monte, o jogador compra; quando acabar, pode passar a vez. */
function renderControls(isMyTurn, pileSize) {
  $("btnRotate").disabled = !(isMyTurn && state.selectedTileIdx !== null);

  const pileHasTiles = pileSize > 0;
  $("btnDraw").classList.toggle("hidden", !pileHasTiles);
  $("btnDraw").disabled = !isMyTurn;
  $("btnDrawText").textContent = `Comprar peça (${pileSize})`;
  $("btnPassTurn").classList.toggle("hidden", pileHasTiles);
  $("btnPassTurn").disabled = !isMyTurn;
}

function renderWinner(winner, ranked, blocked, isSolo) {
  const iWon = state.roomData.players[state.mySlot]?.name === winner;

  $("winnerText").textContent = blocked ? "Mesa travada" : (iWon ? "Você venceu!" : `${winner} venceu!`);
  $("winnerSub").textContent = blocked
    ? `Ninguém tinha peça que encaixasse. ${winner} venceu por pontos.`
    : (iWon ? "Você encaixou todas as suas peças." : `${winner} encaixou todas as peças primeiro.`);
  $("resultBadge").className = "result-badge" + (blocked ? " blocked" : "");
  $("resultIcon").setAttribute("href", blocked ? "#i-lock" : "#i-trophy");

  const tbody = $("rankingBody");
  tbody.innerHTML = "";
  ranked.forEach((p, idx) => {
    const tr = el("tr", idx === 0 ? "first-place" : "");
    const posCell = el("td");
    posCell.appendChild(rankBadge(idx));
    tr.append(
      posCell,
      el("td", "", p.name),
      el("td", "", `${p.score} pts`),
      el("td", "", String(p.hits)),
      el("td", "", String(p.errors)),
      el("td", "", String(p.remaining))
    );
    tbody.appendChild(tr);
  });

  renderReview();

  $("btnPlayAgain").classList.toggle("hidden", !isSolo);
  const modal = $("winnerModal");
  if (modal.classList.contains("hidden")) {
    modal.classList.remove("hidden");
    (isSolo ? $("btnPlayAgain") : $("btnGoHome")).focus();
  }
}

/* ---------- Ensino ---------- */

/* Linhas da lição (em fonte matemática) e as explicações de como calcular. */
function lessonLinesEl(lines) {
  const list = el("ul");
  lines.forEach(line => list.appendChild(el("li", "", line)));
  return list;
}

function lessonTipsEl(tips, className) {
  const box = el("div", className);
  tips.forEach(text => {
    const tip = el("div", "tip");
    tip.append(iconEl("bulb"), el("span", "", text));
    box.appendChild(tip);
  });
  return box;
}

/* Cartão "por que não encaixou" acima da mão. */
/* No celular o cartão começa resumido (título e a linha principal);
   "Ver como calcular" abre o resto. Guarda qual lição foi aberta para
   ela não fechar sozinha quando a sala muda. */
let expandedLesson = null;

function renderLesson() {
  const card = $("lessonCard");
  const lesson = lessons.current;
  card.classList.toggle("hidden", !lesson);
  if (!lesson) return;

  const expanded = expandedLesson === lesson;
  card.className = `lesson-card ${lesson.type}${expanded ? " expanded" : ""}`;
  $("lessonIcon").setAttribute("href", lesson.type === "missed" ? "#i-alert" : "#i-x");
  $("lessonTitle").textContent = lesson.title;

  // Linha principal: o que fazer (jogada perdida) ou por que não encaixou (erro).
  const keyIdx = lesson.type === "missed" ? 0 : lesson.lines.length - 1;
  $("lessonLines").replaceChildren(...lesson.lines.map((line, i) => el("li", i === keyIdx ? "key" : "", line)));
  $("lessonTips").replaceChildren(...lessonTipsEl(lesson.tips, "").children);

  const more = $("btnLessonMore");
  more.classList.toggle("hidden", lesson.lines.length <= 1 && !lesson.tips.length);
  more.textContent = expanded ? "Mostrar menos" : "Ver como calcular";
  more.setAttribute("aria-expanded", String(expanded));
}

function toggleLessonDetails() {
  expandedLesson = expandedLesson === lessons.current ? null : lessons.current;
  renderLesson();
}

/* Revisão no resultado: resumo dos acertos e cada erro com a explicação. */
function renderReview() {
  const me = state.roomData.players[state.mySlot] || {};
  const hits = me.hits || 0;
  const errors = me.errors || 0;
  const attempts = hits + errors;
  const missed = lessons.history.filter(l => l.type === "missed").length;

  let summary = attempts
    ? `Você fez ${hits} de ${attempts} encaixes certos (${Math.round((hits / attempts) * 100)}%).`
    : "Você não chegou a tentar nenhum encaixe.";
  if (missed) summary += ` Passou a vez ${missed} ${missed === 1 ? "vez" : "vezes"} tendo jogada.`;
  $("reviewSummary").textContent = summary;

  const list = $("reviewList");
  list.innerHTML = "";
  if (!lessons.history.length) {
    const ok = el("li", "review-empty");
    ok.append(iconEl("check"), "Nenhum erro e nenhuma jogada perdida. Muito bem!");
    list.appendChild(ok);
    return;
  }

  lessons.history.forEach(lesson => {
    const item = el("li", `review-item ${lesson.type}`);
    item.append(el("strong", "", lesson.title), lessonLinesEl(lesson.lines), lessonTipsEl(lesson.tips, "review-tips"));
    list.appendChild(item);
  });
}
