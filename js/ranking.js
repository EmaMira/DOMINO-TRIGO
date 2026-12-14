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

/* Medalha da posição (0 = primeiro lugar). */
function medalFor(pos, withNumber = false) {
  const medals = ["🥇", "🥈", "🥉"];
  if (pos > 2) return `${pos + 1}º`;
  return withNumber ? `${medals[pos]} ${pos + 1}º` : medals[pos];
}
