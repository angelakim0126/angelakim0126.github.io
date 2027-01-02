/* Word Guess: six tries to find the word. */
window.Guess = (function () {
  'use strict';
  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', '+ZXCVBNM-'], MAX = 6, sets = {};
  function isWord(w) { // dict.js keeps each length as one long string
    const n = w.length;
    if (!sets[n]) { const s = window.FG_DICT[n] || '', set = new Set(); for (let i = 0; i < s.length; i += n) set.add(s.slice(i, i + n)); sets[n] = set; }
    return sets[n].has(w.toLowerCase());
  }
  function marks(guess, word) {
    const out = Array(word.length).fill('miss'), left = {};
    [...word].forEach((c, i) => { if (guess[i] === c) out[i] = 'right'; else left[c] = (left[c] || 0) + 1; });
    [...guess].forEach((c, i) => { if (out[i] !== 'right' && left[c] > 0) { out[i] = 'near'; left[c]--; } });
    return out;
  }
  const fresh = () => ({ rows: [], cur: '', hints: 0, show: null, ms: 0, done: false, ok: false });

  /* o: {el, item:[word, clue, tag], st, save(), end(), say(), turn(n) -> 'iris' | 'george' | null} */
  function play(o) {
    const [word, clue, tag] = o.item, st = o.st, L = word.length;
    o.el.innerHTML = '<div class="stage"><div class="turn" hidden></div><div class="g-board"></div><p class="note"></p><div class="keys"></div></div>';
    const $ = s => o.el.querySelector(s), board = $('.g-board'), note = $('.note'), keys = $('.keys'), turnEl = $('.turn');
    let popT, flipRow = -1;

    keys.innerHTML = ROWS.map(r => '<div>' + [...r].map(k => k === '+' ? '<button class="key wide" data-k="Enter">Enter</button>' : k === '-' ? '<button class="key wide" data-k="Backspace" aria-label="Delete letter">Del</button>' : `<button class="key" data-k="${k}">${k}</button>`).join('') + '</div>').join('');

    function size() {
      const r = board.getBoundingClientRect(); if (!r.height) return;
      const gap = L > 6 ? 4 : 5, s = Math.floor(Math.min((r.width - 26 - gap * (L - 1)) / L, (r.height - 4 - gap * (MAX - 1)) / MAX, 66));
      board.style.setProperty('--s', s + 'px'); board.style.setProperty('--gap', gap + 'px');
    }
    function base() {
      if (st.done) return '';
      if (st.hints) return st.show == null ? clue : `${clue}${/[.?!]$/.test(clue) ? '' : '.'} Letter ${st.show + 1} is ${word[st.show]}.`;
      return tag ? `${tag}, ${L} letters` : `${L} letters`;
    }
    function draw() {
      const who = !st.done && o.turn(st.rows.length);
      turnEl.hidden = !who; if (who) { turnEl.dataset.c = who; turnEl.textContent = (who === 'iris' ? 'Iris' : 'George') + "'s turn"; }
      let h = '';
      for (let r = 0; r < MAX; r++) {
        const row = st.rows[r], m = row && marks(row.w, word), live = r === st.rows.length && !st.done;
        h += `<div class="g-row${r === flipRow ? ' flip' : ''}"${live ? ' data-live' : ''}>` + (row && row.by ? `<i data-c="${row.by}"></i>` : '');
        for (let c = 0; c < L; c++) {
          const ch = row ? row.w[c] : live ? st.cur[c] || '' : '', ghost = live && !ch && st.show === c;
          const label = row ? `${ch}, ${{ right: 'right spot', near: 'in the word, wrong spot', miss: 'not in the word' }[m[c]]}` : ch || 'empty';
          h += `<div class="cell ${row ? m[c] : ch ? 'fill' : ghost ? 'ghost' : ''}" style="--i:${c}" role="img" aria-label="${label}">${ghost ? word[c] : ch}</div>`;
        }
        h += '</div>';
      }
      board.innerHTML = h; flipRow = -1;
      const best = {}, rank = { miss: 1, near: 2, right: 3 };
      st.rows.forEach(r => marks(r.w, word).forEach((m, i) => { const c = r.w[i]; if (!best[c] || rank[m] > rank[best[c]]) best[c] = m; }));
      keys.querySelectorAll('.key').forEach(k => { k.className = 'key' + (k.dataset.k.length > 1 ? ' wide' : '') + (best[k.dataset.k] ? ' ' + best[k.dataset.k] : ''); });
      if (!popT) { note.className = 'note'; note.textContent = base(); }
      o.hint(st.done ? 0 : 2 - st.hints);
    }
    function pop(t) { clearTimeout(popT); note.className = 'note pop'; note.textContent = t; o.say(t); popT = setTimeout(() => { popT = 0; note.className = 'note'; note.textContent = base(); }, 1900); }
    function shake(t) { pop(t); const r = board.querySelector('[data-live]'); if (r) { r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); } }
    function press(k) {
      if (st.done) return;
      if (k === 'Backspace') st.cur = st.cur.slice(0, -1);
      else if (k === 'Enter') {
        if (st.cur.length < L) return shake('Not enough letters');
        if (st.rows.some(r => r.w === st.cur)) return shake('You already tried that');
        if (!isWord(st.cur) && st.cur !== word) return shake('Not in the word list');
        const w = st.cur; flipRow = st.rows.length;
        st.rows.push({ w, by: o.turn(st.rows.length) || undefined }); st.cur = '';
        const m = marks(w, word); o.say([...w].map((c, i) => `${c} ${{ right: 'right spot', near: 'wrong spot', miss: 'no' }[m[i]]}`).join(', '));
        if (w === word || st.rows.length === MAX) { st.done = true; st.ok = w === word; o.save(); draw(); return setTimeout(o.end, 90 * L + 500); }
      } else if (/^[A-Z]$/.test(k) && st.cur.length < L) st.cur += k;
      else return;
      o.save(); draw();
    }
    const onKey = e => { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const k = e.key.length === 1 ? e.key.toUpperCase() : e.key; if (k === 'Enter' && e.target.closest && e.target.closest('button')) return; if (/^([A-Z]|Enter|Backspace)$/.test(k)) { e.preventDefault(); press(k); } };
    keys.addEventListener('click', e => { const b = e.target.closest('.key'); if (b) { press(b.dataset.k); if (e.detail) b.blur(); } });
    const ro = new ResizeObserver(size);
    document.addEventListener('keydown', onKey);
    draw(); size(); ro.observe(board);
    return {
      hint() { // first the clue, then one letter
        if (st.done || st.hints > 1) return;
        st.hints++;
        if (st.hints === 2) { const got = new Set(); st.rows.forEach(r => marks(r.w, word).forEach((m, i) => m === 'right' && got.add(i))); for (let i = 0; i < L; i++) if (!got.has(i)) { st.show = i; break; } }
        clearTimeout(popT); popT = 0; o.save(); draw(); o.say(base());
      },
      stop() { clearTimeout(popT); ro.disconnect(); document.removeEventListener('keydown', onKey); }
    };
  }
  const points = st => st.ok ? Math.max(1, 7 - st.rows.length - st.hints) : 0;
  return { play, fresh, points, isWord, marks };
})();
