/* Telas antes da partida: quantidade de jogadores, nome e convite. */

function showScreen(id) {
  ["screenSetup", "screenName", "screenGame"].forEach(screen => {
    $(screen).classList.toggle("hidden", screen !== id);
  });
  $("playerDock").classList.toggle("hidden", id !== "screenGame");
}

function setupPlayerCountOptions() {
  const options = document.querySelectorAll(".player-option");
  options.forEach(opt => {
    opt.onclick = () => {
      options.forEach(o => o.classList.remove("active"));
      opt.classList.add("active");
      state.maxPlayers = Number(opt.dataset.count);
    };
  });
}

function onCreateRoom() {
  state.roomId = Math.random().toString(36).substring(2, 7).toUpperCase();
  window.history.replaceState({}, "", `?sala=${state.roomId}`);
  showScreen("screenName");
  if (state.maxPlayers > 1) showInvite();
}

function showInvite() {
  const inviteUrl = window.location.href;
  $("inviteContainer").classList.remove("hidden");
  $("inviteText").innerText = `Sala ${state.roomId} (${state.maxPlayers} jogadores)`;
  $("btnCopyLink").onclick = () => {
    navigator.clipboard.writeText(inviteUrl);
    alert("Link de convite copiado! Envie para os outros jogadores.");
  };
}

async function onEnterGame() {
  const playerName = $("playerNameInput").value.trim() || "Jogador";
  const entered = await enterRoom(playerName);
  if (!entered) return;

  showScreen("screenGame");
  startLocalTimerLoop();
  listenRoom();
}
