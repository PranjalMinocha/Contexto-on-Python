(function (root) {
  'use strict';
  const dayNumber = (date = new Date()) => Math.floor(date.getTime() / 86400000);
  const normalize = word => word.trim().toLowerCase();
  const dailyIndex = (length, date) => ((dayNumber(date) % length) + length) % length;
  function nextHint(puzzle, guesses) {
    const seen = new Set(guesses.map(g => g.index));
    const best = Math.min(...guesses.map(g => puzzle.ranks[g.index]), puzzle.ranks.length);
    const target = Math.max(1, Math.floor(best / 2));
    let candidate = -1;
    puzzle.ranks.forEach((rank, index) => {
      if (!seen.has(index) && rank <= target && (candidate < 0 || rank > puzzle.ranks[candidate])) candidate = index;
    });
    return candidate;
  }
  const api = { dayNumber, normalize, dailyIndex, nextHint };
  if (typeof module !== 'undefined') module.exports = api;
  else root.ContextoGame = api;
})(typeof window === 'undefined' ? globalThis : window);
