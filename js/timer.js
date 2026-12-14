/* Cronômetro da vez. Quando o tempo acaba, o aparelho do jogador da vez
   passa a vez para o próximo. Se esse aparelho não fizer isso (aba fechada,
   internet caiu), qualquer outro jogador da sala passa a vez por ele. */

const TIMER_TICK_MS = 400;
const TIMER_WARN_SECONDS = 10;
const TIMEOUT_GRACE_MS = 4000;    // espera extra antes de passar a vez de outra pessoa
const OFFLINE_SKIP_MS = 8000;     // vez de quem está sem conexão passa depois disso

let expiredDeadline = null;   // prazo que já foi tratado (evita passar a vez duas vezes)

function startLocalTimerLoop() {
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.timerInterval = setInterval(tickTimer, TIMER_TICK_MS);
}

function showTimer(seconds) {
  $("hudTimer").textContent = `${seconds}s`;
  $("hudTimerBar").style.width = `${(seconds / TURN_DURATION) * 100}%`;
  $("hudTimerPill").classList.toggle("warn", seconds <= TIMER_WARN_SECONDS);
}

async function tickTimer() {
  const room = state.roomData;
  if (!room || room.winner) return;

  const joinedCount = room.players.filter(p => p.joined).length;
  if (joinedCount < room.maxPlayers) {
    showTimer(TURN_DURATION);
    return;
  }

  const remainingSec = remainingSeconds(room);
  showTimer(remainingSec);

  if (expiredDeadline === room.turnDeadline) return;

  if (room.turn === state.mySlot) {
    if (remainingSec > 0) return;
    expiredDeadline = room.turnDeadline;
    noteMissedMove("timeout");
    await passTurnInDb(`O tempo de ${room.players[state.mySlot].name} acabou. A vez passou para o próximo.`, "warn", room);
    return;
  }

  // Vez de outra pessoa: só age se ela sumiu ou não passou a vez a tempo.
  // A gravação é protegida: se vários aparelhos tentarem, só um consegue.
  if (room.isSolo) return;
  const current = room.players[room.turn];
  const now = serverNow();
  const turnStart = room.turnDeadline - TURN_DURATION * 1000;
  const offlineTooLong = current.online === false && now - turnStart > OFFLINE_SKIP_MS;
  const timedOut = now > room.turnDeadline + TIMEOUT_GRACE_MS;
  if (!offlineTooLong && !timedOut) return;

  expiredDeadline = room.turnDeadline;
  await passTurnInDb(
    offlineTooLong
      ? `${current.name} está sem conexão. A vez passou para o próximo.`
      : `O tempo de ${current.name} acabou. A vez passou para o próximo.`,
    "warn",
    room
  );
}
