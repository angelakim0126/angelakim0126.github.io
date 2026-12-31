/* MATHCOUNTS Prep. Three views: countdown, past tests, missed problems.
   Everything George does is kept in this browser (localStorage key mcprep1). */
{
const NOTEBOOK = 'https://claude.ai/artifact/DFZGppsWrcVJEwefBChWia';   // the Claude page that writes similar questions
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const view = $('#view');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const LEVELS = { K: 'Kangaroo', S: 'Warm-up', C: 'Chapter', T: 'State', N: 'National' };
const plain = h => h.replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, '($1)/($2)').replace(/<sup>(.*?)<\/sup>/g, '^($1)').replace(/<sub>(.*?)<\/sub>/g, '_$1').replace(/<br>/g, '; ').replace(/<[^>]+>/g, '');

let store = { misses: [], scores: {}, stats: {}, prefs: {}, session: null };
try { store = Object.assign(store, JSON.parse(localStorage.getItem('mcprep1') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('mcprep1', JSON.stringify(store)); } catch (e) {} badge(); };
const open = () => store.misses.filter(m => !m.done);
const badge = () => { $('#missN').textContent = open().length || ''; };
const addMiss = m => { const i = store.misses.findIndex(x => x.id === m.id); m.at = Date.now(); if (i >= 0) store.misses[i] = m; else store.misses.unshift(m); };

/* ---------- sound ---------- */
let ac; const beep = (f, d = .15, type = 'square', when = 0) => { if (store.prefs.mute) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); } catch (e) {} };
const SND = { buzzL: () => beep(330, .25), buzzR: () => beep(220, .25), ok: () => { beep(660, .12, 'triangle'); beep(990, .25, 'triangle', .12); }, no: () => beep(120, .35, 'sawtooth'), end: () => beep(180, .5, 'triangle') };

/* ================= COUNTDOWN ================= */
const PEOPLE = {
  cpu: { name: 'Computer', cpu: true },
  iris: { name: 'Iris', level: 'K', levels: 'K' },
  mom: { name: 'Mom', level: 'S', levels: 'SCT' },
  dad: { name: 'Dad', level: 'S', levels: 'SCT' },
  friend: { name: 'Friend', level: 'C', levels: 'KSCTN' }
};
// speed = average seconds to answer, know = chance of solving it, at Chapter / State / National questions
const RIVALS = {
  chapter: { name: 'Chapter regular', note: 'Steady, not fast', know: [.72, .45, .25], speed: [24, 31, 36] },
  state: { name: 'State qualifier', note: 'Quick on chapter questions', know: [.9, .72, .5], speed: [14, 22, 29] },
  nats: { name: 'Nationals finalist', note: 'Buzzes in seconds', know: [.98, .93, .82], speed: [7, 11, 17] },
  you: { name: 'Your own speed', note: 'Learns your pace, plays a bit faster' }
};
const FORMATS = { three: ['3 questions', 'Early matches. Tie goes to sudden death'], first3: ['First to 3', 'How the last matches are played'], first5: ['First to 5', 'Longer practice'] };
const pf = store.prefs; pf.opp = pf.opp || 'cpu'; pf.my = pf.my || 'C'; pf.rival = pf.rival || 'state'; pf.fmt = pf.fmt || 'first3'; pf.sec = pf.sec || 45; pf.lv = pf.lv || {};

function chips(group, items, cur) { return `<div class="chips">${items.map(([k, t, n]) => `<button class="chip" data-g="${group}" data-v="${k}" aria-pressed="${String(k) === String(cur)}">${t}${n ? `<small>${n}</small>` : ''}</button>`).join('')}</div>`; }
function setup() {
  document.body.classList.remove('arena'); M = null;
  const o = PEOPLE[pf.opp], lv = pf.lv[pf.opp] || o.level;
  view.innerHTML = `
  <div class="vs">
    <section class="side l"><div class="big who">George</div><h3>Questions</h3>${chips('my', ['C', 'T', 'N'].map(k => [k, LEVELS[k]]), pf.my)}</section>
    <section class="side r"><div class="big who">${esc(o.name)}</div>
      <h3>Who are you playing?</h3>${chips('opp', Object.entries(PEOPLE).map(([k, p]) => [k, p.name]), pf.opp)}
      ${o.cpu ? `<h3>How good is it?</h3>${chips('rival', Object.entries(RIVALS).map(([k, r]) => [k, r.name, r.note]), pf.rival)}`
        : o.levels.length > 1 ? `<h3>${esc(o.name)}'s questions</h3>${chips('lv', [...o.levels].map(k => [k, LEVELS[k]]), lv)}` : `<p style="margin-top:18px">Iris gets Math Kangaroo puzzles. George gets ${LEVELS[pf.my]} questions. First right answer wins the point.</p>`}
    </section>
  </div>
  <div class="opts"><div><h3>Match</h3>${chips('fmt', Object.entries(FORMATS).map(([k, f]) => [k, ...f]), pf.fmt)}</div><div><h3>Time per question</h3>${chips('sec', [[45, '45 s', 'Official'], [60, '60 s'], [90, '90 s']], pf.sec)}</div></div>
  <div class="row"><button class="btn go" id="start">Start match</button><button class="btn" id="mute">${pf.mute ? 'Sound is off' : 'Sound is on'}</button></div>
  <p class="keys small">${o.cpu ? 'Buzz with <kbd>Space</kbd> or tap the button, type the answer, press <kbd>Enter</kbd>.' : `George buzzes with <kbd>A</kbd>, ${esc(o.name)} buzzes with <kbd>L</kbd>, or tap the buttons. Then type the answer and press <kbd>Enter</kbd>.`} A wrong answer gives the other player the rest of the time. Fractions must be in lowest terms.</p>`;
  $$('.chip').forEach(b => b.onclick = () => { const { g, v } = b.dataset; if (g === 'lv') pf.lv[pf.opp] = v; else pf[g] = g === 'sec' ? +v : v; save(); setup(); });
  $('#mute').onclick = () => { pf.mute = !pf.mute; save(); setup(); };
  $('#start').onclick = startMatch;
}

let M = null;
function rivalPlan(level) {
  const i = Math.max(0, 'CTN'.indexOf(level)); let know, speed;
  if (pf.rival === 'you') {
    const st = store.stats[level]; const enough = st && st.n >= 5 && st.t.length >= 3;
    know = enough ? Math.min(.97, st.ok / st.n + .05) : [.8, .6, .4][i];
    speed = enough ? [...st.t].sort((a, b) => a - b)[st.t.length >> 1] * .92 : [18, 25, 31][i];
  } else { know = RIVALS[pf.rival].know[i]; speed = RIVALS[pf.rival].speed[i]; }
  const z = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // about -1 to 1
  const at = Math.max(3, speed * Math.exp(z * .75));
  const right = Math.random() < know;
  if (!right && Math.random() < .6) return null;            // it just doesn't know this one
  return at < M.sec - .5 ? { at, right } : null;
}
function startMatch() {
  const o = PEOPLE[pf.opp], cpu = !!o.cpu;
  M = { sec: pf.sec, cpu, n: 0, side: { l: { name: 'George', level: pf.my, score: 0 }, r: { name: cpu ? RIVALS[pf.rival].name : o.name, level: cpu ? pf.my : pf.lv[pf.opp] || o.level, score: 0 } } };
  M.shared = M.side.l.level === M.side.r.level;
  document.body.classList.add('arena'); view.innerHTML = '<div class="stage"></div>'; countIn();
}
function countIn() {
  let k = 3; const m = M; M.phase = 'ready';
  const step = () => { if (M !== m) return; if (!k) return ask(); view.firstChild.innerHTML = bar() + `<div class="ready"><div class="big">${k}</div></div>`; wireBar(); beep(440, .1, 'triangle'); k--; setTimeout(step, 700); };
  step();
}
const fmtText = () => FORMATS[pf.fmt][0];
const bar = () => `<div class="bar"><span>${fmtText()}${M.n ? ` · Question ${M.n}` : ''}</span><span><button id="quit">End match</button></span></div>`;
const wireBar = () => { $('#quit').onclick = setup; };
function ask() {
  M.n++; M.phase = 'run'; M.left = M.sec * 1000; M.last = performance.now(); M.buf = ''; M.who = null; M.note = {};
  for (const s of 'lr') { M.side[s].out = false; }
  M.side.l.q = nextQuestion(M.side.l.level); M.side.r.q = M.shared ? M.side.l.q : nextQuestion(M.side.r.level);
  M.plan = M.cpu ? rivalPlan(M.side.l.level) : null;
  draw(); cancelAnimationFrame(M.raf); tick();
}
function tick() {
  if (!M) return; const now = performance.now(), dt = now - M.last; M.last = now;
  if (M.phase === 'run') {
    M.left -= dt; const el = M.sec - M.left / 1000;
    if (M.plan && !M.side.r.out && el >= M.plan.at) buzz('r');
    else if (M.left <= 0) { M.left = 0; reveal('Time!'); }
  } else if (M.phase === 'ans') { M.ansLeft -= dt; if (M.ansLeft <= 0) submit(true); }
  else if (M.phase === 'show') return;
  const c = $('.clock'); if (c && M) { c.firstChild.style.width = Math.max(0, M.left / M.sec / 10) + '%'; c.classList.toggle('low', M.left < 10000); }
  const a = $('.anst'); if (a) a.textContent = Math.max(0, Math.ceil(M.ansLeft / 1000)) + ' s';
  if (M) M.raf = requestAnimationFrame(tick);
}
function buzz(s) {
  if (!M || M.phase !== 'run' || M.side[s].out) return;
  M.phase = 'ans'; M.who = s; M.buf = ''; M.buzzAt = M.sec - M.left / 1000; M.ansLeft = (M.side[s].level === 'K' ? 25 : 12) * 1000;
  s === 'l' ? SND.buzzL() : SND.buzzR(); draw();
  if (s === 'r' && M.cpu) { const m = M, n = M.n, a = M.side.r.q.a, v = M.plan.right ? a : wrongOf(a); setTimeout(() => { if (M === m && M.n === n && M.phase === 'ans' && M.who === 'r') { M.buf = v; draw(); setTimeout(() => { if (M === m && M.n === n && M.phase === 'ans') submit(); }, 900); } }, 900); }
}
function wrongOf(a) { if (a.includes('/')) { const [n, d] = a.split('/').map(Number); return n > 1 && grade(`${n - 1}/${d}`, a) === 'no' ? `${n - 1}/${d}` : `1/${d + 1}`; } const n = +a, k = [1, 2, -1, 10][Math.floor(Math.random() * 4)]; return String(n + k < 0 && n >= 0 ? n + 1 : n + k); }
function stat(ok) { const lv = M.side.l.level, st = store.stats[lv] = store.stats[lv] || { n: 0, ok: 0, t: [] }; st.n++; if (ok) { st.ok++; st.t.push(+M.buzzAt.toFixed(1)); st.t = st.t.slice(-30); } }
function logCount(kind) { const q = M.side.l.q; addMiss({ id: 'cd-' + Date.now(), src: 'Countdown', round: LEVELS[q.level], topic: q.topic, skill: plain(q.q), full: true, ans: q.a, kind }); }
function submit(late) {
  if (!M || M.phase !== 'ans') return; const s = M.who, me = M.side[s], g = late && !M.buf ? 'no' : grade(M.buf, me.q.a);
  if (g === 'ok') { me.score++; SND.ok(); if (s === 'l') stat(true); return reveal(`${me.name} got it in ${M.buzzAt.toFixed(1)} seconds!`, s); }
  SND.no(); me.out = true; M.note[s] = g === 'form' ? `${esc(M.buf)} is not in lowest terms` : M.buf ? `${esc(M.buf)} is not right` : 'Out of time to answer';
  if (s === 'l') { stat(false); logCount('wrong'); }
  M.who = null; M.buf = '';
  if (M.side.l.out && M.side.r.out) return reveal('Nobody got it');
  if (M.side.l.out && M.cpu && !M.plan) M.left = Math.min(M.left, 2500);   // nobody left who can answer
  M.phase = 'run'; draw();
}
function reveal(msg, winner) {
  if (!M.side.l.out && winner !== 'l' && winner !== 'r') { stat(false); logCount('dunno'); }
  if (!winner && msg === 'Time!') SND.end();
  M.phase = 'show'; M.msg = msg; M.shownAt = Date.now(); M.over = over(); save(); draw();
}
function over() {
  const a = M.side.l.score, b = M.side.r.score;
  if (pf.fmt === 'three') return M.n >= 3 && a !== b ? (a > b ? 'l' : 'r') : null;
  const N = pf.fmt === 'first5' ? 5 : 3; return a >= N ? 'l' : b >= N ? 'r' : null;
}
const PAD = ['7', '8', '9', '⌫', '4', '5', '6', '/', '1', '2', '3', '.', '−', '0', 'Enter'];
function panel(s) {
  const p = M.side[s], cpu = s === 'r' && M.cpu, mine = M.phase === 'ans' && M.who === s, key = s === 'l' ? (M.cpu ? 'Space' : 'A') : 'L';
  let body = '';
  if (!M.shared) body += `<div class="q">${p.q.q}</div>`;
  if (M.phase === 'show') { body += M.note[s] ? `<div class="msg">${M.note[s]}</div>` : ''; if (!M.shared) body += `<div class="how"><b>${esc(p.q.a)}</b><br>${p.q.how}</div>`; }
  else if (mine) body += `<div class="typed" aria-live="polite"><span>${esc(M.buf) || (cpu ? '…' : '&nbsp;')}</span><small class="anst"></small></div>` + (cpu ? '' : `<div class="pad">${PAD.map(k => `<button data-k="${k}" ${k === 'Enter' ? 'class="en" style="grid-column:span 2"' : ''} ${k === '⌫' ? 'aria-label="Delete"' : ''}>${k}</button>`).join('')}</div>`);
  else if (p.out) body += `<div class="msg">${M.note[s]}</div>`;
  else if (cpu) body += `<div class="msg">${M.phase === 'ans' ? '' : 'Thinking…'}</div>`;
  else body += `<button class="buzz" data-b="${s}" ${M.phase === 'run' ? '' : 'disabled'}>Buzz<small>${key} key, or tap</small></button>`;
  return `<section class="pl ${s} ${M.phase === 'ans' && !mine ? 'wait' : ''} ${p.out ? 'out' : ''}"><div class="hd"><span class="big nm">${esc(p.name)}</span><span class="big sc">${p.score}</span></div>${body}</section>`;
}
function draw() {
  const st = view.firstChild; st.className = 'stage' + (M.shared ? ' shareq' : '');
  let mid = '';
  if (M.phase === 'show') {
    const w = M.over;
    mid = `<div class="shared">${M.shared ? `<div class="q">${M.side.l.q.q}</div><div class="how"><b>${esc(M.side.l.q.a)}</b><br>${M.side.l.q.how}</div>` : ''}
      <h2 style="margin:14px 0">${w ? `${esc(M.side[w].name)} wins ${Math.max(M.side.l.score, M.side.r.score)}–${Math.min(M.side.l.score, M.side.r.score)}` : esc(M.msg)}</h2>
      <div class="row" style="justify-content:center">${w ? '<button class="btn go" id="next">Play again</button><button class="btn" id="back">Change players</button>' : '<button class="btn go" id="next">Next question</button>'}</div></div>`;
  } else if (M.shared) mid = `<div class="shared"><div class="q">${M.side.l.q.q}</div></div>`;
  else mid = '<div style="grid-column:1/-1"></div>';
  st.innerHTML = bar() + '<div class="clock"><i></i></div>' + mid + panel('l') + panel('r');
  $('.clock i').style.width = M.left / M.sec / 10 + '%'; wireBar();
  $$('.buzz').forEach(b => b.onpointerdown = e => { e.preventDefault(); buzz(b.dataset.b); });
  $$('.pad button').forEach(b => b.onclick = () => press(b.dataset.k));
  if (M.phase === 'show') { $('#next').onclick = next; const b = $('#back'); if (b) b.onclick = setup; }
}
function next() { if (!M || M.phase !== 'show') return; if (M.over) return startMatch(); ask(); }
function press(k) {
  if (k === 'Enter') { if (M.buf) submit(); return; }
  if (k === '⌫') M.buf = M.buf.slice(0, -1); else if (M.buf.length < 14) M.buf += k === '−' ? '-' : k;
  const t = $('.typed span'); if (t) t.textContent = M.buf || '\u00a0';
}
addEventListener('keydown', e => {
  if (!M || e.metaKey || e.ctrlKey || e.altKey || e.repeat) { if (M && e.repeat && e.key === ' ') e.preventDefault(); return; }
  const k = e.key.toLowerCase();
  if (M.phase === 'run') { const s = k === 'a' ? 'l' : k === 'l' && !M.cpu ? 'r' : M.cpu && k === ' ' ? 'l' : null; if (s) { e.preventDefault(); buzz(s); } }
  else if (M.phase === 'ans' && !(M.cpu && M.who === 'r')) {
    if (e.target.closest && e.target.closest('#quit')) return;
    if (/^[0-9./-]$/.test(k)) { e.preventDefault(); press(k); } else if (k === 'backspace') { e.preventDefault(); press('⌫'); } else if (k === 'enter') { e.preventDefault(); press('Enter'); } else if (k === ' ') { e.preventDefault(); if (M.buf) press(' '); }
  } else if (M.phase === 'show' && (k === 'enter' || k === ' ')) { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); if (Date.now() - M.shownAt > 700) next(); }
});

/* ================= PAST TESTS ================= */
let sel = { t: '2026c', r: 'sprint' }, tInt;
const T = id => TESTS.find(t => t.id === id);
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function tests() {
  clearInterval(tInt);
  if (store.session) return session();
  const t = T(sel.t); if ((t.missing || []).includes(sel.r)) sel.r = 'sprint'; const r = ROUNDS[sel.r];
  const sc = Object.values(store.scores);
  view.innerHTML = `<div class="pick">
    <div><h3>Pick a test</h3><div class="chips">${TESTS.map(x => `<button class="chip" data-t="${x.id}" aria-pressed="${x.id === sel.t}">${esc(x.name)}<small>${x.own ? 'Nationals, books, printouts' : x.keyed ? 'Grades itself' : 'You check the key'}</small></button>`).join('')}</div></div>
    <div><h3>Pick a round</h3><div class="chips">${Object.entries(ROUNDS).map(([k, x]) => (t.missing || []).includes(k) ? '' : `<button class="chip" data-r="${k}" aria-pressed="${k === sel.r}">${x.name}<small>${x.note}</small></button>`).join('')}</div></div>
    <div class="start"><h2>${t.own ? 'My own copy' : esc(t.name)}, ${r.name}</h2>
      ${t.own ? `<p class="soft" style="margin-top:10px">Use this for a national test or any other copy you have.</p><p><label for="ownName">Which test is it?</label><input type="text" id="ownName" placeholder="2019 National" value="${esc(pf.own || '')}"></p>` : `<p class="soft" style="margin-top:10px">Open the booklet, or print it. Then start the timer and type your answers here.</p>`}
      <div class="row">${t.own ? '' : `<a class="btn" href="${t.links[sel.r]}" target="_blank" rel="noopener">Open the booklet ↗</a>`}<button class="btn go" id="go">Start the ${mmss(r.sec)} timer</button><button class="btn" id="log">I did it on paper, log my misses</button></div>
      <p class="small soft" style="margin:14px 0 0">No calculator in any round this year. Some 2025 and older Target and Team booklets say calculators are fine, so practice those without one.${t.links.countdown ? ` <a href="${t.links.countdown}" target="_blank" rel="noopener">This test's countdown questions ↗</a>` : ''}</p></div>
  </div>
  ${sc.length ? `<section class="sec"><h3>Best scores</h3><table><tr><th>Test</th><th>Sprint /30</th><th>Target /8</th><th>Team /10</th><th>Individual /46</th></tr>${sc.sort((a, b) => a.name < b.name ? 1 : -1).map(s => `<tr><td>${esc(s.name)}</td><td>${s.sprint ?? '–'}</td><td>${s.target ?? '–'}</td><td>${s.team ?? '–'}</td><td><b>${s.sprint != null && s.target != null ? s.sprint + 2 * s.target : '–'}</b></td></tr>`).join('')}</table><p class="small soft" style="margin-top:10px">Individual score is Sprint plus 2 × Target, the number that decides the ranking.</p></section>` : ''}`;
  $$('[data-t]').forEach(b => b.onclick = () => { sel.t = b.dataset.t; tests(); });
  $$('[data-r]').forEach(b => b.onclick = () => { sel.r = b.dataset.r; tests(); });
  const own = $('#ownName'); if (own) own.oninput = () => { pf.own = own.value; save(); };
  const base = () => ({ t: sel.t, r: sel.r, name: t.own ? (pf.own || '').trim() || 'My own copy' : t.name, ans: Array(r.n).fill(''), pair: 0 });
  $('#go').onclick = () => { store.session = { ...base(), end: Date.now() + r.sec * 1000 }; save(); tests(); };
  $('#log').onclick = () => { store.session = { ...base(), paper: true, marking: true }; save(); tests(); };
}
function session() {
  const S = store.session, r = ROUNDS[S.r], t = T(S.t);
  if (S.marking) return mark();
  const target = S.r === 'target', from = target ? S.pair * 2 : 0, to = target ? from + 2 : r.n;
  view.innerHTML = `<div class="tbar"><div><h3>${esc(S.name)}, ${r.name}${target ? `, problems ${from + 1} and ${from + 2}` : ''}</h3><span class="big time"></span></div>
    <div class="row">${t.links[S.r] ? `<a class="btn" href="${t.links[S.r]}" target="_blank" rel="noopener">Booklet ↗</a>` : ''}<button class="btn go" id="fin">${target && S.pair < 3 ? 'Next pair' : 'Finish'}</button><button class="lnk" id="quitT">Quit</button></div></div>
    <div class="sheet">${S.ans.slice(from, to).map((a, i) => `<label class="ln"><b>${from + i + 1}</b><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" data-i="${from + i}" value="${esc(a)}"></label>`).join('')}</div>
    <p class="small soft" style="margin-top:18px">Type things like 3/4, 36pi, 2sqrt3 or 1+sqrt65. Leave a blank if you don't know.</p>`;
  const ins = $$('.sheet input'); ins.forEach((el, i) => { el.oninput = () => { S.ans[el.dataset.i] = el.value; save(); }; el.onkeydown = e => { if (e.key === 'Enter' && ins[i + 1]) ins[i + 1].focus(); }; });
  const go = () => { if (target && S.pair < 3) { S.pair++; S.end = Date.now() + r.sec * 1000; } else { S.marking = true; } SND.end(); save(); tests(); scrollTo(0, 0); };
  $('#fin').onclick = go; let sure = false; $('#quitT').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Really quit? Answers will be lost'; return; } store.session = null; save(); tests(); };
  const show = () => { const left = (S.end - Date.now()) / 1000; if (left <= 0) { clearInterval(tInt); return go(); } const el = $('.time'); if (!el) return clearInterval(tInt); el.textContent = mmss(Math.ceil(left)); el.classList.toggle('low', left < 60); };
  show(); tInt = setInterval(show, 250);
}
function mark() {
  const S = store.session, r = ROUNDS[S.r], t = T(S.t), key = t.keyed ? t[S.r] : null;
  if (!S.marks) S.marks = S.ans.map((a, i) => S.paper ? 'ok' : key ? (!a.trim() ? 'dunno' : grade(a, key[i].a) === 'ok' ? 'ok' : 'wrong') : a.trim() ? 'ok' : 'dunno');
  S.extra = S.extra || {}; save();
  const NAMES = { ok: 'right', wrong: 'wrong', dunno: "didn't know" }, right = S.marks.filter(m => m === 'ok').length;
  view.innerHTML = `<h2>${esc(S.name)}, ${r.name}: ${right} of ${r.n}</h2>
    <p class="soft" style="margin-top:10px">${S.paper ? 'Tap the number of each problem you missed. ' : key ? 'Graded with the official key. ' : 'Open the official key and tap each problem you missed. '}One tap means wrong, two taps means you didn't know it.${key && !S.paper ? ' If you guessed and got lucky, tap that one too.' : ''}</p>
    ${t.links.key ? `<div class="row"><a class="btn" href="${t.links.key}" target="_blank" rel="noopener">Official key ↗</a>${t.links.solutions ? `<a class="btn" href="${t.links.solutions}" target="_blank" rel="noopener">Full solutions ↗</a>` : ''}</div>` : ''}
    <div class="tiles">${S.marks.map((m, i) => `<button class="tile ${m}" data-i="${i}" aria-label="Problem ${i + 1}, ${NAMES[m]}">${i + 1}<small>${m === 'ok' ? '' : m === 'wrong' ? 'wrong' : '?'}</small></button>`).join('')}</div>
    <ul class="list">${S.marks.map((m, i) => m === 'ok' ? '' : `<li><div class="t"><b>${i + 1}.</b> ${key ? esc(key[i].s) : 'Problem ' + (i + 1)}</div><div class="tag">${S.paper ? '' : S.ans[i].trim() ? 'You: ' + esc(S.ans[i]) : 'Blank'}${key ? ` · Answer: ${esc(key[i].a)}` : ''}${key && S.ans[i].trim() && grade(S.ans[i], key[i].a) === 'form' ? ' · simplify it' : ''}</div>
      ${key ? '' : `<div class="fields"><select data-x="${i}" data-f="topic" aria-label="Topic of problem ${i + 1}"><option value="">Topic?</option>${Object.entries(TOPICS).map(([k, n]) => `<option value="${k}" ${S.extra[i]?.topic === k ? 'selected' : ''}>${n}</option>`).join('')}</select><input type="text" data-x="${i}" data-f="note" aria-label="What problem ${i + 1} was about" placeholder="What was it about? (a few words)" value="${esc(S.extra[i]?.note || '')}"></div>`}</li>`).join('')}</ul>
    <div class="row" style="margin-top:22px"><button class="btn go" id="keep">Save score and misses</button><button class="lnk" id="drop">Throw this away</button></div>`;
  $$('.tile').forEach(b => b.onclick = () => { const i = b.dataset.i; S.marks[i] = { ok: 'wrong', wrong: 'dunno', dunno: 'ok' }[S.marks[i]]; save(); const y = scrollY; mark(); scrollTo(0, y); $(`.tile[data-i="${i}"]`).focus(); });
  $$('[data-x]').forEach(el => el.oninput = () => { (S.extra[el.dataset.x] = S.extra[el.dataset.x] || {})[el.dataset.f] = el.value; save(); });
  let sure = false; $('#drop').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Really? Tap again to delete'; return; } store.session = null; save(); tests(); };
  $('#keep').onclick = () => {
    S.marks.forEach((m, i) => { if (m === 'ok') return; const x = S.extra[i] || {}; addMiss({ id: `${S.t === 'own' ? S.name : S.t}-${S.r}-${i + 1}`, src: S.name, round: r.name, num: i + 1, topic: key ? key[i].k : x.topic || '', skill: key ? key[i].s : x.note || '', ans: key ? key[i].a : '', kind: m }); });
    const id = S.t === 'own' ? S.name : S.t, s = store.scores[id] = store.scores[id] || { name: S.name }; s[S.r] = Math.max(s[S.r] ?? 0, right);
    store.session = null; save(); location.hash = 'missed'; };
}

/* ================= MISSED ================= */
const exportText = () => 'MCPREP1 ' + JSON.stringify(open().map(m => ({ i: m.id, s: m.src, r: m.round, n: m.num, k: m.topic, d: m.skill, f: m.full ? 1 : 0, a: m.ans, w: m.kind })));
function missed() {
  const l = open(), by = {}; l.forEach(m => { const k = TOPICS[m.topic] || 'No topic yet'; by[k] = (by[k] || 0) + 1; }); const mx = Math.max(1, ...Object.values(by));
  view.innerHTML = l.length || store.misses.length ? `
    <section class="call"><h2>Turn these into new questions</h2><p style="margin:10px 0 16px">Copy the list, open the notebook, and paste it in. Claude writes a fresh question like each one you missed. Mom's Claude sign-in is needed there.</p><div class="row"><button class="btn" id="copy" ${l.length ? '' : 'disabled'}>Copy my ${l.length} missed</button><a class="btn alt" href="${NOTEBOOK}" target="_blank" rel="noopener">Open the notebook ↗</a></div><p id="copied" role="status" style="margin:12px 0 0"></p></section>
    ${l.length ? `<h3>What to work on</h3><div class="bars">${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div><span>${k}</span><i style="width:${n / mx * 100}%"></i><b>${n}</b></div>`).join('')}</div>` : ''}
    <ul class="list">${store.misses.map((m, i) => `<li class="${m.done ? 'done' : ''}"><div><div class="tag">${esc(m.src)}, ${esc(m.round)}${m.num ? ' #' + m.num : ''}${m.topic ? ' · ' + TOPICS[m.topic] : ''} · ${m.kind === 'wrong' ? 'wrong' : "didn't know"}</div><div class="t">${esc(m.skill) || 'No description'}</div></div><div><button class="lnk" data-d="${i}">${m.done ? 'Not yet' : 'Got it now'}</button><button class="lnk" data-del="${i}">Delete</button></div></li>`).join('')}</ul>`
    : `<h2>Nothing missed yet</h2><p class="soft" style="margin-top:10px">Take a past test or play a countdown match. Problems you get wrong or don't know show up here, sorted by topic.</p><div class="row"><a class="btn go" href="#tests">Take a test</a><a class="btn" href="${NOTEBOOK}" target="_blank" rel="noopener">Open the question notebook ↗</a></div>`;
  const c = $('#copy'); if (c) c.onclick = async () => { const x = exportText(), say = t => $('#copied').textContent = t; try { await navigator.clipboard.writeText(x); say('Copied. Now open the notebook and paste.'); } catch (e) { const ta = document.createElement('textarea'); ta.value = x; document.body.append(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); say(ok ? 'Copied. Now open the notebook and paste.' : 'Copying is blocked in this browser. You can tap the problem numbers inside the notebook instead.'); } };
  $$('[data-d]').forEach(b => b.onclick = () => { const m = store.misses[b.dataset.d]; m.done = !m.done; save(); missed(); });
  $$('[data-del]').forEach(b => b.onclick = () => { store.misses.splice(b.dataset.del, 1); save(); missed(); });
}

/* ================= ROUTER ================= */
function route() {
  clearInterval(tInt); document.body.classList.remove('arena'); M = null;
  const h = ['tests', 'missed'].includes(location.hash.slice(1)) ? location.hash.slice(1) : store.session && !location.hash ? 'tests' : 'countdown';
  $$('#tabs a').forEach(a => { const on = a.getAttribute('href') === '#' + h; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  badge(); ({ countdown: setup, tests, missed })[h](); scrollTo(0, 0);
}
addEventListener('hashchange', route); route();
}
