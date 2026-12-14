'use strict';
const $ = id => document.getElementById(id);
if (!window.PUZZLE_DATA || !window.ContextoGame) {
  $('message').textContent = 'Game files could not load. Refresh to try again.';
  $('guess').disabled = true;
} else {
  const { words, puzzles, version } = window.PUZZLE_DATA;
  const { normalize, dailyIndex, dayNumber, nextHint } = window.ContextoGame;
  const dictionary = new Map(words.map((w, i) => [w, i]));
  let mode = 'daily', index = dailyIndex(puzzles.length), activeDay = dayNumber(), state;
  let storageAvailable = true;
  const key = () => `contexto-v${version}-${mode}-${mode === 'daily' ? activeDay : index}`;
  function load() {
    state = { guesses: [], revealed: false };
    try {
      const saved = JSON.parse(localStorage.getItem(key()));
      if (saved && Array.isArray(saved.guesses)) {
        const seen = new Set();
        state.guesses = saved.guesses.filter(g => g && Number.isInteger(g.index) && g.index >= 0 && g.index < words.length && !seen.has(g.index) && seen.add(g.index)).map(g => ({ index: g.index, hint: Boolean(g.hint) }));
        state.revealed = saved.revealed === true;
      }
    } catch { storageAvailable = false; }
    $('guess').value = '';
    $('message').textContent = 'Start anywhere. Try “water”, “music” or “home”.';
    render();
  }
  function save() { try { localStorage.setItem(key(), JSON.stringify(state)); } catch { storageAvailable = false; } }
  const won = () => state.guesses.some(g => puzzles[index].ranks[g.index] === 1);
  function render() {
    const puzzle = puzzles[index], finished = won() || state.revealed;
    $('daily').setAttribute('aria-pressed', mode === 'daily');
    $('practice').setAttribute('aria-pressed', mode === 'practice');
    $('puzzle-label').textContent = mode === 'daily' ? new Date(activeDay * 86400000).toISOString().slice(0, 10) + ' · UTC' : `PUZZLE ${index + 1} / ${puzzles.length}`;
    $('count').textContent = state.guesses.length;
    $('best').textContent = state.guesses.length ? '#' + Math.min(...state.guesses.map(g => puzzle.ranks[g.index])) : '—';
    $('history').replaceChildren();
    [...state.guesses].sort((a,b) => puzzle.ranks[a.index] - puzzle.ranks[b.index]).forEach(g => {
      const rank = puzzle.ranks[g.index], li = document.createElement('li');
      li.className = rank <= 100 ? 'hot' : rank <= 1000 ? 'warm' : 'cold';
      li.style.setProperty('--fill', `${Math.max(4, 100 * (1 - Math.log(rank) / Math.log(words.length)))}%`);
      const word = document.createElement('span'); word.textContent = words[g.index] + (g.hint ? ' · hint' : '');
      const number = document.createElement('strong'); number.textContent = '#' + rank.toLocaleString();
      li.append(word, number); $('history').append(li);
    });
    $('empty').hidden = state.guesses.length > 0;
    $('guess').disabled = finished;
    $('guess-form').querySelector('button').disabled = finished;
    $('hint').disabled = finished; $('reveal').disabled = finished;
    $('next').hidden = mode !== 'practice'; $('share').hidden = !finished;
    if (won()) $('message').textContent = `You found it: ${puzzle.id}! ${state.guesses.length} guesses, ${state.guesses.filter(g => g.hint).length} hints. Beautiful connection.`;
    else if (state.revealed) $('message').textContent = `The word was “${puzzle.id}”. Try another puzzle in Practice.`;
    if (!storageAvailable) document.querySelector('.note').textContent = 'Browser storage is unavailable. Progress will last for this visit only.';
  }
  function refreshDay() {
    if (mode === 'daily' && activeDay !== dayNumber()) { activeDay = dayNumber(); index = dailyIndex(puzzles.length); load(); return true; }
    return false;
  }
  function addGuess(i, hint = false) {
    if (won() || state.revealed) return;
    if (state.guesses.some(g => g.index === i)) { $('message').textContent = 'You already tried that connection.'; return; }
    state.guesses.push({ index: i, hint }); save(); render();
    if (!won()) $('message').textContent = `${words[i]} is ranked #${puzzles[index].ranks[i].toLocaleString()}. ${hint ? 'Hint added.' : 'Keep exploring.'}`;
  }
  $('guess-form').addEventListener('submit', event => {
    event.preventDefault(); if (refreshDay()) return;
    const word = normalize($('guess').value);
    if (!dictionary.has(word)) { $('message').textContent = 'That word isn’t in this dictionary. Try another single word.'; return; }
    addGuess(dictionary.get(word)); $('guess').value = ''; $('guess').focus();
  });
  $('hint').onclick = () => { if (refreshDay()) return; const i = nextHint(puzzles[index], state.guesses); if (i >= 0) addGuess(i, true); };
  $('reveal').onclick = () => { if (refreshDay()) return; if (confirm('Reveal the word and finish this puzzle?')) { state.revealed = true; save(); render(); } };
  $('daily').onclick = () => { mode = 'daily'; activeDay = dayNumber(); index = dailyIndex(puzzles.length); load(); };
  $('practice').onclick = () => { mode = 'practice'; index = (dailyIndex(puzzles.length) + 1) % puzzles.length; load(); };
  $('next').onclick = () => { index = (index + 1) % puzzles.length; load(); };
  $('help').onclick = () => $('instructions').showModal();
  $('close-help').onclick = () => $('instructions').close();
  $('share').onclick = async () => {
    const result = `Contexto · ${$('puzzle-label').textContent}\n${won() ? 'Solved' : 'Revealed'} · ${state.guesses.length} guesses · ${state.guesses.filter(g => g.hint).length} hints\n${location.href}`;
    try { await navigator.clipboard.writeText(result); $('message').textContent = 'Result copied. Share your connections!'; }
    catch { $('message').textContent = result; }
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDay(); });
  load();
}
