/* Word Trails: connect letters to find the theme words. Every letter gets used. */
window.Trails = (function () {
  'use strict';
  const W = 6, H = 8;
  const near = (a, b) => a !== b && Math.abs(a % W - b % W) <= 1 && Math.abs((a / W | 0) - (b / W | 0)) <= 1;
  const fresh = (free) => ({ found: [], extra: [], credit: 0, free: free || 0, hints: 0, ring: null, ms: 0, done: false, ok: false });

  /* o: {el, item: board, st, need: extra words for a hint, color, save(), end(), say(), turn(n)} */
  function play(o) {
    const B = o.item, st = o.st, total = B.w.length;
    o.el.innerHTML = `<div class="stage"><div class="turn" hidden></div><div class="t-top"><div class="t-theme"><h2></h2><p></p></div><div class="t-word"></div></div>
      <div class="t-hold"><div class="t-board"><svg viewBox="0 0 60 80" aria-hidden="true"></svg>${[...B.g].map((c, i) => `<button data-i="${i}" style="--i:${i}" aria-label="${c}, row ${(i / W | 0) + 1}, column ${i % W + 1}">${c}</button>`).join('')}</div></div>
      <div class="t-foot"><span class="pips"></span><button class="btn line" data-a="clear">Clear</button><button class="btn" data-a="enter">Enter</button></div></div>`;
    const $ = s => o.el.querySelector(s), board = $('.t-board'), svg = board.querySelector('svg'), cells = [...board.querySelectorAll('button')], word = $('.t-word'), turnEl = $('.turn');
    $('.t-theme h2').textContent = B.t;
    let path = [], drag = false, moved = false, popT = 0;

    function size() {
      const r = $('.t-hold').getBoundingClientRect(); if (!r.height) return;
      const s = Math.min(r.width / W, r.height / H, 66); board.style.setProperty('--bw', s * W + 'px'); board.style.setProperty('--bh', s * H + 'px');
    }
    const line = (p, stroke, extra) => `<path d="M${p.map(k => `${k % W * 10 + 5} ${(k / W | 0) * 10 + 5}`).join('L')}${p.length === 1 ? 'h.01' : ''}" style="stroke:${stroke}" ${extra || ''}/>`;
    const tint = f => f.i === 0 ? 'var(--gold)' : f.by ? `var(--${f.by})` : o.color;
    function draw() {
      const who = !st.done && o.turn(st.found.length);
      turnEl.hidden = !who; if (who) { turnEl.dataset.c = who; turnEl.textContent = (who === 'iris' ? 'Iris' : 'George') + "'s turn"; }
      const cls = {}; let h = '';
      st.found.forEach(f => { h += line(B.w[f.i][1], tint(f)); B.w[f.i][1].forEach(k => cls[k] = f.i === 0 ? 'au' : 'lit'); });
      if (st.done && !st.ok) B.w.forEach((w, i) => { if (!st.found.some(f => f.i === i)) { h += line(w[1], 'var(--miss)'); w[1].forEach(k => cls[k] = 'lit'); } });
      if (path.length) { h += line(path, 'var(--right)'); path.forEach(k => cls[k] = 'lit'); }
      svg.innerHTML = h;
      const ring = st.ring && !st.done ? B.w[st.ring.i][1] : [];
      cells.forEach((b, k) => { const n = ring.indexOf(k); b.className = (cls[k] || '') + (n >= 0 ? ' ring' : ''); if (n >= 0 && st.ring.order) b.dataset.n = n + 1; else delete b.dataset.n; b.setAttribute('aria-pressed', path.includes(k)); });
      const left = total - st.found.length;
      $('.t-theme p').textContent = st.done ? '' : B.p ? `${st.found.length} of ${total} found: ${B.p} Pokémon, ${total - 1 - B.p} science, 1 golden` : `${st.found.length} of ${total} words found`;
      if (!popT) word.innerHTML = path.length ? path.map(k => B.g[k]).join('') : st.done ? '' : `<small>${left === total ? 'Drag or tap letters that touch' : ''}</small>`;
      $('.pips').innerHTML = st.done ? '' : Array.from({ length: o.need }, (_, i) => `<i class="${i < st.credit ? 'on' : ''}"></i>`).join('');
      $('.pips').title = `${st.credit} of ${o.need} extra words toward a hint`;
      $('.t-foot').style.visibility = st.done ? 'hidden' : '';
      $('[data-a=clear]').disabled = !path.length; $('[data-a=enter]').disabled = path.length < 4;
      o.hint(st.done ? 0 : st.free);
    }
    function pop(t) { clearTimeout(popT); word.innerHTML = '<small></small>'; word.firstChild.textContent = t; o.say(t); popT = setTimeout(() => { popT = 0; draw(); }, 2000); }
    function submit() {
      const p = path, w = p.map(k => B.g[k]).join(''); path = [];
      if (w.length < 4) { draw(); return pop('Words need 4 letters or more'); }
      const same = (a, b) => a.length === b.length && a.every(k => b.includes(k));
      const i = B.w.findIndex(x => x[0] === w && same(x[1], p));
      if (i >= 0) {
        st.found.push({ i, by: o.turn(st.found.length) || undefined }); if (st.ring && st.ring.i === i) st.ring = null;
        if (st.found.length === total) { st.done = st.ok = true; o.save(); draw(); board.classList.add('done-pop'); o.say('All words found'); return setTimeout(o.end, 1100); }
        o.save(); draw(); return pop(i === 0 ? `The golden trail: ${w}` : `${w} fits the theme`);
      }
      if (st.extra.includes(w)) { draw(); return pop(`You already found ${w}`); }
      if (window.Guess.isWord(w)) {
        st.extra.push(w); st.credit++;
        if (st.credit >= o.need) { st.credit = 0; st.free++; o.save(); draw(); return pop(`${w} is an extra word. You earned a hint`); }
        o.save(); draw(); const n = o.need - st.credit; return pop(`Extra word. ${n} more for a hint`);
      }
      draw(); pop(`${w} is not in the word list`);
    }
    const taken = k => st.found.some(f => B.w[f.i][1].includes(k));
    function add(k) { // returns true if the path changed
      if (taken(k)) return false; const n = path.length, at = path.indexOf(k);
      if (at >= 0) { if (at === n - 1) return false; path = path.slice(0, at + 1); return true; }
      if (n && !near(path[n - 1], k)) return false;
      path.push(k); return true;
    }
    function at(e, tight) { // which letter is under the finger; tighter while dragging so diagonals work
      const r = board.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, c = Math.floor(x), q = Math.floor(y);
      if (c < 0 || q < 0 || c >= W || q >= H) return -1;
      return Math.hypot(x - c - .5, y - q - .5) > (tight ? .4 : .75) ? -1 : q * W + c;
    }
    function tap(k) {
      if (taken(k)) return; clearTimeout(popT); popT = 0;
      if (path.length && path[path.length - 1] === k) { if (path.length > 3) return submit(); if (path.length === 1) path = []; else path.pop(); }
      else if (!add(k)) path = [k];
      draw();
    }
    board.addEventListener('pointerdown', e => {
      if (st.done || e.button) return; const k = at(e); if (k < 0) return; e.preventDefault();
      try { board.setPointerCapture(e.pointerId); } catch (_) {}
      drag = k; moved = false;
    });
    board.addEventListener('pointermove', e => {
      if (drag === false || st.done) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; let ch = false;
      (evs.length ? evs : [e]).forEach(v => { const k = at(v, true); if (k < 0) return; if (!moved) { if (k === drag || taken(drag)) return; moved = true; clearTimeout(popT); popT = 0; if (!(path.length && path[path.length - 1] === drag)) { if (!(path.length && near(path[path.length - 1], drag) && !path.includes(drag))) path = []; if (!path.includes(drag)) path.push(drag); } ch = true; } if (add(k)) ch = true; });
      if (ch) draw();
    });
    const up = e => { if (drag === false) return; const k = drag; drag = false; if (e.type === 'pointercancel') { if (moved) { path = []; draw(); } return; } if (moved) submit(); else tap(k); };
    board.addEventListener('pointerup', up); board.addEventListener('pointercancel', up);
    ['touchstart', 'touchmove'].forEach(t => board.addEventListener(t, e => e.preventDefault(), { passive: false })); // no scrolling, zooming or flinging from the board
    board.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail && !st.done) tap(+b.dataset.i); }); // keyboard
    o.el.querySelector('.t-foot').addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'clear') { path = []; draw(); } if (a === 'enter') submit(); });
    const ro = new ResizeObserver(size); draw(); size(); ro.observe($('.t-hold'));
    return {
      hint() { // circle a word's letters; a second hint on the same word numbers them
        if (st.done || !st.free) return pop(`Find ${o.need - st.credit} extra word${o.need - st.credit > 1 ? 's' : ''} to earn a hint`);
        if (st.ring && st.ring.order) return pop('Follow the numbers to finish this one');
        st.free--; st.hints++;
        if (st.ring) st.ring.order = true;
        else { const open = B.w.map((_, i) => i).filter(i => !st.found.some(f => f.i === i)); const words = open.filter(i => i > 0); st.ring = { i: (words.length ? words : open)[0] }; }
        path = []; clearTimeout(popT); popT = 0; o.save(); draw(); o.say(`Hint: letters ${[...B.w[st.ring.i][1]].map(k => B.g[k]).sort().join(' ')}`);
      },
      giveUp() { st.done = true; st.ok = false; path = []; st.ring = null; o.save(); draw(); setTimeout(o.end, 900); },
      stop() { clearTimeout(popT); ro.disconnect(); }
    };
  }
  const points = st => st.ok ? Math.max(1, 6 - st.hints) : 0;
  return { play, fresh, points };
})();
