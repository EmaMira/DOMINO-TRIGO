/* Classificação dos jogadores. */

/* Jogadores que entraram, ordenados por pontos, depois peças restantes, depois erros. */
function getSortedRanking(players) {
  return players
    .map((p, index) => ({
      ...p,
      slot: index,
      score: p.score || 0,
      hits: p.hits || 0,
      errors: p.errors || 0,
      remaining: (p.hand || []).length
    }))
    .filter(p => p.joined)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.remaining !== b.remaining) return a.remaining - b.remaining;
      return a.errors - b.errors;
    });
}

/* Selo da posição (0 = primeiro lugar): ouro, prata e bronze para os três primeiros. */
function rankBadge(pos) {
  return el("span", `rank-pos${pos < 3 ? ` p${pos + 1}` : ""}`, `${pos + 1}º`);
}
