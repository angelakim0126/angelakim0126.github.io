/* Family Game Hub: screens, daily puzzles, races and saving. */
(function () {
  'use strict';
  /* ---- Mom's dials ---- */
  const BONUS_PER_DAY = { iris: 3, george: 3, team: 2 }; // extra puzzles after the daily one
  const RACES_PER_DAY = 3;
  const DAY_ONE = new Date(2027, 0, 1);

  const NAME = { iris: 'Iris', george: 'George', team: 'Team' };
  const GAME = { guess: 'Word Guess', trails: 'Word Trails' };
  const TOPIC = { every: 'Everyday words', poke: 'Pokémon', sci: 'Science Olympiad', mash: 'Pokémon + science' };
  const SLOTS = { iris: ['every', 'poke'], george: ['every', 'sci'] };
  const TEAM = [['guess', 'every'], ['guess', 'mash'], ['trails', 'mash']];
  const COLOR = { iris: 'var(--iris)', george: 'var(--george)', team: 'var(--right)' };
  const ENGINE = { guess: window.Guess, trails: window.Trails }, DATA = { guess: window.FG_WORDS, trails: window.FG_BOARDS };
  const app = document.getElementById('app'), sheet = document.getElementById('sheet'), live = document.getElementById('say');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const other = w => w === 'iris' ? 'george' : 'iris';
  const say = t => { live.textContent = ''; live.textContent = t; };
  const ICON = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    help: '<svg viewBox="0 0 24 24"><path d="M8.5 9a3.6 3.6 0 1 1 5 3.3c-1 .5-1.5 1.1-1.5 2.4M12 18.6v.1"/></svg>'
  };

  /* ---- saving (in this browser only) ---- */
  const KEY = 'familyHub.v1';
  const S = Object.assign({ log: {}, used: {}, seen: {}, streak: {}, wins: { iris: 0, george: 0, tie: 0 }, save: {}, race: null, now: null, next: 'iris', helped: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } })());
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const today = () => { const d = new Date(); return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) - new Date(DAY_ONE.getFullYear(), DAY_ONE.getMonth(), DAY_ONE.getDate(), 12)) / 864e5); };
  let day = today();
  function newDay() { // forget old puzzles so the save stays small
    Object.keys(S.log).forEach(k => { if (+k.split('|')[0] < day - 1) delete S.log[k]; });
    Object.keys(S.used).forEach(k => { if (+k.split('|')[0] !== day) delete S.used[k]; });
    Object.keys(S.save).forEach(k => { if (k[0] === 'd' && +k.split('|')[1] < day) delete S.save[k]; });
    store();
  }
  newDay();

  /* ---- which puzzle ---- */
  const mod = (a, n) => ((a % n) + n) % n;
  const pile = (who, game, topic) => DATA[game][who + '.' + topic];
  const dailyKey = (who, game, topic) => `d|${day}|${who}|${game}|${topic}`;
  const logKey = (who, game, topic) => `${day}|${who}|${game}|${topic}`;
  const usedKey = who => `${day}|${who}`;
  const bonusLeft = who => BONUS_PER_DAY[who] - (S.used[usedKey(who)] || 0);
  const racesLeft = () => RACES_PER_DAY - (S.used[usedKey('race')] || 0);
  const use = who => { S.used[usedKey(who)] = (S.used[usedKey(who)] || 0) + 1; };
  function nextBonus(who, game, topic) { // one not played on this phone yet; then start over
    const n = pile(who, game, topic).bonus.length, k = `${who}|${game}|${topic}`; let seen = S.seen[k] || [];
    if (seen.length >= n) seen = [];
    let i = 0; while (seen.includes(i)) i++;
    S.seen[k] = [...seen, i]; return i;
  }
  const bonusOpen = key => S.save[key] && !S.save[key].over; // started and not finished
  const streakOf = who => { const s = S.streak[who]; return s && s.day >= day - 1 ? s.n : 0; };
  function bumpStreak(who) { const s = S.streak[who]; if (s && s.day === day) return; S.streak[who] = { day, n: s && s.day === day - 1 ? s.n + 1 : 1 }; }

  /* ---- moving between screens (the phone's back button works too) ---- */
  let game = null, tick = 0;
  const go = h => { if (location.hash === '#' + h) render(); else location.hash = h; };
  const swap = h => { history.replaceState(null, '', '#' + h); render(); };
  addEventListener('hashchange', render);
  function render() {
    if (game) { game.stop(); game = null; } clearInterval(tick);
    if (sheet.open) sheet.close();
    const h = location.hash.slice(1); app.className = 'paper'; app.removeAttribute('data-c');
    if (h === 'iris' || h === 'george') person(h);
    else if (h === 'together') together();
    else if (h === 'race') race();
    else if (h === 'play' && S.now) playing();
    else home();
    scrollTo(0, 0);
  }
  addEventListener('visibilitychange', () => { if (!document.hidden && today() !== day) { day = today(); newDay(); if (location.hash !== '#play') render(); } });
  const bar = (title, sub, right) => `<div class="bar"><button class="ib" data-go="back" aria-label="Back">${ICON.back}</button><h1>${title}${sub ? `<small>${sub}</small>` : ''}</h1>${right || ''}</div>`;
  let backTo = '';
  app.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; if (b.dataset.go === 'back') swap(backTo); else go(b.dataset.go); });

  /* ---- home ---- */
  function home() {
    const rows = ['FAMILY', 'GAMETO', 'HUBRSE'], on = [6, 4, 3], col = ['var(--iris)', 'var(--george)', 'var(--right)'];
    const count = who => SLOTS[who].flatMap(t => ['guess', 'trails'].map(g => S.log[logKey(who, g, t)])).filter(Boolean).length;
    const line = who => { const n = count(who); return n === 4 ? 'All done for today' : n ? `${n} of 4 done today` : '4 new puzzles today'; };
    const t = TEAM.filter(([g, k]) => S.log[logKey('team', g, k)]).length;
    app.innerHTML = `<div class="cloth"></div>
      <h1 class="title" aria-label="Family Game Hub">${rows.map((r, y) => `<i style="--r:${y + 1};--n:${on[y]};--b:${col[y]}"></i>` + [...r].map((c, x) => `<span aria-hidden="true" class="${x < on[y] ? 'on' : ''}" style="--r:${y + 1};--k:${x + 1}${y ? '' : ';--t:var(--on-iris)'}">${c}</span>`).join('')).join('')}</h1>
      <h2 class="ask">Who is playing?</h2>
      ${['iris', 'george'].map(w => `<button class="crayon" data-c="${w}" data-go="${w}"><span class="wrap"><b>${NAME[w]}</b><small>${line(w)}</small></span><span class="tip"></span></button>`).join('')}
      <button class="crayon both" data-go="together"><span class="wrap"><b>Together</b><small>${S.race ? 'A race is waiting' : t === 3 ? 'Race each other' : 'Race, or team up'}</small></span><span class="tip"></span></button>
      <footer class="foot"><p><a href="../">Isa's Mountain</a> and <a href="../gaminghub/">George's Game Hub</a></p>
      <p class="fine">Made by Mom. A personal fan project, not affiliated with Nintendo, The Pokémon Company or Science Olympiad.</p></footer>`;
  }

  /* ---- one player's page ---- */
  const result = (g, r) => !r.ok ? (g === 'guess' ? 'Missed it' : 'Saw the answers') : g === 'guess' ? `Got it in ${r.n}` : r.h ? `Solved with ${r.h} hint${r.h > 1 ? 's' : ''}` : 'Solved with no hints';
  function slot(who, g, t, label) {
    const r = S.log[logKey(who, g, t)], dk = dailyKey(who, g, t), bk = `b|${who}|${g}|${t}`, left = bonusLeft(who), begun = S.save[dk];
    const sub = r ? result(g, r) : begun ? 'Keep going' : 'New today';
    const act = !r ? `<button class="btn" data-play="daily|${who}|${g}|${t}">${begun ? 'Continue' : 'Play'}</button>`
      : bonusOpen(bk) ? `<button class="btn" data-play="bonus|${who}|${g}|${t}">Continue bonus</button>`
      : left > 0 ? `<button class="btn line" data-play="bonus|${who}|${g}|${t}">Bonus</button>` : '';
    return `<div class="row"><button class="open" data-play="daily|${who}|${g}|${t}"><b>${label}</b><small>${sub}</small></button>${act}</div>`;
  }
  const bonusLine = who => { const n = bonusLeft(who); return n > 0 ? `Finish a daily puzzle to open bonus puzzles. ${n} bonus left today.` : 'No bonus puzzles left today. New puzzles come tomorrow.'; };
  function person(who) {
    backTo = ''; app.dataset.c = who; const s = streakOf(who);
    app.innerHTML = bar(`${NAME[who]}'s puzzles`) + `<p class="lead">${s > 1 ? `${s} days in a row. ` : ''}${bonusLine(who)}</p>` +
      ['guess', 'trails'].map(g => `<section class="sec"><h2>${GAME[g]}</h2><p>${g === 'guess' ? 'Find the hidden word in six tries.' : 'Connect letters to find words that fit the theme.'}</p><div class="rows">${SLOTS[who].map(t => slot(who, g, t, TOPIC[t])).join('')}</div></section>`).join('');
  }
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-play]'); if (!b) return;
    const [kind, who, g, topic] = b.dataset.play.split('|');
    if (kind === 'daily') S.now = { kind, who, game: g, topic, i: mod(day, pile(who, g, topic).daily.length), day, key: dailyKey(who, g, topic) };
    else { const key = `b|${who}|${g}|${topic}`; if (!bonusOpen(key)) { if (bonusLeft(who) < 1) return; use(who); S.save[key] = { i: nextBonus(who, g, topic), st: null }; } S.now = { kind, who, game: g, topic, i: S.save[key].i, day, key }; }
    store(); go('play');
  });

  /* ---- playing ---- */
  function playing() {
    const n = S.now, E = ENGINE[n.game], item = pile(n.who, n.game, n.topic)[n.kind === 'daily' ? 'daily' : 'bonus'][n.i];
    if (!item) { S.now = null; return home(); }
    const inRace = n.kind === 'race', team = n.who === 'team';
    backTo = team || inRace ? 'together' : n.who;
    const need = n.who === 'george' ? 3 : 2, free = n.who === 'george' ? 0 : 1; // extra words per hint, and free hints, in Word Trails
    const sv = S.save[n.key] = S.save[n.key] || { i: n.i }; const st = sv.st = sv.st || E.fresh(free);
    app.className = 'paper play'; app.dataset.c = n.who;
    const title = (inRace ? 'Race: ' : n.kind === 'bonus' ? 'Bonus: ' : '') + GAME[n.game], tag = n.game === 'trails' && item.e;
    app.innerHTML = bar(title, `${NAME[n.who]}, ${tag || (n.topic === 'sci' ? 'Sci Oly' : TOPIC[n.topic])}`, `<button class="btn line" data-hint></button><button class="ib" data-help aria-label="How to play">${ICON.help}</button>`) + '<div id="stage"></div>';
    const hintBtn = app.querySelector('[data-hint]'), lead = mod(n.i + n.day, 2) ? 'iris' : 'george';
    game = E.play({
      el: app.querySelector('#stage'), item, st, need, say, color: COLOR[n.who], save: store, end: () => finish(n, item, st),
      turn: k => team ? (k % 2 ? other(lead) : lead) : null,
      hint: k => { hintBtn.textContent = `Hint ${k}`; hintBtn.disabled = k < 1 && (n.game === 'guess' || st.done); hintBtn.style.visibility = st.done ? 'hidden' : ''; hintBtn.setAttribute('aria-label', `Use a hint, ${k} left`); }
    });
    hintBtn.onclick = () => { game.hint(); hintBtn.blur(); };
    app.querySelector('[data-help]').onclick = () => help(n.game, need, st);
    tick = setInterval(() => { if (!document.hidden && !sheet.open && !st.done) { st.ms += 1000; if (st.ms % 5000 === 0) store(); } }, 1000);
    if (st.done) finish(n, item, st);
    else if (!S.helped[n.game]) { S.helped[n.game] = 1; store(); help(n.game, need, st, true); }
  }
  function open(html) { sheet.innerHTML = `<div class="in">${html}</div>`; if (!sheet.open) sheet.showModal(); }
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) sheet.close(); });

  function help(g, need, st, first) {
    const c = (x, k) => `<div class="demo"><div class="cell ${k}">${x}</div>`;
    open(`<h2>How to play ${GAME[g]}</h2>` + (g === 'guess'
      ? `<p>Find the hidden word in six tries. Type a word, then press Enter.</p>${c('A', 'right')}<p>Teal square: right letter, right spot.</p></div>${c('B', 'near')}<p>Light circle: in the word, but in another spot.</p></div>${c('C', 'miss')}<p>Faded: not in the word.</p></div><p>The first hint gives you a clue. The second gives you a letter.</p>`
      : `<p>Every letter on the board belongs to one word. All the words fit the theme at the top.</p><ul><li>Drag across letters that touch, or tap them one by one and press Enter. Diagonal is fine.</li><li>One golden word names the theme. It goes from one side of the board to the other.</li><li>Other words of 4 letters or more fill the dots. ${need} of them earn a hint.</li></ul>`)
      + `<button class="btn big" data-close>Play</button>${g === 'trails' && !st.done && !first ? '<button class="btn line" data-give>Show me the answers</button>' : ''}`);
    const gv = sheet.querySelector('[data-give]'); let sure = false;
    if (gv) gv.onclick = () => { if (!sure) { sure = true; gv.textContent = 'This ends the puzzle. Tap again to see the answers'; return; } sheet.close(); game.giveUp(); };
  }

  const time = ms => { const s = Math.round(ms / 1000); return s < 60 ? `${s} second${s === 1 ? '' : 's'}` : `${Math.floor(s / 60)} min ${s % 60} sec`; };
  function lesson(n, item, st) { // what to learn from it
    if (n.game === 'guess') return `<p class="ans">${item[0]}</p><p class="fact">${item[2] && item[2] !== 'Pokémon' ? `<b>${esc(item[2])}</b>` : ''}${esc(item[1])}${/[.?!]$/.test(item[1]) ? '' : '.'}</p>`;
    return `<div class="chips">${item.w.map(([w], i) => { const f = st.found.find(x => x.i === i); return `<span class="${!f ? 'no' : i ? '' : 'au'}" data-c="${f && f.by || n.who}">${w}</span>`; }).join('')}</div>${item.f ? `<p class="fact"><b>${esc(item.e)}</b>${esc(item.f)}</p>` : ''}`;
  }
  function finish(n, item, st) {
    if (S.now !== n) return;
    if (n.kind === 'race') return raceDone(n, item, st);
    const lk = `${n.day}|${n.who}|${n.game}|${n.topic}`;
    if (n.kind === 'bonus') S.save[n.key].over = 1;
    else if (!S.log[lk]) { S.log[lk] = { ok: st.ok, n: n.game === 'guess' ? st.rows.length : st.found.length, h: st.hints }; if (n.day === day) bumpStreak(n.who); }
    store();
    const win = st.ok ? (n.game === 'guess' ? ['', 'First try!', 'Two tries. Wow!', 'Three tries. Great!', 'Four tries. Nice!', 'Five tries. Got it!', 'Just in time!'][st.rows.length] : 'You found every word!') : n.game === 'guess' ? 'So close. The word was' : 'Here is the whole board';
    const left = bonusLeft(n.who);
    open(`<h2>${win}</h2>${lesson(n, item, st)}<p>Time: ${time(st.ms)}${st.hints ? `. Hints: ${st.hints}` : ''}</p>
      ${left > 0 ? `<button class="btn big" data-c="${n.who}" data-again>Play a bonus puzzle (${left} left)</button>` : ''}<button class="btn big line" data-close>See the board</button><button class="btn big line" data-done>${n.who === 'team' ? 'Back to Together' : `Back to ${NAME[n.who]}'s puzzles`}</button>`);
    sheet.querySelector('[data-done]').onclick = () => { sheet.close(); swap(backTo); };
    const ag = sheet.querySelector('[data-again]');
    if (ag) ag.onclick = () => { const key = `b|${n.who}|${n.game}|${n.topic}`; if (!bonusOpen(key)) { use(n.who); S.save[key] = { i: nextBonus(n.who, n.game, n.topic), st: null }; } S.now = { kind: 'bonus', who: n.who, game: n.game, topic: n.topic, i: S.save[key].i, day, key }; store(); sheet.close(); render(); };
  }

  /* ---- together: race or team up ---- */
  const tally = () => `<div class="tally"><span data-c="iris">Iris ${S.wins.iris}</span><span data-c="george">George ${S.wins.george}</span>${S.wins.tie ? `<span data-c="team">Ties ${S.wins.tie}</span>` : ''}</div>`;
  function together() {
    backTo = ''; const n = racesLeft();
    app.innerHTML = bar('Together') + `<section class="sec" style="margin-top:6px"><h2>Race</h2><p>You each solve a puzzle at your own level. The most points wins.</p>${tally()}
      ${S.race ? '<button class="btn big" data-go="race">Continue the race</button>' : n > 0 ? `<button class="btn big" data-new>Start a race (${n} left today)</button>` : '<button class="btn big" disabled>No races left today</button>'}</section>
      <section class="sec"><h2>Team up</h2><p>Solve one puzzle together and take turns. ${Math.max(0, bonusLeft('team'))} bonus left today.</p><div class="rows">${TEAM.map(([g, t]) => slot('team', g, t, `${GAME[g]}: ${TOPIC[t].toLowerCase().replace('pok', 'Pok')}`)).join('')}</div></section>`;
    const b = app.querySelector('[data-new]'); if (b) b.onclick = () => go('race');
  }
  const seg = (name, legend, opts, val, c) => `<fieldset${c ? ` data-c="${c}"` : ''}><legend>${legend}</legend><div class="seg">${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"${v === val ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>`;
  let pickd = { game: 'guess', phones: '1', me: 'iris', iris: 'poke', george: 'sci' };
  function race() {
    backTo = 'together'; const R = S.race;
    if (!R) {
      if (racesLeft() < 1) return swap('together');
      const two = pickd.phones === '2', P = pickd;
      app.innerHTML = bar('Start a race') + seg('game', 'Which game?', [['guess', 'Word Guess'], ['trails', 'Word Trails']], P.game) + seg('phones', 'How many phones?', [['1', 'One. We pass it'], ['2', 'Two. Play at once']], P.phones) +
        (two ? seg('me', 'Who has this phone?', [['iris', 'Iris'], ['george', 'George']], P.me, P.me) : '') +
        ['iris', 'george'].filter(w => !two || w === P.me).map(w => seg(w, `${NAME[w]}'s words`, SLOTS[w].map(t => [t, TOPIC[t]]), P[w], w)).join('') +
        `<div style="margin-top:24px"><button class="btn big" data-start>${two ? 'Ready' : `Start. ${NAME[S.next]} goes first`}</button></div>`;
      app.querySelectorAll('input').forEach(i => i.onchange = () => { P[i.name] = i.value; race(); const f = app.querySelector(`input[name="${i.name}"]:checked`); if (f) f.focus({ preventScroll: true }); });
      app.querySelector('[data-start]').onclick = () => {
        const order = two ? [P.me] : [S.next, other(S.next)]; use('race');
        S.race = { game: P.game, two, order, at: 0, res: {}, pick: Object.fromEntries(order.map(w => [w, { topic: P[w], i: nextBonus(w, P.game, P[w]) }])) };
        ['iris', 'george'].forEach(w => delete S.save['r|' + w]); store(); race();
      };
      return;
    }
    const who = R.order[R.at];
    if (who) {
      const begun = S.save['r|' + who];
      app.innerHTML = bar('Race') + `<div class="pass" data-c="${who}"><h2>${R.two ? `Ready, ${NAME[who]}?` : begun ? `${NAME[who]}, keep going` : R.at ? `Pass the phone to ${NAME[who]}` : `${NAME[who]} goes first`}</h2><p>${GAME[R.game]}, ${TOPIC[R.pick[who].topic]}. ${R.two ? 'Count down together, then both press Go.' : 'No peeking, ' + NAME[other(who)] + '. The clock starts when you press Go.'}</p><button class="btn big" data-gos>Go</button></div>`;
      app.querySelector('[data-gos]').onclick = () => { S.now = { kind: 'race', who, game: R.game, topic: R.pick[who].topic, i: R.pick[who].i, day, key: 'r|' + who }; store(); swap('play'); };
      return;
    }
    const pts = n => `${n} point${n === 1 ? '' : 's'}`, rule = R.game === 'guess' ? 'Fewer tries and fewer hints earn more points.' : 'Fewer hints earn more points.';
    if (R.two) {
      const w = R.order[0], r = R.res[w];
      app.innerHTML = bar('Race') + `<div class="pass" data-c="${w}"><h2>${NAME[w]} scored</h2><div class="big-score">${r.p}</div><p>in ${time(r.ms)}</p><p>Hold your phones side by side. More points wins. If it is a tie, the faster time wins.</p><button class="btn big" data-end="iris" data-c="iris">Iris won</button><button class="btn big" style="margin-top:0" data-end="george" data-c="george">George won</button><button class="btn line" style="margin-top:0" data-end="tie">It was a tie</button></div>`;
    } else {
      const a = R.res.iris, b = R.res.george, win = a.p !== b.p ? (a.p > b.p ? 'iris' : 'george') : a.p === 0 || Math.abs(a.ms - b.ms) < 1000 ? 'tie' : a.ms < b.ms ? 'iris' : 'george';
      app.innerHTML = bar('Race') + `<div class="pass" data-c="${win === 'tie' ? 'team' : win}"><h2>${win === 'tie' ? 'It is a tie' : NAME[win] + ' wins'}</h2><div class="versus">${['iris', 'george'].map(w => `<div data-c="${w}"><span class="who">${NAME[w]}</span><b>${R.res[w].p}</b><small>${pts(R.res[w].p).replace(/^\d+ /, '')} in ${time(R.res[w].ms)}</small><small>${esc(R.res[w].word)}</small></div>`).join('')}</div><p>${rule} ${a.p === b.p && win !== 'tie' ? 'You tied on points, so the faster time won.' : 'A tie goes to the faster time.'}</p><button class="btn big" data-end="${win}">Done</button></div>`;
    }
    app.querySelectorAll('[data-end]').forEach(x => x.onclick = () => { S.wins[x.dataset.end]++; S.race = null; S.now = null; if (!R.two) S.next = other(S.next); store(); swap('together'); });
  }
  function raceDone(n, item, st) {
    const R = S.race; if (!R || R.order[R.at] !== n.who) return swap('race');
    const p = ENGINE[n.game].points(st);
    open(`<h2>${st.ok ? `${p} point${p === 1 ? '' : 's'}` : 'No points this time'}</h2>${lesson(n, item, st)}<p>Time: ${time(st.ms)}</p><button class="btn big" data-c="${n.who}" data-on>${R.two ? 'See my score' : R.at ? 'See who won' : `Hide this and pass to ${NAME[R.order[1]]}`}</button>`);
    sheet.querySelector('[data-on]').onclick = () => { R.res[n.who] = { p, ms: st.ms, word: n.game === 'guess' ? item[0] : item.w[0][0] }; R.at++; delete S.save[n.key]; S.now = null; store(); sheet.close(); swap('race'); };
  }

  render();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const had = navigator.serviceWorker.controller; // show a new version right away, but never in the middle of a puzzle
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && location.hash !== '#play') location.reload(); });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
