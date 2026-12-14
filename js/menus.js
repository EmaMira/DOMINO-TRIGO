/* Telas antes da partida: quantidade de jogadores, nome e convite. */

const MULTIPLAYER_OFF_MESSAGE =
  "O jogo online ainda não foi configurado (falta preencher o Firebase em js/config.js).\n" +
  "Por enquanto, escolha \"01 jogador\" para jogar contra o computador.";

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
  // Solo: tudo no navegador, sem internet e sem código de sala na URL.
  if (state.maxPlayers === 1) {
    useBackend(localBackend);
    state.roomId = "Solo";
    showScreen("screenName");
    return;
  }

  if (!isFirebaseConfigured()) {
    alert(MULTIPLAYER_OFF_MESSAGE);
    return;
  }

  useBackend(firebaseBackend);
  state.roomId = Math.random().toString(36).substring(2, 7).toUpperCase();
  window.history.replaceState({}, "", `?sala=${state.roomId}`);
  showScreen("screenName");
  showInvite();
}

/* Quem chega por um link de convite vai direto para a tela de nome. */
function openInviteLink() {
  useBackend(firebaseBackend);
  showScreen("screenName");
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
  if (backend === firebaseBackend && !isFirebaseConfigured()) {
    alert(MULTIPLAYER_OFF_MESSAGE);
    return;
  }

  const playerName = $("playerNameInput").value.trim() || "Jogador";
  const button = $("btnEnterGame");
  button.disabled = true;

  let entered = false;
  try {
    entered = await enterRoom(playerName);
  } catch (error) {
    console.error(error);
    alert("Não foi possível conectar ao jogo online. Verifique a internet e tente de novo.");
  }
  button.disabled = false;
  if (!entered) return;

  showScreen("screenGame");
  startLocalTimerLoop();
  listenRoom();
}
