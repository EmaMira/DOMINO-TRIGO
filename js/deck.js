/* Peças do dominó.
   Cada lado tem um rótulo (o que aparece na peça) e uma chave (o valor).
   Dois lados se encaixam quando as chaves são iguais.

   Todo baralho forma uma corrente fechada: a peça inicial tem as duas
   metades com o mesmo valor, e cada valor aparece em exatamente duas
   outras peças. Assim sempre existe um jeito de usar todas as peças. */

/* Baralho completo: mistura ângulos, valores e identidades. */
const FULL_DECK = [
  { leftLabel: "csc(x)",        leftKey: "csc",    rightLabel: "1/sen(x)",      rightKey: "csc" },
  { leftLabel: "1/sen(x)",      leftKey: "csc",    rightLabel: "π/6 rad",       rightKey: "30deg" },
  { leftLabel: "30°",           leftKey: "30deg",  rightLabel: "sen(30°)",      rightKey: "1/2" },
  { leftLabel: "1/2",           leftKey: "1/2",    rightLabel: "cos(30°)",      rightKey: "r3/2" },
  { leftLabel: "√3/2",          leftKey: "r3/2",   rightLabel: "tg(30°)",       rightKey: "r3/3" },
  { leftLabel: "√3/3",          leftKey: "r3/3",   rightLabel: "sen²x + cos²x", rightKey: "1" },
  { leftLabel: "1",             leftKey: "1",      rightLabel: "cos(180°)",     rightKey: "-1" },
  { leftLabel: "-1",            leftKey: "-1",     rightLabel: "sen(180°)",     rightKey: "0" },
  { leftLabel: "0",             leftKey: "0",      rightLabel: "π/4 rad",       rightKey: "45deg" },
  { leftLabel: "45°",           leftKey: "45deg",  rightLabel: "cos(45°)",      rightKey: "r2/2" },
  { leftLabel: "√2/2",          leftKey: "r2/2",   rightLabel: "cos(135°)",     rightKey: "-r2/2" },
  { leftLabel: "-√2/2",         leftKey: "-r2/2",  rightLabel: "2π/3 rad",      rightKey: "120deg" },
  { leftLabel: "120°",          leftKey: "120deg", rightLabel: "cos(120°)",     rightKey: "-1/2" },
  { leftLabel: "-1/2",          leftKey: "-1/2",   rightLabel: "sen(240°)",     rightKey: "-r3/2" },
  { leftLabel: "-√3/2",         leftKey: "-r3/2",  rightLabel: "tg(150°)",      rightKey: "-r3/3" },
  { leftLabel: "-√3/3",         leftKey: "-r3/3",  rightLabel: "tg(60°)",       rightKey: "r3" },
  { leftLabel: "√3",            leftKey: "r3",     rightLabel: "tg(120°)",      rightKey: "-r3" },
  { leftLabel: "-√3",           leftKey: "-r3",    rightLabel: "3π/2 rad",      rightKey: "270deg" },
  { leftLabel: "270°",          leftKey: "270deg", rightLabel: "2·sen(90°)",    rightKey: "2" },
  { leftLabel: "2",             leftKey: "2",      rightLabel: "sen270°-cos0°", rightKey: "-2" },
  { leftLabel: "-2",            leftKey: "-2",     rightLabel: "5π/6 rad",      rightKey: "150deg" },
  { leftLabel: "150°",          leftKey: "150deg", rightLabel: "5π/4 rad",      rightKey: "225deg" },
  { leftLabel: "225°",          leftKey: "225deg", rightLabel: "5π/3 rad",      rightKey: "300deg" },
  { leftLabel: "300°",          leftKey: "300deg", rightLabel: "11π/6 rad",     rightKey: "330deg" },
  { leftLabel: "330°",          leftKey: "330deg", rightLabel: "sen(x)/cos(x)", rightKey: "tg" },
  { leftLabel: "tg(x)",         leftKey: "tg",     rightLabel: "cos(x)/sen(x)", rightKey: "cotg" },
  { leftLabel: "cotg(x)",       leftKey: "cotg",   rightLabel: "1 + tg²(x)",    rightKey: "sec2" },
  { leftLabel: "sec²(x)",       leftKey: "sec2",   rightLabel: "1/sen(x)",      rightKey: "csc" }
];

/* Monta um baralho a partir de uma corrente de valores.
   Cada elo é [chave, rótulo do valor, outra forma de escrever o mesmo valor].
   A peça i junta o valor do elo i com a outra forma do elo seguinte,
   e a última peça volta ao primeiro elo. A peça inicial junta as duas
   formas do primeiro elo. */
function buildDeck(chain) {
  const link = ([key, value, expr]) => ({ key, value, expr });
  const links = chain.map(link);
  const [first] = links;
  const tiles = [{ leftLabel: first.value, leftKey: first.key, rightLabel: first.expr, rightKey: first.key }];
  links.forEach((current, i) => {
    const next = links[(i + 1) % links.length];
    tiles.push({ leftLabel: current.value, leftKey: current.key, rightLabel: next.expr, rightKey: next.key });
  });
  return tiles;
}

/* Graus e radianos: toda peça tem um ângulo em graus e outro em radianos. */
const ANGLES_CHAIN = [
  ["180deg", "180°", "π rad"],
  ["30deg",  "30°",  "π/6 rad"],
  ["135deg", "135°", "3π/4 rad"],
  ["60deg",  "60°",  "π/3 rad"],
  ["225deg", "225°", "5π/4 rad"],
  ["90deg",  "90°",  "π/2 rad"],
  ["300deg", "300°", "5π/3 rad"],
  ["15deg",  "15°",  "π/12 rad"],
  ["240deg", "240°", "4π/3 rad"],
  ["45deg",  "45°",  "π/4 rad"],
  ["330deg", "330°", "11π/6 rad"],
  ["120deg", "120°", "2π/3 rad"],
  ["72deg",  "72°",  "2π/5 rad"],
  ["270deg", "270°", "3π/2 rad"],
  ["150deg", "150°", "5π/6 rad"],
  ["36deg",  "36°",  "π/5 rad"],
  ["315deg", "315°", "7π/4 rad"],
  ["210deg", "210°", "7π/6 rad"],
  ["75deg",  "75°",  "5π/12 rad"],
  ["360deg", "360°", "2π rad"],
  ["18deg",  "18°",  "π/10 rad"]
];

/* Valores notáveis: seno, cosseno, tangente, secante e cossecante
   dos ângulos notáveis, em todos os quadrantes. */
const VALUES_CHAIN = [
  ["1",       "1",      "sen(90°)"],
  ["-1/2",    "-1/2",   "sen(210°)"],
  ["r3",      "√3",     "tg(60°)"],
  ["-r2/2",   "-√2/2",  "cos(135°)"],
  ["2",       "2",      "sec(60°)"],
  ["0",       "0",      "cos(90°)"],
  ["-r3/3",   "-√3/3",  "tg(150°)"],
  ["r3/2",    "√3/2",   "sen(60°)"],
  ["-2",      "-2",     "csc(210°)"],
  ["r2/2",    "√2/2",   "sen(45°)"],
  ["2r3/3",   "2√3/3",  "sec(30°)"],
  ["-1",      "-1",     "cos(180°)"],
  ["r3/3",    "√3/3",   "tg(30°)"],
  ["-r3/2",   "-√3/2",  "cos(150°)"],
  ["r2",      "√2",     "csc(45°)"],
  ["1/2",     "1/2",    "cos(60°)"],
  ["-r3",     "-√3",    "tg(120°)"],
  ["-2r3/3",  "-2√3/3", "csc(240°)"],
  ["-r2",     "-√2",    "sec(135°)"]
];

/* Identidades: relações que valem para qualquer x. */
const IDENTITIES_CHAIN = [
  ["1",      "1",        "sen²x + cos²x"],
  ["sen2x",  "sen(2x)",  "2·sen(x)·cos(x)"],
  ["cosx",   "cos(x)",   "sen(90° - x)"],
  ["tg2",    "tg²(x)",   "sec²(x) - 1"],
  ["-senx",  "-sen(x)",  "sen(-x)"],
  ["csc",    "csc(x)",   "1/sen(x)"],
  ["cos2x",  "cos(2x)",  "cos²(x) - sen²(x)"],
  ["sec2",   "sec²(x)",  "1 + tg²(x)"],
  ["-tg",    "-tg(x)",   "tg(-x)"],
  ["sen2",   "sen²(x)",  "1 - cos²(x)"],
  ["cotg",   "cotg(x)",  "cos(x)/sen(x)"],
  ["2sen2",  "2sen²(x)", "1 - cos(2x)"],
  ["sec",    "sec(x)",   "1/cos(x)"],
  ["-cosx",  "-cos(x)",  "cos(180° - x)"],
  ["cotg2",  "cotg²(x)", "csc²(x) - 1"],
  ["tg",     "tg(x)",    "sen(x)/cos(x)"],
  ["cos2",   "cos²(x)",  "1 - sen²(x)"],
  ["senx",   "sen(x)",   "cos(90° - x)"],
  ["csc2",   "csc²(x)",  "1 + cotg²(x)"]
];

/* Assuntos que dá para escolher, na ordem do menu. */
const DECKS = {
  angulos:     { name: "Graus e radianos", short: "Ângulos",     desc: "Converta ângulos entre graus e radianos",       tiles: buildDeck(ANGLES_CHAIN) },
  valores:     { name: "Valores notáveis", short: "Valores",     desc: "Seno, cosseno, tangente, secante e cossecante", tiles: buildDeck(VALUES_CHAIN) },
  identidades: { name: "Identidades",      short: "Identidades", desc: "Relações que valem para qualquer x",            tiles: buildDeck(IDENTITIES_CHAIN) },
  completo:    { name: "Completo",         short: "Completo",    desc: "Mistura de tudo, para revisar",                 tiles: FULL_DECK }
};

const DEFAULT_DECK = "completo";

function isDeckId(id) {
  return Object.prototype.hasOwnProperty.call(DECKS, id);
}

/* Baralho pelo código; um código desconhecido cai no completo. */
function getDeck(id) {
  return DECKS[isDeckId(id) ? id : DEFAULT_DECK];
}
