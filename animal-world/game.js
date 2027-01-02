/* ===========================================================================
   game.js — Animal World
   ---------------------------------------------------------------------------
   Follows Iris's six drawings:
     1. a door from Isa's Mountain       (that is the card on ../index.html)
     2. a section with levels 1 to 6     (#screen-map)
     3. your animal among other animals  (#screen-roam)
     4. a battle                         (#screen-battle, rules in battle.js)
     5. explore and mark territories     (#screen-roam)
     6. a book of things about animals   (#screen-book)
   And Mom's rule: every 5 minutes of play, one math puzzle (math.js).
   =========================================================================== */
(function () {
  "use strict";
  const { SECTIONS, ANIMALS, PLACES, byId, inSection, section } = window.World;
  const Art = window.Art, Battle = window.Battle, Stories = window.Stories;
  const $ = id => document.getElementById(id);
  const rand = (a, b) => Math.random() * (b - a) + a;
  const choice = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const BREAK_MS = 5 * 60 * 1000;     // Mom's rule: a math puzzle every 5 minutes
  const IDLE_MS = 60 * 1000;          // the clock rests if nobody has touched anything for a minute

  /* =======================================================================  save  */
  const KEY = 'animal_world_v1';
  const blank = () => ({ name: '', muted: false, sec: null, animal: {}, done: {}, playMs: 0, skill: 2, solved: 0, recent: [], seenHelp: false, seenClan: false, seenMoon: false, music: true, clan: {}, round: {}, mates: {}, hero: {}, trek: {}, far: {}, dark: {}, kin: {}, stars: {}, lives: {}, coat: {}, heir: {}, gathers: [], problems: [], giant: {}, saved: 0 });
  let S = blank();
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
  if (S.mathVer !== 2) { S.mathVer = 2; S.skill = 1; S.recent = []; }      // new, friendlier puzzles: start gently again
  const shuffled = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
  /* pick something that has not come up lately, and remember it */
  const pickNew = (list, log, keep) => { const ok = list.filter(v => !log.includes(v)), rest = list.filter(q => q !== log[0]), v = choice(ok.length ? ok : rest.length ? rest : list); log.unshift(v); log.length = Math.min(log.length, keep); return v; };
  const roundOf = s => (S.round && S.round[s]) || 0;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const doneIn = s => S.done[s] || 0;             // how many places this section has won

  /* =======================================================================  sound (see sound.js)  */
  const Snd = window.Snd, snd = {};
  ['tap', 'get', 'drop', 'mark', 'renew', 'find', 'alert', 'hit', 'scratch', 'bite', 'big', 'miss', 'dodge', 'scare', 'heal', 'win', 'lose', 'rank', 'right', 'wrong', 'brain', 'step', 'pounce', 'rustle', 'herb', 'moon'].forEach(n => { snd[n] = () => Snd.play(n); });
  Snd.set(S.music, !S.muted);

  /* =======================================================================  screens  */
  let screen = 'home';
  function show(name) {
    if (screen === 'roam' && name !== 'roam') keys.clear();
    screen = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'screen-' + name));
    window.scrollTo(0, 0); $('toast').classList.remove('show');
    const w = world; if (name === 'battle') Snd.music(battle.chief || battle.giant ? 'leader' : 'battle', w.sec, w.i); else if (name === 'roam') Snd.music(w.dark ? 'moon' : 'explore', w.sec, w.i); else Snd.music('explore', S.sec || 'cats', Math.min(5, doneIn(S.sec)));
  }
  let toastT = 0;
  function toast(m, ms) { $('toast').textContent = m; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms || 2400); }
  function modal(html, after) {
    $('modal-sheet').innerHTML = html; $('modal').classList.add('active'); $('toast').classList.remove('show'); keys.clear();
    $('modal-sheet').querySelectorAll('canvas[data-an]').forEach(c => Art.portrait(c, byId[c.dataset.an], { t: 1, crown: c.dataset.crown === '1', coat: c.dataset.coat, hurt: c.dataset.hurt === '1' }));
    if (after) after($('modal-sheet'));
    const f = $('modal-sheet').querySelector('input, .go, button'); if (f) f.focus({ preventScroll: true });
  }
  const closeModal = () => { $('modal').classList.remove('active'); $('modal-sheet').classList.remove('wide'); };
  const modalOpen = () => $('modal').classList.contains('active');
  const on = (root, sel, fn) => { const e = root.querySelector(sel); if (e) e.addEventListener('click', () => { snd.tap(); fn(); }); };
  const a_an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const low = an => an.name.toLowerCase().replace(/\b(siberian|canada|amur|california|african|chinese|komodo|galápagos)/, v => v[0].toUpperCase() + v.slice(1));

  /* =======================================================================  top bar + menu  */
  const drawName = () => { $('name-btn').textContent = S.name || 'Name'; $('name-btn').setAttribute('aria-label', S.name ? 'Your name: ' + S.name : 'Type your name'); };
  $('name-btn').addEventListener('click', () => {
    if (battle && battle.busy) return;
    modal(`<h2>What is your name?</h2><input id="nm" maxlength="14" autocomplete="off" value="${esc(S.name)}" aria-label="Your name"><div class="row"><button class="oval go">Save my name</button></div>`, r => {
      const ok = () => { S.name = $('nm').value.trim(); save(); drawName(); closeModal(); };
      on(r, '.go', ok); $('nm').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    });
  });
  $('menu-btn').addEventListener('click', () => {
    if (battle && battle.busy) return; snd.tap();
    const inLevel = screen === 'roam' || screen === 'battle';
    modal(`<h2>Menu</h2><div class="col">
      <button class="oval go" data-a="back">Keep playing</button>
      ${inLevel ? '<button class="oval" data-a="map">Leave this place</button>' : ''}
      ${screen !== 'home' ? '<button class="oval" data-a="home">All the sections</button>' : ''}
      ${!inLevel && screen !== 'book' ? '<button class="oval" data-a="book">Things about animals</button>' : ''}
      <button class="oval" data-a="mus">Music is ${S.music ? 'on' : 'off'}</button>
      <button class="oval" data-a="snd">Sounds are ${S.muted ? 'off' : 'on'}</button>
      <button class="oval" data-a="hub">Go to Isa's Mountain</button></div>
      <p>Math puzzles solved: ${S.solved}</p>`, r => {
      on(r, '[data-a=back]', closeModal);
      on(r, '[data-a=map]', () => { closeModal(); battle = null; world = null; openMap(S.sec); });
      on(r, '[data-a=home]', () => { closeModal(); battle = null; world = null; openHome(); });
      on(r, '[data-a=book]', () => { closeModal(); openBook(); });
      on(r, '[data-a=snd]', () => { S.muted = !S.muted; save(); Snd.set(S.music, !S.muted); r.querySelector('[data-a=snd]').textContent = 'Sounds are ' + (S.muted ? 'off' : 'on'); snd.get(); });
      on(r, '[data-a=mus]', () => { S.music = !S.music; save(); Snd.set(S.music, !S.muted); r.querySelector('[data-a=mus]').textContent = 'Music is ' + (S.music ? 'on' : 'off'); });
      on(r, '[data-a=hub]', () => { save(); location.href = '../'; });
    });
  });

  /* =======================================================================  home + pick  */
  const FACE = { cats: 'lion', safari: 'elephant', dogs: 'wolf', bears: 'panda', ocean: 'orca', birds: 'baldeagle', pond: 'axolotl', zoo: 'redpanda' };
  function openHome() {
    show('home');
    $('section-grid').innerHTML = SECTIONS.map(s => `<button class="sec" data-s="${s.id}" style="--c:${s.color}"><canvas></canvas><b>${s.name}</b><small>${doneIn(s.id) || roundOf(s.id) ? `${roundOf(s.id) ? `Adventure ${roundOf(s.id) + 1}: ` : ''}${doneIn(s.id)} of 7 won` : inSection(s.id).length + ' animals'}</small></button>`).join('');
    $('section-grid').querySelectorAll('.sec').forEach(b => {
      Art.portrait(b.firstChild, byId[S.animal[b.dataset.s] || FACE[b.dataset.s]], { t: 1, coat: coatOf(b.dataset.s) });
      b.addEventListener('click', () => { snd.tap(); S.sec = b.dataset.s; save(); S.animal[S.sec] ? openMap(S.sec) : openPick(S.sec); });
    });
  }
  $('home-book').addEventListener('click', () => { snd.tap(); openBook(); });

  /* ---- clans: every section has one, and Iris names it ---- */
  const IDEAS = ['Ember Clan', 'Clover Clan', 'Comet Clan', 'Frost Clan', 'Maple Clan', 'Starfish Clan'];
  const RIVAL_CLANS = ['Thorn Clan', 'Dusk Clan', 'Flint Clan', 'Marsh Clan', 'Cedar Clan', 'Nettle Clan', 'Gravel Clan', 'Smoke Clan', 'Juniper Clan'];
  const clanOf = sec => S.clan[sec] || 'your clan';
  const RANKS = ['Little one', 'Apprentice', 'Warrior', 'Deputy', 'Leader'], rankNo = done => done >= 6 ? 4 : done >= 5 ? 3 : done >= 2 ? 2 : done >= 1 ? 1 : 0, rankAt = done => RANKS[rankNo(done)];
  /* your warrior name grows with you, like Emberkit, Emberpaw, Embercloud, Emberstar */
  const nameAt = (sec, done) => { const h = S.hero[sec]; if (!h) return ''; const g = Stories.GROW[sec], r = rankNo(done); return h.a + (r === 4 ? 'star' : r >= 2 ? h.z || 'cloud' : g[r]); };
  const heroNow = sec => nameAt(sec, roundOf(sec) ? 6 : doneIn(sec)), isLeader = sec => doneIn(sec) >= 6 || roundOf(sec) > 0;
  const hero = () => esc(heroNow(world ? world.sec : S.sec)) || 'You', boss = () => Stories.BOSS[world.sec], leaderOf = r => Stories.LEADERS[r.clan.split(' ')[0]] || 'The leader of ' + r.clan;
  /* the rest of your clan: more animals of your own kind, each with a name and a coat. One more joins whenever you win a place */
  /* the ones who died. They are Star Ancestors now, and they stay with the clan forever */
  const starsOf = sec => S.stars[sec] || (S.stars[sec] = []), bossGone = sec => starsOf(sec).some(q => q.boss), livesOf = sec => S.lives[sec] == null ? 9 : S.lives[sec];
  const coatOf = sec => S.coat[sec] || 0;      // your own coat. It changes when you lead the clan as somebody new
  function kinOf(sec) {
    const K = S.kin[sec] || (S.kin[sec] = []), want = Math.max(4, 4 + Math.min(8, roundOf(sec) * 7 + Math.min(7, doneIn(sec))) - ((S.dark[sec] || {}).dead || 0)); let n = 0;
    while (K.length < want && n++ < 200) { const used = K.map(k => k.n).concat(S.mates[sec] || [], starsOf(sec).map(q => q.n)), first = (S.hero[sec] || {}).a, A = Stories.FIRST.filter(f => f !== first), fresh = A.filter(f => !used.some(u => u.startsWith(f))), name = choice(fresh.length ? fresh : A) + choice(Stories.LAST); if (!used.includes(name)) K.push({ n: name, c: [1, 2, 0, 3, 5, 4][K.length % 6] }); }
    return K;
  }
  const kinName = (sec, k) => (S.mates[sec] || [])[k] || kinOf(sec)[k].n, clanSize = sec => kinOf(sec).length + (bossGone(sec) ? 4 : 5);      // and you, the old leader, the medicine animal and two little ones
  function showClan(sec) {
    const an = byId[S.animal[sec]], K = kinOf(sec), lead = isLeader(sec), L = Stories.GROW[sec], fig = (name, what, o) => `<figure><canvas data-an="${an.id}" ${o || ''}></canvas><figcaption><b>${esc(name)}</b>${what}</figcaption></figure>`; save();
    modal(`<h2>${esc(clanOf(sec))}</h2><p>${clanSize(sec)} ${plural(an)} live here. ${K.length < 12 ? 'Win another place, and one more will join you!' : 'What a big clan!'}</p><div class="trio kin">${fig(heroNow(sec) || 'You', lead ? `You, the leader<br>❤️ ${livesOf(sec)} of 9 lives` : 'You', `data-coat="${coatOf(sec)}"${lead ? ' data-crown="1"' : ''}`)}${bossGone(sec) ? '' : fig(Stories.BOSS[sec], lead ? 'The old leader' : 'Our leader', lead ? '' : 'data-crown="1"')}${K.map((k, i) => fig(kinName(sec, i), i < 2 ? 'Walks with you' : i % 4 === 3 ? 'Guards the camp' : i % 4 === 2 ? 'Hunts for us' : 'Takes care of the little ones', `data-coat="${k.c}"`)).join('')}</div>${starsOf(sec).length ? `<h3>Watching over us from the stars</h3><div class="trio kin sky">${starsOf(sec).slice(-12).map(q => fig(q.n, q.boss ? 'Our first leader' : q.how === 'hero' ? 'Led us with nine lives' : q.why ? q.why : q.how === 'brave' ? 'Saved us in the Dark Forest' : 'Saved the little ones', 'data-coat="star"')).join('')}</div>` : ''}<div class="row"><button class="oval go">That is my clan</button></div>`, r => { $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; on(r, '.go', closeModal); });
  }
  function nameHero(sec, then) {
    const old = S.hero[sec] || {}, grown = isLeader(sec) || doneIn(sec) >= 2, A = shuffled(Stories.FIRST).slice(0, 5), Z = shuffled(Stories.LAST).slice(0, 5); let z = old.z || Z[0];
    const clean = v => { const a = v.replace(/[^\p{L}]/gu, '').slice(0, 9); return a && a[0].toUpperCase() + a.slice(1).toLowerCase(); };
    modal(`<h2>What is your name?</h2><canvas data-an="${S.animal[sec]}"></canvas><p>Pick the first part. The end of your name changes as you grow up!</p><div class="ideas" data-g="a">${A.map(n => `<button data-n="${n}">${n}</button>`).join('')}</div><input id="hn" maxlength="9" autocomplete="off" placeholder="Or type your own" aria-label="First part of your name" value="${esc(old.a || A[0])}">${grown ? `<p>Pick your warrior ending:</p><div class="ideas" data-g="z">${Z.map(n => `<button data-n="${n}">-${n}</button>`).join('')}</div>` : ''}<p class="grow"></p><div class="row"><button class="oval go">This is my name</button></div>`, r => {
      const inp = $('hn'), draw = () => { const a = clean(inp.value) || A[0], g = Stories.GROW[sec]; r.querySelector('.grow').innerHTML = [[g[0], 'little one'], [g[1], 'apprentice'], [grown ? z : '...', 'warrior'], ['star', 'leader']].map(q => `<span><b>${esc(a)}${q[0]}</b>${q[1]}</span>`).join(''); r.querySelectorAll('.ideas button').forEach(b => b.classList.toggle('pick1', b.parentNode.dataset.g === 'a' ? b.dataset.n === a : b.dataset.n === z)); };
      r.querySelectorAll('.ideas button').forEach(b => b.addEventListener('click', () => { snd.tap(); if (b.parentNode.dataset.g === 'a') inp.value = b.dataset.n; else z = b.dataset.n; draw(); })); inp.addEventListener('input', draw); draw();
      const ok = () => { S.hero[sec] = { a: clean(inp.value) || A[0], z: grown ? z : old.z || '' }; save(); closeModal(); then(); }; on(r, '.go', ok); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    });
  }
  function nameClan(sec, then) {
    const an = byId[S.animal[sec]];
    modal(`<h2>Name your clan</h2><canvas data-an="${an.id}"></canvas><input id="cn" maxlength="18" autocomplete="off" placeholder="Type a name" value="${esc(S.clan[sec] || '')}" aria-label="Clan name"><div class="ideas">${IDEAS.map(n => `<button data-n="${n}">${n}</button>`).join('')}</div><div class="row"><button class="oval go">This is our name</button></div>`, r => {
      r.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { snd.tap(); $('cn').value = b.dataset.n; }));
      const ok = () => { S.clan[sec] = $('cn').value.trim().replace(/\s+/g, ' ') || IDEAS[0]; save(); closeModal(); Snd.call(an.id); then(); };
      on(r, '.go', ok); $('cn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
    });
  }

  const stealText = an => an.steals.land ? `${an.steals.food[1]} or land` : an.steals.food[1];
  function openPick(sec) {
    show('pick'); const s = section(sec);
    $('pick-title').textContent = 'Pick your ' + s.group;
    $('pick-lead').textContent = `Your ${s.group} stays with you in all 7 places.`;
    $('pick-grid').innerHTML = inSection(sec).map(a => `<button class="pick" data-id="${a.id}"><canvas></canvas><b>${a.name}</b><p>${a.moves.map(m => m.name).join(', ')}</p><p>Steals ${stealText(a)} ${a.steals.food[0]}</p></button>`).join('');
    $('pick-grid').querySelectorAll('.pick').forEach(b => {
      Art.portrait(b.firstChild, byId[b.dataset.id], { t: 1 });
      b.addEventListener('click', () => { Snd.call(b.dataset.id); S.animal[sec] = b.dataset.id; save(); openMap(sec); if (!S.clan[sec]) nameClan(sec, () => openMap(sec)); });
    });
  }

  /* =======================================================================  page 2: the mountain with levels 1 to 6  */
  const FARSPOTS = [[30, 77], [67, 52], [34, 24]];
  const DARKI = 30, DARKSPOT = [16.5, 17];      // number 7, the Dark Forest
  const SPOTS = [[37, 89], [55, 74.5], [41, 60], [57, 45.5], [45, 31], [53, 16.5]];
  function openMap(sec, far) {
    if (!byId[S.animal[sec]]) return openPick(sec); far = !!far && !!farOf(sec);
    S.sec = sec; save(); show('map'); if (S.heir[sec]) setTimeout(() => { if (S.heir[sec] && screen === 'map' && !modalOpen()) chooseHeir(sec, () => { closeModal(); openMap(sec); }); }, 60);
    const s = section(sec), an = byId[S.animal[sec]], done = doneIn(sec);
    $('map-section').textContent = far ? farOf(sec).name : s.name; farButton(sec, far);
    $('map-who').innerHTML = `<b>${esc(S.clan[sec] || 'Your ' + s.group)}</b>${S.hero[sec] ? `<em>${esc(heroNow(sec))}</em>` : ''}${an.name}, ${rankAt(roundOf(sec) ? 6 : done).toLowerCase()}${isLeader(sec) ? `<br>❤️ ${livesOf(sec)} of 9 lives` : ''}${roundOf(sec) ? `<br>Adventure ${roundOf(sec) + 1}` : ''}`;
    $('map-hero').hidden = !S.hero[sec]; $('map-again').hidden = done < 6; $('map-again').classList.toggle('go', done > 6); Art.portrait($('map-animal'), an, { t: 1, coat: coatOf(sec), crown: done >= 6 || roundOf(sec) > 0 });
    $('map-spots').innerHTML = (far ? FAR[wet(sec)] : PLACES[sec]).map((p, n) => {
      const i = far ? n + 6 : n, done = far ? farOf(sec).done + 6 : doneIn(sec), XY = far ? FARSPOTS[n] : SPOTS[n], st = i < done ? 'done' : i === done ? 'now' : 'locked', dis = st === 'locked' ? 'disabled' : '';
      return `<div class="spot ${st}" style="left:${XY[0]}%;top:${XY[1]}%"><button class="oval num" data-i="${i}" ${dis} aria-label="Level ${i + 1}, ${p.name}${st === 'locked' ? ', locked' : ''}">${n + 1}</button>${st === 'now' ? `<button class="oval play" data-i="${i}">Play</button>` : ''}<span class="place">${p.name}</span></div>`;
    }).join('') + (far ? '' : (() => { const st = done > 6 ? 'done' : done === 6 ? 'now' : 'locked'; return `<div class="spot dark ${st}" style="left:${DARKSPOT[0]}%;top:${DARKSPOT[1]}%"><button class="oval num" data-i="${DARKI}" ${st === 'locked' ? 'disabled' : ''} aria-label="Level 7, the Dark Forest${st === 'locked' ? ', locked' : ''}">7</button>${st === 'now' ? `<button class="oval play" data-i="${DARKI}">Play</button>` : ''}<span class="place">${done > 6 ? 'Forest of Light' : 'The Dark Forest'}</span></div>`; })());
    $('map-spots').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { snd.tap(); introLevel(+b.dataset.i); }));
    far ? drawFarMap(sec) : drawMountain(sec);
    const now = $('map-spots').querySelector('.now'); if (now && innerWidth < 761) now.scrollIntoView({ block: 'nearest' });
  }
  /* the button for the secret: locked, ready, on the way, or open */
  function farButton(sec, far) {
    const b = $('map-far'), F = farOf(sec), T = trekOf(sec), ok = doneIn(sec) >= 3 || isLeader(sec); b.classList.toggle('go', !F && ok);
    b.textContent = far ? 'Back to the mountain' : F ? `🗝️ Go to ${F.name}` : T ? '🗝️ Go on with the journey' : ok ? '🗝️ The secret journey' : '🗝️ A secret';
    b.onclick = () => {
      snd.tap(); if (F) return openMap(sec, !far); if (ok) { if (!S.clan[sec]) return nameClan(sec, () => openMap(sec)); if (!S.hero[sec]) return nameHero(sec, () => openMap(sec)); return startTrek(); }
      modal(`<h2>A secret</h2><p>Four leaders are whispering. They stop when you come closer.</p><p>"Only leaders know about this," says ${Stories.BOSS[sec]}. "Win 3 places first. Then maybe I will tell you."</p><div class="row"><button class="oval go">I will find out!</button></div>`, r => on(r, '.go', closeModal));
    };
  }
  /* three new lands in the mist, behind the gate */
  function drawFarMap(sec) {
    const L = FAR[wet(sec)], water = sec === 'ocean'; const paint = () => {
      const { c, w, h } = fit($('map-canvas')); if (!w) return; c.clearRect(0, 0, w, h); const blob = (n, k) => { const [x, y] = FARSPOTS[n], X = x * w / 100, Y = y * h / 100 + 6, P = new Path2D(); for (let a = 0; a <= 64; a++) { const q = a / 64 * 6.2832, r = 1 + .09 * Math.sin(q * 3 + n * 2) + .05 * Math.sin(q * 7 + n); P.lineTo(X + Math.cos(q) * w * .285 * r * k, Y + Math.sin(q) * h * .128 * r * k); } P.closePath(); return [P, X, Y]; };
      c.save(); c.setLineDash([2, 13]); c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(122,88,46,.75)'; c.beginPath(); c.moveTo(w * .06, h * .985); c.quadraticCurveTo(w * .1, h * .86, w * .3, h * .8); c.quadraticCurveTo(w * .8, h * .78, w * .67, h * .55); c.quadraticCurveTo(w * .5, h * .36, w * .34, h * .27); c.stroke(); c.restore();
      L.forEach((p, n) => { const [P, X, Y] = blob(n, 1); Art.shade(c, X, Y + h * .1, w * .34, h * .075, .45); c.save(); c.translate(0, 13); c.fillStyle = '#6a5a48'; c.fill(P); c.restore(); c.save(); c.clip(P); c.translate(0, Y - h * .17); Art.ground(c, w, h * .34, p, Art.terrain(p, water), { scale: Math.min(.8, w / 760), seed: 71 + n * 17 }); c.restore(); c.save(); c.clip(P); const g = c.createLinearGradient(X - w * .28, 0, X + w * .3, 0); g.addColorStop(0, 'rgba(255,240,196,.28)'); g.addColorStop(.5, 'rgba(255,240,196,0)'); g.addColorStop(1, 'rgba(24,24,50,.34)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
        const sc = .72 * clamp(w / 560, .62, 1.1); [[-.74, -.3, .85], [.7, -.38, .85], [-.38, -.62, .8], [.34, -.66, .8], [-.82, .34, 1], [.8, .3, 1], [.52, .72, 1], [-.5, .76, 1]].forEach((q, k) => { c.save(); c.translate(X + q[0] * w * .25, Y + q[1] * h * .105 + 8); Art.shade(c, 0, 0, 20 * sc, 5 * sc, .4); c.scale(sc * q[2], sc * q[2]); Art.deco(c, p.deco[k % p.deco.length], k + n); c.restore(); }); });
      let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 40; i++) { const R = 30 + r() * 50, e = i % 2, x = R + (e ? (r() < .5 ? r() * .14 : 1 - r() * .14) : r()) * (w - R * 2), y = R + r() * (h - R * 2), g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(250,253,255,.45)'); g.addColorStop(1, 'rgba(250,253,255,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }
    };
    Art.load([], [...new Set([].concat(...L.map(p => p.deco)))]).then(() => { if (screen === 'map' && S.sec === sec) paint(); }); paint();
  }
  $('map-hero').addEventListener('click', () => { snd.tap(); nameHero(S.sec, () => openMap(S.sec)); });
  $('map-again').addEventListener('click', () => { snd.tap(); newAdventure(); });
  function newAdventure() {
    const sec = S.sec, an = byId[S.animal[sec]];
    modal(`<h2>A new adventure</h2><canvas data-an="${an.id}" data-coat="${coatOf(sec)}" data-crown="1"></canvas><p>You keep your ${low(an)}, ${esc(clanOf(sec))}, and your crown. All the places start again, with new clans, new problems and new bad guys.</p><div class="row"><button class="oval go">Start adventure ${roundOf(sec) + 2}</button><button class="oval no">Not yet</button></div>`, r => {
      on(r, '.go', () => { S.round[sec] = roundOf(sec) + 1; S.done[sec] = 0; delete S.dark[sec]; delete S.lives[sec]; save(); closeModal(); snd.rank(); openMap(sec); }); on(r, '.no', closeModal);
    });
  }
  $('map-kin').addEventListener('click', () => { snd.tap(); S.clan[S.sec] ? showClan(S.sec) : nameClan(S.sec, () => { openMap(S.sec); showClan(S.sec); }); });
  $('map-change').addEventListener('click', () => { snd.tap(); openPick(S.sec); });
  $('map-clan').addEventListener('click', () => { snd.tap(); nameClan(S.sec, () => openMap(S.sec)); });
  $('map-book').addEventListener('click', () => { snd.tap(); openBook(S.animal[S.sec]); });
  function fit(cv) {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return { c, w: r.width, h: r.height };
  }
  function drawMountain(sec) {
    const { c, w, h } = fit($('map-canvas')); if (!w) return; c.clearRect(0, 0, w, h); const water = sec === 'ocean';
    Art.load([], [...new Set(['darktree'].concat(...PLACES[sec].map(p => p.deco)))]).then(() => { if (screen === 'map' && S.sec === sec) paintMountain(sec, water); }); paintMountain(sec, water);
  }
  function paintMountain(sec, water) {
    const { c, w, h } = fit($('map-canvas')); c.clearRect(0, 0, w, h);
    const half = y => (.13 + .325 * Math.pow(clamp((y / h - .02) / .98, 0, 1), .8)) * w, mid = w * .48;
    const edge = (y, side) => mid + side * half(y) + Math.sin(y * .045 + side) * 7 + Math.sin(y * .13 + side * 2) * 3;
    const top = i => h * (SPOTS[i][1] - 9.6) / 100, land = new Path2D();
    Art.shade(c, mid, h - 8, w * .52, 16, .4);
    for (let i = 5; i >= 0; i--) {
      const p = PLACES[sec][i], y0 = i === 5 ? h * .062 : top(i), y1 = i ? top(i - 1) + 22 : h - 6, type = Art.terrain(p, water);
      const path = new Path2D(), up = [[edge(y0, -1), y0]]; path.moveTo(edge(y0, -1), y0);
      if (i === 5) path.quadraticCurveTo(mid - w * .05, y0 - 34, mid, y0 - 22), path.quadraticCurveTo(mid + w * .06, y0 - 14, edge(y0, 1), y0);
      else for (let k = 1; k <= 24; k++) { const x = edge(y0, -1) + (edge(y0, 1) - edge(y0, -1)) * k / 24, y = y0 + Math.sin(k * .85 + i * 2) * 6 + Math.sin(k * 2.3 + i) * 2.5; path.lineTo(x, y); up.push([x, y]); }
      for (let y = y0; y <= y1; y += 8) path.lineTo(edge(y, 1), y);
      path.lineTo(edge(y1, 1), y1); path.lineTo(edge(y1, -1), y1); for (let y = y1; y >= y0; y -= 8) path.lineTo(edge(y, -1), y); path.closePath(); land.addPath(path);
      c.save(); c.clip(path); c.translate(0, y0 - 40); Art.ground(c, w, y1 - y0 + 44, p, type, { scale: Math.min(.8, w / 760), seed: 40 + i * 13 }); c.restore();
      if (i < 5) { c.save(); c.clip(path); c.lineJoin = 'round'; [[13, .1], [6, .16]].forEach(q => { c.strokeStyle = `rgba(28,22,14,${q[1]})`; c.lineWidth = q[0]; c.beginPath(); up.forEach((v, k) => k ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); c.stroke(); }); c.restore(); }
    }
    /* sunlight from the left, shade on the right */
    c.save(); c.clip(land); const g = c.createLinearGradient(mid - w * .42, 0, mid + w * .46, 0); g.addColorStop(0, 'rgba(255,240,196,.26)'); g.addColorStop(.42, 'rgba(255,240,196,0)'); g.addColorStop(.6, 'rgba(24,24,50,0)'); g.addColorStop(1, 'rgba(24,24,50,.46)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.restore();
    const sc = .62 * clamp(w / 560, .62, 1.1);
    for (let i = 5; i >= 0; i--) {
      const p = PLACES[sec][i], y = h * SPOTS[i][1] / 100, hw = half(y);
      [[-.86, -10, .8], [.9, -12, .8], [-.7, 6, .92], [.72, 4, .92], [-.5, -8, .85], [.5, -12, .85], [-.88, 22, 1], [.86, 22, 1]].forEach((q, k) => {
        const x = mid + q[0] * hw; if (Math.abs(x - w * SPOTS[i][0] / 100 - (q[0] > 0 ? 60 : 0)) < 78) return;
        c.save(); c.translate(x, y + q[1] + 14); Art.shade(c, 0, 0, 20 * sc, 5 * sc, .4); c.scale(sc * q[2], sc * q[2]); Art.deco(c, p.deco[k % p.deco.length], k + i); c.restore();
      });
    }
    /* number 7: a dark forest next to the mountain. When it is destroyed, the sun shines there again */
    { const X = w * DARKSPOT[0] / 100, Y = h * DARKSPOT[1] / 100 + 8, won = doneIn(sec) > 6, rx = Math.min(w * .155, 96), ry = h * .062, P = new Path2D(); for (let a = 0; a <= 48; a++) { const q = a / 48 * 6.2832, r = 1 + .08 * Math.sin(q * 3 + 1) + .05 * Math.sin(q * 7); P.lineTo(X + Math.cos(q) * rx * r, Y + Math.sin(q) * ry * r); } P.closePath(); const pl = won ? FAR[water ? 'sea' : 'land'][1] : DARK[water ? 'sea' : 'land'];
      c.save(); c.setLineDash([2, 11]); c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = won ? 'rgba(122,88,46,.7)' : 'rgba(70,48,110,.6)'; c.beginPath(); c.moveTo(X + rx * .9, Y); c.quadraticCurveTo(w * .36, h * .1, mid - w * .07, h * .09); c.stroke(); c.restore();
      Art.shade(c, X, Y + ry * 1.1, rx * 1.15, ry * .7, .4); c.save(); c.translate(0, 9); c.fillStyle = won ? '#6a5a48' : '#2c2340'; c.fill(P); c.restore(); c.save(); c.clip(P); c.translate(0, Y - ry * 1.3); Art.ground(c, w * .4, ry * 2.6, pl, Art.terrain(pl, water), { scale: .6, seed: 17 }); c.restore();
      [[-.74, -.2, .62], [.76, -.25, .6], [-.36, -.62, .6], [.36, -.66, .64], [0, -.8, .7], [-.86, .5, .5], [.88, .46, .5]].forEach((q, k) => { c.save(); c.translate(X + q[0] * rx, Y + q[1] * ry + 4); const z = q[2] * clamp(w / 560, .7, 1.05); c.scale(z, z); Art.deco(c, won ? pl.deco[k % pl.deco.length] : 'darktree', k); c.restore(); });
      if (!won) { c.save(); c.translate(X, Y + 6); Art.smoke(c, 2.2, rx / 105); c.restore(); } }
    /* flag at the very top */
    c.save(); c.translate(mid, h * .062 - 18); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = '#6a4c34'; c.fillStyle = doneIn(sec) >= 6 ? '#e0b040' : '#b8485e'; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(12, -26, 25, -15); c.quadraticCurveTo(12, -14, 0, -6); c.fill(); c.beginPath(); c.moveTo(0, 5); c.lineTo(0, -23); c.stroke(); c.restore();
  }

  /* =======================================================================  a level: explore and mark  */
  const COLS = 6, ROWS = 5, ZW = 300, ZH = 250, WW = COLS * ZW, WH = ROWS * ZH, DEN = 24;   // den = bottom-left zone
  const MINE = '#f0407f', RIVAL_COL = [null, null, '#6a45b5', '#20508f', '#b5491c'];
  const GOAL_LAND = [8, 9, 10, 11, 12, 13, 13, 14, 14], GOAL_FOOD = [4, 6, 7, 8, 9, 10, 9, 10, 11], GOAL_WINS = [1, 2, 2, 3, 3, 4, 3, 4, 4], GOAL_FINDS = [2, 2, 3, 3, 4, 4, 4, 4, 4];
  /* the land behind the secret gate (levels 6 to 8), and the three lands you cross on the journey (20 to 22) */
  const FAR = { land: [
    { name: 'Sunset Coast', type: 'sand', ground: '#e6cf9a', patch: '#d8bd84', sky: '#ffdcbc', deco: ['palm', 'shell', 'rock', 'grass'], rivals: ['baldeagle', 'tiger', 'snappingturtle'], chief: 'brownbear' },
    { name: 'Fern Valley', type: 'grass', ground: '#93bd72', patch: '#83ad63', sky: '#d2ecd0', deco: ['fern', 'tree', 'mushroom', 'flower'], rivals: ['panda', 'redfox', 'hornedowl'], chief: 'elephant' },
    { name: 'Crystal Hills', type: 'cave', ground: '#9a90bd', patch: '#877daa', sky: '#cdc4ee', deco: ['crystal', 'rock', 'fern', 'crystal'], rivals: ['snowleopard', 'wolf', 'firesalamander'], chief: 'rhino' }], sea: [
    { name: 'Pearl Gardens', ground: '#8fd0c4', patch: '#7cc0b4', sky: '#cdeee8', deco: ['shell', 'coral', 'seaweed', 'star'], rivals: ['seaturtle', 'octopus', 'dolphin'], chief: 'hammerhead' },
    { name: 'Sunken City', ground: '#6fa7b5', patch: '#5f97a6', sky: '#bcdde6', deco: ['barrel', 'rock', 'kelp', 'shell'], rivals: ['seaotter', 'orca', 'octopus'], chief: 'whiteshark' },
    { name: 'Glowing Deep', ground: '#5577a8', patch: '#486998', sky: '#a9bfe6', deco: ['crystal', 'coral', 'bubbles', 'rock'], rivals: ['hammerhead', 'dolphin', 'seaturtle'], chief: 'orca' }] };
  const TREK = { land: [
    { name: 'The Endless Grass', type: 'grass', ground: '#c9bd6c', patch: '#b8ab5c', sky: '#fbe9bd', deco: ['grass', 'flower', 'bush', 'grass', 'acacia'], rivals: [], chief: 'lion' },
    { name: 'The Stone Teeth', type: 'rock', ground: '#b9b5a6', patch: '#a7a292', sky: '#d5dfe8', deco: ['rock', 'snowpine', 'pine', 'rock'], rivals: [], chief: 'wolf' },
    { name: 'The Edge of the World', type: 'sand', ground: '#e2cf9e', patch: '#d2bd88', sky: '#ffd9c0', deco: ['rock', 'palm', 'grass', 'shell'], rivals: [], chief: 'tiger' }], sea: [
    { name: 'The Long Current', ground: '#7cc3c8', patch: '#6cb3b9', sky: '#c8ebee', deco: ['seaweed', 'bubbles', 'shell', 'seaweed'], rivals: [], chief: 'orca' },
    { name: 'The Dark Trench', ground: '#4f7598', patch: '#446887', sky: '#9dbbd8', deco: ['rock', 'coral', 'kelp', 'rock'], rivals: [], chief: 'whiteshark' },
    { name: 'The Edge of the Sea', ground: '#86cdbf', patch: '#74bdae', sky: '#d4f0e8', deco: ['kelp', 'shell', 'star', 'rock'], rivals: [], chief: 'orca' }] };
  /* number 7 */
  const DARK = { land: { name: 'The Dark Forest', type: 'cave', ground: '#6b6182', patch: '#5a5170', sky: '#8a7fa8', deco: ['darktree', 'darktree', 'rock', 'mushroom', 'darktree'], rivals: [], chief: 'wolf' }, sea: { name: 'The Dark Forest', ground: '#46527a', patch: '#3b466a', sky: '#7d86ad', deco: ['darktree', 'kelp', 'rock', 'darktree'], rivals: [], chief: 'orca' } };
  const wet = sec => sec === 'ocean' ? 'sea' : 'land', placeAt = (sec, i) => i === DARKI ? DARK[wet(sec)] : i >= 20 ? TREK[wet(sec)][i - 20] : i >= 6 ? FAR[wet(sec)][i - 6] : PLACES[sec][i], farOf = sec => (S.far || {})[sec], trekOf = sec => (S.trek || {})[sec];
  /* three bad guys in every adventure, in places 2, 4 and 6. When they die, their shadows sink into the Dark Forest */
  const BAD_AT = [1, 3, 5], SHE = [0, 1, 0];
  function darkOf(sec) {
    const army = D => { const no = [S.animal[sec], ...D.bad.map(b => b.id)], kinds = shuffled(Stories.SHADOWPOOL[wet(sec)].filter(x => !no.includes(x))).slice(0, 5); D.army = shuffled(Stories.SHADOWNAMES).slice(0, 14).map((n, i) => ({ n, id: kinds[i % kinds.length] })); if (D.n) D.n = [0, 1, 2, 4, 5, 7, 8, 9][D.n] || 0; save(); return D; };
    if (S.dark[sec]) return S.dark[sec].army ? S.dark[sec] : army(S.dark[sec]); const used = [S.animal[sec]], log = S.badlog || (S.badlog = []);
    S.dark[sec] = { beat: 0, n: 0, bad: Stories.BADPOOL[wet(sec)].map(pool => { const id = choice(pool.filter(x => !used.includes(x))); used.push(id); return { id, n: pickNew(Stories.BADNAMES, log, 6) }; }) }; return army(S.dark[sec]);
  }
  const CARRY = 4, FADE = [360, 340, 320, 300, 280, 260];
  const ROCKZ = 5, STAR_AT = 40;                              // the Moonstone's piece of land; seconds after the full moon until the medicine animal wants to go there
  const STONES = 14, MOON_AT = 45, MOON_LONG = 150;            // where the clans meet; seconds until the full moon; how long it stays      // food you can carry; seconds until a scent is gone
  const START = { 2: [0, 1, 6, 7, 2, 12], 3: [4, 5, 10, 11, 3, 9], 4: [22, 23, 28, 29, 17, 27] };       // which zones each rival starts with
  const zoneAt = (x, y) => clamp(Math.floor(y / ZH), 0, ROWS - 1) * COLS + clamp(Math.floor(x / ZW), 0, COLS - 1);
  const zc = z => ({ x: (z % COLS + .5) * ZW, y: (Math.floor(z / COLS) + .5) * ZH });
  const next2 = z => { const x = z % COLS, y = Math.floor(z / COLS), r = []; if (x) r.push(z - 1); if (x < COLS - 1) r.push(z + 1); if (y) r.push(z - COLS); if (y < ROWS - 1) r.push(z + COLS); return r; };
  let world = null, battle = null;
  const keys = new Set(); let finger = null;

  /* how you get each kind of food: some runs away, some swims in a little pool, and some just grows there */
  const RUNS = { '🍖': '🐇', '🐁': '🐁', '🦗': '🦗', '🪰': '🪰', '🦑': '🦑', '🪱': '🪱', '🐌': '🐌' }, SWIMS = ['🐟', '🦞'], SLOW = ['🪱', '🐌'];
  const foodWay = (f, water) => RUNS[f] || (water && SWIMS.includes(f)) ? 'run' : SWIMS.includes(f) ? 'pool' : 'grow';

  /* names for the special places on the map: a word plus what is really there */
  const LAND = { tree: 'Oak', maple: 'Maple', acacia: 'Acacia', palm: 'Palm', pine: 'Pine', snowpine: 'Snow Pine', bush: 'Thicket', berry: 'Berry Bush', flower: 'Flower', grass: 'Grass', reed: 'Reeds', fern: 'Fern', mushroom: 'Mushroom', rock: 'Rock', cactus: 'Cactus', bamboo: 'Bamboo', ice: 'Ice Cliff', hay: 'Haystack', lily: 'Lily Pad', crystal: 'Crystal', coral: 'Coral', kelp: 'Kelp', seaweed: 'Seaweed', shell: 'Shell', star: 'Starfish', barrel: 'Barrel', bubbles: 'Bubble Spring' };
  const WORDS = ['Whispering', 'Crooked', 'Echo', 'Mossy', 'Ancient', 'Lightning', 'Hidden', 'Giant', 'Lonely', 'Sleeping', 'Golden', 'Secret'];
  const an_ = s => a_an(s)[0].toUpperCase() + a_an(s).slice(1);

  function introLevel(i) {
    if (i === DARKI) return darkIntro();
    if (!S.clan[S.sec]) return nameClan(S.sec, () => { openMap(S.sec); introLevel(i); });   // older saves have no clan name yet
    if (!S.hero[S.sec]) return nameHero(S.sec, () => { openMap(S.sec); introLevel(i); });
    const p = placeAt(S.sec, i), an = byId[S.animal[S.sec]], chief = byId[p.chief], food = an.steals.food;
    const help = !S.seenClan, fresh = !S.seenMoon; Art.load([an.id, p.chief, ...p.rivals, ...(BAD_AT.includes(i) ? [darkOf(S.sec).bad[BAD_AT.indexOf(i)].id] : [])], [...p.deco, 'rock', 'bush', 'stone', 'moonstone', 'highrock']);
    modal(`<h2>${p.name}</h2><canvas data-an="${p.chief}" data-crown="1"></canvas>
      <ul><li>Mark <b>${GOAL_LAND[i]}</b> pieces of land for ${esc(clanOf(S.sec))}.</li><li>${foodWay(food[0], S.sec === 'ocean') === 'grow' ? 'Gather' : 'Hunt'} <b>${GOAL_FOOD[i]}</b> ${food[1]} ${food[0]} for camp.</li><li>Discover <b>${GOAL_FINDS[i]}</b> special places.</li><li>Win <b>${GOAL_WINS[i]}</b> ${GOAL_WINS[i] === 1 ? 'battle' : 'battles'}.</li><li>Then beat the leader, a big ${low(chief)}!</li></ul>
      ${help ? `<div class="tips"><p><b>Explore.</b> Fog covers land you have not visited.</p><p><b>Mark borders.</b> Your scent fades. Go on patrol and press Renew, or other clans will sneak in.</p><p><b>Smell other clans.</b> Cross their border and they will come to battle you.</p></div>` : ''}
      ${fresh ? `<div class="tips new"><p><b>Hunt.</b> Prey can hear you. Press Stalk to creep up, then Pounce!</p><p><b>Heal.</b> Battles hurt. Find healing herbs 🍀 and take them to the medicine ${low(an)} at camp.</p><p><b>Full moon.</b> When the moon is full, all the clans meet in peace.</p><p><b>The Moonstone.</b> One night your medicine ${low(an)} will ask you to walk with her to the Moonstone, to hear the Star Ancestors. They warn you about a problem, and your clan has to solve it!</p></div>` : ''}
      <div class="row"><button class="oval go big">Go</button><button class="oval no">Not yet</button></div>`, r => {
      on(r, '.go', () => { closeModal(); S.seenHelp = S.seenClan = S.seenMoon = true; save(); startLevel(i); }); on(r, '.no', closeModal);
    });
  }

  function startLevel(i) {
    const sec = S.sec, place = placeAt(sec, i), an = byId[S.animal[sec]], d = zc(DEN);
    const owner = new Array(COLS * ROWS).fill(0); owner[DEN] = 1;
    /* if a rival is the same kind as you, a cousin from the same section takes its place */
    /* a new adventure has new neighbors */
    const other = roundOf(sec) ? shuffled([...new Set([...inSection(sec).map(q => q.id), ...place.rivals])].filter(id => id !== an.id && id !== place.chief)).slice(0, place.rivals.length) : place.rivals;
    const cast = other.map(id => id !== an.id ? id : (inSection(byId[id].sec).find(q => q.id !== an.id && !other.includes(q.id)) || byId[id]).id);
    const names = RIVAL_CLANS.filter(n => n !== S.clan[sec]).map((n, k) => [(k * 7 + i * 5 + sec.length * 3 + roundOf(sec) * 4) % 9, n]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const rivals = cast.map((id, k) => {
      const me = k + 2; START[me].forEach(z => { owner[z] = me; }); const h = zc(START[me][0]);
      return { an: byId[id], clan: names[k], id: me, x: h.x, y: h.y, home: START[me][0], face: 1, mode: 'wander', t: rand(0, 2), goal: null, walk: 0, bang: 0 };
    });
    /* special places to discover, each in a different piece of land away from camp */
    const words = WORDS.slice().sort(() => Math.random() - .5), far = owner.map((o, z) => z).filter(z => z !== DEN && z !== STONES && z !== ROCKZ && !next2(DEN).includes(z)).sort(() => Math.random() - .5);
    const kinds = [...new Set(place.deco)].filter(k => k !== 'grass'); if (kinds.length < 3) kinds.push('rock');
    const marks = []; for (const z of far) { if (marks.length === Math.max(4, GOAL_FINDS[i] + 1)) break; if (marks.some(m => next2(m.z).includes(z))) continue; const c = zc(z), kind = kinds[marks.length % kinds.length]; marks.push({ z, x: c.x - 78, y: c.y - 24, kind, seed: marks.length, name: `${words[marks.length]} ${LAND[kind]}`, found: false }); }
    const decos = []; for (let z = 0; z < COLS * ROWS; z++) { const c = zc(z); for (let k = 0; k < 3; k++) { let x, y, n = 0; do { x = c.x + rand(-ZW / 2 + 26, ZW / 2 - 26); y = c.y + rand(-ZH / 2 + 34, ZH / 2 - 12); } while (++n < 12 && (Math.hypot(x - c.x, (y - c.y) * 1.2) < (z === DEN ? 172 : z === STONES || z === ROCKZ ? 118 : 66) || marks.some(q => Math.hypot(q.x - x, q.y - y) < 74) || decos.some(q => Math.hypot(q.x - x, q.y - y) < 48))); decos.push({ x, y, kind: choice(place.deco), seed: Math.floor(rand(0, 12)) }); } }
    world = { sec, i, place, an, owner, rivals, decos, items: [], stash: 0, t: 0, shake: 0, chief: null, mark: null, grace: 2.5, sneakIn: 22 - i, foodIn: 8, wins: 0, needWins: GOAL_WINS[i], trail: [], cam: { x: d.x + 200, y: d.y }, rings: [],
      me: { x: d.x + 20, y: d.y + 72, face: 1, walk: 0 }, marks, finds: 0, needFinds: GOAL_FINDS[i], carry: 0, clan: clanOf(sec), scent: owner.map(o => o ? 1 : 0), fog: owner.map((o, z) => z === DEN || next2(DEN).includes(z) ? 0 : 1), seen: owner.map((o, z) => z === DEN || next2(DEN).includes(z)), zone: DEN, warnIn: 0, fullIn: 0, hp: 1, herb: 0, herbs: [], herbIn: 3, stalk: false, leap: null, tipIn: 0, moon: null, moonIn: MOON_AT + i * 5, starIn: STAR_AT, quest: null, msg: null, grown: roundOf(sec) ? 1 : [.74, .87][doneIn(sec)] || 1, night: 0, still: 0, way: foodWay(an.steals.food[0], sec === 'ocean'), ground: paintGround(place, sec), needLand: GOAL_LAND[i], needFood: GOAL_FOOD[i], water: sec === 'ocean' };
    owner.forEach((o, z) => { if (o > 1 && Math.random() < .75) addFood(z); }); for (let k = 0; k < 2; k++) addFood(choice(owner.map((o, z) => o ? -1 : z).filter(z => z >= 0)));
    for (let k = 0; k < 3; k++) addHerb();
    { const k = BAD_AT.indexOf(i); if (k >= 0 && darkOf(sec).beat <= k) { world.badIn = 14; world.badK = k; } }
    if (i < 6) { world.fates = rollGone(sec, i); world.fateIn = rand(35, 130); }
    if (i >= 2 && i < 6) addShades(i < 4 ? 2 : 3, world.owner.map((o, z) => z).filter(z => z !== DEN && z !== STONES && z !== ROCKZ && !next2(DEN).includes(z)));
    show('roam'); drawGoals(); alertMsg(''); setTimeout(() => Snd.call(an.id, .7), 350);
  }
  function addFood(z) { const c = zc(z); let x, y, n = 0; do { x = c.x + rand(-110, 110); y = c.y + rand(-70, 90); } while (++n < 9 && (world.items.some(i => Math.hypot(i.x - x, i.y - y) < 60) || ((z === STONES || z === ROCKZ) && Math.hypot(x - c.x, y - c.y) < 90))); world.items.push({ x, y, z, st: 'calm', t: rand(0, 3), runs: 0, face: Math.random() < .5 ? 1 : -1, hide: 0 }); }
  function addHerb() { const w = world, zs = w.owner.map((o, z) => o < 2 && z !== DEN ? z : -1).filter(z => z >= 0); if (!zs.length) return; const c = zc(choice(zs)); w.herbs.push({ x: c.x + (Math.random() < .5 ? -1 : 1) * rand(70, 120), y: c.y + rand(-80, 90) }); }
  const landCount = () => world.owner.filter(o => o === 1).length;

  /* the ground is painted once: grass, sand, snow, rock or sea floor */
  function paintGround(p, sec) { const cv = document.createElement('canvas'); cv.width = WW; cv.height = WH; Art.ground(cv.getContext('2d'), WW, WH, p, Art.terrain(p, sec === 'ocean'), { seed: 1 + Math.floor(rand(1, 9999)) }); return cv; }

  let alertT = 0;
  function alertMsg(m, ms) { const a = $('alert'); clearTimeout(alertT); if (!m) { a.classList.remove('show'); return; } a.textContent = m; a.classList.add('show'); alertT = setTimeout(() => a.classList.remove('show'), ms || 3800); }
  function drawGoals() {
    const w = world, L = landCount(), f = w.an.steals.food;
    const row = (t, have, need) => `<span class="${have >= need ? 'ok' : ''}">${t} ${have} of ${need}</span>`;
    const hp = Math.round(w.hp * 100); w.hpShown = hp;
    $('goals').innerHTML = `<b>${hero() === 'You' ? esc(w.clan) : hero()}</b><span class="life"><i style="width:${hp}%" class="${hp < 50 ? 'low' : hp < 80 ? 'mid' : ''}"></i></span><span class="sr">Health ${hp} percent</span>${w.herb ? `<span>Healing herbs 🍀 ${w.herb}</span>` : ''}${w.trek != null ? `<span>${w.place.name}</span>${w.carry ? `<span>${f[0]} ${w.carry}</span>` : ''}` : row('Land', L, w.needLand) + row(f[0] + ' at camp', w.stash, w.needFood) + row('Places found', w.finds, w.needFinds) + row('Battles won', w.wins, w.needWins)}${w.quest ? `<b class="quest">⭐ ${questInfo().txt}</b>` : ''}${w.chief ? '<b>Find the leader!</b>' : ''}`;
  }
  function checkGoals() {
    const w = world; if (!w.rivals.some(r => !r.friend)) w.needWins = Math.min(w.needWins, w.wins); drawGoals();
    if (w.trek != null) return;
    if (!w.chief && !w.moon && landCount() >= w.needLand && w.stash >= w.needFood && w.wins >= w.needWins && w.finds >= w.needFinds) {
      if (w.moonIn != null && w.rivals.length) { w.moonIn = 0; return; }        // the full moon always comes before the leader does
      if (w.starIn != null) { w.starIn = 0; return; }                            // and so does the walk to the Moonstone
      if (w.quest || w.msg) return;                                              // and the problem has to be solved
      if (w.fates) { w.fateIn = 0; return; }
      if (w.badIn != null) { w.badReady = true; w.badIn = 0; return; }           // and the bad guy has to be stopped
      const spots = [8, 9, 14, 15, 20, 21].map(zc).sort((a, b) => dist(b, w.me) - dist(a, w.me)), s = spots[1];
      w.chief = { an: byId[w.place.chief], x: s.x, y: s.y, face: -1, wait: 0, walk: 0 }; const cz = zoneAt(s.x, s.y); w.seen[cz] = true; Snd.call(w.place.chief);
      alertMsg(`The leader of the other clans is here! Follow the crown to find the ${low(w.chief.an)}.`, 6000); drawGoals();
    }
  }

  /* ---- what can Mark do right here? ---- */
  function markState() {
    const w = world, z = zoneAt(w.me.x, w.me.y), o = w.owner[z];
    if (w.trek != null) return { z, ok: false, why: 'We are only passing through. This is not our land.' };
    if (z === DEN) return { z, ok: false, why: 'This is your camp. It is always yours.' };
    if (o === 1) return w.scent[z] < .8 ? { z, ok: true, renew: true } : { z, ok: false, why: 'Your scent is strong here.' };
    if (o > 1) { const r = w.rivals.find(q => q.id === o); if (r.friend) return { z, ok: false, why: `${r.clan} are your friends. This is their land.` }; if (r.mode !== 'flee') return { z, ok: false, why: `This land smells like ${r.clan}. Win a battle first!` }; }
    if (!next2(z).some(n => w.owner[n] === 1)) return { z, ok: false, why: 'Mark land that touches your own land.' };
    return { z, ok: true };
  }
  function pressMark() {
    if (screen !== 'roam' || !world || paused() || world.mark) return;
    if (pushing()) return pushRock();
    const m = markState(); if (!m.ok) { toast(m.why); return; }
    world.mark = { z: m.z, t: 0, renew: m.renew }; snd.step();
  }
  $('mark-btn').addEventListener('pointerdown', e => { e.preventDefault(); pressMark(); });
  $('mark-btn').addEventListener('click', e => { if (e.detail === 0) pressMark(); });

  /* ---- hunting ---- */
  function take(k) {
    const w = world, it = w.items.splice(k, 1)[0], o = w.owner[it.z]; w.carry++; snd.get(); w.rings.push({ x: it.x, y: it.y, t: 0, text: '+1 ' + w.an.steals.food[0] }); if (w.stalk) setStalk(false);
    const r = o > 1 && !w.moon && w.rivals.find(q => q.id === o); if (!r || r.friend || r.truce) return;
    if (r.mode === 'wander' || r.mode === 'chase') { if (r.mode === 'wander') r.wake = .5; r.mode = 'chase'; r.t = 0; r.mad = 3; r.bang = 1; alertMsg(`You took food from ${r.clan}! The ${low(r.an)} is chasing you!`); }
  }
  /* prey listens. Walk and it hears you from far away; stalk and you can get close. After a few runs it gets tired. */
  function prey(dt) {
    const w = world, m = w.me; if (w.way === 'grow') return; const slow = SLOW.includes(w.an.steals.food[0]) ? .3 : 1;
    w.items.forEach(it => {
      it.t -= dt; const d = dist(it, m), hears = w.stalk ? 58 : m.walk > .3 ? 185 : 95;
      if (it.hide > 0) { it.hide -= dt; return; }
      if (it.st !== 'run' && d < hears && !w.leap && it.runs < 4) {
        it.runs++; snd.rustle(); if (w.fog[it.z] < 1 && it.runs === 1) w.rings.push({ x: it.x, y: it.y - 20, t: 0, text: '!' });
        if (w.way === 'pool') { it.hide = 1.5; it.t = 2; return; }
        it.st = 'run'; it.t = rand(.9, 1.3); it.a = Math.atan2(it.y - m.y, it.x - m.x) + rand(-.6, .6);
      }
      if (it.st === 'run') {
        const sp = (it.runs > 3 ? 90 : 215) * slow; let x = it.x + Math.cos(it.a) * sp * dt, y = it.y + Math.sin(it.a) * sp * dt; if (x < 40 || x > WW - 40) it.a = Math.PI - it.a; if (y < 60 || y > WH - 20) it.a = -it.a;
        it.face = Math.cos(it.a) > 0 ? 1 : -1; it.x = clamp(x, 40, WW - 40); it.y = clamp(y, 60, WH - 20); it.z = zoneAt(it.x, it.y); if (it.t < 0) { it.st = 'calm'; it.t = 1; }
      }
    });
  }
  const nearPrey = r => { const w = world; let b = null, bd = r; w.items.forEach((it, k) => { if (it.hide > 0 || w.fog[it.z] >= 1) return; const d = dist(it, w.me); if (d < bd) { bd = d; b = k; } }); return b; };
  function setStalk(v) { world.stalk = v; $('stalk-btn').classList.toggle('on', v); }
  function stalkButton() {
    const w = world, b = $('stalk-btn'), can = w.way !== 'grow' && !w.moon, close = can && w.stalk && nearPrey(150) != null, near = can && (w.stalk || nearPrey(330) != null);
    if (w.stalk && can && nearPrey(420) == null) setStalk(false); if (!can && w.stalk) setStalk(false);
    const txt = close ? 'Pounce!' : w.stalk ? 'Stalking' : 'Stalk'; if (b.textContent !== txt) b.textContent = txt; b.hidden = !near; b.classList.toggle('ready', close);
  }
  function pressStalk() {
    const w = world; if (screen !== 'roam' || !w || paused() || w.leap || w.mark || $('stalk-btn').hidden) return;
    const k = w.stalk ? nearPrey(150) : null;
    if (k == null) { setStalk(!w.stalk); snd.step(); return; }
    const it = w.items[k]; w.leap = { t: 0, x0: w.me.x, y0: w.me.y, x1: it.x, y1: it.y + 4, it }; w.me.face = it.x > w.me.x ? 1 : -1; snd.pounce();
  }
  function land() {
    const w = world, it = w.leap.it; w.leap = null; const k = w.items.indexOf(it);
    if (k >= 0 && dist(it, w.me) < 62 && !(it.hide > 0)) { if (w.carry >= CARRY) { toast('You can\'t carry any more. Take it home to camp!'); return; } w.rings.push({ x: w.me.x, y: w.me.y - 40, t: 0, text: 'Great catch!', big: true }); take(k); } else toast('It got away! Try to get closer first.');
    setStalk(false);
  }
  $('stalk-btn').addEventListener('pointerdown', e => { e.preventDefault(); pressStalk(); });
  $('stalk-btn').addEventListener('click', e => { if (e.detail === 0) pressStalk(); });

  /* ---- the full moon: once in every place, all the clans stop fighting and meet at the Meeting Stones ---- */
  function moonStep(dt) {
    const w = world; w.night += ((w.moon ? 1 : w.dark ? .5 : 0) - w.night) * Math.min(1, dt * 1.2); if (w.still > 0) w.still -= dt;
    if (!w.moon) {
      if (w.moonIn != null && !w.chief && (w.moonIn -= dt) < 0 && !w.rivals.some(r => r.mode === 'chase' || r.mode === 'steal') && !w.mark && !w.leap && w.rivals.length) {
        w.moonIn = null; w.moon = { t: 0 }; w.seen[STONES] = true; const c = zc(STONES); w.rivals.forEach((r, k) => { r.mode = 'gather'; r.goal = { x: c.x + [-104, 104, 34][k % 3], y: c.y + [34, 40, 86][k % 3] }; r.bang = 0; });
        snd.moon(); Snd.music('moon', w.sec, w.i); alertMsg('The moon is full! No battles tonight. Follow the moon to the Meeting Stones.', 6500);
      } else if ((w.moonIn == null || !w.rivals.length) && w.starIn != null && !w.chief && (w.starIn -= dt) < 0 && !w.rivals.some(r => r.mode === 'chase' || r.mode === 'steal' || r.mode === 'sneak') && !w.mark && !w.leap && w.grace <= 0) askStars();
      return;
    }
    if (w.moon.star) return starStep();
    w.moon.t += dt; const c = zc(STONES); if (Math.hypot(c.x - w.me.x, c.y + 40 - w.me.y) < 105) return gathering();
    if (w.moon.t > MOON_LONG) { endMoon(); alertMsg('The moon went down. You missed the gathering this time.'); }
  }
  function endMoon() { const w = world; w.moon = null; w.grace = 6; w.sneakIn = Math.max(w.sneakIn, 14); w.rivals.forEach(r => { r.mode = 'wander'; r.goal = homePoint(r); r.t = 0; r.rest = 1; }); Snd.music('explore', w.sec, w.i); checkGoals(); }
  /* no two gatherings in a row are the same */
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => (o || {})[k] || { me: esc(world.clan), an: low(world.an), food: world.an.steals.food[1], water: world.water ? 'warm water' : 'river', thief: world.water ? 'crab' : 'raven', gust: world.water ? 'wave' : 'wind' }[k] || m);
  const secretPlace = () => { const w = world, k = w.marks.filter(q => !q.found && !q.told)[0], zs = k ? [k.z].concat(next2(k.z)) : w.seen.map((s, z) => s ? -1 : z).filter(z => z >= 0).slice(0, 6); zs.forEach(z => { w.seen[z] = true; }); if (k) k.told = true; return k ? `The ${k.name} is on your map now!` : 'You have more land on your map now!'; };
  const strong = secs => { const w = world; w.owner.forEach((o, z) => { if (o === 1) w.scent[z] = 1; }); w.still = secs; };
  const plural = an => (low(an) + 's').replace('wolfs', 'wolves').replace('foxs', 'foxes').replace('octopuss', 'octopuses').replace('lynxs', 'lynxes').replace('huskys', 'huskies');
  const GATHER = ['talk', 'story', 'contest', 'quarrel', 'naming', 'promise'], SKIES = ['clear', 'meteors', 'aurora', 'mist', 'snow'];
  const ROCKTOP = 68;                                                          // how high the top of the High Rock is
  function gathering(force) {
    const w = world, lead = isLeader(w.sec); keys.clear(); finger = null; snd.moon(); Snd.call(w.an.id, .6);
    const kinds = GATHER.filter(k => k !== 'quarrel' || w.rivals.length > 1), kind = force || pickNew(S.gathers.length ? kinds : ['talk'], S.gathers, 4); w.sky = choice((w.water ? ['clear', 'aurora', 'mist'] : SKIES).filter(k => k !== S.lastSky)); S.lastSky = w.sky; w.gatherKind = kind; save();
    const speakers = w.rivals.slice(0, 3), PARTS = 5; let part = 1;
    const card = (title, html, then, who) => modal(`<div class="parts" role="img" aria-label="Part ${part} of ${PARTS}">${Array.from({ length: PARTS }, (_, i) => `<i class="${i < part ? 'on' : ''}"></i>`).join('')}</div><h2>${title}</h2><canvas id="moon-canvas"></canvas>${html}`, r => { $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; drawGathering($('moon-canvas'), who); then(r); });
    const ours = { an: w.an };

    /* 1. everyone arrives */
    const arrive = () => card('The full moon gathering', `<p>One by one, the clans walk into the moonlight. ${speakers.map((r, i) => `${i ? 'the' : 'The'} ${plural(r.an)} of ${r.clan}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} ${speakers.length > 1 ? 'are' : 'is'} here. Tonight, nobody fights.</p><p>${lead ? `You are a leader now, ${hero()}. Your place is on top of the High Rock!` : `${boss()} climbs the High Rock with the other leaders. You find a good place to sit, ${hero()}.`}</p><div class="row"><button class="oval go big">${lead ? 'Climb the High Rock' : 'Sit down and listen'}</button></div>`, r => on(r, '.go', () => { part = 2; leaderTalk(0); }), { arrive: true });

    /* 2. each leader speaks from the High Rock, and you may ask something */
    const news = shuffled(Stories.NEWS.map((n, i) => i).filter(i => !(S.heard || []).includes(i)));
    const leaderTalk = n => {
      const r = speakers[n], N = Stories.NEWS[news[n]]; if (!r) { part = 3; return ourTurn([]); } S.heard = [news[n]].concat((S.heard || []).filter(v => typeof v === 'number')).slice(0, 9); Snd.call(r.an.id, .5);
      const next = b => on(b, '.nx', () => leaderTalk(n + 1));
      card(`${leaderOf(r)} speaks`, `<div class="talk"><p><b>${leaderOf(r)}, leader of ${r.clan}:</b> "${N.n}"</p></div><div class="col"><button class="oval go" data-a="1">Ask: "${N.q}"</button><button class="oval nx">Cheer for ${r.clan}</button></div>`, m => { next(m); on(m, '[data-a]', () => { snd.tap(); m.querySelector('.talk').insertAdjacentHTML('beforeend', `<p><b>${hero()}:</b> "${N.q}"</p><p><b>${leaderOf(r)}:</b> "${N.a.replace(/"([^"]*)"/g, '\'$1\'')}"</p>`); const col = m.querySelector('.col'); col.innerHTML = `<button class="oval go nx">${speakers[n + 1] ? 'Listen to the next leader' : 'Now it is our turn'}</button>`; next(col); }); }, { on: r.an });
    };

    /* 3. our clan's news. Everything on the list is really true */
    const ourTurn = told => {
      const f = w.an.steals.food, place = w.marks.find(k => k.found), mate = (S.mates[w.sec] || [])[0], all = [
        place && ['place', `We discovered the ${place.name}.`, 'Everyone wants to know what it looks like. The little ones ask to see it right now.'],
        w.stash > 0 && ['food', `Nobody is hungry. Our food pile has ${w.stash} ${f[0]} in it.`, '"Your hunters are good," says one leader. Somebody\'s belly makes a loud noise.'],
        w.wins > 0 && ['wins', `We won ${w.wins} ${w.wins === 1 ? 'battle' : 'battles'} on this land.`, 'Some warriors look at their paws. Then an old one says, "It was a fair fight."'.replace('their paws', 'the ground')],
        S.saved > 0 && ['saved', `We solved ${S.saved} ${S.saved === 1 ? 'problem' : 'problems'} for the Star Ancestors.`, 'It gets very quiet. Even the leaders on the High Rock bow their heads to you.'],
        mate && ['mate', `${esc(mate)} is a warrior now.`, `"${esc(mate)}! ${esc(mate)}!" call all the clans together.`],
        landCount() > 1 && ['land', `We take care of ${landCount()} pieces of land.`, 'One leader looks at the map in the sand and nods slowly.'],
        ['little', 'Our little ones made up a new game.', '"Teach us!" shout all the other little ones. Soon they are chasing each other around the stones.'],
        ['den', 'Our camp is safe and everyone is well.', '"That is the best news of all," says the oldest one in the circle.']
      ].filter(Boolean).slice(0, 6), left = all.filter(q => !told.includes(q[0])), last = all.find(q => q[0] === told[told.length - 1]);
      card(lead ? `${hero()} speaks` : 'Our turn to speak', `${last ? `<div class="talk"><p><b>${lead ? hero() : boss()}:</b> "${last[1]}"</p><p>${last[2]}</p></div>` : `<p>${lead ? 'Everyone looks up at you. What news will you share from the High Rock?' : `${boss()} looks down at you. "${hero()}, what should I tell the clans?"`}</p>`}${told.length < 2 ? `${last ? '<p>What else?</p>' : ''}<div class="col">${left.map(q => `<button class="oval" data-k="${q[0]}">${q[1]}</button>`).join('')}</div>` : '<div class="row"><button class="oval go big">The leaders climb down</button></div>'}`, r => { left.forEach(q => on(r, `[data-k="${q[0]}"]`, () => { snd.find(); ourTurn(told.concat(q[0])); })); on(r, '.go', () => { part = 4; walkAround([]); }); }, { on: w.an });
    };

    /* 4. walk around and talk to somebody */
    const folks = shuffled(Stories.MINGLE.map((m, i) => i).filter(i => (i !== 2 || w.wins > 0) && !(S.met || []).includes(i))).slice(0, 4).map((i, n) => ({ i, m: Stories.MINGLE[i], r: w.rivals[n % w.rivals.length] }));
    const walkAround = seen => card('Under the moonlight', `<p>${seen.length ? 'The moon is still high. Who else do you want to talk to?' : 'Now everybody can walk around and talk. Who do you want to sit with?'}</p><div class="col">${folks.map((f, n) => seen.includes(n) ? '' : `<button class="oval" data-n="${n}">${f.m.who} from ${f.r.clan}</button>`).join('')}${seen.length ? '<button class="oval go nx">See what is happening by the High Rock</button>' : ''}</div>`, r => {
      folks.forEach((f, n) => on(r, `[data-n="${n}"]`, () => { S.met = [f.i].concat(S.met || []).slice(0, 5); Snd.call(f.r.an.id, .4); card(`${f.m.who}`, `<div class="talk"><p><b>${f.m.who} from ${f.r.clan}:</b> ${f.m.say}</p></div><div class="col">${f.m.r.map((q, k) => `<button class="oval" data-k="${k}">${q[0]}</button>`).join('')}</div>`, m => f.m.r.forEach((q, k) => on(m, `[data-k="${k}"]`, () => { snd.tap(); m.querySelector('.talk').insertAdjacentHTML('beforeend', `<p><b>${hero()}:</b> ${q[0]}</p><p>${q[1]}</p>`); const col = m.querySelector('.col'), now = seen.concat(n); col.innerHTML = '<button class="oval go nx">Say goodbye</button>'; on(col, '.nx', () => { if (now.length >= 2) { part = 5; main(); } else walkAround(now); }); })), { chat: f.r.an }); })); on(r, '.nx', () => { part = 5; main(); });
    }, {});

    /* 5. something special, different every time, and then goodbye */
    const done = msg => { snd.find(); card('The moon goes down', `<p>${msg}</p><div class="talk stars"><p><b>${lead ? hero() : boss()}:</b> ${choice(Stories.CLOSING)}</p></div><div class="row"><button class="oval go big">Good night, clans!</button></div>`, r => on(r, '.go', () => { closeModal(); const late = w.sneakIn; endMoon(); if (w.angry) { w.sneakIn = w.angry; w.angry = 0; } else w.sneakIn = Math.max(late, w.sneakIn); alertMsg('The gathering is over. Until the next full moon!', 4000); }), { on: w.an }); };
    const main = () => events[kind]();
    const events = {
      talk() {
        const f = w.an.steals.food;
        card('What does our clan need?', `<p>The clans sit close together now. This is a good time to ask for something. What will ${hero()} do?</p><div class="col"><button class="oval go" data-m="news">Ask about secret places</button><button class="oval go" data-m="scent">Show how strong we are</button><button class="oval" data-m="friend" ${w.stash >= 2 ? '' : 'disabled'}>Share 2 ${f[1]} ${f[0]} and make a friend</button></div>`, r => {
          on(r, '[data-m=news]', () => done(secretPlace())); on(r, '[data-m=scent]', () => { strong(60); done('All the clans respect you. Your scent will stay strong for a whole minute!'); });
          on(r, '[data-m=friend]', () => modal(`<h2>Who will be your friend?</h2><p>Friends don't sneak onto your land, and you may walk on theirs.</p><div class="col">${w.rivals.map((q, k) => `<button class="oval ${k ? '' : 'go'}" data-f="${q.id}">${q.clan}, the ${plural(q.an)}</button>`).join('')}</div>`, m => { $('modal-sheet').classList.remove('wide'); w.rivals.forEach(q => on(m, `[data-f="${q.id}"]`, () => { q.friend = true; w.stash -= 2; done(`${q.clan} and ${w.clan} are friends now!`); })); }));
        });
      },
      story() {
        const T = Stories.TALES[pickNew(Stories.TALES.map((t, i) => i), S.tales || (S.tales = []), 5)], who = choice(w.rivals); save();
        card('A story in the moonlight', `<p>Everyone sits down in a circle. The oldest ${low(who.an)} of ${who.clan} tells a story.</p><div class="talk stars"><p><b>${T.t}</b></p>${T.x.map(p => `<p>${p}</p>`).join('')}</div><p>"Now tell me, ${hero()}. ${T.q}"</p><div class="col">${shuffled(T.o).map(o => `<button class="oval" data-o="${T.o.indexOf(o)}">${o}</button>`).join('')}</div><p class="hush" role="status"></p>`, r => r.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => {
          if (b.dataset.o !== '0') { snd.wrong(); b.disabled = true; r.querySelector('.hush').textContent = '"Hmm, not quite. Think about the story again."'; return; } snd.right(); done(`"Wise answer!" The old one whispers a secret to you. ${secretPlace()}`); })));
      },
      contest() { card('The big jump contest', `<p>Tonight the clans play! Every clan picks one jumper. You get 3 jumps, and your best one counts.</p><div class="row"><button class="oval go big">Let's jump!</button></div>`, r => on(r, '.go', () => jumpContest(done))); },
      quarrel() {
        const [a, b] = shuffled(w.rivals), Q = choice(Stories.QUARRELS), n = 2 * Math.floor(rand(4, 9)), opts = shuffled([['fair', Q.fair(n)], ['one', Q.one], ['none', Q.none]]);
        card('Two clans cannot agree', `<p><b>${a.clan}</b> and <b>${b.clan}</b> are growling at each other. ${Q.x(n, w.an.steals.food[1])}</p><p>"Let ${esc(w.clan)} decide!" everyone says. What is fair?</p><div class="col">${opts.map(o => `<button class="oval" data-q="${o[0]}">${o[1]}</button>`).join('')}</div>`, r => {
          on(r, '[data-q=fair]', () => { a.friend = b.friend = true; done(`Everyone nods. "That is fair." ${a.clan} and ${b.clan} are both your friends now!`); });
          on(r, '[data-q=one]', () => { a.friend = true; w.angry = 14; done(`${a.clan} is happy, but ${b.clan} walks away angry. Watch your borders!`); });
          on(r, '[data-q=none]', () => { w.angry = 16; done('Now both clans are grumpy. Maybe next time you can find a way to share.'); });
        });
      },
      naming() {
        const A = shuffled(Stories.FIRST).slice(0, 4), Z = shuffled(Stories.LAST).slice(0, 4); let a = A[0], z = Z[0];
        card('A new warrior', `<p>A young ${low(w.an)} from ${esc(w.clan)} was very brave this month. Tonight, under the full moon, she becomes a warrior. What will her warrior name be?</p><div class="ideas" data-g="a">${A.map(n => `<button data-n="${n}">${n}</button>`).join('')}</div><div class="ideas" data-g="z">${Z.map(n => `<button data-n="${n}">-${n}</button>`).join('')}</div><input id="wn" maxlength="16" autocomplete="off" aria-label="Warrior name"><p>Mix two parts, or type your own.</p><div class="row"><button class="oval go">This is her name</button></div>`, r => {
          const set = () => { $('wn').value = a + z; r.querySelectorAll('.ideas button').forEach(b => b.classList.toggle('pick1', b.dataset.n === a || b.dataset.n === z)); }; set(); r.querySelectorAll('.ideas button').forEach(b => b.addEventListener('click', () => { snd.tap(); if (b.parentNode.dataset.g === 'a') a = b.dataset.n; else z = b.dataset.n; set(); }));
          const ok = () => { const n = $('wn').value.trim().replace(/\s+/g, ' ') || a + z; S.mates[w.sec] = [n].concat(S.mates[w.sec] || []).slice(0, 2); save(); strong(60); done(`All the clans call her name: "${n}! ${n}!" She will walk beside you now.`); snd.rank(); };
          on(r, '.go', ok); $('wn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
        });
      },
      promise() {
        card('A promise under the moon', `<div class="talk"><p><b>${w.rivals[0].clan}:</b> "Something is wrong. The birds are quiet, and the ground feels strange."</p>${w.rivals[1] ? `<p><b>${w.rivals[1].clan}:</b> "We feel it too. What if it is too big for one clan?"</p>` : ''}</div><p>Everyone is quiet. Then they look at you. What will you say?</p><div class="col"><button class="oval go" data-p="1">"If trouble comes, we will all help each other."</button><button class="oval" data-p="0">"${esc(w.clan)} does not need any help."</button></div>`, r => {
          on(r, '[data-p="1"]', () => { w.pledge = true; done('Every clan comes close together. "We promise!" If trouble comes, they will be there.'); });
          on(r, '[data-p="0"]', () => { strong(60); done('The clans go home, a little sad. Your scent is strong, but so are your worries.'); });
        });
      }
    };
    arrive();
  }
  /* a jumping game: stop the moon in the green part */
  function jumpContest(done) {
    const w = world, scores = w.rivals.map(() => Math.round(rand(8, 14))), top = Math.max(...scores); let tries = 0, best = 0, hop = null, where = 0; const t0 = performance.now();
    modal(`<h2>The big jump contest</h2><canvas id="moon-canvas"></canvas><div id="bar"><b></b></div><p class="hush" role="status">Press Jump when the moon is in the green part!</p><div class="row"><button class="oval go big">Jump!</button></div>`, r => {
      $('modal-sheet').classList.add('wide'); const dot = r.querySelector('#bar b'), msg = r.querySelector('.hush'), btn = r.querySelector('.go');
      const spin = now => { if (!dot.isConnected) return; if (!hop) { where = .5 + .5 * Math.sin((now - t0) / 1000 * (2.2 + tries * .5)); dot.style.left = where * 100 + '%'; } requestAnimationFrame(spin); }; requestAnimationFrame(spin);
      scene($('moon-canvas'), (c, W, H, t) => {
        const k = nightSky(c, W, H, t, true, w.sky), Y = H * .94; [[-.44, .8, 1.4], [.44, .8, 1.4]].forEach((q, i) => at(c, W / 2 + q[0] * W, H * q[1], q[2] * k, () => Art.deco(c, w.water ? 'coral' : 'stone', i))); w.rivals.forEach((q, i) => at(c, W * (.84 - i * .15), H * (.8 - (i % 2) * .05), .5 * k, () => Art.animal(c, q.an, { t: t + i }), -1));
        let x = W * .16, y = Y, m = 0; if (hop) { const q = clamp((performance.now() - hop.t) / 700, 0, 1); x += hop.d / 18 * W * .56 * q; y -= Math.sin(Math.PI * q) * H * .34; m = q < 1 ? .6 : 0; } c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; for (let i = 0; i <= 18; i += 3) { const a = W * .16 + i / 18 * W * .56; c.beginPath(); c.moveTo(a, Y + 2); c.lineTo(a, Y + 9 * k); c.stroke(); }
        inNight(c, W, H, .5); Art.shade(c, x, Y, 40 * k, 7 * k, .4); at(c, x, y, .8 * k, () => Art.animal(c, w.an, { t: t + 2, mouth: m, coat: coatOf(w.sec) }));
      });
      btn.addEventListener('click', () => {
        if (tries >= 3 && !btn.disabled) { if (best >= top) { w.swift = true; done('Every clan cheers for you! Your legs feel so strong that you run faster in this place.'); } else { strong(60); done('A good game! The clans had fun, and your scent stays strong for a whole minute.'); } return; }
        if (hop) return; const d = Math.max(3, Math.round(18 * (1 - Math.abs(where - .5) * 1.5))); tries++; best = Math.max(best, d); hop = { t: performance.now(), d }; snd.pounce(); btn.disabled = true;
        setTimeout(() => {
          if (!btn.isConnected) return; snd.step(); btn.disabled = false; if (tries < 3) { msg.textContent = `You jumped ${d} feet! ${3 - tries} more ${tries === 2 ? 'jump' : 'jumps'}.`; setTimeout(() => { hop = null; }, 500); return; }
          msg.textContent = `You jumped ${d} feet! Your best jump: ${best} feet. ${w.rivals.map((q, i) => `${q.clan}: ${scores[i]}`).join(', ')}.`; btn.textContent = best >= top ? 'We won!' : 'Good game!'; best >= top ? snd.win() : snd.find();
        }, 760);
      });
    });
  }
  function drawGathering(cv, who) {
    who = who || {}; scene(cv, (c, W, H, t) => {
      const w = world, k = nightSky(c, W, H, t, true, w.sky), mx = W * ({ aurora: .8, mist: .22, snow: .68 }[w.sky] || .5), my = H * .24, mr = 42 * k, gl = c.createRadialGradient(mx, my, mr * .8, mx, my, mr * 4); gl.addColorStop(0, 'rgba(255,248,214,.5)'); gl.addColorStop(1, 'rgba(255,248,214,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
      const mg = c.createRadialGradient(mx - 12 * k, my - 12 * k, 4, mx, my, mr); mg.addColorStop(0, '#fffdf0'); mg.addColorStop(1, '#e6dbb4'); c.fillStyle = mg; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill(); [[-14, -10, 9], [12, 8, 12], [-8, 18, 6], [18, -18, 5], [-22, 8, 4]].forEach(q => { c.fillStyle = 'rgba(168,156,120,.35)'; c.beginPath(); c.arc(mx + q[0] * k * .9, my + q[1] * k * .9, q[2] * k, 0, 7); c.fill(); });
      [[-.42, .8, 1.5], [.42, .8, 1.5], [-.27, .74, 1.45], [.27, .74, 1.45]].forEach((q, i) => at(c, W / 2 + q[0] * W, H * q[1], q[2] * k, () => Art.deco(c, w.water ? 'coral' : 'stone', i)));
      at(c, W / 2, H * .84, 1.5 * k, () => Art.deco(c, 'highrock', 0)); const talk = Math.sin(t * 4) > .4 ? .5 : 0, mine = who.on === w.an;
      if (who.on) at(c, W / 2 - 3 * k, H * .84 - ROCKTOP * 1.5 * k, .72 * k, () => Art.animal(c, who.on, { t: t + 1, crown: true, mouth: talk }), mine ? 1 : -1);
      const walk = who.arrive ? clamp(1 - t / 3.2, 0, 1) : 0;
      if (who.chat) { at(c, W * .33, H * .97, 1.05 * k, () => Art.animal(c, w.an, { t, coat: coatOf(w.sec) })); at(c, W * .67, H * .97, 1.0 * k, () => Art.animal(c, who.chat, { t: t + 2, mouth: talk }), -1); }
      else { const spots = [[-.33, .92, 1], [.34, .92, -1], [.2, .99, -1]]; w.rivals.forEach((r, i) => { if (r.an === who.on) return; const q = spots[i % 3], far = walk * W * .5; at(c, W / 2 + q[0] * W - q[2] * far, H * q[1], .84 * k, () => Art.animal(c, r.an, { t: t + i, walk: walk > 0 ? 1 : 0 }), q[2]); });
        if (!(mine && isLeader(w.sec))) at(c, W / 2 - .13 * W - walk * W * .6, H * .99, .98 * k, () => Art.animal(c, w.an, { t: t + 3, walk: walk > 0 ? 1 : 0, mouth: who.on || who.arrive ? 0 : talk, coat: coatOf(w.sec) })); } inNight(c, W, H, .62);
    });
  }

  /* ---- the Moonstone: the medicine animal walks there at night to hear the Star Ancestors, then tells the leader what they said ---- */
  const rockAt = () => { const c = zc(ROCKZ); return { x: c.x + 84, y: c.y - 26 }; };
  const moonSpot = () => { const w = world; if (!w.moon.star) { const c = zc(STONES); return { x: c.x, y: c.y + 40 }; } if (w.moon.star === 'go') { const c = rockAt(); return { x: c.x, y: c.y + 30 }; } const c = zc(DEN); return { x: c.x + 30, y: c.y + 60 }; };
  const med = () => 'medicine ' + low(world.an);
  function askStars() {
    const w = world; w.starIn = null; keys.clear(); finger = null; snd.moon();
    modal(`<h2>The Moonstone is calling</h2><canvas id="moon-canvas"></canvas><p>Tonight your ${med()} must travel to the Moonstone and listen to the Star Ancestors. They are the brave ${low(w.an)}s of long ago, and now they live in the stars.</p><p>Will you walk with her and keep her safe? Every clan lets a medicine animal pass in peace.</p><div class="row"><button class="oval go big">Go with her</button><button class="oval no">Not tonight</button></div>`.replace('wolfs', 'wolves').replace('foxs', 'foxes').replace('lynxs', 'lynxes').replace('octopuss', 'octopuses').replace('huskys', 'huskies'), r => {
      $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), (c, W, H, t) => drawRock(c, W, H, t, 0));
      on(r, '.go', () => { closeModal(); w.moon = { t: 0, star: 'go' }; w.seen[ROCKZ] = true; w.rivals.forEach(q => { if (q.mode !== 'flee') { q.mode = 'wander'; q.goal = null; } }); Snd.music('moon', w.sec, w.i); alertMsg(`Lead the ${med()} to the Moonstone. Follow the star!`, 6500); });
      on(r, '.no', () => { closeModal(); w.msg = pickProblem(); tellLeader(); });
    });
  }
  function starStep() { const w = world, q = moonSpot(); if (Math.hypot(q.x - w.me.x, q.y - w.me.y) < 100) w.moon.star === 'go' ? starScene() : tellLeader(); }

  /* what the ancestors say. Each saying is a little riddle, and the leader needs to know what it means */
  const ANCESTORS = ['Grandmother Dusk', 'Old Northwind', 'Little Comet', 'Great-Grandfather Oak', 'Silver Rain', 'Brave Ember'];
  function pickProblem() {
    const w = world, Q = Stories.QUESTS, enemies = w.rivals.filter(r => !r.friend); let ids = Object.keys(Q).filter(id => id === 'lost' || id === 'sick' || id === 'storm' || (id === 'hungry' && enemies.length) || (id === 'words' && w.rivals.length > 1) || (Q[id].together && w.rivals.length));
    const lately = S.problems.slice(0, 2); if (w.rivals.length && (w.pledge || (lately.length > 1 && !lately.some(id => Q[id] && Q[id].together)))) ids = ids.filter(id => Q[id].together);   // now and then, a problem too big for one clan
    const id = pickNew(ids, S.problems, 5); save(); return { id, say: choice(Q[id].say), mean: Q[id].mean };
  }
  function starScene() {
    const w = world, msg = pickProblem(), who = ANCESTORS.slice().sort(() => Math.random() - .5), lost1 = starsOf(w.sec).length ? esc(choice(starsOf(w.sec)).n) : ''; if (lost1) who[0] = lost1; keys.clear(); finger = null; w.msg = msg; Snd.call(w.an.id, .4);
    let begun = 0; const draw = (c, W, H, t) => { if (begun && !begun.at) begun.at = t; drawRock(c, W, H, t, begun ? Math.min(1, (t - begun.at) / 1.6) : 0); };
    modal(`<h2>The Moonstone</h2><canvas id="moon-canvas"></canvas><p>The Moonstone glows. The ${med()} walks up close, closes her eyes, and gets ready to touch it with her nose.</p><div class="row"><button class="oval go big">Touch the Moonstone</button></div>`, r => {
      $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), draw);
      on(r, '.go', () => { begun = { at: 0 }; snd.moon(); setTimeout(() => snd.heal(), 500);
        const cv = $('moon-canvas'), box = $('modal-sheet'); [...box.children].forEach(n => { if (n !== cv) n.remove(); });
        cv.insertAdjacentHTML('beforebegin', '<h2>The Star Ancestors</h2>'); cv.insertAdjacentHTML('afterend', `<div class="talk stars"><p><b>${who[0]}:</b> "${lost1 ? `Hello, old friend! It is me. Nothing hurts up here. I watch over ${esc(w.clan)} every night.` : `Welcome, ${med()}. We watch over ${esc(w.clan)} every night.`}"</p><p><b>${who[1]}:</b> "${msg.say}"</p><p><b>${who[0]}:</b> "Remember our words, and carry them to your leader."</p></div><div class="row"><button class="oval go big">We will remember</button></div>`);
        on(box, '.go', () => { closeModal(); w.moon.star = 'back'; alertMsg('Go home to camp. ' + (isLeader(w.sec) ? 'Your clan' : boss()) + ' is waiting to hear what the Star Ancestors said.', 6500); }); });
    });
  }
  function tellLeader(no) {
    const w = world, msg = w.msg; keys.clear(); finger = null; no = no || [];
    const opts = w.opts || (w.opts = shuffled([msg.mean, choice(Object.values(Stories.QUESTS).map(q => q.mean).filter(m => m !== msg.mean)), choice(Stories.SILLY)]));
    modal(`<h2>${isLeader(w.sec) ? 'News from the stars' : 'Telling the leader'}</h2><canvas id="moon-canvas"></canvas><div class="talk stars"><p><b>The ${med()}:</b> "I spoke with the Star Ancestors. They said: ${msg.say}"</p></div><p>${no.length ? `${isLeader(w.sec) ? 'Your deputy' : boss()} thinks about it. "Hmm. Listen to the words one more time. What else could they mean?"` : isLeader(w.sec) ? `The whole clan looks at you, ${hero()}. What do the words mean?` : `${boss()} looks at you. "What do you think the words mean, ${hero()}?"`}</p><div class="col">${opts.map((o, i) => `<button class="oval" data-o="${i}" ${no.includes(i) ? 'disabled' : ''}>${o}</button>`).join('')}</div>`, r => {
      $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), drawTelling);
      opts.forEach((o, i) => on(r, `[data-o="${i}"]`, () => {
        if (o !== msg.mean) { snd.wrong(); return tellLeader(no.concat(i)); }
        closeModal(); w.opts = null; endMoon(); snd.right(); startQuest(msg.id);
      }));
    });
  }
  /* ---- solving the problem the ancestors warned about ---- */
  function farZones(n) { const w = world, bad = z => z === DEN || z === STONES || z === ROCKZ || next2(DEN).includes(z), zs = w.owner.map((o, z) => z).filter(z => !bad(z)), sc = zs.map(z => [z, (w.seen[z] ? 0 : 2) + (w.owner[z] === 1 ? -3 : 0) + dist(zc(z), zc(DEN)) / 900 + Math.random()]).sort((a, b) => b[1] - a[1]), r = []; for (const [z] of sc) { if (r.length === n) break; if (!r.some(q => next2(q).includes(z))) r.push(z); } return r; }
  const beside = z => { const c = zc(z), w = world; for (let i = 0; i < 40; i++) { const p = { x: c.x + rand(-95, 95), y: c.y + rand(-50, 95) }; if (Math.hypot(p.x - c.x, p.y - c.y) > 50 && !w.marks.some(m => dist(m, p) < 80) && !w.decos.some(d => dist(d, p) < 40)) return p; } return { x: c.x + 70, y: c.y + 50 }; };
  const truce = r => { r.truce = true; if (r.mode !== 'ally') { r.mode = 'wander'; r.goal = null; r.t = 0; r.rest = 1; } };
  function join(r) { const w = world; r.slot = w.rivals.filter(q => q.mode === 'ally').length; r.mode = 'ally'; r.truce = true; }
  const allies = () => world.rivals.filter(r => r.mode === 'ally');
  function startQuest(id) {
    const w = world, def = Stories.QUESTS[id], q = w.quest = { id, def, step: 0, t: 0 }, food = w.an.steals.food; w.msg = null;
    if (id === 'lost') { const z = farZones(1)[0]; q.spot = beside(z); q.z = z; q.call = 7; }
    if (id === 'sick' || id === 'storm') { q.icon = id === 'sick' ? '🌿' : w.water ? '🐚' : '🪵'; q.items = farZones(3).map(beside); q.need = q.items.length; q.got = 0; }
    if (id === 'hungry') { q.r = choice(w.rivals.filter(r => !r.friend)) || w.rivals[0]; truce(q.r); }
    if (id === 'words') { [q.a, q.b] = shuffled(w.rivals); truce(q.a); truce(q.b); q.k = Math.floor(rand(0, Stories.BLAME.length)); }
    if (def.together) {
      w.rivals.forEach(truce); q.need = Math.min(2, w.rivals.length); q.spot = beside(farZones(1)[0]);
      if (id === 'giant') {
        const old = S.giant[w.sec], ok = a => a !== w.an.id && a !== w.place.chief && !w.rivals.some(r => r.an.id === a), pool = (w.water ? ['whiteshark', 'orca', 'octopus', 'hammerhead', 'dolphin', 'seaturtle'] : ['brownbear', 'tiger', 'rhino', 'hippo', 'polarbear', 'elephant']).filter(ok), pickId = old && ok(old.id) ? old.id : choice(pool);
        q.back = !!(old && old.id === pickId); q.an = byId[pickId]; q.face = -1; Art.load([pickId]);
      } else q.push = 0;
      if (w.pledge) w.rivals.slice(0, q.need).forEach(join);
    }
    w.rings.push({ x: w.me.x, y: w.me.y - 40, t: 0, text: 'We can solve it!', big: true }); drawGoals();
    alertMsg(def.together ? (w.pledge ? 'The other clans remember their promise. They are coming to help you!' : 'This is too big for one clan. Walk to the other clans and ask them to help!') : { lost: 'Listen for a tiny voice, and follow it!', sick: 'Find 3 healing plants 🌿 and carry them home to camp.', storm: `Find 3 strong ${w.water ? 'shells 🐚' : 'logs 🪵'} and carry them home before the storm.`, hungry: `Take 2 ${food[1]} from camp to ${q.r && q.r.clan}.`, words: `Walk to ${q.a && q.a.clan} and find out why they are angry.` }[id], 7000);
  }
  /* what to do next, where it is, and what the arrow shows */
  function questInfo() {
    if (world.quest.id === 'bad') return { txt: 'Stop ' + world.quest.bad.n + '!', to: world.quest.spot, icon: '👿' };
    if (world.quest.id === 'trek') return trekInfo();
    const w = world, q = w.quest, camp = zc(DEN), near = l => l.slice().sort((a, b) => dist(a, w.me) - dist(b, w.me))[0], home = { x: camp.x + 20, y: camp.y + 40 }, f = w.an.steals.food[0];
    if (q.id === 'lost') return q.step ? { txt: 'Bring the little one home', to: home, icon: '🏕️' } : { txt: 'Find the lost little one', to: dist(q.spot, w.me) < 640 ? q.spot : null, icon: '👂' };
    if (q.items) return q.items.length ? { txt: `${q.icon} ${q.got} of ${q.need} found`, to: near(q.items), icon: q.icon } : { txt: `Bring the ${q.icon} home`, to: home, icon: '🏕️' };
    if (q.id === 'hungry') return q.step ? { txt: `Bring the food to ${q.r.clan}`, to: q.r, icon: f } : w.stash >= 2 ? { txt: `Get 2 ${f} from camp`, to: home, icon: '🏕️' } : { txt: `Bring 2 ${f} to camp first`, to: null };
    if (q.id === 'words') return q.step ? { txt: `Ask ${q.b.clan} what happened`, to: q.b, icon: '💬' } : { txt: `Talk to ${q.a.clan}`, to: q.a, icon: '💬' };
    const n = allies().length, need = Math.min(q.need, w.rivals.length);
    if (n < need) return { txt: `Ask the clans to help: ${n} of ${need}`, to: near(w.rivals.filter(r => r.mode !== 'ally')), icon: '🤝' };
    return q.id === 'giant' ? { txt: `Face the giant ${low(q.an)} together`, to: q.spot, icon: '⚠️' } : { txt: 'Push the giant rock together', to: q.spot, icon: '💪' };
  }
  function stepQuest(dt) {
    if (world.quest.id === 'bad') return stepBad(dt);
    if (world.quest.id === 'trek') return stepTrek(dt);
    const w = world, q = w.quest, m = w.me, camp = zc(DEN), atCamp = Math.hypot(camp.x - m.x, camp.y - m.y) < 125, met = r => dist(r, m) < 78; q.t += dt;
    if ((q.r && !w.rivals.includes(q.r)) || (q.a && (!w.rivals.includes(q.a) || !w.rivals.includes(q.b))) || (q.def.together && !w.rivals.length)) { w.quest = null; w.rivals.forEach(r => { r.truce = false; }); return startQuest('lost'); }   // that clan moved away, so there is something else to do
    if (q.id === 'lost') {
      if (!q.step) {
        q.call -= dt; if (q.call < 0) { q.call = 9; const dx = q.spot.x - m.x, dy = q.spot.y - m.y, d = Math.hypot(dx, dy), way = [Math.abs(dy) > d * .38 ? (dy < 0 ? 'north' : 'south') : '', Math.abs(dx) > d * .38 ? (dx < 0 ? 'west' : 'east') : ''].filter(Boolean).join(''); Snd.call(w.an.id, clamp(.7 - d / 2600, .12, .6)); if (d > 230) alertMsg(d < 560 ? 'The tiny voice is very close!' : `You hear a tiny voice, far to the ${way}.`, 4600); }
        if (dist(q.spot, m) < 74) { q.step = 1; w.seen[q.z] = true; snd.find(); w.rings.push({ x: q.spot.x, y: q.spot.y - 10, t: 0, text: 'Found you!', big: true }); alertMsg('"You found me!" The little one runs to you. Take it home to camp.', 5000); drawGoals(); }
      } else if (atCamp) questDone();
    } else if (q.items) {
      for (let k = q.items.length - 1; k >= 0; k--) if (dist(q.items[k], m) < 56) { const it = q.items.splice(k, 1)[0]; q.got++; snd.herb(); w.rings.push({ x: it.x, y: it.y, t: 0, text: `${q.icon} ${q.got} of ${q.need}` }); if (!q.items.length) alertMsg('You have them all. Hurry home to camp!', 4500); drawGoals(); }
      if (!q.items.length && atCamp) questDone();
    } else if (q.id === 'hungry') {
      if (!q.step && atCamp && w.stash >= 2) { q.step = 1; w.stash -= 2; snd.get(); alertMsg(`You take 2 ${w.an.steals.food[1]} for ${q.r.clan}. They will not battle you tonight.`, 5000); drawGoals(); }
      else if (q.step && met(q.r)) { q.r.friend = true; questDone({ a: q.r.clan }); }
    } else if (q.id === 'words') {
      if (!q.step && met(q.a)) talk(q.a, `<p>${q.a.clan} is very angry at ${q.b.clan}.</p><div class="talk"><p><b>${q.a.clan}:</b> ${fill(Stories.BLAME[q.k])}</p></div><p>"Wait," you say. "Let me ask them first."</p>`, 'I will find out', () => { q.step = 1; drawGoals(); alertMsg(`Now walk to ${q.b.clan} and ask what really happened.`, 5000); });
      else if (q.step && met(q.b)) tellTruth();
    } else {
      const need = Math.min(q.need, w.rivals.length), n = allies().length;
      if (n < need) {
        const r = w.rivals.find(v => v.mode !== 'ally' && met(v)); if (r) talk(r, `<p>You tell ${r.clan} what the Star Ancestors said.</p><div class="talk"><p><b>${r.clan}:</b> ${Stories.JOIN[(w.rivals.indexOf(r) + w.i + roundOf(w.sec)) % Stories.JOIN.length]}</p></div>`, 'Let\'s go together!', () => { join(r); drawGoals(); alertMsg(allies().length < need ? `${r.clan} walks with you! Now ask one more clan.` : q.id === 'giant' ? 'You are ready. Follow the arrow and face the giant together!' : 'You are ready. Follow the arrow to the giant rock!', 5000); });
      } else if (q.id === 'giant') { q.face = m.x > q.spot.x ? 1 : -1; if (q.wait > 0) q.wait -= dt; else if (dist(q.spot, m) < 92) faceGiant(); }
      else { q.near = dist(q.spot, m) < 125; q.push = Math.max(0, q.push - dt * .07); }
    }
  }
  function talk(r, html, btn, then) { Snd.call(r.an.id, .7); finger = null; modal(`<h2>${r.clan}</h2><canvas data-an="${r.an.id}"></canvas>${html}<div class="row"><button class="oval go">${btn}</button></div>`, m => on(m, '.go', () => { closeModal(); then(); })); }
  /* shadows that sneak out of the Dark Forest. They hunt you, but they cannot walk on land that smells strongly of your clan */
  function addShades(n, zones) {
    const w = world, A = darkOf(w.sec).army.filter(q => !q.gone); w.shades = shuffled(zones).slice(0, Math.min(n, A.length)).map((z, i) => { const p = beside(z); return { who: A[i], an: byId[A[i].id], n: A[i].n, home: z, x: p.x, y: p.y, face: -1, walk: 0, t: rand(0, 3), rest: rand(1, 4) }; });
    if (w.shades.length) Art.load([...new Set(w.shades.map(q => q.an.id))]);
  }
  function stepShades(dt) {
    const w = world, m = w.me, calmNow = w.moon || w.msg || w.chief || w.mark || w.leap || w.grace > 0 || (w.quest && w.quest.id !== 'trek'), safe = w.trek == null && (w.owner[w.zone] === 1 || next2(DEN).includes(w.zone) || w.zone === DEN);
    for (const s of w.shades) {
      const near = dist(s, m); s.t += dt; if (s.bang > 0) s.bang -= dt;
      if (s.hunt) {
        if (calmNow || safe || near > 360) { s.hunt = false; s.goal = null; if (safe && near < 360) { w.rings.push({ x: s.x, y: s.y - 60, t: 0, text: 'Hsss!' }); toast('The shadow is afraid of your scent. It stays away from your land.'); } continue; }
        moveTo(s, m, s.bang > 0 ? 20 : 132 + w.i * 5, dt); if (dist(s, m) < 60) { startBattle({ an: s.an, clan: s.n, coat: 'dark', stray: s, x: s.x, y: s.y }, false, false, w.dark && w.pals.length > 3 ? w.pals.slice(-2).map(a => a.an) : null); return true; }
      } else {
        if (!s.goal || moveTo(s, s.goal, 46, dt)) { if (!s.goal || s.t > s.rest) { s.goal = beside(s.home); s.t = 0; s.rest = rand(1.5, 5); } }
        if (!calmNow && !safe && near < 190 && w.fog[zoneAt(s.x, s.y)] < 1 && !w.shades.some(q => q.hunt)) { s.hunt = true; s.bang = .9; snd.scare(); alertMsg(`${s.n} came out of the Dark Forest! ${w.trek == null ? 'Run to your land, or battle!' : 'Run, or battle!'}`, 3200); }
      }
    }
  }
  function shadeGone(r) {
    const w = world, D = darkOf(w.sec); r.stray.who.gone = true; w.shades = w.shades.filter(q => q !== r.stray); w.grace = 5; const left = D.army.filter(q => !q.gone).length; save(); backToWorld(true); w.rings.push({ x: w.me.x, y: w.me.y - 40, t: 0, text: 'Poof!', big: true }); if (w.trek == null) { w.wins++; checkGoals(); }
    if (!w.chief) alertMsg(`${r.clan} turns into smoke. ${left === 0 ? 'No shadows are left to walk around!' : left === 1 ? 'One more shadow still walks around.' : `${left} more shadows still walk around.`}`, 4500);
  }
  /* eyes that look at you out of the fog */
  function drawEyes(c, x0, x1, y0, y1) {
    const w = world; for (let i = 0; i < 46; i++) { const x = (i * 397.3) % WW, y = 90 + (i * 263.9) % (WH - 120); if (x < x0 || x > x1 || y < y0 || y > y1 || w.fog[zoneAt(x, y)] < 1 || Math.hypot(x - w.me.x, y - w.me.y) < 210) continue; const q = Math.sin(w.t * .7 + i * 2.3); if (q < -.2) continue; const open = Math.sin(w.t * 2.1 + i * 5) > .94 ? .12 : 1, z = 1 + (i % 4) * .22; c.save(); c.globalAlpha = clamp((q + .2) * 1.6, 0, .95); c.fillStyle = ['#f3d36a', '#e7a2ff', '#ff9b8a'][i % 3]; c.strokeStyle = 'rgba(40,20,66,.85)'; c.lineWidth = 9; [-11, 11].forEach(o => { c.beginPath(); c.ellipse(x + o * z, y, 6.4 * z, 4.6 * z * open, o < 0 ? .3 : -.3, 0, 7); c.stroke(); c.fill(); }); c.fillStyle = '#1d0f2e'; if (open === 1) [-11, 11].forEach(o => { c.beginPath(); c.ellipse(x + o * z, y, 1.7 * z, 4 * z, 0, 0, 7); c.fill(); }); c.restore(); }
  }

  /* ---- saying goodbye. Somebody good has died, and the whole clan stays until a star comes down.
     v = { n: name, c: coat, how: 'guard' | 'brave' | 'leader' } */
  function farewell(v, title, text, then) {
    const w = world, sec = w.sec; keys.clear(); finger = null; snd.moon();
    starsOf(sec).push({ n: v.n, c: v.c, how: v.how, why: v.why, boss: v.how === 'leader' ? 1 : 0 }); if (v.how === 'hero') S.heir[sec] = v.n; else if (v.how !== 'leader') { const K = kinOf(sec), i = K.findIndex((k, j) => kinName(sec, j) === v.n), D = darkOf(sec); D.gone = goneOf(D) + 1; D.dead = (D.dead || 0) + 1; if (i >= 0) { S.kin[sec] = K.filter((k, j) => j !== i); if (i < 2 && S.mates[sec]) S.mates[sec].splice(i, 1); } } save();
    const N = x => x.replace(/\{n\}/g, esc(v.n)).replace(/\{food\}/g, w.an.steals.food[0]), page = (h, html, ph, gift, f) => modal(`<h2>${h}</h2><canvas id="moon-canvas"></canvas>${html}`, r => { $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; scene($('moon-canvas'), (c, W, H, t) => drawGoodbye(c, W, H, t, v, ph, gift)); f(r); }), btn = t => `<div class="row"><button class="oval go big">${t}</button></div>`;
    page(title, `<p>${text}</p><div class="talk"><p><b>${esc(v.n)}:</b> ${v.last || Stories.LASTWORDS[v.how]}</p><p><b>${v.me || hero()}:</b> ${v.ans || Stories.ANSWER[v.how]}</p></div><p>${esc(v.n)} smiles, and closes both eyes. ${esc(v.n)} is dead.</p>${btn('Stay with ' + esc(v.n))}`, 0, '', r => on(r, '.go', () =>
      page(`Goodbye, ${esc(v.n)}`, `<p>Nobody in ${esc(w.clan)} sleeps tonight. Everybody sits close together and tells stories about ${esc(v.n)}. Some are sad, and some are funny.</p><p>What will you give ${esc(v.n)}?</p><div class="col">${Stories.GIFTS.map((q, i) => `<button class="oval" data-r="${i}">${N(q[0])} ${q[1]}</button>`).join('')}</div>`, 0, '', m => Stories.GIFTS.forEach((q, i) => on(m, `[data-r="${i}"]`, () => { snd.heal();
        page('A new star', `<p>${N(q[2])}</p><p>Then one star gets brighter and brighter, and comes all the way down. ${esc(v.n)} stands up, as light as the wind. Nothing hurts anymore.</p><div class="talk stars"><p><b>${esc(v.n)}:</b> "When you miss me, look up."</p></div><p class="rank">${esc(v.n)} is a Star Ancestor now.</p>${btn('Goodbye')}`, 1, N(q[0]), z => on(z, '.go', then)); })))));
  }
  function drawGoodbye(c, W, H, t, v, ph, gift) {
    const w = world, k = nightSky(c, W, H, t, true, 'clear'), X = W * .5, Y = H * .95, u = ph ? clamp((t - .8) / 3.2, 0, 1) : 0, K = kinOf(w.sec), dark = w.dark; [[-.46, .82, 1.5], [.46, .82, 1.5], [-.34, .76, 1.1], [.34, .76, 1.1]].forEach((q, i) => at(c, X + q[0] * W, H * q[1], q[2] * k, () => Art.deco(c, dark ? 'darktree' : w.water ? 'rock' : 'bush', i)));
    [[-.36, .88, .56, 1], [.37, .88, .56, -1], [-.25, .855, .42, 1], [.27, .855, .42, -1], [.3, .985, .62, -1]].forEach((q, i) => at(c, X + q[0] * W, H * q[1], q[2] * k, () => Art.animal(c, w.an, { t: t + i * 1.9, coat: K[i % K.length].c, blink: Math.sin(t * .6 + i * 1.7) > -.3 }), q[3])); at(c, X - .27 * W, H * .99, .84 * k, () => Art.animal(c, w.an, { t: t + 2, blink: !ph && Math.sin(t * .5) > .3, crown: v.how !== 'leader' && v.how !== 'hero' && isLeader(w.sec), coat: v.how === 'hero' ? K[0].c : coatOf(w.sec) }));
    Art.shade(c, X, Y, 76 * k, 11 * k, .5); at(c, X, Y, .92 * k, () => { c.scale(1, .5); Art.animal(c, w.an, { t: 1, blink: true, coat: v.c }); }, -1); if (gift) { c.font = `${26 * k}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(gift, X - 84 * k, Y - 8 * k); } inNight(c, W, H, .5);
    const sx = X, sy = H * .13, big = (ph ? 9 + u * 9 : 5 + Math.sin(t * 2)) * k; if (ph) { const g = c.createLinearGradient(0, sy, 0, Y); g.addColorStop(0, `rgba(226,238,255,${.55 * u})`); g.addColorStop(1, `rgba(226,238,255,${.06 * u})`); c.fillStyle = g; c.beginPath(); c.moveTo(sx - 8 * k, sy); c.lineTo(sx + 8 * k, sy); c.lineTo(sx + 86 * k, Y); c.lineTo(sx - 86 * k, Y); c.fill(); c.save(); c.globalAlpha = clamp((t - 1.2) / 1.4, 0, 1); at(c, X, Y - (18 + u * 92) * k, .8 * k, () => Art.spirit(c, w.an, t, 3), -1); c.restore(); }
    const g = c.createRadialGradient(sx, sy, 0, sx, sy, big * 4); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.25, 'rgba(214,230,255,.5)'); g.addColorStop(1, 'rgba(190,210,255,0)'); c.fillStyle = g; c.fillRect(sx - big * 4, sy - big * 4, big * 8, big * 8); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(sx, sy - big * 1.7); c.quadraticCurveTo(sx, sy, sx + big * 1.7, sy); c.quadraticCurveTo(sx, sy, sx, sy + big * 1.7); c.quadraticCurveTo(sx, sy, sx - big * 1.7, sy); c.quadraticCurveTo(sx, sy, sx, sy - big * 1.7); c.fill();
  }
  /* the last of the nine lives is gone. The clan says goodbye, and you go on as somebody else */
  function lastLife(r, then) {
    const w = world, n = heroNow(w.sec) || 'Our leader', first = kinName(w.sec, 0);
    backToWorld(true); farewell({ n, c: coatOf(w.sec), how: 'hero', me: esc(first) }, 'The last life', `${r.coat ? r.clan : 'The ' + low(r.an)} won, and ${esc(n)} has no lives left. The stars gave ${esc(n)} nine of them, and ${esc(n)} used every one to keep ${esc(w.clan)} safe. This time, ${esc(n)} will not wake up again.`, () => chooseHeir(w.sec, then));
  }
  function chooseHeir(sec, then) {
    const an = byId[S.animal[sec]], K = kinOf(sec), old = S.heir[sec]; Art.load([an.id]);
    modal(`<h2>Who will lead now?</h2><p>${esc(clanOf(sec))} needs a new leader, and everybody is looking around. Who do you want to be?</p><div class="trio kin heirs">${K.map((k, i) => `<button data-r="${i}"><canvas data-an="${an.id}" data-coat="${k.c}"></canvas><b>${esc(kinName(sec, i))}</b></button>`).join('')}</div>`, r => { $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; K.forEach((k, i) => on(r, `[data-r="${i}"]`, () => {
      const was = kinName(sec, i), end = Stories.LAST.concat(Stories.GROW[sec]).find(e => was.toLowerCase().endsWith(e) && was.length - e.length > 2), D = darkOf(sec);
      S.hero[sec] = { a: end ? was.slice(0, -end.length) : was, z: end && Stories.LAST.includes(end) ? end : 'brave' }; S.coat[sec] = k.c; S.lives[sec] = 9; if (D.fell === k.n) D.fell = old;
      S.kin[sec] = K.filter(q => q !== k); if (i < 2 && S.mates[sec]) S.mates[sec].splice(i, 1); D.dead = (D.dead || 0) + 1; delete S.heir[sec]; save(); if (world && world.pals) world.pals = world.pals.filter(p => !(p.mine && p.name === was));
      const now = esc(heroNow(sec)); snd.rank(); setTimeout(() => Snd.call(an.id, .7), 500);
      modal(`<h2>${now}!</h2>${world ? '<canvas id="moon-canvas"></canvas>' : `<canvas data-an="${an.id}" data-coat="${k.c}" data-crown="1"></canvas>`}<p>${esc(was)} climbs the High Rock. The stars come down, and one of them is ${esc(old)}. "I picked the right one to follow me," says the star. "Your name is ${now} now."</p><p>You are ${now}, and you have nine new lives.</p><p class="rank">"${now}! ${now}!"</p><div class="row"><button class="oval go big">Lead the clan</button></div>`, m => { if (world) { $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), (c, W, H, t) => drawMeeting(c, W, H, t, true, true)); } on(m, '.go', then); });
    })); });
  }
  /* ---- clanmates die by chance: nobody knows where, who or how. But in every adventure there are at least MIN_GONE.
     Each place gets its fair chance, and whatever is missing at the end happens in the Dark Forest */
  const MIN_GONE = 3, goneOf = D => D.gone == null ? (D.guard ? 1 : 0) + (D.fell ? 1 : 0) : D.gone;
  function rollGone(sec, i) {
    const need = Math.max(0, MIN_GONE - goneOf(darkOf(sec))), left = Math.max(1, 7 - doneIn(sec)); if (i < doneIn(sec) && i < 6) return Math.random() < .2 ? 1 : 0;
    const q = need / left; return Math.max(Math.floor(q) + (Math.random() < q % 1 ? 1 : 0), Math.random() < .12 ? 1 : 0);
  }
  function mateDies() {
    const w = world, sec = w.sec, K = kinOf(sec), i = Math.floor(rand(0, K.length)), n = kinName(sec, i), list = Stories.DEATHS.map((q, k) => k).filter(k => !(Stories.DEATHS[k].land && w.water) && !(Stories.DEATHS[k].sea && !w.water)), q = Stories.DEATHS[pickNew(list, S.deaths || (S.deaths = []), 5)];
    w.fates--; w.fateIn = rand(50, 110); w.grace = Math.max(w.grace, 5); w.sneakIn = Math.max(w.sneakIn, 24); Snd.call(w.an.id, .4);
    farewell({ n, c: K[i].c, how: 'mate', last: q.last, ans: q.ans, why: q.why }, q.t, q.x.replace(/\{n\}/g, esc(n)).replace(/\{an\}/g, low(w.an)), () => { closeModal(); checkGoals(); if (!w.chief) alertMsg(`You look up. One star blinks at you. It is ${n}.`, 5000); });
  }

  function startBad() {
    const w = world, b = darkOf(w.sec).bad[w.badK]; w.badIn = null; Art.load([b.id], ['darktree']);
    w.quest = { id: 'bad', def: {}, k: w.badK, bad: b, an: byId[b.id], spot: beside(farZones(1)[0]), face: -1, t: 0 }; w.seen[zoneAt(w.quest.spot.x, w.quest.spot.y)] = true; snd.scare(); setTimeout(() => Snd.call(b.id), 400); drawGoals(); alertMsg(`Somebody bad is on your land! It is ${b.n}. Follow the arrow!`, 7000);
  }
  function stepBad(dt) { const w = world, q = w.quest; q.t += dt; q.face = w.me.x > q.spot.x ? 1 : -1; if (q.wait > 0) q.wait -= dt; else if (dist(q.spot, w.me) < 92) faceBad(); }
  const badly = (t, b) => t.replace(/\{n\}/g, b.n);
  function faceBad() {
    const w = world, q = w.quest, b = q.bad, B = Stories.BAD[q.k]; keys.clear(); finger = null; Snd.call(b.id);
    modal(`<h2>${b.n}</h2><canvas data-an="${b.id}" data-coat="3"></canvas><p>${badly(B.x, b)}</p><div class="talk"><p><b>${b.n}:</b> ${B.say}</p><p><b>${hero()}:</b> "${B.ask}"</p></div><div class="row"><button class="oval go big">Battle ${b.n}</button><button class="oval no">Not yet</button></div>`, r => { on(r, '.go', () => { closeModal(); startBattle({ an: q.an, clan: b.n, bad: true, coat: 3, x: q.spot.x, y: q.spot.y }, false, false); }); on(r, '.no', () => { closeModal(); q.wait = 4; }); });
  }
  /* a bad guy dies. Nobody comes down from the stars for this one */
  function badFalls(q) {
    const w = world, b = q.bad, D = darkOf(w.sec), he = SHE[q.k] ? 'her' : 'him'; w.quest = null; w.wins++; D.beat = Math.max(D.beat, q.k + 1); w.brave = true; w.grace = 6; w.sneakIn = Math.max(w.sneakIn, 24); save(); const n = D.beat, pic = f => r => { $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; scene($('moon-canvas'), (c, W, H, t) => drawFall(c, W, H, t, q, f)); };
    modal(`<h2>The end of ${b.n}</h2><canvas id="moon-canvas"></canvas><p>${badly(Stories.FALL[q.k], b)}</p><p>${b.n} does not get up again. ${b.n} is dead.</p><div class="row"><button class="oval go big">What happens now?</button></div>`, r => { pic(0)(r); on(r, '.go', () => {
      snd.scare(); modal(`<h2>Down, not up</h2><canvas id="moon-canvas"></canvas><p>When a good warrior dies, a star comes down to bring the warrior home. But no star comes for ${b.n}. The ground turns black, and something dark pulls ${he} down, down, down.</p><p class="rank">${n === 1 ? 'Now there is a shadow in the Dark Forest.' : `Now there are ${n} shadows in the Dark Forest.`}</p>${n === 3 ? '<p>The old ones say that shadows do not stay there forever. Somebody has to stop them, and no clan can do it alone.</p>' : ''}<div class="row"><button class="oval go big">Back to exploring</button></div>`, m => { pic(1)(m); on(m, '.go', () => { closeModal(); checkGoals(); if (!w.chief) alertMsg('All the clans can sleep better tonight.', 4500); }); });
    }); });
  }
  function drawFall(c, W, H, t, q, down) {
    const w = world, k = nightSky(c, W, H, t, true, 'mist'), Y = H * .93, X = W * .66, u = down ? clamp((t - .6) / 3.4, 0, 1) : 0, g = Math.min(1, t / 1.2);
    if (down) { [[.9, .84, 1.2], [.5, .8, 1], [.99, .95, 1.4], [.77, .78, .9]].forEach((v, i) => { c.save(); c.globalAlpha = g; at(c, W * v[0], H * v[1] + (1 - g) * 40 * k, v[2] * k, () => Art.deco(c, 'darktree', i)); c.restore(); }); at(c, X, Y, 1, () => { c.scale(1, .2); const R = 120 * k * g, h = c.createRadialGradient(0, 0, 0, 0, 0, R); h.addColorStop(0, '#07030f'); h.addColorStop(.7, 'rgba(38,16,72,.95)'); h.addColorStop(1, 'rgba(80,40,140,0)'); c.fillStyle = h; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); }); }
    c.save(); c.beginPath(); c.rect(0, 0, W, Y + 6 * k); c.clip(); at(c, X, Y + u * 112 * k, 1.02 * k, () => { if (!down) { c.rotate(-.07); c.scale(1, .56); } Art.animal(c, q.an, { t: 1, hurt: true, coat: down ? 'dark' : 3 }); }, -1); c.restore(); if (down) at(c, X, Y, 1, () => Art.smoke(c, t, 1.25 * k));
    const K = kinOf(w.sec); [[.07, .9, .6, 1], [.32, .9, .6, 0]].forEach((v, i) => at(c, W * v[0], H * v[1], v[2] * k, () => Art.animal(c, w.an, { t: t + i + 3, coat: K[i].c }))); at(c, W * .2, Y + 5 * k, .9 * k, () => Art.animal(c, w.an, { t: t + 2, coat: coatOf(w.sec) })); inNight(c, W, H, .5);
  }
  function tellTruth() {
    const w = world, q = w.quest, opts = shuffled([['1', 'Tell them the truth, and ask them to say sorry'], ['0', 'Tell them that they lost the argument'], ['0', 'Tell them nothing and go home']]);
    Snd.call(q.b.an.id, .7); finger = null;
    modal(`<h2>${q.b.clan}</h2><canvas data-an="${q.b.an.id}"></canvas><div class="talk"><p><b>${q.b.clan}:</b> ${fill(Stories.TRUTH[q.k])}</p></div><p>So it was all a mistake! What will you tell ${q.a.clan}?</p><div class="col">${opts.map(o => `<button class="oval" data-o="${o[0]}">${o[1]}</button>`).join('')}</div><p class="hush" role="status"></p>`, r => r.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { if (b.dataset.o === '1') { closeModal(); questDone({ a: q.a.clan, b: q.b.clan }); } else { snd.wrong(); b.disabled = true; r.querySelector('.hush').textContent = 'Hmm. Would that stop the fight?'; } })));
  }
  function faceGiant() {
    const w = world, q = w.quest, who = allies().map(r => r.clan).join(' and '); Snd.call(q.an.id); finger = null;
    modal(`<h2>${q.back ? 'It came back!' : 'The giant stranger'}</h2><canvas data-an="${q.an.id}"></canvas><p>${q.back ? `It is the same giant ${low(q.an)} that you chased away before!` : `A giant ${low(q.an)} stands in front of you.`} But you are not alone. ${who} ${allies().length > 1 ? 'stand' : 'stands'} beside you.</p><p>Use <b>Team up</b> as often as you can. When all the clans jump in together, it hits extra hard!</p><div class="row"><button class="oval go big">Together!</button><button class="oval no">Not yet</button></div>`, r => { on(r, '.go', () => { closeModal(); startBattle({ an: q.an, clan: 'The giant', x: q.spot.x, y: q.spot.y }, false, false, allies().map(a => a.an)); }); on(r, '.no', () => { closeModal(); q.wait = 4; }); });
  }
  const pushing = () => { const w = world, q = w && w.quest; return !!(q && q.id === 'rock' && q.near && allies().length >= Math.min(q.need, w.rivals.length)); };
  function pushRock() { const q = world.quest; q.push += .13; q.jolt = q.t; snd.step(); snd.rustle(); if (q.push >= 1) { snd.big(); questDone(); } }
  function questDone(names) {
    const w = world, q = w.quest; w.quest = null; S.saved = (S.saved || 0) + 1; keys.clear(); finger = null; w.brave = true; w.sneakIn = Math.max(w.sneakIn, 30);
    names = Object.assign({ big: q.an && low(q.an) }, names || {}); if (q.id === 'giant') { S.giant[w.sec] = { id: q.an.id }; w.wins++; }
    const pals = q.def.together ? w.rivals.map(r => r.an.id) : q.r ? [q.r.an.id] : q.a ? [q.a.an.id, q.b.an.id] : [];
    w.rivals.forEach(r => { r.truce = false; if (r.mode === 'ally') { r.mode = 'wander'; r.goal = homePoint(r); r.t = 0; r.rest = 2; } }); w.grace = 6; save(); snd.win(); setTimeout(() => snd.moon(), 700);
    modal(`<h2>${fill(q.def.win, names)}</h2><canvas id="moon-canvas"></canvas><p>${fill((w.water && q.def.sea) || q.def.end, names)}</p><p>Up in the sky, the Star Ancestors shine a little brighter. Problems solved: ⭐ ${S.saved}</p><div class="row"><button class="oval go">Back to exploring</button></div>`, r => {
      $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), (c, W, H, t) => drawSolved(c, W, H, t, q, pals)); on(r, '.go', () => { closeModal(); w.badReady = true; checkGoals(); if (!w.chief && w.badIn == null) alertMsg('The Star Ancestors are proud of you. The big leader will be easier to beat now.', 5000); });
    });
  }
  function drawSolved(c, W, H, t, q, pals) {
    const w = world, k = nightSky(c, W, H, t, true, 'meteors'), Y = H * .95; [[-.43, .84, 1.7], [.43, .84, 1.7], [-.27, .77, 1.4], [.27, .77, 1.4]].forEach((v, i) => at(c, W / 2 + v[0] * W, H * v[1], v[2] * k, () => Art.deco(c, w.water ? 'rock' : 'bush', i)));
    pals.slice(0, 3).forEach((id, i) => at(c, W * [.76, .2, .9][i], Y - [0, 0, 26][i] * k, .82 * k, () => Art.animal(c, byId[id], { t: t + i }), i === 1 ? 1 : -1)); at(c, W * .47, Y + 4, 1.05 * k, () => Art.animal(c, w.an, { t: t + 2, mouth: Math.sin(t * 4) > .5 ? .5 : 0, coat: coatOf(w.sec) }));
    if (q.id === 'lost') at(c, W * .66, Y + 6, .44 * k, () => Art.animal(c, w.an, { t: t + 1 }), -1); inNight(c, W, H, .5); c.save(); c.globalAlpha = .8; [[.2, .4, 1], [.8, .38, -1]].forEach((v, i) => at(c, W * v[0], H * v[1], .52 * k, () => Art.spirit(c, w.an, t, i + 1), v[2])); c.restore();
  }
  /* =======================================================================  the secret journey: only the leaders know the key */
  function makeKey() {                                                              // four signs in order, and one clue from each leader. The clues always have exactly one answer
    const all = shuffled(Stories.SIGNS), key = all.slice(0, 4), perms = []; (function go(a, rest) { if (!rest.length) perms.push(a); rest.forEach(x => go(a.concat(x), rest.filter(y => y !== x))); })([], key);
    for (let tryNo = 0; tryNo < 400; tryNo++) {
      const cl = shuffled(key).map(x => { const i = key.indexOf(x), N = Stories.SIGN, opts = []; if (i === 0) opts.push([`It comes first.`, p => p[0] === x, 1]); if (i === 3) opts.push([`It comes last.`, p => p[3] === x, 1]); if (i > 0) { const y = key[i - 1]; opts.push([`It comes right after ${N[y]} ${y}.`, p => p.indexOf(x) === p.indexOf(y) + 1, 0]); } if (i < 3) { const y = key[i + 1]; opts.push([`It comes right before ${N[y]} ${y}.`, p => p.indexOf(x) === p.indexOf(y) - 1, 0]); } if (i === 1 || i === 2) opts.push([`It is not the first one, and not the last one.`, p => p.indexOf(x) % 3 !== 0, 0]); return [x, ...choice(opts)]; });
      if (cl.filter(q => q[3]).length <= 1 && perms.filter(p => cl.every(q => q[2](p))).length === 1) return { key, clues: cl.map(q => ({ sign: q[0], text: q[1] })) };
    }
    return { key, clues: key.map((x, i) => ({ sign: x, text: `It is number ${i + 1}.` })) };
  }
  const JOURNEY = [['fork', 'hungry', 'night'], ['river', 'hurt', 'night'], ['fork', 'beast', 'elder']];
  function startTrek() {
    const sec = S.sec, an = byId[S.animal[sec]]; let T = trekOf(sec);
    if (!T) {
      const pool = (sec === 'ocean' ? inSection('ocean').map(a => a.id) : [].concat(...PLACES[sec].map(p => p.rivals), ...inSection(sec).map(a => a.id))).filter((id, i, a) => id !== an.id && a.indexOf(id) === i), ids = shuffled(pool).slice(0, 3), clans = shuffled(RIVAL_CLANS.filter(n => n !== S.clan[sec])).slice(0, 3), A = shuffled(Stories.FIRST.filter(n => n !== (S.hero[sec] || {}).a)), Z = shuffled(Stories.LAST), K = makeKey();
      T = S.trek[sec] = { leg: 0, met: false, key: K.key, clues: K.clues, hint: -1, pals: ids.map((id, i) => ({ id, clan: clans[i], name: A[i] + Z[i] })) }; T.clues.forEach((q, i) => { q.who = i ? Stories.LEADERS[clans[i - 1].split(' ')[0]] : Stories.BOSS[sec]; q.an = i ? ids[i - 1] : an.id; q.clan = i ? clans[i - 1] : clanOf(sec); }); save();
    }
    Art.load([an.id, ...T.pals.map(p => p.id)], ['gate', 'highrock', 'rock', 'bush', ...TREK[wet(sec)][T.leg].deco]);
    startLevel(20 + T.leg); const w = world, d = zc(DEN), pickZ = zs => beside(choice(zs)); Object.assign(w, { trek: T.leg, i: 2 + T.leg, owner: w.owner.map(() => 0), scent: w.scent.map(() => 0), marks: [], moonIn: null, starIn: null, sneakIn: 1e9, grown: 1, hp: 1, needWins: 0, pals: T.pals.map(p => ({ an: byId[p.id], name: p.name, clan: p.clan })) });
    const ev = JOURNEY[T.leg].slice(), zones = [[19, 13, 20], [15, 9, 21, 27], [16, 10, 22]]; const stops = ev.map((e, k) => Object.assign({ ev: e, icon: { fork: '🪧', hungry: '💬', night: '🌙', river: '🌊', hurt: '🩹', beast: '⚠️', elder: '💬' }[e] }, pickZ(zones[k]))), end = pickZ([5, 11, 17]);
    stops.forEach(st => { if (st.ev === 'hungry') st.an = byId[w.water ? 'seaturtle' : choice(['raven', 'otter', 'bullfrog'].filter(a => a !== an.id))]; if (st.ev === 'elder') st.an = byId[w.water ? 'octopus' : 'snappingturtle']; if (st.ev === 'beast') st.an = byId[choice((w.water ? ['whiteshark', 'orca', 'hammerhead'] : ['brownbear', 'rhino', 'hippo', 'polarbear']).filter(a => a !== an.id && !T.pals.some(p => p.id === a)))]; }); stops.push(Object.assign({ ev: T.leg === 2 ? 'gate' : 'end', icon: '🏁' }, end)); if (T.leg === 2) stops[3].y = Math.max(190, stops[3].y);
    Art.load(stops.filter(q => q.an).map(q => q.an.id)); w.quest = { id: 'trek', def: {}, stops, n: 0, t: 0, back: { x: d.x + 20, y: d.y + 40 } }; for (let k = 0; k < 4; k++) addFood(choice([19, 20, 14, 15, 21, 22])); drawGoals(); Snd.music('explore', sec, 2);
    T.met ? legIntro() : secretMeeting(0);
  }
  /* the picture on a journey card: the friends walking through a faraway land */
  function trekScene(r, o) {
    o = o || {}; $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; let back = null;
    scene($('moon-canvas'), (c, W, H, t) => {
      const w = world, k = W / 640, Y = H * .94, night = o.night, pl = o.place || w.place; if (o.heart) return drawHeart(c, W, H, t, k, o);
      if (night) nightSky(c, W, H, t, true, o.night); else { const d = c.getTransform().a; if (!back || back.width !== Math.round(W * d)) { back = document.createElement('canvas'); back.width = Math.round(W * d); back.height = Math.round(H * d); const q = back.getContext('2d'); q.scale(d, d); Art.view(q, W, H, H * .58, pl, Art.terrain(pl, w.water)); } c.drawImage(back, 0, 0, W, H); }
      const dk = pl.deco.filter(x => x !== 'grass'); [[-.43, .8, 1.15], [.43, .8, 1.15], [-.3, .68, .8], [.3, .69, .8]].forEach((q, i) => { if (o.gate && i > 1) return; at(c, W / 2 + q[0] * W, H * q[1], q[2] * k, () => Art.deco(c, dk[i % dk.length], i)); });
      if (o.gate) { const gx = W * .5, gy = H * .86; if (o.open) { const u = clamp(t / 1.6, 0, 1), g = c.createRadialGradient(gx, gy - 70 * k, 0, gx, gy - 70 * k, 230 * k * u + 1); g.addColorStop(0, 'rgba(255,250,214,.95)'); g.addColorStop(1, 'rgba(255,240,170,0)'); at(c, gx, gy, 2.1 * k, () => Art.deco(c, 'gate', 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); } else at(c, gx, gy, 2.1 * k, () => Art.deco(c, 'gate', 0)); }
      const spots = o.other || o.gate ? [[.08, .95, .6], [.9, .95, .6], [.2, .99, .66]] : [[.17, .93, .8], [.8, .93, .8], [.64, .985, .86]], walk = o.walk ? 1 : 0;
      w.pals.slice(w.dark && w.pals.length > 4 ? 2 : 0).forEach((a, i) => { const q = spots[i]; if (!q) return; at(c, W * q[0], H * q[1] - (walk ? Math.abs(Math.sin(t * 7 + i)) * 2 : 0), q[2] * k, () => Art.animal(c, a.an, { t: t + i * 1.3, walk, coat: a.coat, blink: o.sleep && t > 1 }), walk ? 1 : q[0] > .5 ? -1 : 1); });
      at(c, W * (o.gate ? .33 : o.other ? .33 : .4), Y + 4, (o.gate ? .8 : 1) * k, () => Art.animal(c, w.an, { t: t + 2, walk, coat: coatOf(w.sec) })); if (o.other) at(c, W * .66, Y + 2, (o.big ? 1.35 : 1) * k, () => { Art.animal(c, o.other, { t, mouth: Math.sin(t * 4) > .5 ? .5 : 0, coat: o.coat, crown: o.crown }); if (o.coat === 'dark') Art.smoke(c, t, 1); }, -1); if (o.more) o.more.forEach((id, i) => at(c, W * [.87, .5][i], H * [.97, .8][i], [.82, .6][i] * k, () => { Art.animal(c, byId[id], { t: t + i * 2 + 1, coat: 'dark' }); Art.smoke(c, t + i, .9); }, -1));
      if (night) inNight(c, W, H, .5); if (w.dark) inNight(c, W, H, .34);
    });
  }
  const trekCard = (title, html, then, o) => modal(`<h2>${title}</h2><canvas id="moon-canvas"></canvas>${html}`, r => { trekScene(r, o); then(r); });
  const notes = T => `<div class="talk stars notes">${T.clues.map(q => `<p><span class="sign">${q.sign}</span><b>${q.who}:</b> "${q.text}"</p>`).join('')}${T.hint >= 0 ? `<p><span class="sign">${T.key[T.hint]}</span><b>The old one:</b> "This sign is number ${T.hint + 1}."</p>` : ''}${T.not ? `<p><span class="sign">${T.not}</span><b>The hungry traveler:</b> "This one is not the first."</p>` : ''}</div>`;

  /* four leaders meet in secret. Each one knows only one sign of the key */
  function secretMeeting(n) {
    const w = world, T = trekOf(w.sec), lead = isLeader(w.sec); keys.clear(); finger = null;
    const pic = on_ => scene($('moon-canvas'), (c, W, H, t) => { const k = nightSky(c, W, H, t, true, 'mist'), at_ = H * .86; [[-.44, .84, 1.6], [.44, .84, 1.6]].forEach((v, i) => at(c, W / 2 + v[0] * W, H * v[1], v[2] * k, () => Art.deco(c, w.water ? 'rock' : 'bush', i))); at(c, W / 2, at_, 1.5 * k, () => Art.deco(c, 'highrock', 0)); if (on_) at(c, W / 2 - 3 * k, at_ - ROCKTOP * 1.5 * k, .72 * k, () => bossGone(w.sec) && on_ === T.clues[0] ? Art.spirit(c, byId[on_.an], t, 1) : Art.animal(c, byId[on_.an], { t: t + 1, crown: true, mouth: Math.sin(t * 4) > .5 ? .5 : 0 }), -1); let j = 0; T.clues.forEach((q, i) => { if (q === on_) return; const v = [[-.33, .93, 1], [.34, .93, -1], [.2, .99, -1], [-.44, .99, 1]][j++]; at(c, W / 2 + v[0] * W, H * v[1], .74 * k, () => bossGone(w.sec) && !i ? Art.spirit(c, byId[q.an], t, 1) : Art.animal(c, byId[q.an], { t: t + i, crown: true }), v[2]); }); at(c, W * .38, H * .995, .84 * k, () => Art.animal(c, w.an, { t: t + 3, coat: coatOf(w.sec) })); inNight(c, W, H, .55); });
    const show = (title, html, on_, btn, then) => modal(`<h2>${title}</h2><canvas id="moon-canvas"></canvas>${html}<div class="row"><button class="oval go big">${btn}</button></div>`, r => { $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; pic(on_); on(r, '.go', then); });
    if (n === 0) { snd.moon(); return show('A secret meeting', `<p>It is the middle of the night. ${bossGone(w.sec) ? `A star comes down and touches you. It is ${T.clues[0].who}! The star` : T.clues[0].who + ' wakes you up and'} leads you to a hidden place. Four leaders are waiting there. Nobody else.</p><div class="talk"><p><b>${T.clues[0].who}:</b> "${lead ? `You are a leader now, ${hero()}, so it is time that you know.` : `Only leaders know what we will tell you now, ${hero()}. But we need someone brave.`} Far, far from home there is a gate. Behind it is more land than all our clans could ever fill."</p></div>`, null, 'What kind of gate?', () => secretMeeting(1)); }
    if (n === 1) return show('The secret key', `<div class="talk"><p><b>${T.clues[1].who}:</b> "It only opens with a secret key. The key is four signs, in the right order. Long ago, each leader learned only one sign, so that no clan could open it alone."</p></div><p>Will you promise to keep the secret?</p>`, null, 'I promise', () => { snd.find(); secretMeeting(2); });
    const q = T.clues[n - 2]; if (q) { Snd.call(q.an, .4); return show(`${q.who} whispers`, `<p class="bigsign">${q.sign}</p><div class="talk"><p><b>${q.who}, leader of ${esc(q.clan)}:</b> "My sign is ${Stories.SIGN[q.sign]}. ${q.text}"</p></div>`, q, n < 5 ? 'I will remember' : 'Now I know all four', () => secretMeeting(n + 1)); }
    show('One from every clan', `<p>"You should not go alone," say the leaders. "Each clan will send one friend with you."</p><div class="trio">${T.pals.map(p => `<figure><canvas data-an="${p.id}"></canvas><figcaption><b>${p.name}</b>${p.clan}</figcaption></figure>`).join('')}</div><p>You can read your secret notes again when you get to the gate.</p>`, null, 'Let\'s go!', () => { T.met = true; save(); legIntro(); });
  }
  function legIntro() { const w = world; trekCard(w.place.name, `<p>${[`The sun comes up behind the mountain. You, ${w.pals.map(p => p.name).join(', ').replace(/, ([^,]*)$/, ' and $1')} walk farther than any of you has ever been.`, 'The mountain is only a small blue shape behind you now. In front of you, the land gets steep and strange.', 'You can feel that you are close. The air smells different here. Nobody at home has ever seen this place.'][w.trek]}</p><p>Part ${w.trek + 1} of 3. Follow the arrow, and watch out for trouble on the way.</p><div class="row"><button class="oval go big">Start walking</button></div>`, r => on(r, '.go', () => { closeModal(); alertMsg('Stay together and follow the arrow!', 4000); }), { walk: true }); }

  function trekInfo() {
    const w = world, q = w.quest, st = q.stops[q.n]; if (!st) return { txt: 'You made it!', to: null };
    if (st.items) return st.items.length ? { txt: `${st.what || '🌿'} ${st.need - st.items.length} of ${st.need} found`, to: st.items.slice().sort((a, b) => dist(a, w.me) - dist(b, w.me))[0], icon: st.what || '🌿' } : { txt: 'Bring the 🌿 back', to: st, icon: '🩹' };
    if (st.wants && !w.carry) return { txt: `Find 1 ${w.an.steals.food[0]} for the traveler`, to: null };
    if (st.wants) return { txt: `Bring the ${w.an.steals.food[0]} back`, to: st, icon: '💬' };
    if (w.dark) return { txt: st.ev === 'rally' ? 'Meet the other clans' : st.ev === 'pack' ? 'Shadows are waiting' : st.ev === 'shade' ? `Face the shadow of ${darkOf(w.sec).bad[st.k].n}` : st.ev === 'heart' ? 'The Heart of the Dark Forest' : 'Go deeper into the forest', to: st, icon: st.icon };
    return st.ev === 'gate' ? { txt: 'The secret gate', to: st, icon: '🗝️' } : st.ev === 'end' ? { txt: 'Walk on to the next land', to: st, icon: '🏁' } : { txt: `On the way: ${q.n} of ${q.stops.length - 1}`, to: st, icon: '👣' };
  }
  function stepTrek(dt) {
    const w = world, q = w.quest, m = w.me, st = q.stops[q.n]; q.t += dt; if (!st) return; if (q.wait > 0) { q.wait -= dt; return; }
    if (st.items) { for (let k = st.items.length - 1; k >= 0; k--) if (dist(st.items[k], m) < 56) { const it = st.items.splice(k, 1)[0]; snd.herb(); w.rings.push({ x: it.x, y: it.y, t: 0, text: st.what || '🌿' }); if (!st.items.length) { if (st.what) Object.assign(st, { x: m.x, y: m.y }); else alertMsg('Now hurry back to your friend!', 4000); } drawGoals(); } if (st.items.length) return; }
    if (st.wants && !w.carry) return;
    if (dist(st, m) < (st.ev === 'gate' ? 104 : 74)) { keys.clear(); finger = null; EVENTS[st.ev](st); }
  }
  /* one adventure is over, walk on */
  function trekNext(msg) { const w = world, q = w.quest, st = q.stops[q.n]; q.back = { x: st.x, y: st.y + 20 }; q.n++; w.grace = 3; if (w.dark) { darkOf(w.sec).n = q.n; w.hp = Math.min(1, w.hp + .5); save(); } w.seen[zoneAt(q.stops[q.n].x, q.stops[q.n].y)] = true; snd.find(); if (screen !== 'roam') show('roam'); closeModal(); drawGoals(); alertMsg(msg, 5500); }
  const pal = () => choice(world.pals);

  const EVENTS = {
    fork() {
      const w = world, log = S.forks || (S.forks = []), F = Stories.FORKS[pickNew(Stories.FORKS.map((f, i) => i).filter(i => !(Stories.FORKS[i].land && w.water) && !(Stories.FORKS[i].sea && !w.water)), log, 4)]; save();
      trekCard('Which way?', `<p>${F.x}</p><div class="col">${shuffled(F.o).map(o => `<button class="oval" data-o="${F.o.indexOf(o)}">${o}</button>`).join('')}</div><p class="hush" role="status"></p>`, r => r.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { if (b.dataset.o !== '0') { snd.wrong(); b.disabled = true; r.querySelector('.hush').textContent = `You walk for a while. "We were here before!" says ${pal().name}. Read it again.`; return; } snd.right(); trekNext(F.y); })));
    },
    hungry(st) {
      const w = world, T = trekOf(w.sec), f = w.an.steals.food;
      if (w.carry) { w.carry--; if (!T.not) { T.not = choice(T.key.slice(1).filter(x => !/comes last/.test(T.clues.find(q => q.sign === x).text))); save(); } return trekCard('A kind heart', `<p>The traveler eats every bit. "Thank you! Nobody else stopped."</p><div class="talk"><p><b>The traveler:</b> "I once watched a leader open a gate. I did not see much, but I remember this: the first sign was not ${Stories.SIGN[T.not]} ${T.not}."</p></div><div class="row"><button class="oval go big">That helps a lot!</button></div>`, r => on(r, '.go', () => trekNext('You wrote it down in your secret notes.')), { other: st.an }); }
      trekCard('A hungry traveler', `<p>Somebody is lying next to the path. "I walked so far," it whispers. "I have not eaten for days."</p><p>${pal().name} looks at you. What will you do?</p><div class="col"><button class="oval go" data-h="1">We will find food for you!</button></div>`, r => on(r, '[data-h]', () => { closeModal(); st.wants = true; for (let k = 0; k < 2; k++) addFood(zoneAt(st.x, st.y)); world.quest.wait = 1; drawGoals(); alertMsg(`Find 1 ${f[0]} and bring it back to the traveler.`, 5000); }), { other: st.an });
    },
    river() {
      const w = world; timing(w.water ? 'The strong current' : 'The wild river', w.water ? 'The water is pulling hard here! Swim from rock to rock. Press Go when the moon is in the green part.' : 'The bridge is gone! Jump from stone to stone. Press Go when the moon is in the green part.', 3, () => trekNext('Everyone made it across, and only a little wet!'));
    },
    hurt(st) {
      const w = world, p = st.p || (st.p = pal());
      if (st.items) return trekCard('All better', `<p>You put the leaves on ${p.name}'s foot, just like the medicine ${low(w.an)} does at home.</p><div class="talk"><p><b>${p.name}:</b> "It does not hurt anymore! I thought you would have to leave me here."</p><p><b>${hero()}:</b> "Never. We go together, or we do not go."</p></div><div class="row"><button class="oval go big">Walk on together</button></div>`, r => on(r, '.go', () => trekNext(`${p.name} is running again!`)), {});
      trekCard('Ouch!', `<p>${p.name} stops and cries out. Something sharp was hiding on the ground!</p><div class="talk"><p><b>${p.name}:</b> "Go on without me. I am too slow now."</p></div><p>The medicine ${low(w.an)} once showed you which leaves help. They must grow somewhere near.</p><div class="row"><button class="oval go big">We will not leave you!</button></div>`, r => on(r, '.go', () => { closeModal(); st.items = shuffled(next2(zoneAt(st.x, st.y))).slice(0, 2).map(beside); st.need = st.items.length; world.quest.wait = 1; drawGoals(); alertMsg('Find 2 healing plants 🌿 and bring them back.', 5000); }), {});
    },
    night() {
      const w = world, p = pal(), C = Stories.CAMPFIRE[pickNew(Stories.CAMPFIRE.map((q, i) => i), S.camps || (S.camps = []), 4)], say = x => x.replace(/\{p\}/g, p.name); save(); snd.moon();
      trekCard('A night far from home', `<p>It gets dark, and everyone lies down close together.</p><div class="talk"><p>${say(C.s)}</p></div><div class="col">${C.r.map((q, i) => `<button class="oval" data-r="${i}">${q[0]}</button>`).join('')}</div>`, r => C.r.forEach((q, i) => on(r, `[data-r="${i}"]`, () => { r.querySelector('.talk').insertAdjacentHTML('beforeend', `<p><b>${hero()}:</b> ${q[0]}</p><p>${say(q[1])}</p>`); const col = r.querySelector('.col'); col.innerHTML = '<button class="oval go big">Good night</button>'; on(col, '.go', () => { w.hp = 1; snd.heal(); trekNext('Good morning! Everyone slept well and feels strong again.'); }); })), { night: choice(['meteors', 'aurora', 'clear']), sleep: true });
    },
    beast(st) {
      const w = world; Snd.call(st.an.id); trekCard('Something is in the way', `<p>A giant ${low(st.an)} blocks the path. It does not know you, and it does not want to let you pass!</p><p>"Together!" shouts ${pal().name}. Use <b>Team up</b> as often as you can.</p><div class="row"><button class="oval go big">Together!</button><button class="oval no">Wait a moment</button></div>`, r => { on(r, '.go', () => { closeModal(); startBattle({ an: st.an, clan: 'The stranger', x: st.x, y: st.y }, false, false, w.pals.slice(0, 2).map(a => a.an)); }); on(r, '.no', () => { closeModal(); w.quest.wait = 4; }); }, { other: st.an, big: true });
    },
    elder(st) {
      const w = world, T = trekOf(w.sec), R = choice(Stories.ELDER); if (T.hint < 0) { T.hint = Math.floor(rand(0, 4)); if (T.not === T.key[T.hint]) T.hint = (T.hint + 1) % 4; save(); } const no = [];
      const ask = () => trekCard('The oldest one', `<p>A very old ${low(st.an)} opens one eye. "I am so old that I knew the first leaders. I will help you, if you can answer this."</p><div class="talk"><p>"${R.q}"</p></div><div class="col">${shuffled(R.o).map(o => `<button class="oval" data-o="${R.o.indexOf(o)}" ${no.includes(o) ? 'disabled' : ''}>${o}</button>`).join('')}</div><p class="hush" role="status"></p>`, r => r.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => { if (b.dataset.o !== '0') { snd.wrong(); b.disabled = true; r.querySelector('.hush').textContent = '"Hm, no. Take your time. I have been here for a hundred years."'; return; } snd.right(); trekCard('The oldest one', `<div class="talk"><p>"Yes! You think before you speak. So I will tell you something about the key."</p><p class="bigsign">${T.key[T.hint]}</p><p>"This sign is number ${T.hint + 1}."</p></div><div class="row"><button class="oval go big">Thank you, old one</button></div>`, m => on(m, '.go', () => trekNext('The gate is close now. Follow the key!')), { other: st.an }); })), { other: st.an }); ask();
    },
    end() {
      const w = world, T = trekOf(w.sec); T.leg = w.trek + 1; save(); snd.win(); const out = () => { closeModal(); world = null; };
      trekCard(`You crossed ${w.place.name}!`, `<p>${w.pals[w.trek % 3].name} looks back. "Did we really walk all that way?"</p><p>The next land is ${TREK[wet(w.sec)][T.leg].name}.</p><div class="row"><button class="oval go big">Keep going</button><button class="oval no">Rest for today</button></div>`, r => { on(r, '.go', () => { out(); startTrek(); }); on(r, '.no', () => { const s = w.sec; out(); openMap(s); }); }, { walk: true });
    },
    gate() { openGate([], ''); }
  };
  /* put the four signs in order */
  function openGate(got, msg) {
    const w = world, T = trekOf(w.sec), signs = T.shown || (T.shown = shuffled(Stories.SIGNS));
    trekCard('The secret gate', `<p>${msg || 'You found it! Four empty places are cut into the stone. Which signs go here, and in which order?'}</p><div class="slots">${[0, 1, 2, 3].map(i => `<button data-s="${i}" aria-label="Place ${i + 1}${got[i] ? ', ' + Stories.SIGN[got[i]] : ', empty'}">${got[i] || ''}</button>`).join('')}</div><div class="signs">${signs.map(x => `<button data-x="${x}" aria-label="${Stories.SIGN[x]}" ${got.includes(x) ? 'disabled' : ''}>${x}</button>`).join('')}</div><details ${w.quest.peek ? 'open' : ''}><summary>My secret notes</summary>${notes(T)}</details><div class="row"><button class="oval go big" ${got.length === 4 ? '' : 'disabled'}>Open the gate</button><button class="oval no">Not yet</button></div>`, r => {
      const keep = () => { w.quest.peek = r.querySelector('details').open; }, again = g => { keep(); const top = $('modal-sheet').scrollTop; openGate(g, msg); $('modal-sheet').scrollTop = top; };
      r.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => { if (got.length < 4) { snd.tap(); again(got.concat(b.dataset.x)); } })); r.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.s; if (got[i]) { snd.tap(); again(got.filter((x, k) => k !== i)); } }));
      on(r, '.no', () => { closeModal(); w.quest.wait = 4; });
      on(r, '.go', () => { const ok = got.filter((x, i) => x === T.key[i]).length; if (ok === 4) return newLand(); snd.wrong(); w.quest.peek = true; openGate([], `The gate shakes, but it stays closed. ${ok === 0 ? 'No sign was' : ok === 1 ? '1 sign was' : ok + ' signs were'} in the right place. Read your notes again!`); });
    }, { gate: true });
  }
  function newLand() {
    const w = world, sec = w.sec, ideas = shuffled(Stories.LANDS).slice(0, 4); snd.big(); setTimeout(snd.win, 500);
    trekCard('The gate opens!', `<p>The stone moves, and warm light falls on your faces. Nobody says a word. Behind the gate there are hills, water and trees as far as you can see.</p><div class="talk"><p><b>${w.pals[0].name}:</b> "It is real. It is really real!"</p></div><div class="row"><button class="oval go big">Walk through the gate</button></div>`, r => on(r, '.go', () => {
      trekCard('A new land', `<p>You are the first ones here in a very long time. It needs a name. What will you call it?</p><div class="ideas">${ideas.map(n => `<button data-n="${n}">${n}</button>`).join('')}</div><input id="ln" maxlength="16" autocomplete="off" aria-label="Name of the new land" value="${ideas[0]}"><p>Only the leaders and your friends know the way. There are 3 new places to explore!</p><div class="row"><button class="oval go big">This is its name</button></div>`, m => {
        m.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { snd.tap(); $('ln').value = b.dataset.n; }));
        const ok = () => { S.far[sec] = { name: $('ln').value.trim().replace(/\s+/g, ' ') || ideas[0], done: 0 }; delete S.trek[sec]; save(); snd.rank(); closeModal(); world = null; openMap(sec, true); }; on(m, '.go', ok); $('ln').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } });
      }, { place: FAR[wet(sec)][1] });
    }), { gate: true, open: true });
  }
  /* stop the moon in the green part, n times. A miss only costs a splash */
  function timing(title, text, n, then, o) {
    o = Object.assign({ walk: true, good: h => `Great jump! ${h} of ${n}`, miss: 'Splash! Your friends pull you out.', end: 'We made it!' }, o);
    let hits = 0, hop = 0, where = 0; const t0 = performance.now();
    trekCard(title, `<p>${text}</p><div id="bar"><b></b></div><p class="hush" role="status">0 of ${n}</p><div class="row"><button class="oval go big">Go!</button></div>`, r => {
      const dot = r.querySelector('#bar b'), msg = r.querySelector('.hush'), btn = r.querySelector('.go'); const spin = now => { if (!dot.isConnected || !modalOpen()) return; if (!hop) { where = .5 + .5 * Math.sin((now - t0) / 1000 * (2 + hits * .35)); dot.style.left = where * 100 + '%'; } requestAnimationFrame(spin); }; setTimeout(() => requestAnimationFrame(spin), 0);
      btn.addEventListener('click', () => { if (hits >= n) return then(); if (hop) return; hop = 1; const good = Math.abs(where - .5) < .11; if (good) { hits++; snd.pounce(); } else snd.drop(); msg.textContent = good ? (hits >= n ? 'You did it!' : o.good(hits)) : `${o.miss} ${hits} of ${n}`; if (hits >= n) { btn.textContent = o.end; return; } setTimeout(() => { hop = 0; }, 650); });
    }, o);
  }

  /* =======================================================================  number 7: all the clans against the Dark Forest */
  function darkIntro() {
    const sec = S.sec, again = () => { openMap(sec); darkIntro(); }; if (!S.clan[sec]) return nameClan(sec, again); if (!S.hero[sec]) return nameHero(sec, again);
    const D = darkOf(sec), won = doneIn(sec) > 6, names = D.bad.map(b => b.n), list = `${names[0]}, ${names[1]} and ${names[2]}`; Art.load([S.animal[sec], ...D.bad.map(b => b.id)], ['darktree', 'rock', 'bush', 'highrock', ...DARK[wet(sec)].deco]); snd.moon();
    const more = D.army.filter(q => !q.gone); Art.load(more.map(q => q.id));
    modal(`<h2>The Dark Forest</h2><div class="trio">${D.bad.map(b => `<figure><canvas data-an="${b.id}" data-coat="dark"></canvas><figcaption><b>${b.n}</b>a shadow</figcaption></figure>`).join('')}</div><div class="trio army">${more.map(q => `<figure><canvas data-an="${q.id}" data-coat="dark"></canvas><figcaption>${q.n}</figcaption></figure>`).join('')}</div>${won ? `<p>You destroyed the Dark Forest. Do you want to live through that night one more time?</p>` : D.n ? `<p>The clans are still waiting for you between the black trees. You are already deep in the forest!</p>` : `<p>${list} are dead, but they are not gone. Their shadows live in the Dark Forest now, with all the other bad animals from long ago. Every night the forest grows, and it eats a little more land.</p><p>"One clan is not strong enough," say the Star Ancestors. "But you are a leader now, ${hero()}. Call them all!"</p>`}<div class="row"><button class="oval go big">${D.n ? 'Go on' : 'Call all the clans!'}</button><button class="oval no">Not yet</button></div>`, r => { on(r, '.go', () => { closeModal(); startDark(); }); on(r, '.no', closeModal); });
  }
  function startDark() {
    const sec = S.sec, an = byId[S.animal[sec]], D = darkOf(sec);
    if (!D.clans) { const bad = D.bad.map(b => b.id), pool = (sec === 'ocean' ? inSection('ocean').map(a => a.id) : [].concat(...PLACES[sec].map(p => p.rivals), ...inSection(sec).map(a => a.id))).filter((id, i, a) => id !== an.id && a.indexOf(id) === i), ids = shuffled(pool.filter(id => !bad.includes(id))).concat(shuffled(pool.filter(id => bad.includes(id)))).slice(0, 4), cl = shuffled(RIVAL_CLANS.filter(n => n !== S.clan[sec])); D.clans = ids.map((id, i) => ({ id, clan: cl[i], name: Stories.LEADERS[cl[i].split(' ')[0]] })); save(); }
    Art.load([an.id, ...D.clans.map(q => q.id), ...D.bad.map(b => b.id)], ['highrock', 'bush', 'rock', ...DARK[wet(sec)].deco, ...FAR[wet(sec)][1].deco]);
    startLevel(DARKI); const w = world, d = zc(DEN), K = kinOf(sec); Object.assign(w, { trek: 'dark', dark: true, i: 5, owner: w.owner.map(() => 0), scent: w.scent.map(() => 0), marks: [], items: [], foodIn: 1e9, moonIn: null, starIn: null, badIn: null, sneakIn: 1e9, grown: 1, hp: 1, needWins: 0, night: .5 });
    /* the way through the forest. Brave moments hide at random spots on it */
    if (!D.route || !D.n) {
      D.route = ['rally', 'rally', 'pack', 'shade', 'thorns', 'pack', 'shade', 'lights', 'shade', 'heart'];
      if (D.n) for (let n = D.n > 9 ? 1 : Math.max(1, rollGone(sec, 6)); n > 0; n--) D.route.splice(9, 0, 'brave'); else { let n = Math.min(3, rollGone(sec, 6)); for (const at of shuffled([4, 5, 6, 7, 8, 9]).slice(0, n).sort((a, b) => b - a)) D.route.splice(at, 0, 'brave'); } D.fellAt = D.n && D.fell && D.n > 9 ? 9 : -1; save();
    }
    const ev = D.route, more = ev.length - 11, zones = [19, 12, 6, 1, ...(more > 0 ? [2] : []), 8, 15, ...(more > 1 ? [20] : []), 21, 28, 23, 16], last = ev.length - 1, icon = { pack: '👿', brave: '🌫️', rally: '🤝', shade: '👿', thorns: '🌀', lights: '✨', heart: '🖤' }; zones[last] = 4; zones.length = ev.length; let s = 0, l = 0, pk = 0;
    const stops = ev.map((e, k) => Object.assign({ ev: e, icon: icon[e], k: e === 'shade' ? s++ : e === 'rally' ? l++ : e === 'pack' ? pk++ : 0 }, beside(zones[k]))); stops.forEach(st => { if (st.ev === 'shade') st.an = byId[D.bad[st.k].id]; if (st.ev === 'pack') { st.who = [0, 1, 2].map(i => D.army[(st.k * 3 + i) % D.army.length]); st.an = byId[st.who[0].id]; } }); stops[last] = Object.assign(stops[last], { x: zc(4).x, y: 226 });
    w.decos = w.decos.filter(q => !stops.some(st => Math.hypot(st.x - q.x, st.y - q.y) < (st.ev === 'heart' ? 150 : 60)));
    w.pals = K.slice(0, 3).map((k, i) => ({ an, name: kinName(sec, i), coat: k.c, mine: true, clan: clanOf(sec) })); D.clans.slice(0, Math.min(2, D.n) * 2).forEach(q => w.pals.push({ an: byId[q.id], name: q.name, clan: q.clan }));
    const from = D.n ? stops[D.n - 1] : { x: d.x, y: d.y - 32 }; w.quest = { id: 'trek', def: {}, stops, n: D.n, t: 0, back: { x: from.x, y: from.y + 20 } }; if (D.n) { Object.assign(w.me, { x: clamp(from.x + 20, 40, WW - 40), y: clamp(from.y + 60, 70, WH - 14) }); w.cam = { x: from.x, y: from.y }; w.zone = zoneAt(w.me.x, w.me.y); w.seen[w.zone] = true; }
    addShades(12, w.owner.map((o, z) => z).filter(z => z !== DEN && z !== 18 && z !== 19 && z !== 25 && z !== 4 && z !== zones[D.n])); w.seen[zoneAt(stops[D.n].x, stops[D.n].y)] = true; drawGoals(); Snd.music('moon', sec, 2); if (D.n) return alertMsg('The clans are with you. Follow the arrow!', 4500);
    trekCard('Into the dark', `<p>You call from the High Rock, as loud as you can. Then you walk to the edge of the Dark Forest. ${w.pals.map(p => esc(p.name)).join(', ').replace(/, ([^,]*)$/, ' and $1')} come with you.</p><p>${w.water ? 'No fish swim here. The water is cold and black.' : 'No birds sing here. The trees have no leaves.'} Will the other clans come, too?</p><div class="row"><button class="oval go big">Walk into the forest</button></div>`, r => on(r, '.go', () => { closeModal(); alertMsg('Somebody is waiting between the trees. Follow the arrow!', 5000); }), {});
  }
  Object.assign(EVENTS, {
    /* three shadows at once */
    pack(st) {
      const w = world, P = Stories.PACK[st.k], own = w.pals.filter(p => !p.mine), n = st.who.map(q => q.n); Art.load(st.who.map(q => q.id)); Snd.call(st.an.id); snd.scare();
      trekCard(`${n[0]}, ${n[1]} and ${n[2]}`, `<p>${P.x}</p><div class="talk"><p><b>${n[0]}:</b> ${P.say}</p></div><p>Stand back to back, and battle them together!</p><div class="row"><button class="oval go big">Back to back!</button><button class="oval no">Wait a moment</button></div>`, r => { on(r, '.go', () => { closeModal(); startBattle({ an: st.an, clan: n[0], coat: 'dark', pack: [st.who[1].id, st.who[2].id], x: st.x, y: st.y }, false, false, [0, 1, 2].map(i => own[(i + st.k + 1) % own.length].an)); }); on(r, '.no', () => { closeModal(); w.quest.wait = 4; }); }, { other: st.an, coat: 'dark', more: [st.who[1].id, st.who[2].id] });
    },
    /* the saddest part, and the bravest */
    brave() {
      const w = world, D = darkOf(w.sec), at = w.quest.n; if (D.fellAt === at) return trekNext('One star shines through the black branches. It shows you the way.');
      const K = kinOf(w.sec), mine = w.pals.filter(p => p.mine && K.some((k, i) => kinName(w.sec, i) === p.name)), n = mine.length ? choice(mine).name : kinName(w.sec, Math.floor(rand(0, K.length))), c = K[K.findIndex((k, i) => kinName(w.sec, i) === n)].c, s = choice(D.army), q = Stories.BRAVE[pickNew([0, 1, 2], S.braves || (S.braves = []), 2)], say = x => x.replace(/\{n\}/g, esc(n)).replace(/\{s\}/g, s.n); snd.scare(); Art.load([s.id]);
      trekCard('Watch out!', `<p>${say(q.a)}</p><p>But somebody is faster.</p><div class="row"><button class="oval go big">What happened?</button></div>`, r => on(r, '.go', () => { D.fell = n; D.fellAt = at; w.pals = w.pals.filter(p => !(p.mine && p.name === n)); farewell({ n, c, how: 'brave', why: q.why }, `The bravest of all`, `${say(q.b)} All the clans stand around you, and nobody says a word.`, () => trekNext(`${n}'s star shines through the black branches. It shows you the way!`)); }), { other: byId[s.id], coat: 'dark', big: true });
    },
    rally(st) {
      const w = world, D = darkOf(w.sec), a = D.clans[st.k * 2], b = D.clans[st.k * 2 + 1], L = Stories.DARKJOIN[st.k], say = Stories.DARKSAY[st.k], o = { other: byId[a.id], crown: true }; Snd.call(a.id, .6);
      trekCard(`${a.clan} and ${b.clan}`, `<div class="talk"><p><b>${a.name}:</b> ${L[0]}</p><p><b>${b.name}:</b> ${L[1]}</p></div><div class="col">${say.map((q, i) => `<button class="oval" data-r="${i}">${q[0]}</button>`).join('')}</div>`, r => say.forEach((q, i) => on(r, `[data-r="${i}"]`, () => { r.querySelector('.talk').insertAdjacentHTML('beforeend', `<p><b>${hero()}:</b> ${q[0]}</p><p>${q[1].replace(/\{a\}/g, a.name)}</p>`); const col = r.querySelector('.col'); col.innerHTML = `<button class="oval go big">Come with us!</button>`; on(col, '.go', () => { [a, b].forEach(q => w.pals.push({ an: byId[q.id], name: q.name, clan: q.clan })); trekNext(st.k ? 'Five clans walk together now. That has never happened before!' : `${a.clan} and ${b.clan} walk with you! There are more clans on the way.`); }); })), o);
    },
    shade(st) {
      const w = world, D = darkOf(w.sec), b = D.bad[st.k], own = w.pals.filter(p => !p.mine); Snd.call(b.id); snd.scare();
      trekCard(`The shadow of ${b.n}`, `<p>${st.k === 0 ? 'The mist gets thick and cold. Something steps out from behind a tree, and you can see right through it.' : st.k === 1 ? 'Two eyes shine in the dark. Then a voice you know starts to laugh.' : 'The trees bend down, as if they are afraid. The biggest shadow of all is coming.'}</p><div class="talk"><p><b>${b.n}:</b> ${Stories.BAD[st.k].shade}</p></div><p>All the clans stand around you. Use <b>Team up</b> as often as you can!</p><div class="row"><button class="oval go big">Together!</button><button class="oval no">Wait a moment</button></div>`, r => { on(r, '.go', () => { closeModal(); startBattle({ an: byId[b.id], clan: b.n, coat: 'dark', x: st.x, y: st.y }, false, false, [0, 1, 2].map(i => own[(i + st.k) % own.length].an)); }); on(r, '.no', () => { closeModal(); w.quest.wait = 4; }); }, { other: byId[b.id], coat: 'dark', big: true });
    },
    thorns() { timing('The grabbing trees', 'The black branches reach down and try to catch everybody! Press Go when the moon is in the green part, and jump through.', 3, () => trekNext('Everybody is through! You counted all the tails, just to be sure.'), { miss: 'A branch grabs you! Your friends pull you free.' }); },
    lights(st) {
      const w = world; if (st.items) return trekCard('Three little lights', `<p>The lights are warm. You give them to the clans, and everybody gets a piece. Suddenly the forest does not look so big anymore.</p><div class="talk"><p><b>${pal().name}:</b> "Look! The trees are moving away from it. They are afraid of light!"</p></div><div class="row"><button class="oval go big">Now we know how to win</button></div>`, r => on(r, '.go', () => { w.hp = 1; trekNext('The lights make everybody strong again. One more shadow!'); }), {});
      trekCard('Too dark to see', `<p>It gets so dark that you cannot see your own feet. Then, far above, something moves. Three little lights fall down through the branches.</p><div class="talk stars"><p><b>The Star Ancestors:</b> "We cannot come into this forest. But our light can."</p></div><div class="row"><button class="oval go big">Find the lights!</button></div>`, r => on(r, '.go', () => { closeModal(); st.what = '✨'; st.items = shuffled(next2(zoneAt(st.x, st.y)).concat(zoneAt(st.x, st.y))).slice(0, 3).map(beside); st.items.forEach(q => { w.seen[zoneAt(q.x, q.y)] = true; }); st.need = st.items.length; w.quest.wait = 1; drawGoals(); alertMsg('Find the 3 star lights ✨', 5000); }), {});
    },
    heart() {
      const w = world, D = darkOf(w.sec), names = [clanOf(w.sec), ...D.clans.map(q => q.clan)]; let lit = 0; const o = { heart: () => lit }; snd.scare();
      trekCard('The Heart of the Dark Forest', `<p>Here it is, the oldest and blackest tree of all. Every mean word and every angry thought makes it grow.</p><div class="talk"><p><b>${D.bad[2].n}:</b> "You can beat a shadow. But you can never beat the forest."</p><p><b>${hero()}:</b> "You were always alone. We are not."</p></div>${D.fell ? `<p>Above the tree, one star is brighter than all the others. ${esc(D.fell)} is here, too.</p>` : ''}<div class="row"><button class="oval go big">All the clans, now!</button></div>`, r => on(r, '.go', () => timing('Shine together!', 'One clan after another holds up its light. Press Go when the moon is in the green part.', 5, lightWins, { heart: o.heart, good: h => { lit = h; snd.find(); return `${esc(names[h - 1])} shines! ${h} of 5`; }, miss: 'The light shakes, but nobody gives up.', end: 'The tree is breaking!' })), o);
    }
  });
  /* the light is stronger */
  function lightWins() {
    const w = world, sec = w.sec, D = darkOf(sec), first = doneIn(sec) < 7, had = kinOf(sec).length; snd.big(); setTimeout(snd.win, 700); S.done[sec] = Math.max(7, doneIn(sec)); D.n = 0; D.route = null; D.won = 1; const K = kinOf(sec), names = D.clans.map(q => q.clan); save();
    trekCard('The Dark Forest is gone!', `<p>CRACK! The black tree breaks in the middle, and light comes out. ${D.bad.map(b => b.n).join(', ').replace(/, ([^,]*)$/, ' and $1')} and all the other shadows get smaller and smaller. Then they are only smoke, and then they are nothing at all.</p><p>Where the light touches the ground, green leaves come up. The Dark Forest is destroyed.</p>${D.fell ? `<p>For a moment, you see ${esc(D.fell)} in the light, smiling at you.</p>` : ''}<div class="row"><button class="oval go big">We did it!</button></div>`, r => on(r, '.go', () => {
      snd.rank(); modal(`<h2>The night of all the clans</h2><canvas id="moon-canvas"></canvas><p>${names.slice(0, 3).join(', ')}, ${names[3]} and ${esc(w.clan)} sit together until the sun comes up. Nobody asks where the borders are.</p><p class="rank">"${hero()}! ${hero()}!"</p>${first && K.length > had ? `<p>${esc(kinName(sec, K.length - 1))} joined your clan. Now you are ${clanSize(sec)} ${plural(w.an)}.</p>` : ''}<p>You won all 7 numbers! You can start a new adventure with new bad guys, or try another section.</p><div class="row"><button class="oval go big">Back to the mountain</button></div>`, m => { $('modal-sheet').classList.add('wide'); $('modal-sheet').scrollTop = 0; scene($('moon-canvas'), (c, W, H, t) => drawParty(c, W, H, t)); on(m, '.go', () => { closeModal(); world = null; openMap(sec); }); });
    }), { heart: () => 5, done: true });
  }
  function drawHeart(c, W, H, t, k, o) {
    const w = world, D = darkOf(w.sec), lit = o.heart(), X = W * .5, Y = H * .84, u = o.done ? clamp((t - .9) / 2.2, 0, 1) : 0, pl = u > .5 ? FAR[wet(w.sec)][1] : w.place, d = c.getTransform().a, key = pl.name + W; if (o.key !== key) { o.key = key; const q = o.back = document.createElement('canvas'); q.width = Math.round(W * d); q.height = Math.round(H * d); const g = q.getContext('2d'); g.scale(d, d); Art.view(g, W, H, H * .58, pl, Art.terrain(pl, w.water)); }
    c.drawImage(o.back, 0, 0, W, H); const green = u > .5, side = [[.04, .8, 1.1], [.96, .8, 1.1], [.2, .7, .8], [.8, .7, .8]]; side.forEach((q, i) => at(c, W * q[0], H * q[1], q[2] * k, () => Art.deco(c, green ? pl.deco[i % pl.deco.length] : 'darktree', i)));
    if (!green) D.army.slice(0, 8).forEach((q, i) => { c.save(); c.globalAlpha = clamp(.95 - lit * .2, 0, 1) * (1 - u); at(c, W * [.09, .91, .17, .83, .25, .75, .33, .67][i], H * [.86, .86, .8, .8, .84, .84, .78, .78][i], (i < 2 ? .56 : .46) * k, () => Art.animal(c, byId[q.id], { t: t + i * 1.3, coat: 'dark', plain: true, mouth: Math.sin(t * 3 + i * 2) > .7 ? .6 : 0 }), i % 2 ? -1 : 1); c.restore(); });
    if (!green) { const jit = lit > 3 ? Math.sin(t * 40) * 2 * k : 0; c.save(); c.globalAlpha = 1 - u * 2 > 0 ? 1 - u * 2 : 0; at(c, X + jit, Y, 2.05 * k, () => { Art.deco(c, 'darktree', 1); Art.smoke(c, t, 1); }); D.bad.forEach((b, i) => { c.save(); c.globalAlpha *= clamp(1 - lit * .17, .1, 1); at(c, X + [-118, 118, 0][i] * k, Y + [-4, -4, 10][i] * k, (i === 2 ? .8 : .68) * (1 - u) * k, () => { Art.animal(c, byId[b.id], { t: t + i, coat: 'dark', mouth: Math.sin(t * 3 + i) > .6 ? .6 : 0 }); Art.smoke(c, t + i, .9); }, i === 1 ? -1 : 1); c.restore(); }); c.restore(); inNight(c, W, H, .42 * (1 - lit / 6)); }
    const ring = [[.33, .99, 1], [.08, .97, 1], [.2, 1.0, 1], [.92, .97, -1], [.78, 1.0, -1]], who = [{ id: w.an.id }].concat(D.clans);
    ring.forEach((q, i) => { const x = W * q[0], y = H * q[1]; if (i < lit && !green) { const g = c.createLinearGradient(x, y - 50 * k, X, Y - 90 * k); g.addColorStop(0, 'rgba(255,246,190,.95)'); g.addColorStop(1, 'rgba(255,226,130,.25)'); c.save(); c.globalAlpha = (1 - u) * (.8 + .2 * Math.sin(t * 6 + i)); c.strokeStyle = g; c.lineCap = 'round'; [16, 6].forEach(v => { c.lineWidth = v * k; c.globalAlpha *= v === 16 ? .45 : 2; c.beginPath(); c.moveTo(x, y - 52 * k); c.lineTo(X, Y - 92 * k); c.stroke(); }); c.restore(); } at(c, x, y, (i ? .68 : .86) * k, () => Art.animal(c, byId[who[i].id], { t: t + i * 1.7, crown: true, coat: i ? 0 : coatOf(w.sec), mouth: o.done && Math.sin(t * 5 + i) > .4 ? .5 : 0 }), q[2]); });
    if (lit || o.done) { const R = (o.done ? 60 + 560 * Math.sin(Math.min(1, t / 2.6) * 3.1416) : 34 + lit * 20) * k, g = c.createRadialGradient(X, Y - 90 * k, 0, X, Y - 90 * k, R); g.addColorStop(0, 'rgba(255,252,226,.98)'); g.addColorStop(.5, 'rgba(255,238,160,.5)'); g.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (D.fell) { c.save(); c.globalAlpha = o.done ? clamp(t / 1.5, 0, .95) : .8; at(c, X, H * .3, .5 * k, () => Art.spirit(c, w.an, t, 2)); c.restore(); }
    if (green) for (let i = 0; i < 26; i++) { const q = (t * .16 + i * .037) % 1; c.fillStyle = `rgba(255,246,190,${Math.sin(q * 3.14) * .9})`; c.beginPath(); c.arc((i * 91.7) % W, H * (1 - q), (1.4 + i % 3) * k, 0, 7); c.fill(); }
  }
  function drawParty(c, W, H, t) {
    const w = world, D = darkOf(w.sec), K = kinOf(w.sec), k = nightSky(c, W, H, t, true, 'meteors'), X = W * .5, Y = H * .86; at(c, X, Y, 1.6 * k, () => Art.deco(c, 'highrock', 0)); at(c, X - 4 * k, Y - ROCKTOP * 1.6 * k, .74 * k, () => Art.animal(c, w.an, { t: t + 2, crown: true, coat: coatOf(w.sec) }));
    [[-.4, .87, 1], [.41, .87, -1], [-.27, .9, 1], [.28, .9, -1]].forEach((q, i) => at(c, X + q[0] * W, H * q[1], .62 * k, () => Art.animal(c, byId[D.clans[i].id], { t: t + i * 1.3, crown: true, mouth: Math.sin(t * 5 + i) > .5 ? .5 : 0 }), q[2])); [[-.45, .995, 1], [-.33, 1, 1], [-.2, .99, 1], [.2, .99, -1], [.33, 1, -1], [.45, .995, -1]].forEach((q, i) => at(c, X + q[0] * W, H * q[1], .5 * k, () => Art.animal(c, w.an, { t: t + i, coat: K[i % K.length].c, mouth: Math.sin(t * 5 + i * 2) > .5 ? .5 : 0 }), q[2]));
    inNight(c, W, H, .42); c.save(); c.globalAlpha = .85; [[.14, .4, 1], [.86, .38, -1]].forEach((v, i) => at(c, W * v[0], H * v[1], .56 * k, () => Art.spirit(c, w.an, t, i + 1), v[2])); c.restore();
  }

  /* small moving pictures inside a card */
  function scene(cv, draw) { const t0 = performance.now(); let last = -1; const tick = now => { if (!cv.isConnected || !world || (last >= 0 && !modalOpen())) return; const t = (now - t0) / 1000; if (t - last > .045) { last = t; const { c, w: W, h: H } = fit(cv); draw(c, W, H, calm ? 3 : t + .01); } requestAnimationFrame(tick); }; Art.load([world.an.id, ...world.rivals.map(r => r.an.id)], ['moonstone', 'stone', 'rock', 'coral', 'bush']); tick(t0); }
  function nightSky(c, W, H, t, floor, mood) {
    const k = W / 640, sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b1130'); sky.addColorStop(.65, '#26366e'); sky.addColorStop(1, '#41538f'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W * .5, H * .2); c.rotate(-.22); for (let i = 0; i < 7; i++) { const g = c.createRadialGradient((i - 3) * W * .16, 0, 0, (i - 3) * W * .16, 0, W * .17); g.addColorStop(0, 'rgba(170,188,246,.17)'); g.addColorStop(1, 'rgba(170,188,246,0)'); c.fillStyle = g; c.fillRect(-W, -H, W * 2, H * 2); } c.restore();
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.3 + (i * 37 % 60) / 100 + .2 * Math.sin(t * 2 + i)})`; c.beginPath(); c.arc((i * 149.7) % W, (i * 83.3) % (H * .72), (.6 + i % 4 * .4) * k, 0, 7); c.fill(); }
    if (mood === 'aurora') for (let i = 0; i < 3; i++) { const g = c.createLinearGradient(0, H * .02, 0, H * .6); g.addColorStop(0, 'rgba(120,255,200,0)'); g.addColorStop(.5, ['rgba(110,240,180,.32)', 'rgba(120,200,255,.26)', 'rgba(200,140,255,.24)'][i]); g.addColorStop(1, 'rgba(120,255,200,0)'); c.fillStyle = g; c.beginPath(); for (let x = 0; x <= W; x += 12) c.lineTo(x, H * (.12 + i * .07) + Math.sin(x * .012 / k + t * .5 + i * 2) * 26 * k); for (let x = W; x >= 0; x -= 12) c.lineTo(x, H * (.42 + i * .06) + Math.sin(x * .01 / k + t * .4 + i) * 30 * k); c.fill(); }
    if (mood === 'meteors') for (let i = 0; i < 5; i++) { const q = (t * .32 + i * .21) % 1, x = W * ((i * .27 + .12) % 1) + q * W * .22, y = H * (.05 + (i % 3) * .1) + q * H * .34; c.globalAlpha = Math.sin(q * 3.14); const g = c.createLinearGradient(x, y, x - 70 * k, y - 44 * k); g.addColorStop(0, 'rgba(255,255,240,.95)'); g.addColorStop(1, 'rgba(255,255,240,0)'); c.strokeStyle = g; c.lineWidth = 2.4 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 70 * k, y - 44 * k); c.stroke(); c.globalAlpha = 1; }
    if (floor) { [[.6, '#2a3a68', 12, .013], [.7, '#1d2a4e', 9, .02]].forEach((q, n) => { c.fillStyle = q[1]; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, H * q[0] + Math.sin(x * q[3] / k + n * 2) * q[2] * k + Math.sin(x * .05 / k + n) * 3 * k); c.lineTo(W, H); c.fill(); }); }
    if (mood === 'mist') for (let i = 0; i < 6; i++) { const x = ((i * .23 + t * .012) % 1.3 - .15) * W, y = H * (.62 + (i % 3) * .1), g = c.createRadialGradient(x, y, 0, x, y, W * .22); g.addColorStop(0, 'rgba(206,218,244,.3)'); g.addColorStop(1, 'rgba(206,218,244,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (mood === 'snow') { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 97.3 + Math.sin(t + i) * 14 + W) % W, (i * 61.7 + t * (18 + i % 5 * 6) * k) % H, (1 + i % 3 * .7) * k, 0, 7); c.fill(); } }
    return k;
  }
  const inNight = (c, W, H, a) => { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = `rgba(96,116,190,${a})`; c.fillRect(0, 0, W, H); c.restore(); };
  const at = (c, x, y, s, f, face) => { c.save(); c.translate(x, y); c.scale((face || 1) * s, s); f(); c.restore(); };
  /* the Moonstone at night; `on_` goes from 0 to 1 as the ancestors come down from the stars */
  function drawRock(c, W, H, t, on_) {
    const w = world, k = nightSky(c, W, H, t, true), X = W * .58, Y = H * .93, stone = w.water ? 'coral' : 'stone';
    [[-.44, .8, 1], [-.3, .74, .85], [.34, .75, .9], [.46, .82, 1.05]].forEach((q, i) => at(c, W / 2 + q[0] * W, H * q[1], q[2] * k * 1.25, () => Art.deco(c, stone, i))); inNight(c, W, H, .85);
    if (on_) [[.17, .62, .86, 1, 0], [.86, .6, .82, -1, 1], [.5, .42, .7, 1, 2]].forEach(q => { c.save(); c.globalAlpha = clamp(on_ * 1.5 - q[4] * .25, 0, 1); at(c, W * q[0], H * q[1], q[2] * k, () => Art.spirit(c, w.an, t, q[4] + 1), q[3]); c.restore(); });
    const gl = c.createRadialGradient(X, Y - 50 * k, 0, X, Y - 50 * k, (190 + 14 * Math.sin(t * 1.6) + on_ * 90) * k); gl.addColorStop(0, `rgba(206,230,255,${.5 + on_ * .2})`); gl.addColorStop(1, 'rgba(150,190,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
    at(c, X, Y, 1.35 * k, () => Art.deco(c, 'moonstone', 0)); at(c, X - 128 * k, Y + 4 * k, .98 * k, () => Art.animal(c, w.an, { t: t + 1, blink: on_ > 0 || t > 2.5 }));
  }
  function drawTelling(c, W, H, t) {
    const w = world, k = nightSky(c, W, H, t, true), Y = H * .95; [[-.42, .84, 1.7], [.42, .84, 1.7], [-.28, .76, 1.5], [.28, .77, 1.5]].forEach((q, i) => at(c, W / 2 + q[0] * W, H * q[1], q[2] * k, () => Art.deco(c, w.water ? 'rock' : 'bush', i)));
    at(c, W * .28, Y, 1.02 * k, () => Art.animal(c, w.an, { t: t + 1, mouth: Math.sin(t * 5) > .3 ? .5 : 0 })); at(c, W * .72, Y, 1.28 * k, () => Art.animal(c, w.an, { t: t + 2, crown: true, coat: isLeader(w.sec) ? coatOf(w.sec) : 0 }), -1); inNight(c, W, H, .6);
    const g = c.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, W * .45); g.addColorStop(0, 'rgba(255,226,160,.2)'); g.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }

  const paused = () => modalOpen() || brainOpen() || document.hidden;

  /* ---- one tick of the world ---- */
  function step(dt) {
    const w = world, m = w.me; w.t += dt; if (w.grace > 0) w.grace -= dt;
    /* walk */
    let dx = 0, dy = 0;
    if (keys.has('left')) dx--; if (keys.has('right')) dx++; if (keys.has('up')) dy--; if (keys.has('down')) dy++;
    if (!dx && !dy && finger) { const fx = finger.x - m.x, fy = finger.y - m.y, l = Math.hypot(fx, fy); if (l > 14) { dx = fx / l; dy = fy / l; } }
    if (w.mark) { dx = dy = 0; w.mark.t += dt / (w.mark.renew ? .55 : 1); if (w.mark.t > 1) finishMark(); }
    const len = Math.hypot(dx, dy), sp = (205 + w.an.stats[1] * 11) * (w.stalk ? .5 : 1) * (w.swift ? 1.14 : 1);
    if (w.leap) { dx = dy = 0; const q = w.leap; q.t += dt / .32; const e = Math.min(1, q.t); m.x = q.x0 + (q.x1 - q.x0) * e; m.y = q.y0 + (q.y1 - q.y0) * e; if (q.t >= 1) land(); }
    if (len && !w.leap) { m.x = clamp(m.x + dx / len * sp * dt, 40, WW - 40); m.y = clamp(m.y + dy / len * sp * dt, 70, WH - 14); if (Math.abs(dx) > .15) m.face = dx > 0 ? 1 : -1; }
    m.walk += ((len ? 1 : 0) - m.walk) * Math.min(1, dt * 12);
    const last = w.trail[0]; if (!last || dist(last, m) > 6) { w.trail.unshift({ x: m.x, y: m.y, face: m.face }); if (w.trail.length > 40) w.trail.pop(); }

    /* new land: the fog blows away, and you smell whose land it is */
    const zone = zoneAt(m.x, m.y);
    if (!w.seen[zone]) w.seen[zone] = true;
    w.fog.forEach((f, z) => { if (f > 0 && w.seen[z]) w.fog[z] = Math.max(0, f - dt * 2.2); });
    if (zone !== w.zone) { const o = w.owner[zone], r = o > 1 && o !== w.owner[w.zone] && w.rivals.find(q => q.id === o); w.zone = zone; if (r && r.friend) alertMsg(`Hello, ${r.clan}! Friends may cross this border.`, 2400); else if (r && r.mode !== 'flee' && !w.moon && !r.truce) alertMsg(`You smell ${r.clan}! You crossed their border.`, 2600); }
    w.marks.forEach(k => { if (!k.found && Math.hypot(k.x - m.x, k.y + 10 - m.y) < 105) { k.found = true; w.finds++; snd.find(); w.rings.push({ x: k.x, y: k.y - 30, t: 0, text: 'Found!', big: true }); alertMsg(`You discovered the ${k.name}! It is on your map now.`, 3600); checkGoals(); } });

    /* your scent fades little by little */
    let weak = false; w.owner.forEach((o, z) => { if (o === 1 && z !== DEN) { if (w.still <= 0 && !w.moon) w.scent[z] = Math.max(0, w.scent[z] - dt / FADE[w.i]); if (w.scent[z] < .3) weak = true; } });
    w.warnIn -= dt; if (weak && w.warnIn < 0) { w.warnIn = 32; alertMsg('Your scent is fading! Go on patrol and renew your border.', 4200); }

    /* hunt: pick food up, then carry it home to camp */
    w.fullIn -= dt;
    for (let k = w.items.length - 1; k >= 0; k--) if (dist(w.items[k], m) < 46) {
      if (w.leap || w.items[k].hide > 0 || (w.way !== 'grow' && dist(w.items[k], m) > 40)) continue;
      if (w.carry >= CARRY) { if (w.fullIn < 0) { w.fullIn = 3; toast('You can\'t carry any more. Take it home to camp!'); } continue; }
      take(k);
    }
    prey(dt); stalkButton();
    const camp = w.trek != null ? { x: -9999, y: -9999 } : zc(DEN); if (w.carry && Math.hypot(camp.x - m.x, camp.y - m.y) < 118) { w.stash += w.carry; w.rings.push({ x: camp.x, y: camp.y - 20, t: 0, text: '+' + w.carry + ' for the clan', big: true }); w.carry = 0; snd.drop(); checkGoals(); }

    /* herbs, and the medicine animal at camp */
    w.herbIn -= dt; if (w.herbIn < 0) { w.herbIn = 16; if (w.herbs.length < 4) addHerb(); }
    for (let k = w.herbs.length - 1; k >= 0; k--) if (dist(w.herbs[k], m) < 44 && w.herb < 3) { const h = w.herbs.splice(k, 1)[0]; if (w.trek != null) { if (w.hp > .99) { w.herbs.push(h); break; } w.hp = Math.min(1, w.hp + .5); snd.heal(); w.rings.push({ x: h.x, y: h.y, t: 0, text: 'Feeling better!' }); drawGoals(); continue; } w.herb++; snd.herb(); w.rings.push({ x: h.x, y: h.y, t: 0, text: 'Herb!' }); drawGoals(); }
    if (w.hp < 1 && Math.hypot(camp.x - m.x, camp.y - m.y) < 130) {
      if (w.herb) { w.herb--; w.hp = 1; snd.heal(); w.rings.push({ x: m.x, y: m.y - 40, t: 0, text: 'All better!', big: true }); alertMsg(`The medicine ${low(w.an)} used a healing herb. You feel great!`); drawGoals(); }
      else { w.hp = Math.min(1, w.hp + dt * .045); if (w.hp === 1) { snd.heal(); w.rings.push({ x: m.x, y: m.y - 40, t: 0, text: 'Rested!', big: true }); } if (Math.round(w.hp * 100) !== w.hpShown) drawGoals(); }
    }
    kinTalk(dt); moonStep(dt); if (world !== w || modalOpen()) return;
    w.foodIn -= dt; if (w.foodIn < 0) { w.foodIn = 9; const theirs = w.owner.map((o, z) => o > 1 ? z : -1).filter(z => z >= 0); if (w.items.length < 9) addFood(theirs.length && Math.random() < .75 ? choice(theirs) : Math.floor(rand(0, COLS * ROWS))); }

    w.rivals.forEach(r => stepRival(r, dt, zone));
    if (world !== w || battle) return; if (w.shades && w.shades.length && stepShades(dt)) return;
    if (w.chief && !w.moon) { const c = w.chief; c.face = m.x > c.x ? 1 : -1; if (c.wait > 0) c.wait -= dt; else if (dist(c, m) < 78) { c.wait = 3; askChief(); } }

    /* now and then a rival sneaks over to steal from you */
    if (w.fates && !w.quest && !w.msg && !w.moon && !w.chief && !w.mark && !w.leap && w.grace <= 0 && !w.rivals.some(r => r.mode === 'chase' || r.mode === 'steal') && !(w.shades || []).some(q => q.hunt) && (w.fateIn -= dt) < 0) return mateDies();
    if (w.badIn != null && w.badReady && !w.quest && !w.msg && !w.moon && !w.chief && !w.mark && !w.leap && w.grace <= 0 && !w.rivals.some(r => r.mode === 'chase' || r.mode === 'steal') && (w.badIn -= dt) < 0) startBad();
    if (w.quest) { stepQuest(dt); if (world !== w || battle || modalOpen()) return; }
    if (!w.moon) w.sneakIn -= dt;
    if (w.sneakIn < 0) { w.sneakIn = rand(20, 30) - w.i; startSneak(); }
    w.rings = w.rings.filter(r => (r.t += dt) < 1);
    const v = view(), cx = aimX(m.x, v), cy = aimY(m.y, v); w.cam.x += (cx - w.cam.x) * Math.min(1, dt * 7); w.cam.y += (cy - w.cam.y) * Math.min(1, dt * 7);
    const ms = markState(), mb = $('mark-btn'), push = pushing(), vis = w.trek != null ? 'hidden' : ''; if (mb.style.visibility !== vis) mb.style.visibility = vis; const mt = push ? 'Push!' : ms.renew ? 'Renew' : 'Mark'; mb.classList.toggle('ready', ms.ok || push); if (mb.textContent !== mt) mb.textContent = mt;
  }
  function finishMark() {
    const w = world, z = w.mark.z, o = w.owner[z], again = w.mark.renew; w.mark = null; w.owner[z] = 1; w.scent[z] = 1;
    if (again) { next2(z).forEach(n => { if (w.owner[n] === 1) w.scent[n] = Math.min(1, w.scent[n] + .45); }); const p = zc(z); w.rings.push({ x: p.x, y: p.y, t: 0, text: 'Strong!', big: true }); snd.renew(); return; }
    snd.mark(); const c = zc(z); w.rings.push({ x: c.x, y: c.y, t: 0, text: 'Yours!', big: true });
    toast(`Your ${low(w.an)} ${section(w.sec).mark}. This land belongs to ${w.clan}!`, 1800); if (o > 1) checkGone(o); checkGoals();
  }
  function checkGone(id) { const w = world, r = w.rivals.find(q => q.id === id); if (r && !w.owner.includes(id)) { w.rivals = w.rivals.filter(q => q !== r); alertMsg(`${r.clan} has no land left. They moved away!`); } }
  function moveTo(r, p, sp, dt) { const x = p.x - r.x, y = p.y - r.y, l = Math.hypot(x, y); if (l < 8) { r.walk *= .8; return true; } r.x += x / l * Math.min(sp * dt, l); r.y += y / l * Math.min(sp * dt, l); if (Math.abs(x) > 4) r.face = x > 0 ? 1 : -1; r.walk += (1 - r.walk) * Math.min(1, dt * 10); return false; }
  function homePoint(r) { const zs = world.owner.map((o, z) => o === r.id ? z : -1).filter(z => z >= 0); const c = zc(zs.length ? choice(zs) : r.home); return { x: c.x + rand(-90, 90), y: c.y + rand(-55, 85) }; }
  function stepRival(r, dt, zone) {
    const w = world, m = w.me, near = dist(r, m), inHis = w.owner[zone] === r.id; r.t += dt; if (r.bang > 0) r.bang -= dt * .7;
    const touch = near < 62 && w.grace <= 0;
    if (r.mode === 'wander') {
      if (!r.goal || moveTo(r, r.goal, 62, dt)) { if (!r.goal || r.t > r.rest) { r.goal = homePoint(r); r.t = 0; r.rest = rand(1.5, 5); } }
      if (inHis && near < 520 && w.grace <= 0 && !r.friend && !r.truce && !w.moon) { r.mode = 'chase'; r.t = 0; r.mad = 0; r.bang = 1; r.wake = 1.1; Snd.call(r.an.id); alertMsg(`${r.clan} sees you! Run home, or get ready to battle!`, 2600); }
    } else if (r.mode === 'chase') {
      if (r.wake > 0) { r.wake -= dt; r.face = m.x > r.x ? 1 : -1; r.walk *= .8; if (touch) return startBattle(r, false); return; }   // first it growls a warning
      moveTo(r, m, 150 + w.i * 9 + r.an.stats[1] * 9, dt);
      if (inHis) r.out = 0; else r.out = (r.out || 0) + dt;
      if (touch) return startBattle(r, false);
      if (r.out > 1 + (r.mad || 0) || w.grace > 0) { r.mode = 'wander'; r.goal = null; r.out = 0; r.mad = 0; }
    } else if (r.mode === 'sneak') {
      if (touch) return startBattle(r, true);
      if (w.owner[r.zone] !== 1) { r.mode = 'wander'; r.goal = null; return; }
      const c = zc(r.zone); if (moveTo(r, { x: c.x, y: c.y + 26 }, 92 + w.i * 6, dt)) { r.mode = 'steal'; r.t = 0; snd.alert(); alertMsg(`${an_(low(r.an))} from ${r.clan} is stealing from you! Stop it!`, 5000); }
    } else if (r.mode === 'sniff') {   // it reached your border, but your scent is strong
      if (touch) return startBattle(r, true);
      if (moveTo(r, r.goal, 95, dt)) { r.hold = (r.hold || 0) + dt; if (r.hold > 1.1) { r.hold = 0; r.mode = 'wander'; r.goal = homePoint(r); r.t = 0; r.rest = 1; w.rings.push({ x: r.x, y: r.y - 60, t: 0, text: 'Sniff… no!' }); alertMsg(`${r.clan} smelled your strong scent and turned back!`); snd.renew(); } }
    } else if (r.mode === 'steal') {
      r.walk *= .9; if (touch) return startBattle(r, true);
      if (r.t > 8) { takeFromMe(r, r.zone); r.mode = 'wander'; r.goal = homePoint(r); r.t = 0; r.rest = 1; checkGoals(); }
    } else if (r.mode === 'ally') { const p = w.trail[Math.min(w.trail.length - 1, 12 + r.slot * 9)] || m, s = r.slot % 2 ? 1 : -1; moveTo(r, { x: clamp(p.x + s * 52, 40, WW - 40), y: clamp(p.y + s * 26, 70, WH - 14) }, 275, dt); if (r.walk < .2) r.face = m.face;
    } else if (r.mode === 'gather') { if (moveTo(r, r.goal, 170, dt)) r.face = r.x < zc(STONES).x ? 1 : -1;
    } else if (r.mode === 'flee') { if (r.goal) moveTo(r, r.goal, 210, dt); if (r.t > 14) { r.mode = 'wander'; r.goal = null; } }
  }
  /* a rival takes what ITS kind likes to steal: food, or land too */
  function takeFromMe(r, z) {
    const w = world, name = low(r.an); let land = r.an.steals.land && w.owner[z] === 1 && z !== DEN;
    if (land && w.stash > 0 && Math.random() < .5) land = false;
    if (land) { w.owner[z] = r.id; w.scent[z] = 1; const m = `${r.clan} took a piece of your land!`; alertMsg(m); return m; }
    if (w.stash > 0) { w.stash--; const m = `The ${name} took 1 ${w.an.steals.food[0]} from your camp!`; alertMsg(m); return m; }
    const m = `The ${name} found nothing to take.`; alertMsg(m); return m;
  }
  function startSneak() {
    const w = world, mine = w.owner.map((o, z) => o === 1 && z !== DEN ? z : -1).filter(z => z >= 0), rs = w.rivals.filter(r => r.mode === 'wander' && !r.friend && !r.truce); if (w.quest && w.quest.def.together) return;
    if (mine.length < 2 || !rs.length || w.rivals.some(r => r.mode === 'sneak' || r.mode === 'steal' || r.mode === 'sniff')) return;
    /* a clan picks the spot where your scent is weakest. If it is strong everywhere, they turn back at the border. */
    const r = choice(rs), z = mine.slice().sort((a, b) => w.scent[a] - w.scent[b] || dist(zc(a), r) - dist(zc(b), r))[0];
    if (w.scent[z] > .5) { const near = mine.slice().sort((a, b) => dist(zc(a), r) - dist(zc(b), r))[0], c = zc(near), l = dist(c, r); r.mode = 'sniff'; r.hold = 0; r.goal = { x: c.x + (r.x - c.x) / l * 165, y: c.y + (r.y - c.y) / l * 150 }; return; }
    r.mode = 'sneak'; r.zone = z; w.seen[z] = true;
    alertMsg(`${r.clan} is sneaking over your border! Your scent is weak there.`); snd.alert();
  }
  function askChief() {
    const c = world.chief; Snd.call(c.an.id);
    modal(`<h2>The leader of ${world.place.name}</h2><canvas data-an="${c.an.id}" data-crown="1"></canvas><p>This ${low(c.an)} is strong. Watch what it is getting ready to do, and dodge the big moves!</p><div class="row"><button class="oval go big">Battle</button><button class="oval no">Not yet</button></div>`, r => {
      on(r, '.go', () => { closeModal(); startBattle(c, false, true); }); on(r, '.no', closeModal);
    });
  }

  /* ---- drawing the world ---- */
  const cvR = $('roam-canvas');
  function view() { const w = cvR.clientWidth || innerWidth, h = cvR.clientHeight || innerHeight, s = clamp(Math.min(w / 780, h / 560), .62, 1.5); return { s, w: w / s, h: h / s }; }
  /* the camera may look a little past the bottom and sides, so the buttons never hide the camp */
  const aimX = (x, v) => v.w >= WW + 120 ? WW / 2 : clamp(x, v.w / 2 - 60, WW + 60 - v.w / 2), aimY = (y, v) => clamp(y - 10, v.h / 2 - 70, Math.max(v.h / 2 - 70, WH + 150 - v.h / 2));
  const BIG = ['darktree', 'tree', 'maple', 'acacia', 'palm', 'pine', 'snowpine', 'bamboo', 'kelp'];
  const decoAt = (c, d) => { const q = .94 + (d.seed % 5) * .05; c.save(); c.translate(d.x, d.y); Art.shade(c, 4, 1, BIG.includes(d.kind) ? 34 : 24, 8, .42); c.scale(q, q); Art.deco(c, d.kind, d.seed); c.restore(); };
  function drawFlag(c, z, o) {
    const p = zc(z), col = o === 1 ? MINE : RIVAL_COL[o]; c.save(); c.translate(p.x, p.y); c.lineWidth = 3.6; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = '#6a4c34'; Art.shade(c, 0, 1, 14, 5, .4);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -52); c.stroke(); c.fillStyle = col; const wv = Math.sin(world.t * 3 + z) * 2.4; c.beginPath(); c.moveTo(0, -52); c.quadraticCurveTo(17, -58 + wv, 36, -48 + wv); c.quadraticCurveTo(33, -38, 36, -27 + wv); c.quadraticCurveTo(17, -35 + wv, 0, -28); c.closePath(); c.fill(); { const g = c.createLinearGradient(0, 0, 36, 0); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.35, 'rgba(255,255,255,.22)'); g.addColorStop(.7, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(255,255,255,.1)'); c.fillStyle = g; c.fill(); }
    /* a paw print on it */
    c.fillStyle = '#fff'; [[17, -36, 5.4, 4.6], [10, -43, 2.4, 2.8], [15, -46.5, 2.4, 2.9], [20.5, -46, 2.4, 2.9], [25, -41.5, 2.3, 2.7]].forEach(q => { c.beginPath(); c.ellipse(q[0], q[1] + wv * .6, q[2], q[3], 0, 0, 7); c.fill(); });
    c.restore();
  }
  /* little curls of scent that float up from a marked spot; fewer and paler as the scent fades */
  function drawScent(c, z, o) {
    const w = world, p = zc(z), n = o === 1 ? Math.ceil(w.scent[z] * 5) : 4, col = o === 1 ? MINE : RIVAL_COL[o]; c.save(); c.strokeStyle = col; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const q = calm ? .4 : (w.t * .28 + i * .23 + z * .37) % 1, x = p.x + (i - 2) * 25 + 14, y = p.y - 6 - q * 48; c.globalAlpha = .75 * Math.sin(q * 3.14); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 11, y - 7, x - 11, y - 15, x, y - 23); c.stroke(); }
    if (o === 1 && w.scent[z] < .3) { c.globalAlpha = .7 + .3 * Math.sin(w.t * 5); label(c, 'Renew!', p.x + 16, p.y - 76, 23, '#fff', '#c93350'); }
    c.restore();
  }
  /* home: a bramble den, the food pile, and the clanmates who stay to guard it */
  function drawCamp(c) {
    const w = world, p = zc(DEN), star = w.moon && w.moon.star; c.save(); c.translate(p.x - 26, p.y - 16); Art.shade(c, 4, 6, 100, 24, .5);
    [[0, -34, 1.75], [-34, -24, 1.6], [36, -24, 1.55], [-56, 0, 1.5], [58, 0, 1.45]].forEach((q, i) => { c.save(); c.translate(q[0], q[1]); c.scale(q[2], q[2]); Art.deco(c, w.water ? 'rock' : 'bush', i); c.restore(); });
    { const g = c.createRadialGradient(0, -14, 4, 0, -20, 44); g.addColorStop(0, '#120d0a'); g.addColorStop(.7, '#2a2019'); g.addColorStop(1, 'rgba(42,32,25,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-38, 4); c.quadraticCurveTo(-38, -50, 0, -50); c.quadraticCurveTo(38, -50, 38, 4); c.closePath(); c.fill(); }
    c.save(); c.translate(0, 1); c.scale(.4, .4); Art.animal(c, w.an, { t: w.t + 5, blink: Math.sin(w.t * .7) > .2 }); c.restore(); c.restore();
    /* the High Rock, where the leader calls the clan together */
    { const lead = isLeader(w.sec); c.save(); c.translate(p.x + 104, p.y - 26); Art.shade(c, 4, 1, 50, 12, .5); c.scale(.95, .95); Art.deco(c, 'highrock', 0); if (!star && !lead) { c.translate(-2, -ROCKTOP); c.scale(-.46, .46); Art.animal(c, w.an, { t: w.t + 4, crown: true }); } c.restore(); label(c, 'High Rock', p.x + 104, p.y - 20, 14, '#3a3842', 'rgba(255,255,255,.88)'); }
    c.save(); c.translate(p.x + 84, p.y + 26); const n = Math.min(9, w.stash); Art.shade(c, 0, 1, 44, 14, .5); c.fillStyle = 'rgba(94,70,44,.6)'; c.beginPath(); c.ellipse(0, 0, 33, 9, 0, 0, 7); c.fill();
    c.font = '23px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; for (let i = 0; i < n; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, at = row === 0 ? i - 1.5 : row === 1 ? i - 5 : i - 7.5; c.fillText(w.an.steals.food[0], at * 14, -7 - row * 13); } c.restore();
    /* the medicine animal, with her herbs. When she is away at the Moonstone, the leader waits here */
    if (star) { c.save(); c.translate(p.x + 30, p.y + 52); Art.shade(c, 0, 0, 48, 9, .45); c.scale(.82, .82); Art.animal(c, w.an, { t: w.t + 9, crown: !isLeader(w.sec) }); c.restore(); label(c, isLeader(w.sec) ? 'Our deputy' : boss(), p.x + 30, p.y + 72, 17, '#fff', '#94651a'); }
    else { c.save(); c.translate(p.x - 104, p.y + 44); Art.shade(c, 0, 0, 34, 7, .45); c.scale(.56, .56); Art.animal(c, w.an, { t: w.t + 9 }); c.restore(); }
    c.font = '20px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText('🍀', p.x - 64, p.y + 40); if (w.herb) c.fillText('🍀', p.x - 52, p.y + 46);
    if (w.hp < .999) label(c, 'Medicine ' + low(w.an), p.x - 88, p.y + 62, 16, '#fff', '#3f8a3a');
    label(c, w.clan === 'your clan' ? 'Camp' : w.clan, p.x - 26, p.y - 122, 24, '#fff', MINE);
  }
  /* clanmates at camp: they walk around a little, and two little ones chase each other */
  const KINSPOT = [[-76, 100], [22, 112], [104, 100], [186, 84], [-132, 88], [236, 110], [150, 118], [-34, 118]];
  const kinAt = k => { const w = world, p = zc(DEN), s = KINSPOT[k % 8], q = w.t * .32 + k * 2.1, go = Math.cos(q); return { x: p.x + s[0] + Math.sin(q) * 30, y: p.y + s[1], face: go > 0 ? 1 : -1, walk: Math.abs(go) > .45 && !calm ? 1 : 0 }; };
  function drawKin(c, L, tags) {
    const w = world, K = kinOf(w.sec), nf = followers(); K.slice(nf).forEach((m, j) => { const e = kinAt(j), k = nf + j; L.push([e.y, () => put(c, w.an, e, .6, { t: w.t + k * 1.7, walk: e.walk, coat: m.c })]); if (dist(e, w.me) < 120) tags.push(() => label(c, kinName(w.sec, k), e.x, e.y + 13, 15, '#fff', MINE)); });
    const p = zc(DEN); [0, .9].forEach((o, i) => { const q = w.t * 1.25 - o, e = { x: p.x + 36 + Math.cos(q) * 52, y: p.y + 74 + Math.sin(q) * 15, face: Math.sin(q) > 0 ? -1 : 1 }; L.push([e.y, () => { c.save(); if (!calm) c.translate(0, -Math.abs(Math.sin(w.t * 7 + i)) * 5); put(c, w.an, e, .34, { t: w.t + i, walk: 1, coat: K[i + 1].c }); c.restore(); }]); });
  }
  const followers = () => { const r = rankNo(roundOf(world.sec) ? 6 : doneIn(world.sec)); return 2 + (r >= 2 ? 1 : 0) + (r >= 3 ? 1 : 0); };
  function kinTalk(dt) {
    const w = world; w.talkIn = (w.talkIn == null ? 3 : w.talkIn) - dt; if (w.talkIn > 0 || w.trek != null || w.moon || w.quest && w.quest.id === 'bad' || dist(zc(DEN), w.me) > 330) return;
    const K = kinOf(w.sec), nf = followers(), j = K.slice(nf).findIndex((m, i) => dist(kinAt(i), w.me) < 62); if (j < 0) return; w.talkIn = 16; Snd.call(w.an.id, .35); toast(`${kinName(w.sec, nf + j)}: ${starsOf(w.sec).length && Math.random() < .3 ? `"I miss ${choice(starsOf(w.sec)).n}. Last night I looked up, and one star blinked at me."` : fill(Stories.KINSAY[pickNew(Stories.KINSAY.map((q, i) => i), S.says || (S.says = []), 8)])}`, 4200);
  }
  /* fog over land nobody from the clan has visited yet */
  let fogTile = null;
  function fogSprite() {
    if (fogTile) return fogTile; const cv = fogTile = document.createElement('canvas'), m = 46; cv.width = ZW + m * 2; cv.height = ZH + m * 2; const c = cv.getContext('2d'); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    const puff = (x, y, q, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.55, `rgba(${col},${a * .72})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); };
    c.fillStyle = 'rgb(212,220,222)'; c.fillRect(m - 2, m - 2, ZW + 4, ZH + 4); for (let x = 0; x <= ZW; x += 24) { puff(m + x, m, 38 + r() * 8, '212,220,222', 1); puff(m + x, m + ZH, 38 + r() * 8, '212,220,222', 1); } for (let y = 0; y <= ZH; y += 24) { puff(m, m + y, 38 + r() * 8, '212,220,222', 1); puff(m + ZW, m + y, 38 + r() * 8, '212,220,222', 1); }
    for (let i = 0; i < 16; i++) puff(m + r() * ZW, m + r() * ZH, 30 + r() * 42, i % 2 ? '244,248,248' : '182,194,200', .5); return cv;
  }
  function put(c, an, e, scale, o) {
    c.save(); c.translate(e.x, e.y); Art.shade(c, 0, 0, 62 * scale, 11 * scale, .45); c.scale(e.face * scale, scale); Art.animal(c, an, o); c.restore();
  }
  const label = (c, t, x, y, size, col, bg) => { c.font = `${size}px 'Patrick Hand', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (bg) { const w = c.measureText(t).width + 16; c.fillStyle = bg; c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, y - size * .7, w, size * 1.35, 9) : c.rect(x - w / 2, y - size * .7, w, size * 1.35); c.fill(); } c.fillStyle = col; c.fillText(t, x, y); };

  function drawWorld() {
    const w = world, { c, w: pw, h: ph } = fit(cvR), v = view(); c.clearRect(0, 0, pw, ph); c.fillStyle = Art.natural(w.place.patch, Art.terrain(w.place, w.water)); c.fillRect(0, 0, pw, ph);
    c.save(); c.translate(pw / 2, ph / 2); c.scale(v.s, v.s); c.translate(-w.cam.x, -w.cam.y);
    const x0 = w.cam.x - v.w / 2 - 80, x1 = x0 + v.w + 160, y0 = w.cam.y - v.h / 2 - 40, y1 = y0 + v.h + 170;
    /* the same kind of ground goes on past the edge of the map */
    if (x0 < 0 || y0 < 0 || x1 > WW || y1 > WH) { c.globalAlpha = .7; [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(q => { const gx = q[0] * WW, gy = q[1] * WH; if (gx < x1 && gx + WW > x0 && gy < y1 && gy + WH > y0) c.drawImage(w.ground, gx, gy); }); c.globalAlpha = 1; }
    c.drawImage(w.ground, 0, 0);
    /* land colours + borders */
    const ms = markState();
    w.owner.forEach((o, z) => { if (!o) return; const zx = z % COLS * ZW, zy = Math.floor(z / COLS) * ZH; c.fillStyle = o === 1 ? MINE : RIVAL_COL[o]; c.globalAlpha = o === 1 ? .07 + .14 * w.scent[z] : .24; c.fillRect(zx, zy, ZW, ZH); });
    c.globalAlpha = 1; c.lineCap = 'round';
    c.setLineDash([2, 13]); c.lineWidth = 3; c.strokeStyle = 'rgba(40,32,22,.34)'; c.beginPath(); for (let x = 1; x < COLS; x++) { c.moveTo(x * ZW, 0); c.lineTo(x * ZW, WH); } for (let y = 1; y < ROWS; y++) { c.moveTo(0, y * ZH); c.lineTo(WW, y * ZH); } c.stroke();
    c.setLineDash([18, 12]); c.lineWidth = 6;
    w.owner.forEach((o, z) => {
      if (!o) return; const zx = z % COLS * ZW, zy = Math.floor(z / COLS) * ZH, i = 4, cx = z % COLS, cy = Math.floor(z / COLS); c.strokeStyle = o === 1 ? MINE : RIVAL_COL[o]; c.globalAlpha = o === 1 ? .3 + .7 * w.scent[z] : 1; c.beginPath();
      if (!cx || w.owner[z - 1] !== o) { c.moveTo(zx + i, zy + i); c.lineTo(zx + i, zy + ZH - i); } if (cx === COLS - 1 || w.owner[z + 1] !== o) { c.moveTo(zx + ZW - i, zy + i); c.lineTo(zx + ZW - i, zy + ZH - i); }
      if (!cy || w.owner[z - COLS] !== o) { c.moveTo(zx + i, zy + i); c.lineTo(zx + ZW - i, zy + i); } if (cy === ROWS - 1 || w.owner[z + COLS] !== o) { c.moveTo(zx + i, zy + ZH - i); c.lineTo(zx + ZW - i, zy + ZH - i); } c.stroke();
    });
    c.setLineDash([]); c.globalAlpha = 1;
    if (ms.ok) { const zx = ms.z % COLS * ZW, zy = Math.floor(ms.z / COLS) * ZH; c.fillStyle = '#fff'; c.globalAlpha = .16 + .1 * Math.sin(w.t * 5); c.fillRect(zx, zy, ZW, ZH); c.globalAlpha = 1; }

    /* everything that stands up, back to front */
    const L = [], tags = []; const seen = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
    w.decos.forEach(d => { if (seen(d.x, d.y)) L.push([d.y, () => decoAt(c, d)]); });
    w.owner.forEach((o, z) => { const p = zc(z); if (o && w.fog[z] < 1 && seen(p.x, p.y)) z === DEN ? (L.push([p.y - 14, () => drawCamp(c)]), drawKin(c, L, tags)) : L.push([p.y, () => { c.save(); if (z === STONES || z === ROCKZ) c.translate(-4, 62); drawFlag(c, z, o); drawScent(c, z, o); c.restore(); }]); });
    w.marks.forEach(k => { if (w.fog[k.z] < 1 && seen(k.x, k.y)) { L.push([k.y, () => { c.save(); c.translate(k.x, k.y); Art.shade(c, 0, 2, 58, 13, .45); const q = BIG.includes(k.kind) ? 1.42 : k.kind === 'flower' || k.kind === 'mushroom' || k.kind === 'shell' || k.kind === 'star' ? 2.4 : 1.75; c.scale(q, q); Art.deco(c, k.kind, k.seed); c.restore(); }]); if (k.found || k.told) tags.push(() => label(c, k.name, k.x, k.y + 18, 20, '#3a3842', 'rgba(255,255,255,.92)')); if (!k.found) tags.push(() => { const b = calm ? 0 : Math.sin(w.t * 4) * 4; label(c, '?', k.x, k.y - (BIG.includes(k.kind) ? 162 : 112) + b, 34, '#3a3842', '#ffd766'); }); } });
    const emo = (e, x, y, s, face) => { c.save(); c.translate(x, y); if (face > 0) c.scale(-1, 1); c.font = s + 'px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(e, 0, 0); c.restore(); }, shadow = (x, y, r) => Art.shade(c, x, y, r * 1.4, r * .5, .45);
    const food = w.an.steals.food[0], alive = RUNS[food] || food;
    w.items.forEach(it => { if (seen(it.x, it.y)) L.push([it.y, () => {
      const b = calm ? 0 : Math.sin(w.t * 3 + it.x) * 3;
      if (w.way === 'grow') { shadow(it.x, it.y + 3, 15); c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.arc(it.x, it.y - 18 + b, 20, 0, 7); c.fill(); c.strokeStyle = Art.PENCIL; c.lineWidth = 2; c.stroke(); emo(food, it.x, it.y - 16 + b, 25); }
      else if (w.way === 'pool') { Art.pool(c, it.x, it.y, 46, 20); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.8; const q = (w.t * .6 + it.x) % 1; c.beginPath(); c.ellipse(it.x, it.y, 12 + q * 24, 5 + q * 10, 0, 0, 7); c.stroke(); if (!(it.hide > 0)) emo(alive, it.x + Math.sin(w.t * 1.3 + it.y) * 13, it.y - 9 + b * .6, 33, Math.cos(w.t * 1.3 + it.y) > 0 ? 1 : -1); }
      else { const hop = it.st === 'run' ? Math.abs(Math.sin(w.t * 13)) * 13 : Math.max(0, b) * .5; shadow(it.x, it.y + 2, 17); emo(alive, it.x, it.y - 15 - hop, SLOW.includes(food) ? 29 : 37, it.face); if (it.st !== 'run' && it.runs > 3) label(c, 'tired', it.x, it.y - 48, 17, '#3a3842', 'rgba(255,255,255,.9)'); }
    }]); });
    w.herbs.forEach(h => { if (seen(h.x, h.y) && w.fog[zoneAt(h.x, h.y)] < 1) L.push([h.y, () => { const b = calm ? 0 : Math.sin(w.t * 2.6 + h.x) * 3; shadow(h.x, h.y + 3, 14); c.fillStyle = '#e2f6cf'; c.strokeStyle = '#3f8a3a'; c.lineWidth = 3; c.beginPath(); c.arc(h.x, h.y - 18 + b, 19, 0, 7); c.fill(); c.stroke(); emo('🍀', h.x, h.y - 17 + b, 24); }]); });
    { const p = zc(STONES); if (w.trek == null && w.fog[STONES] < 1 && seen(p.x, p.y)) { L.push([p.y - 40, () => { c.save(); c.translate(p.x, p.y - 40); Art.shade(c, 5, 1, 66, 16, .5); c.scale(1.35, 1.35); Art.deco(c, 'highrock', 0); c.restore(); }]); tags.push(() => label(c, 'High Rock', p.x, p.y - 148, 18, '#3a3842', 'rgba(255,255,255,.92)')); [[-94, -22, 1.05], [-76, -62, .95], [78, -62, .95], [96, -22, 1.05]].forEach((q, k) => L.push([p.y + q[1], () => { c.save(); c.translate(p.x + q[0], p.y + q[1]); Art.shade(c, 5, 1, 34, 9, .45); c.scale(q[2], q[2]); Art.deco(c, w.water ? 'coral' : 'stone', k); c.restore(); }])); tags.push(() => label(c, 'Meeting Stones', p.x, p.y - 8, 21, '#3a3842', 'rgba(255,255,255,.92)')); } }
    { const p = rockAt(); if (w.trek == null && w.fog[ROCKZ] < 1 && seen(p.x, p.y)) { L.push([p.y, () => { c.save(); c.translate(p.x, p.y); Art.shade(c, 0, 1, 50, 12, .5); c.scale(1.15, 1.15); Art.deco(c, 'moonstone', 0); c.restore(); }]); tags.push(() => label(c, 'Moonstone', p.x, p.y + 24, 21, '#26356e', 'rgba(236,244,255,.94)')); } }
    w.rivals.forEach(r => { if (seen(r.x, r.y)) { L.push([r.y, () => {
      if (w.fog[zoneAt(r.x, r.y)] >= 1) return; put(c, r.an, r, .92, { t: w.t + r.id, walk: r.walk, hurt: r.mode === 'flee' });    }]); tags.push(() => { if (w.fog[zoneAt(r.x, r.y)] >= 1) return;
      label(c, r.mode === 'ally' ? r.clan + ' 🤝' : r.friend ? r.clan + ' 💛' : r.clan, r.x, r.y + 19, 19, '#fff', RIVAL_COL[r.id]);
      if (r.mode === 'chase' || r.mode === 'sneak') label(c, '!', r.x, r.y - 122, 42, '#c93350', 'rgba(255,255,255,.92)');
      if (r.mode === 'steal') { c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.arc(r.x, r.y - 128, 17, 0, 7); c.stroke(); c.strokeStyle = '#c93350'; c.beginPath(); c.arc(r.x, r.y - 128, 17, -1.57, -1.57 + 6.28 * r.t / 8); c.stroke(); }
    }); } });
    if (w.shades) w.shades.forEach(s => { if (!seen(s.x, s.y) || w.fog[zoneAt(s.x, s.y)] >= 1) return; L.push([s.y, () => { put(c, s.an, s, .95, { t: w.t + s.home, walk: s.walk, coat: 'dark', mouth: s.hunt ? .6 : 0 }); c.save(); c.translate(s.x, s.y); Art.smoke(c, w.t + s.home, .95); c.restore(); }]); tags.push(() => { label(c, s.n, s.x, s.y + 18, 17, '#fff', '#3b2560'); if (s.hunt) label(c, '!', s.x, s.y - 122, 42, '#8a4fd0', 'rgba(255,255,255,.92)'); }); });
    if (w.quest) drawQuest(c, L, tags, emo, shadow);
    if (w.chief && seen(w.chief.x, w.chief.y)) L.push([w.chief.y, () => put(c, w.chief.an, w.chief, 1.5, { t: w.t, crown: true })]);
    if (w.pals) w.pals.forEach((a, k) => { const p = w.trail[Math.min(11 + k * (w.dark ? 5 : 10), w.trail.length - 1)], far = w.me.walk < .3 ? 1 : .4; if (!p) return; const x = p.x + [-46, 50, -92, 94, -24, 38, -120, 124][k % 8] * far, y = p.y + [-16, -22, 14, 8, 30, -46, -30, -18][k % 8]; L.push([y, () => put(c, a.an, { x, y, face: p.face }, a.mine ? .62 : .74, { t: w.t + k + 3, walk: w.me.walk, coat: a.coat })]); if (w.fog[zoneAt(x, y)] < 1) tags.push(() => label(c, a.name, x, y + 14, 15, '#fff', a.mine ? MINE : '#3f6fa0')); });
    else [[13, .62], [26, .62], [19, .6], [33, .6]].slice(0, followers()).forEach((q, k) => { const dx = [30, -34, 66, -72][k] * (w.me.walk < .3 ? 1 : .4), dy = [-12, 8, 14, -18][k]; const p = w.trail[Math.min(q[0], w.trail.length - 1)]; if (p) L.push([p.y - .5, () => put(c, w.an, { x: p.x + dx, y: p.y + dy, face: p.face }, q[1], { t: w.t + k + 3, walk: w.me.walk, coat: k === 1 && w.moon && w.moon.star ? 0 : kinOf(w.sec)[k].c })]); if (p && k === 1 && w.moon && w.moon.star) tags.push(() => { const x = p.x - 34 * (w.me.walk < .3 ? 1 : .4), y = p.y + 8; emo('🍀', x, y - 78, 22); label(c, 'Medicine ' + low(w.an), x, y + 17, 16, '#fff', '#3f8a3a'); }); else if (p && ((S.mates[w.sec] || [])[k] || w.me.walk < .2) && zoneAt(p.x, p.y) !== DEN) tags.push(() => label(c, kinName(w.sec, k), p.x + dx, p.y + dy + 15, 15, '#fff', MINE)); });
    L.push([w.me.y, () => { const hopY = w.leap ? Math.sin(Math.min(1, w.leap.t) * 3.14) * 46 : 0; c.save(); if (w.stalk && !w.leap) { c.translate(w.me.x, w.me.y); c.scale(1.05, .8); c.translate(-w.me.x, -w.me.y); } else if (hopY) c.translate(0, -hopY); put(c, w.an, w.me, 1.02 * w.grown, { t: w.t + 2, walk: w.me.walk, mouth: w.mark || w.leap ? .6 : 0, coat: coatOf(w.sec) }); c.restore(); if (w.carry && !w.mark) { const top = w.me.y - (w.an.id === 'giraffe' ? 180 : 134), n = w.carry; c.fillStyle = 'rgba(255,255,255,.92)'; c.strokeStyle = Art.PENCIL; c.lineWidth = 2.2; c.beginPath(); c.ellipse(w.me.x, top, 13 + n * 10, 17, 0, 0, 7); c.fill(); c.stroke(); c.font = '21px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; for (let i = 0; i < n; i++) c.fillText(w.an.steals.food[0], w.me.x + (i - (n - 1) / 2) * 19, top + 1); } if (w.mark) { c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.arc(w.me.x, w.me.y - 128, 17, 0, 7); c.stroke(); c.strokeStyle = MINE; c.beginPath(); c.arc(w.me.x, w.me.y - 128, 17, -1.57, -1.57 + 6.28 * w.mark.t); c.stroke(); } }]);
    L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    w.fog.forEach((f, z) => { if (f > 0) { const zx = z % COLS * ZW, zy = Math.floor(z / COLS) * ZH; if (zx + ZW + 60 > x0 && zx - 60 < x1 && zy + ZH + 60 > y0 && zy - 60 < y1) { c.globalAlpha = f; c.drawImage(fogSprite(), zx - 46, zy - 46); c.globalAlpha = 1; } } });
    if (w.night > .01) {   /* moonlight: dark blue everywhere, with a soft glow around you and the stones */
      c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = w.night; c.fillStyle = '#8c98da'; c.fillRect(x0 - 200, y0 - 200, x1 - x0 + 400, y1 - y0 + 400); c.globalCompositeOperation = 'source-over'; c.globalAlpha = w.night * .24; c.fillStyle = '#1d2878'; c.fillRect(x0 - 200, y0 - 200, x1 - x0 + 400, y1 - y0 + 400); c.globalAlpha = w.night; c.globalCompositeOperation = 'screen'; const sp = w.moon ? moonSpot() : zc(STONES);
      [[w.me.x, w.me.y - 40, 200, .13], [sp.x, sp.y - 50, 240, .4]].forEach(q => { const gr = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]); gr.addColorStop(0, `rgba(255,238,170,${q[3]})`); gr.addColorStop(1, 'rgba(255,238,170,0)'); c.fillStyle = gr; c.fillRect(q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2); });
      c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 16; i++) { const fx = x0 + ((i * 211 + Math.sin(w.t * .6 + i) * 60) % (x1 - x0)), fy = y0 + ((i * 137 + Math.cos(w.t * .5 + i * 2) * 50) % (y1 - y0)); c.globalAlpha = w.night * (.45 + .45 * Math.sin(w.t * 3 + i * 1.7)); c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(fx, fy, 3.4, 0, 7); c.fill(); } c.restore();
    }
    if (w.dark) drawEyes(c, x0, x1, y0, y1);
    tags.forEach(f => f());
    w.rings.forEach(r => { c.globalAlpha = 1 - r.t; if (r.big) { c.strokeStyle = MINE; c.lineWidth = 8; c.beginPath(); c.arc(r.x, r.y, 40 + r.t * 130, 0, 7); c.stroke(); } label(c, r.text, r.x, r.y - 50 - r.t * 46, r.big ? 40 : 32, '#fff', MINE); c.globalAlpha = 1; });
    c.restore();
    /* arrows on the edge of the screen for things you can't see */
    const point = (e, col, txt) => {
      const sx = (e.x - w.cam.x) * v.s + pw / 2, sy = (e.y - 40 - w.cam.y) * v.s + ph / 2; if (sx > 20 && sx < pw - 20 && sy > 20 && sy < ph - 20) return;
      const an = Math.atan2(sy - ph / 2, sx - pw / 2), x = clamp(sx, 46, pw - 46), y = clamp(sy, 190, ph - 210 < 200 ? ph - 60 : ph - 210); c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.stroke(); c.rotate(an); c.beginPath(); c.moveTo(25, -9); c.lineTo(38, 0); c.lineTo(25, 9); c.closePath(); c.fill(); c.stroke(); c.rotate(-an); c.font = '22px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(txt, 0, 1); c.restore();
    };
    if (w.quest && !w.moon) { const q = questInfo(); if (q.to) point(q.to, '#3f6fa0', q.icon); }
    if (w.quest && w.quest.id === 'storm' && !w.water) { const n = Math.min(90, 20 + w.quest.t * 1.2); c.strokeStyle = 'rgba(214,226,240,.42)'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < n; i++) { const x = (i * 137.5 + w.t * 90) % (pw + 40) - 20, y = (i * 71.3 + w.t * (520 + i % 7 * 40)) % (ph + 40) - 20; c.moveTo(x, y); c.lineTo(x - 5, y + 17); } c.stroke(); c.fillStyle = `rgba(40,52,74,${Math.min(.2, w.quest.t * .004)})`; c.fillRect(0, 0, pw, ph); }
    if (w.chief) point(w.chief, '#c98a14', '👑'); if (w.moon) point(moonSpot(), '#2b3a80', w.moon.star === 'go' ? '⭐' : w.moon.star ? '🏕️' : '🌕'); w.rivals.forEach(r => { if (r.mode === 'sneak' || r.mode === 'steal') point(r, '#c93350', '!'); });
    if (Math.floor(w.t * 12) !== w.mt) { w.mt = Math.floor(w.t * 12); drawMini(); }
  }
  function drawQuest(c, L, tags, emo, shadow) {
    const w = world, q = w.quest, b = calm ? 0 : Math.sin(w.t * 3) * 3, clear = p => w.fog[zoneAt(p.x, p.y)] < 1;
    if (q.id === 'trek') { const st = q.stops[q.n]; if (st && clear(st) && !(w.dark && st.items)) { L.push([st.y, () => { const g = c.createRadialGradient(st.x, st.y - 20, 4, st.x, st.y - 20, 74); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(st.x - 74, st.y - 94, 148, 148); if (st.ev === 'gate') { Art.shade(c, st.x, st.y, 92, 18, .5); c.save(); c.translate(st.x, st.y); c.scale(1.5, 1.5); Art.deco(c, 'gate', 0); c.restore(); } else if (st.ev === 'heart') { c.save(); c.translate(st.x, st.y); Art.shade(c, 0, 0, 120, 26, .6); c.scale(2.3, 2.3); Art.deco(c, 'darktree', 1); Art.smoke(c, w.t, 1); c.restore(); } else if (st.ev === 'rally') [0, 1].forEach(i => put(c, byId[darkOf(w.sec).clans[st.k * 2 + i].id], { x: st.x + (i ? 58 : -46), y: st.y + (i ? 10 : -4), face: w.me.x > st.x ? 1 : -1 }, .84, { t: w.t + i, crown: true })); else if (st.an) { put(c, st.an, { x: st.x, y: st.y, face: w.me.x > st.x ? 1 : -1 }, st.ev === 'beast' ? 1.6 : st.ev === 'shade' ? 1.2 : .9, { t: w.t, coat: st.ev === 'shade' ? 'dark' : 0 }); if (st.ev === 'shade') { c.save(); c.translate(st.x, st.y); Art.smoke(c, w.t, 1.2); c.restore(); } } }]); if (!['gate', 'heart', 'rally'].includes(st.ev) && !st.an && !st.items) tags.push(() => emo(st.icon, st.x, st.y - 30 + b, 44)); } }
    { const st = q.id === 'trek' && q.stops[q.n], its = st && st.items || q.items, icon = st && st.items ? st.what || '🌿' : q.icon; if (its) its.forEach(it => { if (clear(it)) L.push([it.y, () => { shadow(it.x, it.y + 3, 16); const g = c.createRadialGradient(it.x, it.y - 18, 2, it.x, it.y - 18, 40); g.addColorStop(0, 'rgba(255,246,190,.85)'); g.addColorStop(1, 'rgba(255,246,190,0)'); c.fillStyle = g; c.fillRect(it.x - 40, it.y - 58, 80, 80); emo(icon, it.x, it.y - 18 + b, 36); }]); }); }
    if (q.id === 'bad') { const p = q.spot; L.push([p.y, () => { put(c, q.an, { x: p.x, y: p.y, face: q.face }, 1.15, { t: w.t, coat: 3, mouth: Math.sin(w.t * 1.6) > .8 ? .5 : 0 }); }]); tags.push(() => { if (w.fog[zoneAt(p.x, p.y)] >= 1) return; label(c, q.bad.n, p.x, p.y + 20, 20, '#fff', '#5b2346'); emo('👿', p.x, p.y - 128 + b, 32); }); }
    if (q.id === 'lost') { const p = q.step ? w.trail[Math.min(18, w.trail.length - 1)] : q.spot; if (p && (q.step || clear(p))) { L.push([p.y + 1, () => put(c, w.an, { x: p.x + (q.step ? 24 : 0), y: p.y + (q.step ? 14 : 0), face: p.face || 1 }, .42, { t: w.t + 1, walk: q.step ? w.me.walk : 0, mouth: !q.step && Math.sin(w.t * 6) > .3 ? .5 : 0 })]); if (!q.step) tags.push(() => label(c, 'Help!', p.x, p.y - 66 + b, 20, '#3a3842', '#ffd766')); } }
    if (q.id === 'hungry' && q.step) tags.push(() => { const f = w.an.steals.food[0]; emo(f, w.me.x - 13, w.me.y - (w.carry ? 160 : 122), 24); emo(f, w.me.x + 13, w.me.y - (w.carry ? 160 : 122), 24); });
    if (q.id === 'giant' && clear(q.spot)) { L.push([q.spot.y, () => put(c, q.an, { x: q.spot.x, y: q.spot.y, face: q.face }, 1.75, { t: w.t, mouth: Math.sin(w.t * 1.4) > .8 ? .5 : 0 })]); tags.push(() => label(c, `Giant ${low(q.an)}`, q.spot.x, q.spot.y + 26, 21, '#fff', '#8a2f2a')); }
    if (q.id === 'rock' && clear(q.spot)) {
      const p = q.spot, j = q.jolt && q.t - q.jolt < .25 ? Math.sin(q.t * 70) * 3 : 0; L.push([p.y - 14, () => Art.pool(c, p.x - 6, p.y + 6, 104, 30)]); L.push([p.y, () => { c.save(); c.translate(p.x + q.push * 46 + j, p.y); Art.shade(c, 6, 2, 96, 22, .5); c.rotate(q.push * .16); c.scale(3.5, 3.5); Art.deco(c, 'rock', 0); c.restore(); }]);
      tags.push(() => { label(c, 'Giant rock', p.x, p.y + 34, 20, '#3a3842', 'rgba(255,255,255,.92)'); if (pushing()) { c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(p.x - 70, p.y - 152, 140, 18); c.fillStyle = '#6db848'; c.fillRect(p.x - 67, p.y - 149, 134 * clamp(q.push, 0, 1), 12); label(c, 'Press Push!', p.x, p.y - 172, 24, '#3a3842', '#ffd766'); } });
      if (pushing()) allies().forEach((r, i) => { r.x += (p.x - 96 - i * 52 - r.x) * .1; r.y += (p.y + 6 + (i ? 22 : -10) - r.y) * .1; r.face = 1; });
    }
  }
  function drawMini() {
    const w = world, cv = $('mini-canvas'), c = cv.getContext('2d'), W = cv.width, H = cv.height, sx = W / WW, sy = H / WH; c.fillStyle = '#d9c79c'; c.fillRect(0, 0, W, H); if (!w.tiny) { w.tiny = document.createElement('canvas'); w.tiny.width = W; w.tiny.height = H; const q = w.tiny.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(w.ground, 0, 0, W, H); }
    w.owner.forEach((o, z) => { if (!w.seen[z]) return; const x = z % COLS * W / COLS, y = Math.floor(z / COLS) * H / ROWS; c.globalAlpha = 1; c.drawImage(w.tiny, x, y, W / COLS, H / ROWS, x, y, W / COLS + .5, H / ROWS + .5); if (!o) return; c.fillStyle = o === 1 ? MINE : RIVAL_COL[o]; c.globalAlpha = o === 1 && z !== DEN ? .22 + .43 * w.scent[z] : .62; c.fillRect(x + 1, y + 1, W / COLS - 2, H / ROWS - 2); }); c.globalAlpha = 1;
    const dot = (e, r, f) => { c.fillStyle = f; c.strokeStyle = Art.PENCIL; c.lineWidth = 2; c.beginPath(); c.arc(e.x * sx, e.y * sy, r, 0, 7); c.fill(); c.stroke(); };
    w.marks.forEach(k => { if (k.found) { c.fillStyle = '#ffd766'; c.strokeStyle = Art.PENCIL; c.lineWidth = 1.6; const x = k.x * sx, y = k.y * sy; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y + 4); c.lineTo(x - 5, y + 4); c.closePath(); c.fill(); c.stroke(); } });
    w.rivals.forEach(r => { const bad = r.mode === 'sneak' || r.mode === 'steal'; if (bad || w.seen[zoneAt(r.x, r.y)]) dot(r, bad ? 5 + Math.sin(w.t * 10) : 4, bad ? '#ffd766' : RIVAL_COL[r.id]); }); if (w.trek == null && w.seen[ROCKZ]) dot(rockAt(), 4.5, '#cfe4ff'); if (w.chief) dot(w.chief, 6, '#ffd766'); dot(w.me, 5.5, '#fff');
  }
  /* the big fold-out map, like the one at the front of an adventure book */
  function openMapSheet() {
    if (!world || screen !== 'roam' || paused()) return; const w = world; snd.tap();
    modal(`<h2>${w.trek != null ? w.place.name : 'The map of ' + esc(w.clan)}</h2><canvas id="big-map"></canvas><p>${w.seen.filter(x => !x).length ? 'Walk into the fog to draw more of the map.' : 'You explored every piece of this place!'}</p><div class="row"><button class="oval go">Back to exploring</button></div>`, r => { $('modal-sheet').classList.add('wide'); on(r, '.go', closeModal); });
    const { c, w: W, h: H } = fit($('big-map')), zw = W / COLS, zh = H / ROWS, k = W / WW, small = W < 560; c.imageSmoothingQuality = 'high'; Art.parchment(c, W, H);
    /* land you have seen, painted onto old map paper with soft edges */
    { const lay = document.createElement('canvas'), d = c.getTransform().a; lay.width = W * d; lay.height = H * d; const q = lay.getContext('2d'); q.scale(d, d); q.filter = `blur(${zw * .055}px)`; w.owner.forEach((o, z) => { if (w.seen[z]) { q.fillStyle = '#000'; q.fillRect(z % COLS * zw - 1, Math.floor(z / COLS) * zh - 1, zw + 2, zh + 2); } }); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.drawImage(w.ground, 0, 0, W, H); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(222,190,132,.24)'; q.fillRect(0, 0, W, H); w.owner.forEach((o, z) => { if (o && w.seen[z]) { q.fillStyle = o === 1 ? MINE : RIVAL_COL[o]; q.globalAlpha = .2; q.fillRect(z % COLS * zw, Math.floor(z / COLS) * zh, zw, zh); } }); c.drawImage(lay, 0, 0, W, H); }
    w.owner.forEach((o, z) => { if (!w.seen[z]) label(c, '?', (z % COLS + .5) * zw, (Math.floor(z / COLS) + .5) * zh, small ? 20 : 30, 'rgba(112,82,46,.6)'); });
    w.decos.slice().sort((a, b) => a.y - b.y).forEach(d => { if (d.seed % 3 && w.seen[zoneAt(d.x, d.y - 1)]) { const q = small ? .32 : .5; c.save(); c.translate(d.x * k, d.y * k); Art.shade(c, 2, 0, 16 * q, 5 * q, .4); c.scale(q, q); Art.deco(c, d.kind, d.seed); c.restore(); } });
    if (w.trek == null && w.seen[STONES]) { const p = zc(STONES), z = small ? .34 : .56; c.save(); c.translate(p.x * k, (p.y - 26) * k); c.scale(z * 1.1, z * 1.1); Art.deco(c, 'highrock', 0); c.restore(); } if (w.trek == null && w.seen[STONES]) [[-52, 0], [54, 0]].forEach((q, i) => { const p = zc(STONES), z = small ? .34 : .56; c.save(); c.translate(p.x * k + q[0] * z, p.y * k + (q[1] - 8) * z); c.scale(z, z); Art.deco(c, w.water ? 'coral' : 'stone', i); c.restore(); });
    if (w.trek == null && w.seen[ROCKZ]) { const p = rockAt(), z = small ? .34 : .55; c.save(); c.translate(p.x * k, p.y * k); c.scale(z, z); Art.deco(c, 'moonstone', 0); c.restore(); }
    c.lineWidth = small ? 2.4 : 3.4; c.setLineDash([9, 6]); c.lineCap = 'round';
    w.owner.forEach((o, z) => { if (!o || !w.seen[z]) return; const X = z % COLS, Y = Math.floor(z / COLS), x = X * zw + 2, y = Y * zh + 2, x2 = x + zw - 4, y2 = y + zh - 4; c.strokeStyle = o === 1 ? MINE : RIVAL_COL[o]; c.beginPath(); if (!X || w.owner[z - 1] !== o) { c.moveTo(x, y); c.lineTo(x, y2); } if (X === COLS - 1 || w.owner[z + 1] !== o) { c.moveTo(x2, y); c.lineTo(x2, y2); } if (!Y || w.owner[z - COLS] !== o) { c.moveTo(x, y); c.lineTo(x2, y); } if (Y === ROWS - 1 || w.owner[z + COLS] !== o) { c.moveTo(x, y2); c.lineTo(x2, y2); } c.stroke(); }); c.setLineDash([]);
    const fs = small ? 13 : 19;
    c.save(); c.translate(w.me.x * k, w.me.y * k + 6); const a = small ? .34 : .5; c.scale(w.me.face * a, a); Art.animal(c, w.an, { t: 1, coat: coatOf(w.sec) }); c.restore();
    w.marks.forEach(q => { if (!q.found && !q.told) return; c.save(); c.translate(q.x * k, q.y * k); const s = (small ? .5 : .8) * (BIG.includes(q.kind) ? .8 : 1.3); c.scale(s, s); Art.deco(c, q.kind, q.seed); c.restore(); label(c, q.name, clamp(q.x * k, 62, W - 62), q.y * k + fs * .8, fs, '#3a3842', 'rgba(255,255,255,.9)'); });
    w.rivals.forEach(r => { const zs = w.owner.map((o, z) => o === r.id && w.seen[z] ? zc(z) : null).filter(Boolean); if (zs.length) label(c, r.clan, clamp(zs.reduce((a, p) => a + p.x, 0) / zs.length * k, 48, W - 48), zs.reduce((a, p) => a + p.y, 0) / zs.length * k - zh * .3, fs + 3, '#fff', RIVAL_COL[r.id]); });
    if (w.trek == null && w.seen[STONES]) { const q = zc(STONES); label(c, 'Meeting Stones', q.x * k, q.y * k, fs, '#3a3842', 'rgba(255,255,255,.9)'); }
    if (w.trek == null && w.seen[ROCKZ]) { const q = rockAt(); label(c, 'Moonstone', Math.min(q.x * k, W - 44), q.y * k + fs * .9, fs, '#26356e', 'rgba(236,244,255,.94)'); }
    /* a compass, like on a real map */
    { const R0 = small ? 15 : 27; c.save(); c.translate(W - R0 * 1.7, H - R0 * 1.8); c.strokeStyle = 'rgba(92,62,30,.85)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, R0 * .62, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); const L = i % 2 ? R0 * .62 : R0; c.fillStyle = '#5c3e1e'; c.beginPath(); c.moveTo(0, -L); c.lineTo(R0 * .14, 0); c.lineTo(0, 0); c.fill(); c.fillStyle = '#f3e6c4'; c.beginPath(); c.moveTo(0, -L); c.lineTo(-R0 * .14, 0); c.lineTo(0, 0); c.fill(); c.restore(); } label(c, 'N', 0, -R0 * 1.22, R0 * .56, '#5c3e1e'); c.restore(); }
    { const v = c.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, W * .66); v.addColorStop(0, 'rgba(92,58,22,0)'); v.addColorStop(1, 'rgba(92,58,22,.34)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
    const p = zc(DEN); if (w.trek == null) label(c, 'Camp', p.x * k, p.y * k - zh * .3, fs + 3, '#fff', MINE);
    if (w.chief) { c.font = `${fs + 10}px serif`; c.textAlign = 'center'; c.fillText('👑', w.chief.x * k, w.chief.y * k); }
  }
  $('mini').addEventListener('click', openMapSheet);

  /* =======================================================================  controls  */
  const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
  addEventListener('keydown', e => {
    if (brainOpen()) return brainKey(e);
    if (modalOpen()) { if (e.key === 'Escape' && $('modal-sheet').querySelector('.no, [data-a=back]')) closeModal(); return; }
    if (e.target.tagName === 'INPUT') return;
    if (screen === 'book' && !$('book-spread').hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { $('book-spread').querySelector(e.key === 'ArrowRight' ? '.nx' : '.pv').click(); return; }
    if (screen === 'roam') { if (KEYMAP[e.key]) { keys.add(KEYMAP[e.key]); e.preventDefault(); } else if (e.key === ' ') { e.preventDefault(); pressMark(); } else if (e.key === 'Shift' && !e.repeat) pressStalk(); else if (e.key === 'm' || e.key === 'M') openMapSheet(); }
    else if (screen === 'battle' && /^[1-5]$/.test(e.key)) { const b = $('battle-moves').children[+e.key - 1]; if (b && !b.disabled) b.click(); }
  });
  addEventListener('keyup', e => { if (KEYMAP[e.key]) keys.delete(KEYMAP[e.key]); });
  addEventListener('blur', () => { keys.clear(); finger = null; });
  const pad = $('dpad');
  function padMove(e) {
    const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;['up', 'down', 'left', 'right'].forEach(k => keys.delete(k));
    if (Math.hypot(x, y) > .08) { if (Math.abs(x) > Math.abs(y) * .45) keys.add(x > 0 ? 'right' : 'left'); if (Math.abs(y) > Math.abs(x) * .45) keys.add(y > 0 ? 'down' : 'up'); }
    pad.querySelectorAll('.tri').forEach(t => t.classList.toggle('on', keys.has(t.dataset.d)));
  }
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); padMove(e); });
  pad.addEventListener('pointermove', e => { if (pad.hasPointerCapture(e.pointerId)) padMove(e); });
  ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { ['up', 'down', 'left', 'right'].forEach(k => keys.delete(k)); pad.querySelectorAll('.tri').forEach(t => t.classList.remove('on')); }));
  /* or just touch the ground and hold: your animal walks to your finger */
  const toWorld = e => { const v = view(), r = cvR.getBoundingClientRect(); return { x: (e.clientX - r.left - r.width / 2) / v.s + world.cam.x, y: (e.clientY - r.top - r.height / 2) / v.s + world.cam.y }; };
  let fingerEv = null;
  cvR.addEventListener('pointerdown', e => { if (!world) return; e.preventDefault(); cvR.setPointerCapture(e.pointerId); fingerEv = e; finger = toWorld(e); });
  cvR.addEventListener('pointermove', e => { if (fingerEv && world) { fingerEv = e; finger = toWorld(e); } });
  ['pointerup', 'pointercancel'].forEach(n => cvR.addEventListener(n, () => { finger = fingerEv = null; }));

  /* =======================================================================  page 4: battle  */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function startBattle(r, defending, chief, helpers) {
    keys.clear(); finger = fingerEv = null; world.mark = null;
    const b = Battle.create(world.an, r.an, Math.min(6, world.i + 1), !!chief, null, world.hp); world.stalk = false; world.leap = null; $('stalk-btn').classList.remove('on');
    if (chief && world.brave) b.foe.hp = Math.round(b.foe.hp * .85);      // the Star Ancestors' advice helps
    if (helpers) { b.foe.max = b.foe.hp = Math.round(b.foe.max * 1.4); b.allies = helpers.length; b.team = Battle.TEAM_CHARGE; }
    if (r.stray || r.pack) b.foe.max = b.foe.hp = Math.round(b.foe.max * (r.stray ? .74 : .92)); if (r.stray) b.team = Battle.TEAM_CHARGE;
    if (r.bad) b.foe.max = b.foe.hp = Math.round(b.foe.max * 1.12);
    battle = { b, r, helpers, giant: !!helpers, chief: !!chief, defending, busy: false, t: 0, fx: [], me: { dx: 0, hurt: 0, mouth: 0 }, foe: { dx: 0, hurt: 0, mouth: 0 }, shown: { me: b.me.hp, foe: b.foe.hp }, decos: [-.44, -.3, .28, .45].map((x, k) => ({ x, kind: world.place.deco[k], seed: k })) };
    show('battle'); Snd.call(r.an.id); $('battle-log').textContent = r.bad ? `${r.clan} wants to hurt everybody here. Be careful!` : r.pack ? 'Three shadows against all the clans!' : r.stray ? `${r.clan} is a shadow from the Dark Forest!` : helpers ? 'All the clans stand together!' : chief ? `The leader wants to battle ${world.clan}!` : defending ? `You caught ${r.clan} on your land!` : `${r.clan} wants you off their land!`; drawBattleUI();
  }
  function drawBattleUI() {
    const B = battle, b = B.b, me = b.me, foe = b.foe;
    const bar = (f, hp, title, st) => { const p = 100 * hp / f.max; return `<b>${title}</b><div class="bar" role="meter" aria-label="Health" aria-valuemin="0" aria-valuemax="${f.max}" aria-valuenow="${hp}"><i class="${p < 26 ? 'low' : p < 55 ? 'mid' : ''}" style="width:${p}%"></i></div><div class="st">${st}</div>`; };
    const st = (f, foeSide) => [f.wobbly && 'Wobbly! Hit it now!', f.shaky && 'Shaky', f.held && 'Can\'t use big moves', f.guard && 'Shield up'].filter(Boolean).join(', ') || `${Math.ceil(f.hp)} health`;
    const upd = (id, f, hp, title, s) => { const e = $(id), i = e.querySelector('i'); if (!i || e.dataset.t !== title) { e.innerHTML = bar(f, hp, title, s); e.dataset.t = title; return; } const p = 100 * hp / f.max; i.style.width = p + '%'; i.className = p < 26 ? 'low' : p < 55 ? 'mid' : ''; e.querySelector('.bar').setAttribute('aria-valuenow', hp); e.querySelector('.st').textContent = s; };
    upd('hp-me', me, B.shown.me, S.hero[world.sec] ? heroNow(world.sec) : 'Your ' + me.an.name, st(me)); upd('hp-foe', foe, B.shown.foe, B.r.coat ? B.r.clan : (B.chief ? 'Leader ' : B.giant ? 'Giant ' : '') + foe.an.name, st(foe));
    const n = $('battle-next');
    if (B.busy || b.over) { n.style.visibility = 'hidden'; } else { n.style.visibility = 'visible'; const m = b.next.move; const stop = foe.held && b.next.big; n.className = b.next.big && !stop ? 'big' : ''; n.textContent = stop ? `It is stuck! It can't use ${m.name}.` : b.next.big ? `Look out! It is getting ready for a big ${m.name}!` : `It is getting ready for ${m.name}.`; }
    const off = B.busy || b.over ? 'disabled' : '';
    $('battle-moves').innerHTML = me.an.moves.map((m, i) => `<button class="oval" data-a="${i}" ${off || ((m.kind === 'heal' && me.heals < 1) || (me.held && Battle.tooBig(m)) ? 'disabled' : '')}>${m.name}<small>${me.held && Battle.tooBig(m) ? 'Stuck for one turn' : m.kind === 'heal' ? `${Battle.KINDS.heal.tip} (${me.heals} left)` : Battle.KINDS[m.kind].tip}</small></button>`).join('') +
      `<button class="oval team" data-a="team" ${off || (Battle.canTeam(b) ? '' : 'disabled')}>Team up<small>${Battle.canTeam(b) ? 'Ready! Everyone helps!' : `Ready in ${Math.min(Battle.TEAM_CHARGE, Battle.TEAM_CHARGE - b.team)}`}</small></button>` +
      `<button class="oval dodge" data-a="dodge" ${off || (Battle.canDodge(b) ? '' : 'disabled')}>Dodge<small>${Battle.canDodge(b) ? 'Get out of the way' : 'Catching your breath'}</small></button>`;
  }
  $('battle-moves').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && battle && !battle.busy) takeTurn(b.dataset.a.length === 1 ? +b.dataset.a : b.dataset.a); });

  async function takeTurn(a) {
    const B = battle, b = B.b; B.busy = true; const ev = Battle.act(b, a); drawBattleUI();
    const you = S.hero[world.sec] ? heroNow(world.sec) : 'Your ' + low(b.me.an), it = B.r.coat ? B.r.clan : 'The ' + low(b.foe.an), log = t => { $('battle-log').textContent = t; };
    for (const e of ev) {
      if (battle !== B) return;
      const mine = e.side === 'me', who = mine ? you : it, A = mine ? B.me : B.foe, D = mine ? B.foe : B.me, dk = mine ? 'foe' : 'me';
      if (e.type === 'ready') { log(`${you} gets ready to dodge…`); A.duck = B.t; await wait(420); }
      else if (e.type === 'hit') {
        const team = e.move.kind === 'team'; log(team ? (B.helpers ? 'All the clans jump in together!' : `Your ${section(world.sec).group} jumps in together!`) : `${who} uses ${e.move.name}!`); A.act = { t: B.t, kind: e.move.kind }; if (e.move.kind === 'scare' || team) Snd.call((mine ? b.me : b.foe).an.id, .8); await wait(330); if (battle !== B) return;
        B.shown[dk] = Math.max(0, B.shown[dk] - e.amount); D.hurt = B.t; B.fx.push({ kind: e.move.kind, side: dk, t: B.t }); B.fx.push({ kind: 'num', side: dk, t: B.t, text: '-' + e.amount, crit: e.crit }); ({ quick: snd.scratch, strong: snd.bite, leap: snd.big, team: snd.big, scare: snd.scare }[e.move.kind] || snd.hit)(); if (e.blocked) log('The shield blocked most of it!'); else if (e.crit) log(mine ? 'Super hit! It was wobbly!' : 'Ouch, a super hit!'); drawBattleUI(); await wait(820);
      } else if (e.type === 'miss') { log(`${who} uses ${e.move.name}, but it misses!`); A.act = { t: B.t, kind: e.move.kind }; await wait(300); D.duck = B.t; snd.miss(); B.fx.push({ kind: 'num', side: dk, t: B.t, text: 'Miss!' }); await wait(800); }
      else if (e.type === 'dodged') { log(`${it} uses ${e.move.name}. You dodge it!${e.big ? ' Now it is wobbly!' : ''}`); B.foe.act = { t: B.t, kind: e.move.kind }; await wait(260); B.me.duck = B.t; snd.dodge(); B.fx.push({ kind: 'num', side: 'me', t: B.t, text: 'Dodge!' }); drawBattleUI(); await wait(950); }
      else if (e.type === 'stopped') { log(`${it} is stuck and can't use ${e.move.name}!`); B.fx.push({ kind: 'num', side: 'foe', t: B.t, text: 'Stuck!' }); await wait(950); }
      else if (e.type === 'heal') { log(`${who} uses ${e.move.name} and feels better!`); B.shown[mine ? 'me' : 'foe'] += e.amount; B.fx.push({ kind: 'heal', side: mine ? 'me' : 'foe', t: B.t }); B.fx.push({ kind: 'num', side: mine ? 'me' : 'foe', t: B.t, text: '+' + e.amount, good: true }); snd.heal(); drawBattleUI(); await wait(900); }
      else if (e.type === 'end') { B.over = e.win; await wait(500); if (battle !== B) return; e.win ? won(B) : lost(B); return; }
    }
    if (battle !== B) return;
    B.shown.me = b.me.hp; B.shown.foe = b.foe.hp; B.busy = false; drawBattleUI();
  }

  function backToWorld(quiet) { battle = null; world.grace = 3; show('roam'); if (quiet) return; checkGoals(); if (world.hp < .6) setTimeout(() => { if (world && !battle && screen === 'roam') alertMsg(`You are hurt. Rest at camp, or bring a healing herb 🍀 to the medicine ${low(world.an)}.`, 5000); }, 5200); }
  function won(B) {
    world.hp = Math.max(.25, B.b.me.hp / B.b.me.max);
    snd.win(); const w = world, r = B.r, an = w.an, f = an.steals.food; B.busy = false;
    if (B.chief) return winLevel();
    if (r.stray) return shadeGone(r);
    if (r.bad) { backToWorld(true); return badFalls(w.quest); }
    if (B.giant) { backToWorld(true); return w.dark ? trekNext(r.pack ? `One, two, three! ${r.clan} and the others turn into smoke. All the clans cheer!` : `${r.clan} turns into smoke. The forest shakes, and all the clans cheer!`) : w.trek != null ? trekNext(`The ${low(r.an)} runs away. Everyone cheers, and your friends call your name.`) : questDone(); }
    w.wins++; r.mode = 'flee'; r.t = 0; r.goal = homePoint(r); r.bang = 0;
    const theirs = w.owner.map((o, z) => o === r.id ? z : -1).filter(z => z >= 0), here = zoneAt(w.me.x, w.me.y);
    const target = theirs.includes(here) && next2(here).some(n => w.owner[n] === 1) ? here : theirs.filter(z => next2(z).some(n => w.owner[n] === 1)).sort((a, b) => dist(zc(a), w.me) - dist(zc(b), w.me))[0];
    const n = an.steals.land ? 2 : 3, food = () => { w.stash += n; closeModal(); snd.get(); backToWorld(); alertMsg(`You took ${n} ${f[0]}! ${r.clan} ran away. Hurry, you can mark their land now!`, 5000); };
    modal(`<h2>You win!</h2><canvas data-an="${an.id}"></canvas><p>${r.clan} runs away. What will your ${section(w.sec).group} ${B.defending ? 'take back' : 'steal'}?</p><div class="row"><button class="oval go f">${n} ${f[1]} ${f[0]}</button>${an.steals.land && target != null ? '<button class="oval go l">A piece of land</button>' : ''}</div>`, m => {
      on(m, '.f', food); on(m, '.l', () => { w.owner[target] = 1; w.scent[target] = 1; w.seen[target] = true; closeModal(); snd.mark(); const c = zc(target); backToWorld(); w.rings.push({ x: c.x, y: c.y, t: 0, text: 'Yours!', big: true }); alertMsg(`You took a piece of ${r.clan}'s land!`); checkGone(r.id); });
    });
  }
  function lost(B) {
    snd.lose(); const w = world, r = B.r; B.busy = false; let msg = r.stray ? `${r.clan} laughs and walks away into the mist.` : r.bad ? `${r.clan} laughs, but does not go away. Rest a little, then try again!` : w.trek != null ? 'But your friends are with you. Rest a little, then try again together!' : B.giant ? 'The giant is still here. The clans are waiting for you. Rest a little, then try again!' : 'The leader is still here. Rest a little, then try again!';
    if (r.stray) { r.stray.hunt = false; r.stray.goal = null; const p = zc(r.stray.home); r.stray.x = p.x; r.stray.y = p.y; w.grace = 6; }
    if (!B.chief && !B.giant && !r.bad && !r.stray) { const mine = w.owner.map((o, z) => o === 1 && z !== DEN ? z : -1).filter(z => z >= 0).sort((a, b) => dist(zc(a), zc(r.home)) - dist(zc(b), zc(r.home))); if (w.carry) { msg = `The ${low(r.an)} took the ${w.an.steals.food[0]} you were carrying!`; w.carry = 0; } else msg = takeFromMe(r, mine.length ? mine[0] : DEN); r.mode = 'wander'; r.goal = homePoint(r); }
    w.hp = 1; alertMsg('');
    const goOn = () => { closeModal(); const d = w.trek != null ? w.quest.back : zc(DEN); w.me.x = d.x + 20; w.me.y = d.y + 72; w.zone = DEN; w.trail = []; w.cam.x = d.x; w.cam.y = d.y; if (w.chief) w.chief.wait = 1; if (w.quest) w.quest.wait = 2; backToWorld(); };
    if (isLeader(w.sec) && livesOf(w.sec) < 2) return lastLife(r, goOn);
    /* a leader has nine lives */
    let life = ''; if (isLeader(w.sec)) { const was = livesOf(w.sec), n = S.lives[w.sec] = was - 1, up = starsOf(w.sec); save(); life = `<p>Everything gets dark and quiet. Then a warm light touches your nose. "Not yet, ${hero()}," says ${up.length ? esc(choice(up).n) : 'a Star Ancestor'}. "Your clan still needs you."</p><p class="rank">You lost a life. You have ${n} of 9 left.</p>${n === 1 ? '<p>This is your last life, so be careful! If you lose it, somebody else has to lead the clan.</p>' : ''}<p aria-hidden="true">${'❤️'.repeat(n)}${'🖤'.repeat(9 - n)}</p>`; }
    modal(`<h2>${r.coat ? r.clan : 'The ' + low(r.an)} wins this one</h2><canvas data-an="${w.an.id}" data-coat="${coatOf(w.sec)}" data-hurt="1"></canvas>${life}<p>${msg}</p><p>${w.trek != null ? 'Your friends take care of you' : `The medicine ${low(w.an)} takes care of you`}, and you feel strong again.</p><p>Tip: when it gets ready for a big move, press Dodge. Then it is wobbly and your next hit is super strong.</p><div class="row"><button class="oval go">${w.trek != null ? 'Get up again' : 'Back to camp'}</button></div>`, m => {
      on(m, '.go', goOn);
    });
  }
  function winLevel() {
    const w = world, sec = w.sec, had = kinOf(sec).length, i = w.i, s = section(sec), far = i >= 6, first = !far && doneIn(sec) < i + 1; if (first) S.done[sec] = i + 1; if (far && S.far[sec].done < i - 5) S.far[sec].done = i - 5; save();
    const K = kinOf(sec), joined = K.length > had ? `<p class="rank">${esc(kinName(sec, K.length - 1))} joined your clan! Now you are ${clanSize(sec)} ${plural(w.an)}.</p>` : ''; save();
    const nxt = far ? FAR[wet(sec)][i - 5] : PLACES[sec][i + 1], up = first && !!S.hero[sec] && !roundOf(sec) && rankAt(i + 1) !== rankAt(i);
    modal(`<h2>${w.place.name} is yours!</h2><canvas data-an="${w.an.id}" data-coat="${coatOf(w.sec)}" data-crown="1"></canvas><p>${nxt ? `${esc(w.clan)} beat the leader. Next stop: ${nxt.name}.` : far ? `You won every place in ${esc(S.far[sec].name)}! Now ${esc(w.clan)} has two homes: one on the mountain, and one behind the secret gate.` : doneIn(sec) > 6 ? `${esc(w.clan)} beat the leader again!` : `You won the whole mountain! But next to it, the sky is getting dark. Number 7 is waiting: the Dark Forest. You will need all the clans.`}</p>${joined}${up ? `<p class="rank">${boss()} calls the whole clan to the High Rock!</p><div class="row"><button class="oval go big cer">Go to the High Rock</button></div>` : `<div class="row"><button class="oval go">${far ? 'Back to the map' : 'Back to the mountain'}</button><button class="oval ag">Play here again</button><button class="oval bk">Things about ${low(w.an)}s</button></div>`}`.replace(/Things about [^<]*/, 'Read about ' + low(w.an)), m => {
      const out = () => { closeModal(); battle = null; world = null; }; if (up) return on(m, '.cer', () => ceremony(i + 1, () => { out(); openMap(sec); })); on(m, '.go', () => { out(); openMap(sec, far); }); on(m, '.ag', () => { out(); openMap(sec, far); introLevel(i); }); on(m, '.bk', () => { const id = w.an.id; out(); openBook(id); });
    });
  }

  /* the whole clan meets at the High Rock, and you get your new name */
  function ceremony(done, then) {
    const w = world, sec = w.sec, r0 = rankNo(done), was = esc(nameAt(sec, done - 1)), h = S.hero[sec], Z = shuffled(Stories.LAST).slice(0, 5); let z = h.z || Z[0];
    const finish = () => {
      const now = esc(nameAt(sec, done)), lead = r0 === 4;
      modal(`<h2>${r0 === 3 ? `${now}, the deputy` : now + '!'}</h2><canvas id="moon-canvas"></canvas><p>${lead ? `The stars come down and touch your nose. "Lead them well," say the Star Ancestors, and one of them is ${boss()}. "From now on, your name is ${now}. And because a leader has to be brave for everybody, we give you nine lives."` : r0 === 3 ? `"If I am ever away, ${now} will lead you," says ${boss()}. A deputy is the next leader!` : `The whole clan calls out your new name.`}</p><p class="rank">"${now}! ${now}!"</p><div class="row"><button class="oval go big">Back to the mountain</button></div>`, r => { $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), (c, W, H, t) => drawMeeting(c, W, H, t, lead, lead)); snd.rank(); setTimeout(() => Snd.call(w.an.id, .7), 500); on(r, '.go', then); });
    };
    const words = [, `"Come closer, little ${low(w.an)}. You found your way, and you were brave. You are not a little one anymore. From today, you are an apprentice."`, `"${was} came to us small. Now ${was} hunts, guards our borders, and helps every clan. It is time for a warrior name."`, `"Every leader needs someone to trust. I have watched you all this time, ${was}, and I choose you."`, `"I am very old now, and tonight I will go to the stars," says ${boss()}. "Do not be sad for long. ${esc(w.clan)} has a new leader, and it is ${was}."`][r0];
    modal(`<h2>A meeting at the High Rock</h2><canvas id="moon-canvas"></canvas><p>${boss()} jumps onto the High Rock and calls. Everyone comes running, even the smallest ones.</p><div class="talk stars"><p><b>${boss()}:</b> ${words}</p></div>${r0 === 2 ? `<p>What will your warrior name be, ${was}?</p><div class="ideas">${Z.map(n => `<button data-n="${n}">${esc(h.a)}${n}</button>`).join('')}</div><input id="hz" maxlength="9" autocomplete="off" aria-label="The end of your name" placeholder="Or type your own ending">` : ''}<div class="row"><button class="oval go big">${r0 === 4 ? 'Come down to ' + boss() : r0 === 2 ? 'This is my warrior name' : 'Step forward'}</button></div>`, r => {
      $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), (c, W, H, t) => drawMeeting(c, W, H, t, false, false)); snd.moon();
      if (r0 === 2) { const draw = () => r.querySelectorAll('.ideas button').forEach(b => b.classList.toggle('pick1', b.dataset.n === z)); draw(); r.querySelectorAll('.ideas button').forEach(b => b.addEventListener('click', () => { snd.tap(); z = b.dataset.n; $('hz').value = ''; draw(); })); $('hz').addEventListener('input', () => { const v = $('hz').value.replace(/[^\p{L}]/gu, '').toLowerCase(); z = v || Z[0]; draw(); }); $('hz').addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); }); }
      on(r, '.go', () => { if (r0 === 2) { h.z = z; save(); } if (r0 === 4 && !bossGone(sec)) return farewell({ n: boss(), c: 0, how: 'leader', me: was }, `${boss()}'s last night`, `${boss()} lies down in the soft grass, and everybody comes close. ${boss()} was the leader for longer than anyone can remember, and taught you almost everything you know.`, finish); finish(); });
    });
  }
  function drawMeeting(c, W, H, t, lead, stars) {
    const w = world, k = nightSky(c, W, H, t, true, 'meteors'), X = W * .5, Y = H * .88; [[-.45, .84, 1.7], [.45, .84, 1.7], [-.33, .77, 1.4], [.33, .77, 1.4]].forEach((v, i) => at(c, W / 2 + v[0] * W, H * v[1], v[2] * k, () => Art.deco(c, w.water ? 'rock' : 'bush', i)));
    at(c, X, Y, 1.6 * k, () => Art.deco(c, 'highrock', 0)); at(c, X - 4 * k, Y - ROCKTOP * 1.6 * k, .74 * k, () => Art.animal(c, w.an, { t: t + 2, crown: true, mouth: !lead && Math.sin(t * 4) > .4 ? .5 : 0, coat: lead ? coatOf(w.sec) : 0 }));
    [[-.34, .9, .56, 1], [.36, .9, .56, -1], [-.24, .985, .62, 1], [.27, .985, .62, -1]].forEach((q, i) => at(c, W / 2 + q[0] * W, H * q[1], q[2] * k, () => Art.animal(c, w.an, { t: t + i * 1.3, mouth: lead && Math.sin(t * 5 + i) > .5 ? .5 : 0 }), q[3])); if (!lead) at(c, W * .5, H * .99, .8 * k, () => Art.animal(c, w.an, { t: t + 1, coat: coatOf(w.sec) }), 1);
    inNight(c, W, H, .5); if (stars) { c.save(); c.globalAlpha = clamp(t / 1.5, 0, .9); [[.17, .42, 1], [.84, .4, -1]].forEach((v, i) => at(c, W * v[0], H * v[1], .6 * k, () => Art.spirit(c, w.an, t, i + 1), v[2])); c.restore(); }
  }

  const cvB = $('battle-canvas');
  function drawBattle() {
    const B = battle, w = world, { c, w: W, h: H } = fit(cvB), p = w.place, b = B.b, now = B.t, panel = $('battle-panel').offsetHeight, floor = Math.max(H * .42, H - panel - 12), hud = $('battle-hud').getBoundingClientRect().bottom + 6;
    const hz = Math.round(hud + (floor - hud) * .5), d = c.getTransform().a, key = [W, H, hz].join();
    if (B.backKey !== key) { B.backKey = key; const q = B.back = document.createElement('canvas'); q.width = Math.round(W * d); q.height = Math.round(H * d); const g = q.getContext('2d'); g.scale(d, d); Art.view(g, W, H, hz, p, Art.terrain(p, w.water)); if (w.dark) { g.globalCompositeOperation = 'multiply'; g.fillStyle = w.water ? '#5d5688' : '#b9b0d6'; g.fillRect(0, 0, W, H); } }
    c.drawImage(B.back, 0, 0, W, H);
    const sc = clamp(Math.min(W / 430, (floor - hud) / 126), .75, 2.5);
    B.decos.forEach(d => { c.save(); c.translate(W / 2 + d.x * W, hz + 26 + (d.seed % 2) * 12); Art.shade(c, 4 * sc, 1, 24 * sc, 6 * sc, .4); c.scale(sc * .8, sc * .8); Art.deco(c, d.kind, d.seed); c.restore(); });
    const gap = Math.min(W * .25, sc * 122), X = { me: W / 2 - gap, foe: W / 2 + gap }, S1 = { me: sc, foe: sc * (B.r.coat ? 1.16 : B.giant ? 1.34 : B.chief ? 1.16 : .94) };
    const pos = {};
    /* the rest of the pack */
    if (B.r.pack && B.over !== true) B.r.pack.forEach((id, i) => { const x = Math.min(W - 30 * sc, X.foe + [104, 40][i] * sc), y = floor - [16, 66][i] * sc; c.save(); c.translate(x, y); c.scale(-sc * .62, sc * .62); Art.animal(c, byId[id], { t: now + i * 2, coat: 'dark', mouth: Math.sin(now * 3 + i) > .6 ? .6 : 0 }); Art.smoke(c, now + i, .8); c.restore(); });
    /* the clans who came to help stand behind you */
    if (B.helpers && !(B.me.act && B.me.act.kind === 'team' && now - B.me.act.t < .8)) B.helpers.forEach((an, i) => { const x = Math.max(34 * sc, X.me - [100, 34, 112][i] * sc), y = floor - [12, 60, 84][i] * sc; Art.shade(c, x, y, 34 * sc, 6 * sc, .4); c.save(); c.translate(x, y); c.scale(sc * .5, sc * .5); Art.animal(c, an, { t: now + i * 1.7 + 2 }); c.restore(); });
    ['foe', 'me'].forEach(k => {
      const F = B[k], dir = k === 'me' ? 1 : -1, f = b[k]; let dx = 0, dy = 0, rot = 0, mouth = 0, al = 1;
      if (F.act) { const q = (now - F.act.t) / .72; if (q < 1) { const go = Math.sin(Math.PI * clamp(q, 0, 1)), kd = F.act.kind; if (kd === 'scare') { dy = -go * 6; mouth = 1; } else if (kd !== 'heal') { dx = dir * go * gap * (kd === 'quick' ? .95 : 1.1); if (kd === 'leap' || kd === 'team') dy = -go * 62 * sc * .6; mouth = kd === 'strong' || kd === 'grab' ? 1 : .4; } } }
      if (F.duck) { const q = (now - F.duck) / .6; if (q < 1) { dx -= dir * Math.sin(Math.PI * q) * 58 * sc * .6; dy -= Math.sin(Math.PI * q) * 26; } }
      const hurt = F.hurt && now - F.hurt < .45; if (hurt) dx += Math.sin(now * 60) * 5; if (f.wobbly) rot = Math.sin(now * 6) * .07; if (B.over != null && ((k === 'me') !== B.over)) { rot = -.1; al = .9; }
      pos[k] = { x: X[k] + dx, y: floor + dy };
      if (k === 'me' && F.act && F.act.kind === 'team' && now - F.act.t < .8) (B.helpers ? [-52, -96, -140] : [-52, -96, -134]).forEach((o, i) => { c.save(); c.translate(X.me + o * sc * .6 + dx * .92, floor + dy * .8 + [-11, 9, -4][i]); c.scale(sc * .62, sc * .62); Art.animal(c, B.helpers ? B.helpers[i % B.helpers.length] : b.me.an, { t: now + i, walk: 1, mouth: .5, coat: B.helpers ? 0 : kinOf(w.sec)[i].c }); c.restore(); });
      c.save(); c.globalAlpha = al; Art.shade(c, X[k] + dx, floor + 2, 66 * S1[k], 11 * S1[k], .5); c.translate(pos[k].x, pos[k].y); c.rotate(rot * dir); c.scale(dir * S1[k], S1[k]); Art.animal(c, f.an, { t: now + 2, walk: F.act && now - F.act.t < .7 ? 1 : 0, mouth, hurt: hurt || (B.over != null && (k === 'me') !== B.over), crown: k === 'foe' && B.chief, coat: k === 'foe' ? B.r.coat : coatOf(w.sec) }); if (k === 'foe' && B.r.coat === 'dark') Art.smoke(c, now, 1); c.restore();
      if (f.wobbly) for (let i = 0; i < 3; i++) { const a = now * 3 + i * 2.1; c.font = `${20 * sc * .7}px serif`; c.textAlign = 'center'; c.fillText('⭐', pos[k].x + dir * 24 * sc + Math.cos(a) * 26 * sc, pos[k].y - 88 * S1[k] + Math.sin(a) * 7 * sc); }
      if (f.guard) { c.lineWidth = 4; c.strokeStyle = 'rgba(47,127,208,.75)'; c.fillStyle = 'rgba(159,208,232,.3)'; c.beginPath(); c.ellipse(pos[k].x, pos[k].y - 40 * S1[k], 66 * S1[k], 58 * S1[k], 0, 0, 7); c.fill(); c.stroke(); }
    });
    B.fx = B.fx.filter(e => now - e.t < 1.1);
    B.fx.forEach(e => {
      const q = now - e.t, x = X[e.side], y = floor - 48 * S1[e.side], dir = e.side === 'me' ? 1 : -1; c.save(); c.translate(x, y); c.lineCap = 'round';
      if (e.kind === 'num') { c.globalAlpha = clamp(2.1 - q * 2, 0, 1); label(c, e.text, 0, -46 * sc - q * 34, (e.crit ? 50 : 38) * Math.min(1.2, sc), '#fff', e.good ? '#2d7a32' : /^-/.test(e.text) ? '#c93350' : '#3a3842'); }
      else if (q < .5) {
        const k = clamp(q / .2, 0, 1); c.globalAlpha = 1 - clamp((q - .25) / .25, 0, 1);
        if (e.kind === 'quick' || e.kind === 'leap' || e.kind === 'team') { const n = e.kind === 'quick' ? 3 : 4;['#fff', '#c93350'].forEach((col, z) => { c.strokeStyle = col; c.lineWidth = (z ? 5 : 11) * sc * .6; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 17 * sc; c.beginPath(); c.moveTo(o - 15 * sc * dir, -34 * sc); c.quadraticCurveTo(o + 9 * sc, -4 * sc, o - 15 * sc * dir + 26 * sc * dir * k, -34 * sc + 64 * sc * k); c.stroke(); } }); }
        else if (e.kind === 'strong') { const o = (1 - k) * 26 * sc; c.fillStyle = '#fff'; c.strokeStyle = Art.PENCIL; c.lineWidth = 3;[-1, 1].forEach(s => { for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 13 * sc - 6.5 * sc, s * (24 * sc + o)); c.lineTo(i * 13 * sc + 6.5 * sc, s * (24 * sc + o)); c.lineTo(i * 13 * sc, s * (3 * sc + o)); c.closePath(); c.fill(); c.stroke(); } }); }
        else if (e.kind === 'scare') { c.strokeStyle = '#e07a1f'; c.lineWidth = 6;[0, 1, 2].forEach(i => { c.beginPath(); c.arc(dir * 70 * sc, 0, (24 + i * 24 + q * 130) * sc, dir > 0 ? 2.5 : -.6, dir > 0 ? 3.8 : .6); c.stroke(); }); }
        else if (e.kind === 'heal') { for (let i = 0; i < 5; i++) label(c, '+', (i - 2) * 20 * sc, -q * 80 * sc + (i % 2) * 20, 38 * sc * .7, '#2d7a32'); }
        else { c.strokeStyle = '#2f7fd0'; c.lineWidth = 7 * sc * .6; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, (i - 1) * 22 * sc, 46 * sc, 11 * sc, 0, 0, 6.28 * k); c.stroke(); } }
      } c.restore();
    });
  }

  /* =======================================================================  page 6: the book  */
  let bookFrom = 'home';
  function openBook(id) { if (screen !== 'book') bookFrom = screen; show('book'); id ? openSpread(id) : openIndex(); }
  function openIndex() {
    $('book-spread').hidden = true; const x = $('book-index'); x.hidden = false; window.scrollTo(0, 0);
    x.innerHTML = `<h1>Things about animals</h1><p class="lead stars-count">Answer the 3 questions on an animal's page to earn its star. ⭐ ${ANIMALS.filter(a => known(a.id)).length} of ${ANIMALS.length}</p><div class="row"><button class="oval bk" style="margin:12px 0 18px">Close the book</button></div>` + SECTIONS.map(s => `<h2>${s.name}</h2><div class="idx">${inSection(s.id).map(a => `<button data-id="${a.id}"><canvas></canvas>${a.name}${known(a.id) ? '<span class="got" role="img" aria-label="You know this animal">⭐</span>' : ''}</button>`).join('')}</div>`).join('');
    x.querySelectorAll('.idx button').forEach(b => { Art.portrait(b.firstChild, byId[b.dataset.id], { t: 1 }); b.addEventListener('click', () => { snd.tap(); openSpread(b.dataset.id); }); });
    on(x, '.bk', () => { bookFrom === 'map' && S.sec ? openMap(S.sec) : openHome(); });
  }
  function openSpread(id) {
    const a = byId[id], i = ANIMALS.indexOf(a), prev = ANIMALS[(i + ANIMALS.length - 1) % ANIMALS.length], next = ANIMALS[(i + 1) % ANIMALS.length], e = $('book-spread'), ph = a.photo;
    $('book-index').hidden = true; e.hidden = false; window.scrollTo(0, 0);
    e.innerHTML = `<h1>Things about the ${a.name}</h1>${a.zoo ? '<p class="zoo">🎟️ Look for it at the San Diego Zoo!</p>' : ''}<div class="pages">
      <section><canvas id="bk-draw"></canvas><p class="hear"><button class="oval small vo">Hear its sound</button></p><ul class="facts">${a.facts.map(f => `<li>${f}</li>`).join('')}</ul></section>
      <section><aside class="ask-note" id="bk-ask" aria-label="A question about the ${a.name}"></aside><dl><dt>Superpower</dt><dd>${a.power}</dd><dt>Home</dt><dd>${a.home}</dd><dt>Eats</dt><dd>${a.eats}</dd><dt>Size</dt><dd>${a.size}</dd><dt>In battle</dt><dd>${a.moves.map(m => m.name).join(', ')}</dd><dt>Steals</dt><dd>${stealText(a)} ${a.steals.food[0]}</dd></dl>
      <div class="photo"><img alt="Photo of ${esc(a_an(a.name))}" src="${esc(ph[0])}" referrerpolicy="no-referrer"></div><p class="credit">Photo: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(ph[3])}" target="_blank" rel="noopener">${esc(ph[1])}</a>, ${esc(ph[2])}</p></section></div>
      <div class="book-nav"><button class="oval small pv" aria-label="Page before: ${prev.name}">Back a page</button><button class="oval small ix">All animals</button><button class="oval small nx" aria-label="Next page: ${next.name}">Next page</button></div>`;
    Art.portrait($('bk-draw'), a, { t: 1 }); askAbout(a);
    const img = e.querySelector('.photo img'); img.addEventListener('error', () => { const box = img.parentNode; if (!box) return; box.classList.add('none'); box.innerHTML = '<canvas></canvas>'; Art.portrait(box.firstChild, a, { t: 2, mouth: .8, walk: 1 }); const cr = e.querySelector('.credit'); if (cr) cr.textContent = 'The photo needs the internet, so here is a drawing.'; });
    e.querySelector('.vo').addEventListener('click', () => { Snd.unlock(); Snd.call(a.id); });
    on(e, '.pv', () => openSpread(prev.id)); on(e, '.nx', () => openSpread(next.id)); on(e, '.ix', openIndex);
  }

  /* a question on the side of every page. The answer is always somewhere on the page */
  const quizOf = id => (S.quiz || (S.quiz = {}))[id] || (S.quiz[id] = []), known = id => ((S.quiz || {})[id] || []).length >= 3;
  function askAbout(a, again) {
    const box = $('bk-ask'), got = quizOf(a.id), list = Quiz[a.id], left = list.map((q, i) => i).filter(i => !got.includes(i));
    if (!left.length && again == null) {
      box.innerHTML = `<h2>⭐ You know the ${a.name}!</h2><p>You answered all 3 questions.</p><button class="oval small" data-q="more">Ask me again</button>`;
      return on(box, '[data-q=more]', () => { snd.tap(); askAbout(a, 0); });
    }
    const at = again == null ? left[0] : again, [q, yes, no1, no2, why] = list[at], opts = [yes, no1, no2].sort(() => Math.random() - .5), n = again == null ? got.length : again;
    box.innerHTML = `<h2>Question ${n + 1} of 3</h2><p class="q">${q}</p><div class="opts">${opts.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div><p class="say" role="status"></p>`;
    const say = box.querySelector('.say'), bs = [...box.querySelectorAll('[data-i]')];
    bs.forEach((b, i) => b.addEventListener('click', () => {
      if (opts[i] !== yes) { snd.wrong(); b.disabled = true; b.classList.add('no'); say.textContent = 'Not that one. Look for the answer on this page, then try again!'; return; }
      snd.right(); bs.forEach(x => { x.disabled = true; }); b.classList.add('yes'); if (!got.includes(at)) { got.push(at); save(); }
      const more = again == null ? got.length < 3 : again < 2, star = again == null && !more; if (star) setTimeout(snd.rank, 500);
      say.innerHTML = `<b>Yes!</b> ${why}`; say.insertAdjacentHTML('afterend', `<button class="oval go small" data-q="next">${more ? 'Next question' : star ? 'Get my star ⭐' : 'Done'}</button>`);
      on(box, '[data-q=next]', () => { snd.tap(); askAbout(a, again == null || !more ? undefined : again + 1); });
    }));
  }

  /* =======================================================================  the brain break  */
  let peek = false, puzzle = null, tries = 0, typed = '', solvedNow = false;
  const brainOpen = () => $('brain').classList.contains('active');
  function newPuzzle() { puzzle = window.Puzzles.make(S.skill, S.recent); S.recent = [puzzle.maker].concat(S.recent).slice(0, 7); tries = 0; peek = false; typed = ''; solvedNow = false; save(); }
  function openBrain() { keys.clear(); finger = fingerEv = null; newPuzzle(); $('brain').classList.add('active'); drawBrain(); snd.brain(); Snd.hush(true); if (document.activeElement) document.activeElement.blur(); }
  function drawBrain(state) {
    const p = puzzle, pad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0'], how = `<ol>${p.how.map(h => `<li>${h}</li>`).join('')}</ol>`;
    let note = '', right;
    if (state === 'right') note = `<div class="note good"><h3>Yes, ${p.a}! Here is one way to think about it:</h3>${how}</div>`;
    else if (state === 'show') note = `<div class="note"><h3>That was a tricky one. The answer is ${p.a}.</h3>${how}</div>`;
    else if (tries || peek) note = `<div class="note"><h3>${tries ? 'Not yet. Here is a hint:' : 'Here is a hint:'}</h3><p>${p.hint}</p></div>`;
    else note = '<p class="ask"><button class="oval small" data-a="hint">Give me a hint</button></p>';
    if (state === 'right') right = `<div class="col"><button class="oval go big" data-a="play">Keep playing</button><button class="oval" data-a="stop">Stop for today</button></div>`;
    else if (state === 'show') right = `<div class="col"><button class="oval go big" data-a="again">Try a new one</button></div>`;
    else right = `<output id="ans" aria-label="Your answer">${typed || '?'}</output><div class="pad">${pad.map(k => `<button data-k="${k}"${k === 'del' ? ' aria-label="Erase"' : ''}>${k === 'del' ? '⌫' : k}</button>`).join('')}<button class="check" data-k="ok">Check</button></div>`;
    $('brain-sheet').innerHTML = `<h2 id="brain-title">Brain break!</h2><p>${state === 'right' ? 'Your animals are ready when you are.' : 'You played for 5 minutes. Solve this to keep playing. Paper and pencil are great!'}</p><div class="brain-cols"><div><p class="q">${p.q}</p>${p.fig ? `<div class="fig">${p.fig}</div>` : ''}${note}</div><div>${right}</div></div>`;
    const r = $('brain-sheet'); r.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => brainPress(b.dataset.k)));
    on(r, '[data-a=play]', () => { $('brain').classList.remove('active'); Snd.hush(false); touch(); if (battle && !battle.b.over && screen === 'battle') drawBattleUI(); });
    on(r, '[data-a=stop]', () => { save(); location.href = '../'; });
    on(r, '[data-a=hint]', () => { peek = true; drawBrain(); });
    on(r, '[data-a=again]', () => { newPuzzle(); drawBrain(); });
    if (state === 'show' && note) r.querySelector('.note').scrollIntoView({ block: 'nearest' });
  }
  function brainPress(k) {
    if (solvedNow) return;
    if (k === 'del') typed = typed.slice(0, -1); else if (k === 'ok') return brainCheck(); else if (typed.length < 4) typed = (typed + k).replace(/^0+(?=\d)/, '');
    const a = $('ans'); if (a) { a.textContent = typed || '?'; a.classList.remove('no'); } snd.tap();
  }
  function brainKey(e) {
    if (e.key === 'Tab') return; if (/^\d$/.test(e.key)) { e.preventDefault(); brainPress(e.key); } else if (e.key === 'Backspace') { e.preventDefault(); brainPress('del'); }
    else if (e.key === 'Enter' && $('ans') && !(document.activeElement && document.activeElement.dataset.k)) { e.preventDefault(); brainPress('ok'); }
  }
  function brainCheck() {
    if (!typed || !$('ans')) return;
    if (+typed === puzzle.a) {
      solvedNow = true; S.solved++; S.skill = clamp(S.skill + (tries === 0 && !peek ? .5 : tries <= 1 ? .1 : -.3), 0, 10); S.playMs = 0; save(); snd.right(); drawBrain('right'); return;
    }
    tries++; typed = ''; snd.wrong();
    if (tries >= 3) { solvedNow = true; S.skill = clamp(S.skill - 1, 0, 10); save(); drawBrain('show'); }   // no luck by guessing: see how it works, then a new one
    else { drawBrain(); $('ans').classList.add('no'); }
  }

  /* ---- the 5-minute clock. It is saved, so reloading the page does not reset it. ---- */
  let lastTouch = Date.now(), lastSave = 0;
  const touch = () => { lastTouch = Date.now(); };
  ['pointerdown', 'keydown', 'pointermove', 'wheel'].forEach(n => addEventListener(n, touch, { passive: true }));
  document.addEventListener('visibilitychange', () => { save(); keys.clear(); touch(); });
  addEventListener('pagehide', save);
  function clockTick(ms) {
    if (!brainOpen() && !document.hidden && Date.now() - lastTouch < IDLE_MS) S.playMs += ms;
    const left = Math.max(0, BREAK_MS - S.playMs), s = Math.ceil(left / 1000);
    const txt = left <= 0 ? 'Brain break!' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if ($('clock-text').textContent !== txt) { $('clock-text').textContent = txt; $('clock-dial').style.setProperty('--p', 100 * S.playMs / BREAK_MS + '%'); $('clock').classList.toggle('soon', left < 30000); $('clock').setAttribute('aria-label', 'Time until brain break: ' + txt); }
    if (Date.now() - lastSave > 4000) { lastSave = Date.now(); save(); }
    if (left <= 0 && !brainOpen() && !(battle && battle.busy)) openBrain();
  }

  /* =======================================================================  the heartbeat  */
  let prev = performance.now();
  function frame(now) {
    const ms = Math.min(250, now - prev); prev = now; clockTick(ms); const dt = Math.min(.05, ms / 1000);
    if (screen === 'roam' && world && !battle) { if (fingerEv) finger = toWorld(fingerEv); if (!paused()) step(dt); if (screen === 'roam' && world) drawWorld(); }
    else if (screen === 'battle' && battle) { battle.t += ms / 1000; drawBattle(); }
    requestAnimationFrame(frame);
  }
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (screen === 'map') openMap(S.sec); }, 150); });

  drawName(); openHome(); requestAnimationFrame(frame);
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.AW = { get world() { return world; }, get battle() { return battle; }, get S() { return S; }, get puzzle() { return puzzle; }, startLevel, openMap, openBook, checkGoals, gathering, startQuest, questInfo, win: () => { battle = { chief: true, b: { foe: {} } }; winLevel(); }, startTrek, startDark, darkIntro, startBad, darkOf, kinOf, starsOf, livesOf, rollGone, goneOf, mateDies, makeKey, FAR };   // for testing at home only
})();
