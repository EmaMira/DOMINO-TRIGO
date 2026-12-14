/* Ícones desenhados (definidos no topo do index.html). */

/* Cria o elemento <svg> de um ícone. */
function iconEl(name, className = "") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", `icon ${className}`.trim());
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#i-${name}`);
  svg.appendChild(use);
  return svg;
}

/* Ícone de cada tipo de aviso. */
const KIND_ICONS = {
  info: "info",
  success: "check",
  error: "x",
  warn: "alert",
  danger: "alert"
};

/* Cria um elemento com classe e texto (o texto nunca vira HTML). */
function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== "") node.textContent = text;
  return node;
}
