/* Caixa de diálogo do jogo, no lugar de alert() e confirm().
   showDialog devolve uma Promise com o valor do botão escolhido
   (ou null, se a pessoa fechar com Esc ou clicando fora). */

let dialogResolve = null;
let dialogReturnFocus = null;

function showDialog({ title, text = "", kind = "info", actions = [{ label: "Entendi", value: true, primary: true }] }) {
  closeDialog(null);
  dialogReturnFocus = document.activeElement;

  $("dialogTitle").textContent = title;
  $("dialogText").textContent = text;
  $("dialogIconWrap").className = `dialog-icon ${kind}`;
  $("dialogIcon").setAttribute("href", `#i-${KIND_ICONS[kind] || "info"}`);

  const box = $("dialogActions");
  box.innerHTML = "";
  actions.forEach(action => {
    const button = el("button", `btn ${action.danger ? "btn-danger" : action.primary ? "btn-primary" : "btn-soft"}`, action.label);
    button.type = "button";
    button.onclick = () => closeDialog(action.value);
    box.appendChild(button);
  });

  $("dialog").classList.remove("hidden");
  const primary = box.querySelector(".btn-primary, .btn-danger") || box.querySelector("button");
  primary.focus();

  return new Promise(resolve => { dialogResolve = resolve; });
}

function closeDialog(value) {
  if (!dialogResolve) return;
  $("dialog").classList.add("hidden");
  const resolve = dialogResolve;
  dialogResolve = null;
  if (dialogReturnFocus && document.contains(dialogReturnFocus)) dialogReturnFocus.focus();
  resolve(value);
}

function isDialogOpen() {
  return dialogResolve !== null;
}

/* Pergunta sim/não. Devolve true ou false. */
async function confirmDialog(title, text, confirmLabel, { danger = false } = {}) {
  const answer = await showDialog({
    title,
    text,
    kind: danger ? "warn" : "info",
    actions: [
      { label: "Cancelar", value: false },
      { label: confirmLabel, value: true, primary: !danger, danger }
    ]
  });
  return answer === true;
}

function setupDialog() {
  // Clicar fora do cartão fecha.
  $("dialog").addEventListener("click", event => {
    if (event.target.id === "dialog") closeDialog(null);
  });
}
