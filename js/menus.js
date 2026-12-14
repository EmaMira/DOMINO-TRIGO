/* Menus e navegação entre telas: menu inicial, criar sala, entrar com
   código, nome, como jogar e partida. */

const MENU_SCREENS = ["screenHome", "screenFriends", "screenRooms", "screenJoin", "screenName", "screenRules"];
const ALL_SCREENS = [...MENU_SCREENS, "screenGame"];

let currentScreen = "screenHome";
const screenHistory = [];   // telas anteriores (e o botão que levou adiante), para Voltar e Esc

/* ---------- Troca de telas ---------- */

function showScreen(id, focusTarget = null) {
  if (id !== "screenRooms") stopWatchingRooms();
  currentScreen = id;
  ALL_SCREENS.forEach(screen => $(screen).classList.toggle("hidden", screen !== id));
  $("btnLeave").classList.toggle("hidden", id !== "screenGame");
  if (focusTarget && $(id).contains(focusTarget)) focusTarget.focus({ preventScroll: true });
  else focusFirstIn(id);
}

/* Vai para uma tela, lembrando a atual (e o botão em foco) para poder voltar. */
function goTo(id) {
  if (id !== currentScreen) screenHistory.push({ screen: currentScreen, focus: document.activeElement });
  showScreen(id);
}

function goBack() {
  if (currentScreen === "screenName" && !state.isHost && state.roomId) clearRoomFromUrl();
  const previous = screenHistory.pop() || { screen: "screenHome", focus: null };
  showScreen(previous.screen, previous.focus);
}

function goHome() {
  screenHistory.length = 0;
  clearRoomFromUrl();
  showScreen("screenHome");
}

function focusFirstIn(screenId) {
  const screen = $(screenId);
  const target = screen.querySelector("input:not([type=hidden]), .menu-item, .segment[aria-checked=true], .btn-primary");
  if (target) target.focus({ preventScroll: true });
}

function clearRoomFromUrl() {
  if (window.location.search) window.history.replaceState({}, "", window.location.pathname);
}

/* ---------- Menu inicial ---------- */

function setupHomeMenu() {
  const actions = {
    solo: chooseSolo,
    friends: () => goTo("screenFriends"),
    rooms: openRoomsScreen,
    join: () => goTo("screenJoin"),
    rules: () => goTo("screenRules")
  };
  document.querySelectorAll("#screenHome .menu-item").forEach(item => {
    item.onclick = () => actions[item.dataset.action]();
  });
  document.querySelectorAll("[data-back]").forEach(button => {
    button.onclick = goBack;
  });
}

function chooseSolo() {
  useBackend(localBackend);
  state.maxPlayers = 1;
  state.isHost = true;
  state.roomId = "Solo";
  openNameScreen("Jogar contra o computador");
}

/* ---------- Criar sala com amigos ---------- */

const MULTIPLAYER_OFF = {
  title: "Jogo online indisponível",
  text: "O jogo online ainda não foi configurado (falta preencher o Firebase em js/config.js).\n" +
        "Enquanto isso, dá para jogar contra o computador.",
  kind: "warn"
};

/* Avisa que o jogo online está desligado e oferece o jogo contra o computador. */
async function showMultiplayerOff() {
  const choice = await showDialog({
    ...MULTIPLAYER_OFF,
    actions: [
      { label: "Fechar", value: null },
      { label: "Jogar contra o computador", value: "solo", primary: true }
    ]
  });
  if (choice === "solo") {
    screenHistory.length = 0;
    clearRoomFromUrl();
    showScreen("screenHome");
    chooseSolo();
  }
}

/* Grupo de opções em que só uma fica marcada; as setas trocam a opção.
   Retorna a função que marca uma opção. */
function setupRadioGroup(options, onSelect) {
  const select = option => {
    options.forEach(o => {
      const checked = o === option;
      o.setAttribute("aria-checked", String(checked));
      o.tabIndex = checked ? 0 : -1;
    });
    onSelect(option);
  };

  options.forEach(opt => {
    opt.onclick = () => select(opt);
    opt.onkeydown = event => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = options[(options.indexOf(opt) + step + options.length) % options.length];
      select(next);
      next.focus();
    };
  });
  return select;
}

/* Sala pública (aparece em "Salas abertas") ou privada (só com código ou link).
   Começa em privada; o jogo lembra a última escolha. */
function setupVisibilityOptions() {
  const options = [...document.querySelectorAll("#visibilityList .segment")];
  const select = setupRadioGroup(options, option => {
    state.isPublic = option.dataset.public === "true";
    storage.set("visibilidade", state.isPublic ? "publica" : "privada");
  });
  const saved = storage.get("visibilidade") === "publica" ? "true" : "false";
  select(options.find(o => o.dataset.public === saved));
}

/* ---------- Salas abertas (públicas) ---------- */

const ROOM_LIST_MAX_AGE_MS = 30 * 60 * 1000;   // salas esperando há mais tempo que isso somem da lista

let stopRoomWatch = null;
let roomWatchToken = 0;   // descarta uma escuta que terminou de abrir depois de sair da tela

function openRoomsScreen() {
  if (!isFirebaseConfigured()) {
    showMultiplayerOff();
    return;
  }
  goTo("screenRooms");
  $("roomList").replaceChildren();
  $("roomListStatus").textContent = "Procurando salas...";

  const token = ++roomWatchToken;
  firebaseBackend.watchListings(listings => {
    if (token === roomWatchToken) renderRoomList(listings);
  }).then(stop => {
    if (token === roomWatchToken) stopRoomWatch = stop;
    else stop();
  }).catch(() => {
    if (token === roomWatchToken) renderRoomList(null);
  });
}

function stopWatchingRooms() {
  roomWatchToken++;
  if (stopRoomWatch) stopRoomWatch();
  stopRoomWatch = null;
}

function renderRoomList(listings) {
  const list = $("roomList");
  const status = $("roomListStatus");
  if (listings === null) {
    list.replaceChildren();
    status.textContent = "Não foi possível carregar as salas. Verifique a internet e tente de novo.";
    return;
  }

  const now = serverNow();
  const open = Object.entries(listings)
    .filter(([code, room]) => /^[A-Z0-9]{5}$/.test(code) && room.joined < room.maxPlayers && now - room.createdAt < ROOM_LIST_MAX_AGE_MS)
    .sort((a, b) => b[1].createdAt - a[1].createdAt);

  // Mantém o foco na mesma sala quando a lista se atualiza.
  const focusedCode = list.contains(document.activeElement) ? document.activeElement.dataset.code : null;

  status.textContent = open.length ? "" : "Nenhuma sala aberta agora. Crie uma em \"Criar sala com amigos\" e marque Pública.";
  list.replaceChildren(...open.map(([code, room]) => roomListItem(code, room)));

  const again = focusedCode && list.querySelector(`[data-code="${focusedCode}"]`);
  if (again) again.focus({ preventScroll: true });
}

function roomListItem(code, room) {
  const item = el("button", "menu-item");
  item.type = "button";
  item.dataset.code = code;

  const icon = el("span", "menu-icon");
  icon.appendChild(iconEl("users"));

  const text = el("span", "menu-text");
  const details = el("small", "", `${getDeck(room.deck).name} · ${room.joined}/${room.maxPlayers} jogadores · código `);
  details.appendChild(el("span", "room-code", code));
  text.append(el("strong", "", `Sala de ${room.host}`), details);

  item.append(icon, text, iconEl("next", "menu-chevron"));
  item.setAttribute("aria-label", `Entrar na sala de ${room.host}: ${getDeck(room.deck).name}, ${room.joined} de ${room.maxPlayers} jogadores`);
  item.onclick = () => joinPublicRoom(code, room.host);
  return item;
}

function joinPublicRoom(code, host) {
  useBackend(firebaseBackend);
  state.isHost = false;
  state.roomId = code;
  window.history.replaceState({}, "", `?sala=${code}`);
  openNameScreen(`Entrar na sala de ${host}`);
}

function setupPlayerCountOptions() {
  const options = [...document.querySelectorAll("#playerCountList .segment")];
  const select = setupRadioGroup(options, option => {
    state.maxPlayers = Number(option.dataset.count);
  });
  select(options[0]);
}

/* ---------- Assunto do baralho ----------
   Vem do link (?modo=angulos), senão da última escolha, senão o completo. */

function initialDeckId() {
  const fromLink = new URLSearchParams(window.location.search).get("modo");
  if (isDeckId(fromLink)) return fromLink;
  const saved = storage.get("assunto");
  return isDeckId(saved) ? saved : DEFAULT_DECK;
}

function setupDeckOptions() {
  const list = $("deckList");
  const options = Object.entries(DECKS).map(([id, deck]) => {
    const option = el("button", "deck-option");
    option.type = "button";
    option.setAttribute("role", "radio");
    option.dataset.deck = id;
    option.append(el("strong", "", deck.name), el("small", "", deck.desc));
    list.appendChild(option);
    return option;
  });

  const select = setupRadioGroup(options, option => {
    state.deckId = option.dataset.deck;
    storage.set("assunto", state.deckId);
  });
  state.deckId = initialDeckId();
  select(options.find(o => o.dataset.deck === state.deckId));
}

function onCreateRoom() {
  if (!isFirebaseConfigured()) {
    showMultiplayerOff();
    return;
  }

  useBackend(firebaseBackend);
  state.maxPlayers = Number(document.querySelector("#playerCountList [aria-checked=true]").dataset.count);
  state.isHost = true;
  state.roomId = Math.random().toString(36).substring(2, 7).toUpperCase();
  window.history.replaceState({}, "", `?sala=${state.roomId}`);
  openNameScreen("Sua sala está pronta", true);
}

/* ---------- Entrar com código ---------- */

function setupJoinForm() {
  const input = $("roomCodeInput");
  input.oninput = () => {
    input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    input.classList.remove("invalid");
    $("roomCodeError").classList.add("hidden");
  };

  $("formJoin").onsubmit = event => {
    event.preventDefault();
    const code = input.value.trim().toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(code)) {
      input.classList.add("invalid");
      $("roomCodeError").classList.remove("hidden");
      input.focus();
      return;
    }
    if (!isFirebaseConfigured()) {
      showMultiplayerOff();
      return;
    }
    useBackend(firebaseBackend);
    state.isHost = false;
    state.roomId = code;
    window.history.replaceState({}, "", `?sala=${code}`);
    openNameScreen(`Entrar na sala ${code}`);
  };
}

/* Quem chega por um link de convite vai direto para a tela de nome. */
function openInviteLink() {
  useBackend(firebaseBackend);
  state.isHost = false;
  state.roomId = state.roomId.toUpperCase();
  openNameScreen(`Entrar na sala ${state.roomId}`);
}

/* ---------- Nome ---------- */

function openNameScreen(title, withInvite = false) {
  $("nameTitle").textContent = title;
  $("deckPicker").classList.toggle("hidden", !state.isHost);   // quem entra numa sala usa o assunto dela
  $("inviteContainer").classList.toggle("hidden", !withInvite);
  if (withInvite) $("inviteCode").textContent = state.roomId;
  $("playerNameInput").value = storage.get("nome") || "";
  goTo("screenName");
}

function inviteUrl() {
  return `${window.location.origin}${window.location.pathname}?sala=${state.roomId}`;
}

/* Copia o link de convite e mostra a confirmação no próprio botão. */
async function copyInviteLink(button) {
  try {
    await navigator.clipboard.writeText(inviteUrl());
    const original = button.innerHTML;
    button.textContent = "Link copiado";
    button.prepend(iconEl("check"));
    setTimeout(() => { button.innerHTML = original; }, 1800);
  } catch {
    showDialog({ title: "Copie o link de convite", text: inviteUrl() });
  }
}

async function onEnterGame(event) {
  event?.preventDefault();

  if (backend === firebaseBackend && !isFirebaseConfigured()) {
    showMultiplayerOff();
    return;
  }

  const playerName = $("playerNameInput").value.trim() || "Jogador";
  storage.set("nome", playerName);
  state.playerName = playerName;

  const button = $("btnEnterGame");
  button.disabled = true;

  let entered = false;
  try {
    entered = await enterRoom(playerName);
  } catch (error) {
    console.error(error);
    showDialog({
      title: "Sem conexão",
      text: "Não foi possível conectar ao jogo online. Verifique a internet e tente de novo.",
      kind: "danger"
    });
  }
  button.disabled = false;
  if (!entered) return;

  screenHistory.length = 0;
  showScreen("screenGame");
  startLocalTimerLoop();
  listenRoom();
  joinPresence(state.mySlot);
  watchConnection(connected => $("connectionBanner").classList.toggle("hidden", connected));
}

/* ---------- Como jogar ---------- */

function fillRules() {
  const rules = [
    "Para jogar com amigos, crie uma sala e escolha se ela é pública, aparecendo em Salas abertas para qualquer um entrar, ou privada, só para quem recebe o código ou o link.",
    "Escolha o assunto ao começar: Graus e radianos, Valores notáveis, Identidades ou o baralho Completo, que mistura tudo. Quem entra numa sala joga com o assunto que o dono escolheu.",
    "Cada peça tem duas metades. Uma peça encaixa na ponta da mesa quando as metades que se tocam têm o mesmo valor: π/6 rad encaixa em 30°, e sen(30°) encaixa em 1/2.",
    "Na sua vez, arraste uma peça da mão até a ponta Esquerda ou Direita, destacadas na mesa. Também dá para tocar na peça e depois na ponta.",
    "A metade de cima da peça (com a faixa dourada) é a que encosta na ponta. Para trocar, gire a peça: toque de novo nela, use o botão Girar ou a tecla R, que funciona até no meio do arraste.",
    `Encaixe errado custa ${POINTS.error} pontos e uma das ${MAX_CHANCES} chances da vez. Sem chances, a vez passa.`,
    "Sem peça que encaixe? Compre do monte. Quando o monte acabar, passe a vez.",
    `Cada vez dura ${TURN_DURATION} segundos. Um acerto vale ${POINTS.hit} pontos, mais os segundos que sobraram.`,
    "Errou um encaixe? O jogo mostra o valor de cada metade e como calcular. No fim da partida, uma revisão reúne todos os erros.",
    `Vence quem ficar sem peças primeiro, com ${POINTS.win} pontos de bônus. Se ninguém conseguir jogar, vence quem tiver mais pontos.`,
    "Pelo teclado: as setas ← → escolhem a peça, R gira, E encaixa na esquerda, D na direita, C compra, P passa a vez e Esc sai."
  ];
  const list = $("rulesList");
  list.innerHTML = "";
  rules.forEach(text => list.appendChild(el("li", "", text)));
}

/* ---------- Sair da partida ---------- */

async function confirmLeaveGame() {
  const leave = await confirmDialog(
    "Sair da partida?",
    "A partida atual será encerrada para você.",
    "Sair",
    { danger: true }
  );
  if (leave) window.location.href = window.location.pathname;
}

function onBrandClick() {
  if (currentScreen === "screenGame") confirmLeaveGame();
  else goHome();
}
