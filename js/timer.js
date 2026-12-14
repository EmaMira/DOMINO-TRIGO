/* Cronômetro da vez. Quando o tempo acaba, o cliente do jogador da vez
   passa a vez para o próximo. */

const TIMER_TICK_MS = 400;
const TIMER_WARN_SECONDS = 10;

function startLocalTimerLoop() {
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.timerInterval = setInterval(tickTimer, TIMER_TICK_MS);
}

async function tickTimer() {
  const room = state.roomData;
  if (!room || room.winner) return;

  const timerEl = $("hudTimer");
  const joinedCount = room.players.filter(p => p.joined).length;
  if (joinedCount < room.maxPlayers) {
    timerEl.innerText = `⏱️ ${TURN_DURATION}s`;
    return;
  }

  const remainingSec = remainingSeconds(room);
  timerEl.innerText = `⏱️ ${remainingSec}s`;
  timerEl.classList.toggle("timer-warn", remainingSec <= TIMER_WARN_SECONDS);

  if (remainingSec === 0 && room.turn === state.mySlot) {
    const currentName = room.players[state.mySlot].name;
    await passTurnInDb(`⏱️ O tempo de ${currentName} esgotou! Vez passada para o próximo.`);
  }
}
