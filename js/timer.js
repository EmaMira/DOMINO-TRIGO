/* Cronômetro da vez. Quando o tempo acaba, o cliente do jogador da vez
   passa a vez para o próximo. */

const TIMER_TICK_MS = 400;
const TIMER_WARN_SECONDS = 10;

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

  if (remainingSec === 0 && room.turn === state.mySlot && expiredDeadline !== room.turnDeadline) {
    expiredDeadline = room.turnDeadline;
    const currentName = room.players[state.mySlot].name;
    noteMissedMove("timeout");
    await passTurnInDb(`O tempo de ${currentName} acabou. A vez passou para o próximo.`, "warn");
  }
}
