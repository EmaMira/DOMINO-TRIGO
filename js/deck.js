/* Peças do dominó.
   Cada lado tem um rótulo (o que aparece na peça) e uma chave (o valor).
   Dois lados se encaixam quando as chaves são iguais. */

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
