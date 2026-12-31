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
  const Art = window.Art, Battle = window.Battle;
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
  const blank = () => ({ name: '', muted: false, sec: null, animal: {}, done: {}, playMs: 0, skill: 2, solved: 0, recent: [], seenHelp: false, seenClan: false, seenMoon: false, music: true, clan: {} });
  let S = blank();
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
  if (S.mathVer !== 2) { S.mathVer = 2; S.skill = 1; S.recent = []; }      // new, friendlier puzzles: start gently again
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
    const w = world; if (name === 'battle') Snd.music(battle.chief ? 'leader' : 'battle', w.sec, w.i); else if (name === 'roam') Snd.music('explore', w.sec, w.i); else Snd.music('explore', S.sec || 'cats', Math.min(5, doneIn(S.sec)));
  }
  let toastT = 0;
  function toast(m, ms) { $('toast').textContent = m; $('toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('show'), ms || 2400); }
  function modal(html, after) {
    $('modal-sheet').innerHTML = html; $('modal').classList.add('active'); $('toast').classList.remove('show'); keys.clear();
    $('modal-sheet').querySelectorAll('canvas[data-an]').forEach(c => Art.portrait(c, byId[c.dataset.an], { t: 1, crown: c.dataset.crown === '1', hurt: c.dataset.hurt === '1' }));
    if (after) after($('modal-sheet'));
    const f = $('modal-sheet').querySelector('input, .go, button'); if (f) f.focus({ preventScroll: true });
  }
  const closeModal = () => { $('modal').classList.remove('active'); $('modal-sheet').classList.remove('wide'); };
  const modalOpen = () => $('modal').classList.contains('active');
  const on = (root, sel, fn) => { const e = root.querySelector(sel); if (e) e.addEventListener('click', () => { snd.tap(); fn(); }); };
  const a_an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const low = an => an.name.toLowerCase().replace('siberian', 'Siberian').replace('canada', 'Canada');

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
  const FACE = { cats: 'lion', safari: 'elephant', dogs: 'wolf', bears: 'panda', ocean: 'orca', birds: 'baldeagle', pond: 'axolotl' };
  function openHome() {
    show('home');
    $('section-grid').innerHTML = SECTIONS.map(s => `<button class="sec" data-s="${s.id}" style="--c:${s.color}"><canvas></canvas><b>${s.name}</b><small>${doneIn(s.id) ? `${doneIn(s.id)} of 6 won` : inSection(s.id).length + ' animals'}</small></button>`).join('');
    $('section-grid').querySelectorAll('.sec').forEach(b => {
      Art.portrait(b.firstChild, byId[S.animal[b.dataset.s] || FACE[b.dataset.s]], { t: 1 });
      b.addEventListener('click', () => { snd.tap(); S.sec = b.dataset.s; save(); S.animal[S.sec] ? openMap(S.sec) : openPick(S.sec); });
    });
  }
  $('home-book').addEventListener('click', () => { snd.tap(); openBook(); });

  /* ---- clans: every section has one, and Iris names it ---- */
  const IDEAS = ['Ember Clan', 'Clover Clan', 'Comet Clan', 'Frost Clan', 'Maple Clan', 'Starfish Clan'];
  const RIVAL_CLANS = ['Thorn Clan', 'Dusk Clan', 'Flint Clan', 'Marsh Clan', 'Cedar Clan', 'Nettle Clan', 'Gravel Clan', 'Smoke Clan', 'Juniper Clan'];
  const clanOf = sec => S.clan[sec] || 'your clan';
  const RANKS = ['Apprentice', 'Warrior', 'Deputy', 'Leader'], rankAt = done => RANKS[done >= 6 ? 3 : done >= 3 ? 2 : done >= 1 ? 1 : 0];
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
    $('pick-lead').textContent = `Your ${s.group} stays with you in all 6 places.`;
    $('pick-grid').innerHTML = inSection(sec).map(a => `<button class="pick" data-id="${a.id}"><canvas></canvas><b>${a.name}</b><p>${a.moves.map(m => m.name).join(', ')}</p><p>Steals ${stealText(a)} ${a.steals.food[0]}</p></button>`).join('');
    $('pick-grid').querySelectorAll('.pick').forEach(b => {
      Art.portrait(b.firstChild, byId[b.dataset.id], { t: 1 });
      b.addEventListener('click', () => { Snd.call(b.dataset.id); S.animal[sec] = b.dataset.id; save(); openMap(sec); if (!S.clan[sec]) nameClan(sec, () => openMap(sec)); });
    });
  }

  /* =======================================================================  page 2: the mountain with levels 1 to 6  */
  const SPOTS = [[37, 89], [55, 74.5], [41, 60], [57, 45.5], [45, 31], [53, 16.5]];
  function openMap(sec) {
    if (!byId[S.animal[sec]]) return openPick(sec);
    S.sec = sec; save(); show('map');
    const s = section(sec), an = byId[S.animal[sec]], done = doneIn(sec);
    $('map-section').textContent = s.name;
    $('map-who').innerHTML = `<b>${esc(S.clan[sec] || 'Your ' + s.group)}</b>${esc(S.name || 'You')}: ${an.name} ${rankAt(done)}`;
    Art.portrait($('map-animal'), an, { t: 1, crown: done >= 6 });
    $('map-spots').innerHTML = PLACES[sec].map((p, i) => {
      const st = i < done ? 'done' : i === done ? 'now' : 'locked', dis = st === 'locked' ? 'disabled' : '';
      return `<div class="spot ${st}" style="left:${SPOTS[i][0]}%;top:${SPOTS[i][1]}%"><button class="oval num" data-i="${i}" ${dis} aria-label="Level ${i + 1}, ${p.name}${st === 'locked' ? ', locked' : ''}">${i + 1}</button>${st === 'now' ? `<button class="oval play" data-i="${i}">Play</button>` : ''}<span class="place">${p.name}</span></div>`;
    }).join('');
    $('map-spots').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { snd.tap(); introLevel(+b.dataset.i); }));
    drawMountain(sec);
    const now = $('map-spots').querySelector('.now'); if (now && innerWidth < 761) now.scrollIntoView({ block: 'nearest' });
  }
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
    Art.load([], [...new Set([].concat(...PLACES[sec].map(p => p.deco)))]).then(() => { if (screen === 'map' && S.sec === sec) paintMountain(sec, water); }); paintMountain(sec, water);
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
    /* flag at the very top */
    c.save(); c.translate(mid, h * .062 - 18); c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = '#6a4c34'; c.fillStyle = doneIn(sec) >= 6 ? '#e0b040' : '#b8485e'; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(12, -26, 25, -15); c.quadraticCurveTo(12, -14, 0, -6); c.fill(); c.beginPath(); c.moveTo(0, 5); c.lineTo(0, -23); c.stroke(); c.restore();
  }

  /* =======================================================================  a level: explore and mark  */
  const COLS = 6, ROWS = 5, ZW = 300, ZH = 250, WW = COLS * ZW, WH = ROWS * ZH, DEN = 24;   // den = bottom-left zone
  const MINE = '#f0407f', RIVAL_COL = [null, null, '#6a45b5', '#20508f', '#b5491c'];
  const GOAL_LAND = [8, 9, 10, 11, 12, 13], GOAL_FOOD = [4, 6, 7, 8, 9, 10], GOAL_WINS = [1, 2, 2, 3, 3, 4], GOAL_FINDS = [2, 2, 3, 3, 4, 4];
  const CARRY = 4, FADE = [360, 340, 320, 300, 280, 260];
  const ROCKZ = 5, STAR_AT = 40;                              // the Moonstone's piece of land; seconds after the full moon until the medicine animal wants to go there
  const STONES = 14, MOON_AT = 45, MOON_LONG = 75;            // where the clans meet; seconds until the full moon; how long it stays      // food you can carry; seconds until a scent is gone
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
    if (!S.clan[S.sec]) return nameClan(S.sec, () => { openMap(S.sec); introLevel(i); });   // older saves have no clan name yet
    const p = PLACES[S.sec][i], an = byId[S.animal[S.sec]], chief = byId[p.chief], food = an.steals.food;
    const help = !S.seenClan, fresh = !S.seenMoon; Art.load([an.id, p.chief, ...p.rivals], [...p.deco, 'rock', 'bush', 'stone', 'moonstone']);
    modal(`<h2>${p.name}</h2><canvas data-an="${p.chief}" data-crown="1"></canvas>
      <ul><li>Mark <b>${GOAL_LAND[i]}</b> pieces of land for ${esc(clanOf(S.sec))}.</li><li>${foodWay(food[0], S.sec === 'ocean') === 'grow' ? 'Gather' : 'Hunt'} <b>${GOAL_FOOD[i]}</b> ${food[1]} ${food[0]} for camp.</li><li>Discover <b>${GOAL_FINDS[i]}</b> special places.</li><li>Win <b>${GOAL_WINS[i]}</b> ${GOAL_WINS[i] === 1 ? 'battle' : 'battles'}.</li><li>Then beat the leader, a big ${low(chief)}!</li></ul>
      ${help ? `<div class="tips"><p><b>Explore.</b> Fog covers land you have not visited.</p><p><b>Mark borders.</b> Your scent fades. Go on patrol and press Renew, or other clans will sneak in.</p><p><b>Smell other clans.</b> Cross their border and they will come to battle you.</p></div>` : ''}
      ${fresh ? `<div class="tips new"><p><b>Hunt.</b> Prey can hear you. Press Stalk to creep up, then Pounce!</p><p><b>Heal.</b> Battles hurt. Find healing herbs 🍀 and take them to the medicine ${low(an)} at camp.</p><p><b>Full moon.</b> When the moon is full, all the clans meet in peace.</p><p><b>The Moonstone.</b> One night your medicine ${low(an)} will ask you to walk with her to the Moonstone, to hear the Star Ancestors.</p></div>` : ''}
      <div class="row"><button class="oval go big">Go</button><button class="oval no">Not yet</button></div>`, r => {
      on(r, '.go', () => { closeModal(); S.seenHelp = S.seenClan = S.seenMoon = true; save(); startLevel(i); }); on(r, '.no', closeModal);
    });
  }

  function startLevel(i) {
    const sec = S.sec, place = PLACES[sec][i], an = byId[S.animal[sec]], d = zc(DEN);
    const owner = new Array(COLS * ROWS).fill(0); owner[DEN] = 1;
    /* if a rival is the same kind as you, a cousin from the same section takes its place */
    const cast = place.rivals.map(id => id !== an.id ? id : (inSection(byId[id].sec).find(q => q.id !== an.id && !place.rivals.includes(q.id)) || byId[id]).id);
    const names = RIVAL_CLANS.filter(n => n !== S.clan[sec]).map((n, k) => [(k * 7 + i * 5 + sec.length * 3) % 9, n]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const rivals = cast.map((id, k) => {
      const me = k + 2; START[me].forEach(z => { owner[z] = me; }); const h = zc(START[me][0]);
      return { an: byId[id], clan: names[k], id: me, x: h.x, y: h.y, home: START[me][0], face: 1, mode: 'wander', t: rand(0, 2), goal: null, walk: 0, bang: 0 };
    });
    /* special places to discover, each in a different piece of land away from camp */
    const words = WORDS.slice().sort(() => Math.random() - .5), far = owner.map((o, z) => z).filter(z => z !== DEN && z !== STONES && z !== ROCKZ && !next2(DEN).includes(z)).sort(() => Math.random() - .5);
    const kinds = [...new Set(place.deco)].filter(k => k !== 'grass'); if (kinds.length < 3) kinds.push('rock');
    const marks = []; for (const z of far) { if (marks.length === Math.max(4, GOAL_FINDS[i] + 1)) break; if (marks.some(m => next2(m.z).includes(z))) continue; const c = zc(z), kind = kinds[marks.length % kinds.length]; marks.push({ z, x: c.x - 78, y: c.y - 24, kind, seed: marks.length, name: `${words[marks.length]} ${LAND[kind]}`, found: false }); }
    const decos = []; for (let z = 0; z < COLS * ROWS; z++) { const c = zc(z); for (let k = 0; k < 3; k++) { let x, y, n = 0; do { x = c.x + rand(-ZW / 2 + 26, ZW / 2 - 26); y = c.y + rand(-ZH / 2 + 34, ZH / 2 - 12); } while (++n < 12 && (Math.hypot(x - c.x, (y - c.y) * 1.2) < (z === DEN ? 125 : z === STONES || z === ROCKZ ? 118 : 66) || marks.some(q => Math.hypot(q.x - x, q.y - y) < 74) || decos.some(q => Math.hypot(q.x - x, q.y - y) < 48))); decos.push({ x, y, kind: choice(place.deco), seed: Math.floor(rand(0, 12)) }); } }
    world = { sec, i, place, an, owner, rivals, decos, items: [], stash: 0, t: 0, shake: 0, chief: null, mark: null, grace: 2.5, sneakIn: 22 - i, foodIn: 8, wins: 0, needWins: GOAL_WINS[i], trail: [], cam: { x: d.x + 200, y: d.y }, rings: [],
      me: { x: d.x + 20, y: d.y + 72, face: 1, walk: 0 }, marks, finds: 0, needFinds: GOAL_FINDS[i], carry: 0, clan: clanOf(sec), scent: owner.map(o => o ? 1 : 0), fog: owner.map((o, z) => z === DEN || next2(DEN).includes(z) ? 0 : 1), seen: owner.map((o, z) => z === DEN || next2(DEN).includes(z)), zone: DEN, warnIn: 0, fullIn: 0, hp: 1, herb: 0, herbs: [], herbIn: 3, stalk: false, leap: null, tipIn: 0, moon: null, moonIn: MOON_AT + i * 5, starIn: STAR_AT, told: null, night: 0, still: 0, way: foodWay(an.steals.food[0], sec === 'ocean'), ground: paintGround(place, sec), needLand: GOAL_LAND[i], needFood: GOAL_FOOD[i], water: sec === 'ocean' };
    owner.forEach((o, z) => { if (o > 1 && Math.random() < .75) addFood(z); }); for (let k = 0; k < 2; k++) addFood(choice(owner.map((o, z) => o ? -1 : z).filter(z => z >= 0)));
    for (let k = 0; k < 3; k++) addHerb();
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
    $('goals').innerHTML = `<b>${esc(w.clan)}</b><span class="life"><i style="width:${hp}%" class="${hp < 50 ? 'low' : hp < 80 ? 'mid' : ''}"></i></span><span class="sr">Health ${hp} percent</span>${w.herb ? `<span>Healing herbs 🍀 ${w.herb}</span>` : ''}${row('Land', L, w.needLand)}${row(f[0] + ' at camp', w.stash, w.needFood)}${row('Places found', w.finds, w.needFinds)}${row('Battles won', w.wins, w.needWins)}${w.chief ? '<b>Find the leader!</b>' : ''}`;
  }
  function checkGoals() {
    const w = world; if (!w.rivals.some(r => !r.friend)) w.needWins = Math.min(w.needWins, w.wins); drawGoals();
    if (!w.chief && !w.moon && landCount() >= w.needLand && w.stash >= w.needFood && w.wins >= w.needWins && w.finds >= w.needFinds) {
      if (w.moonIn != null && w.rivals.length) { w.moonIn = 0; return; }        // the full moon always comes before the leader does
      if (w.starIn != null) { w.starIn = 0; return; }                            // and so does the walk to the Moonstone
      const spots = [8, 9, 14, 15, 20, 21].map(zc).sort((a, b) => dist(b, w.me) - dist(a, w.me)), s = spots[1];
      w.chief = { an: byId[w.place.chief], x: s.x, y: s.y, face: -1, wait: 0, walk: 0 }; const cz = zoneAt(s.x, s.y); w.seen[cz] = true; Snd.call(w.place.chief);
      alertMsg(`The leader of the other clans is here! Follow the crown to find the ${low(w.chief.an)}.`, 6000); drawGoals();
    }
  }

  /* ---- what can Mark do right here? ---- */
  function markState() {
    const w = world, z = zoneAt(w.me.x, w.me.y), o = w.owner[z];
    if (z === DEN) return { z, ok: false, why: 'This is your camp. It is always yours.' };
    if (o === 1) return w.scent[z] < .8 ? { z, ok: true, renew: true } : { z, ok: false, why: 'Your scent is strong here.' };
    if (o > 1) { const r = w.rivals.find(q => q.id === o); if (r.friend) return { z, ok: false, why: `${r.clan} are your friends. This is their land.` }; if (r.mode !== 'flee') return { z, ok: false, why: `This land smells like ${r.clan}. Win a battle first!` }; }
    if (!next2(z).some(n => w.owner[n] === 1)) return { z, ok: false, why: 'Mark land that touches your own land.' };
    return { z, ok: true };
  }
  function pressMark() {
    if (screen !== 'roam' || !world || paused() || world.mark) return;
    const m = markState(); if (!m.ok) { toast(m.why); return; }
    world.mark = { z: m.z, t: 0, renew: m.renew }; snd.step();
  }
  $('mark-btn').addEventListener('pointerdown', e => { e.preventDefault(); pressMark(); });
  $('mark-btn').addEventListener('click', e => { if (e.detail === 0) pressMark(); });

  /* ---- hunting ---- */
  function take(k) {
    const w = world, it = w.items.splice(k, 1)[0], o = w.owner[it.z]; w.carry++; snd.get(); w.rings.push({ x: it.x, y: it.y, t: 0, text: '+1 ' + w.an.steals.food[0] }); if (w.stalk) setStalk(false);
    const r = o > 1 && !w.moon && w.rivals.find(q => q.id === o); if (!r || r.friend) return;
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
    const w = world; w.night += ((w.moon ? 1 : 0) - w.night) * Math.min(1, dt * 1.2); if (w.still > 0) w.still -= dt;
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
  const NEWS = ['A big storm is coming.', 'The little ones in our camp are learning to hunt.', 'We heard owls all night.', 'Somebody has been leaving footprints by the border.', 'Our oldest warrior tells the best stories.', 'There is lots of food this season.', 'A little one got lost, but we found her.'];
  function gathering() {
    const w = world, name = esc(w.clan), talk = NEWS.slice().sort(() => Math.random() - .5), say = w.rivals.map((r, k) => `<p><b>${r.clan}:</b> "${talk[k]}"</p>`).join(''), f = w.an.steals.food; keys.clear(); snd.moon(); Snd.call(w.an.id, .6);
    const done = msg => { closeModal(); endMoon(); alertMsg(msg, 5000); snd.find(); };
    modal(`<h2>The full moon gathering</h2><canvas id="moon-canvas"></canvas><div class="talk">${say}</div><p>Everyone looks at you. What will ${name} do?</p><div class="col"><button class="oval go" data-m="news">Ask about secret places</button><button class="oval go" data-m="scent">Show how strong we are</button><button class="oval" data-m="friend" ${w.stash >= 2 ? '' : 'disabled'}>Share 2 ${f[1]} ${f[0]} and make a friend</button></div>`, r => {
      $('modal-sheet').classList.add('wide'); drawGathering($('moon-canvas'));
      on(r, '[data-m=news]', () => { const k = w.marks.filter(q => !q.found)[0]; const zs = k ? [k.z].concat(next2(k.z)) : w.seen.map((s, z) => s ? -1 : z).filter(z => z >= 0).slice(0, 6); zs.forEach(z => { w.seen[z] = true; }); done(k ? `They told you about the ${k.name}! Look for it on your map.` : 'They drew more land on your map!'); if (k) k.told = true; });
      on(r, '[data-m=scent]', () => { w.owner.forEach((o, z) => { if (o === 1) w.scent[z] = 1; }); w.still = 60; done('All the clans respect you. Your scent will stay strong for a whole minute!'); });
      on(r, '[data-m=friend]', () => { modal(`<h2>Who will be your friend?</h2><p>Friends don't sneak onto your land, and you may walk on theirs.</p><div class="col">${w.rivals.map((q, k) => `<button class="oval ${k ? '' : 'go'}" data-f="${q.id}">${q.clan}, the ${low(q.an)}s</button>`.replace('wolfs', 'wolves').replace('foxs', 'foxes').replace('octopuss', 'octopuses').replace('lynxs', 'lynxes').replace('husky' + 's', 'huskies')).join('')}</div>`, m => { $('modal-sheet').classList.remove('wide'); w.rivals.forEach(q => on(m, `[data-f="${q.id}"]`, () => { q.friend = true; w.stash -= 2; done(`${q.clan} and ${w.clan} are friends now!`); })); }); });
    });
  }
  function drawGathering(cv) {
    scene(cv, (c, W, H, t) => {
      const w = world, k = nightSky(c, W, H, t, true), mx = W / 2, my = H * .24, mr = 42 * k, gl = c.createRadialGradient(mx, my, mr * .8, mx, my, mr * 4); gl.addColorStop(0, 'rgba(255,248,214,.5)'); gl.addColorStop(1, 'rgba(255,248,214,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
      const mg = c.createRadialGradient(mx - 12 * k, my - 12 * k, 4, mx, my, mr); mg.addColorStop(0, '#fffdf0'); mg.addColorStop(1, '#e6dbb4'); c.fillStyle = mg; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill(); [[-14, -10, 9], [12, 8, 12], [-8, 18, 6], [18, -18, 5], [-22, 8, 4]].forEach(q => { c.fillStyle = 'rgba(168,156,120,.35)'; c.beginPath(); c.arc(mx + q[0] * k * .9, my + q[1] * k * .9, q[2] * k, 0, 7); c.fill(); });
      [[-.4, .8, 1.5], [.4, .8, 1.5], [-.17, .73, 1.6], [.17, .73, 1.6]].forEach((q, i) => at(c, W / 2 + q[0] * W, H * q[1], q[2] * k, () => Art.deco(c, w.water ? 'coral' : 'stone', i)));
      const spots = [[-.32, .92, 1], [.33, .92, -1], [.17, .985, -1]]; w.rivals.forEach((r, i) => { const q = spots[i % 3]; at(c, W / 2 + q[0] * W, H * q[1], .86 * k, () => Art.animal(c, r.an, { t: t + i }), q[2]); });
      at(c, W / 2 - .09 * W, H * .985, 1.02 * k, () => Art.animal(c, w.an, { t, mouth: Math.sin(t * 4) > .4 ? .5 : 0 })); inNight(c, W, H, .62);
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
      on(r, '.no', () => { closeModal(); alertMsg(`The ${med()} went to the Moonstone by herself.`, 3600); checkGoals(); });
    });
  }
  function starStep() { const w = world, q = moonSpot(); if (Math.hypot(q.x - w.me.x, q.y - w.me.y) < 100) w.moon.star === 'go' ? starScene() : tellLeader(); }

  /* what the ancestors say. Each saying is a little riddle, and the leader needs to know what it means */
  const ANCESTORS = ['Grandmother Dusk', 'Old Northwind', 'Little Comet', 'Great-Grandfather Oak', 'Silver Rain', 'Brave Ember'];
  function sayings() {
    const w = world, f = w.an.steals.food, list = [], k = w.marks.find(q => !q.found && !q.told), foe = w.rivals.find(r => !r.friend);
    if (k) list.push({ id: 'place', say: `Something is hidden where ${{ tree: 'the great oak spreads its arms', maple: 'the leaves burn red and gold', acacia: 'the flat tree holds up the sky', palm: 'the tall tree wears a green crown', pine: 'the tree is green all year', snowpine: 'the green tree wears a white coat', bush: 'the leaves grow low and thick', berry: 'the bush carries sweet jewels', flower: 'the ground is painted with petals', reed: 'the tall grass drinks from the water', fern: 'the leaves look like green feathers', mushroom: 'little umbrellas grow', rock: 'the oldest stones sleep', cactus: 'the green giant wears needles', bamboo: 'the green poles touch the sky', ice: 'the water stands still like glass', hay: 'the dry grass sleeps in a pile', lily: 'the flower floats on a plate', crystal: 'the stones shine like stars', coral: 'the stone grows like a tree', kelp: 'the forest sways under the water', seaweed: 'the green ribbons dance', shell: 'the empty house lies in the sand', star: 'a star fell into the sea', barrel: 'a lost ship left its round box', bubbles: 'the water breathes' }[k.kind] || 'nobody has looked'}.`, mean: `Look for the ${LAND[k.kind].toLowerCase()} place we have not found.`, done: `The leader sends scouts. The ${k.name} is on your map now!`, act: () => { k.told = true; w.seen[k.z] = true; } });
    if (foe && landCount() > 1) list.push({ id: 'border', say: 'When the night wind changes, quiet feet will come to the place where your smell is thin.', mean: 'Another clan will sneak in where our scent is weak.', done: 'The whole clan goes on patrol. All your borders smell strong again!', act: () => { w.owner.forEach((o, z) => { if (o === 1) w.scent[z] = 1; }); w.still = 60; w.sneakIn = Math.max(w.sneakIn, 45); } });
    list.push({ id: 'dodge', say: 'The great one is as strong as a storm. But a storm cannot turn around. Step to the side, and it will fall.', mean: 'Dodge when the big leader rushes at us.', done: 'The clan practices all night. The big leader will be easier to beat!', act: () => { w.brave = true; } });
    if (w.stash < w.needFood) list.push({ id: 'food', say: 'Do not look far away when your belly is empty. The gift is waiting beside your own door.', mean: 'There is food close to our camp.', done: `The hunters look around camp, and they find ${f[1]}!`, act: () => { [DEN + 1, DEN - COLS, DEN - COLS + 1, DEN + 1].forEach(z => { w.seen[z] = true; addFood(z); }); } });
    return list;
  }
  const MEANS = ['We should move our camp far away.', 'We should sleep all day tomorrow.', 'Another clan will sneak in where our scent is weak.', 'Dodge when the big leader rushes at us.', 'There is food close to our camp.', 'We should give all our land away.'];
  function starScene() {
    const w = world, all = sayings(), last = S.lastStar, msg = choice(all.length > 1 ? all.filter(q => q.id !== last) : all), who = ANCESTORS.slice().sort(() => Math.random() - .5); keys.clear(); finger = null; w.msg = msg; S.lastStar = msg.id; save(); Snd.call(w.an.id, .4);
    let begun = 0; const draw = (c, W, H, t) => { if (begun && !begun.at) begun.at = t; drawRock(c, W, H, t, begun ? Math.min(1, (t - begun.at) / 1.6) : 0); };
    modal(`<h2>The Moonstone</h2><canvas id="moon-canvas"></canvas><p>The Moonstone glows. The ${med()} walks up close, closes her eyes, and gets ready to touch it with her nose.</p><div class="row"><button class="oval go big">Touch the Moonstone</button></div>`, r => {
      $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), draw);
      on(r, '.go', () => { begun = { at: 0 }; snd.moon(); setTimeout(() => snd.heal(), 500);
        const cv = $('moon-canvas'), box = $('modal-sheet'); [...box.children].forEach(n => { if (n !== cv) n.remove(); });
        cv.insertAdjacentHTML('beforebegin', '<h2>The Star Ancestors</h2>'); cv.insertAdjacentHTML('afterend', `<div class="talk stars"><p><b>${who[0]}:</b> "Welcome, ${med()}. We watch over ${esc(w.clan)} every night."</p><p><b>${who[1]}:</b> "${msg.say}"</p><p><b>${who[0]}:</b> "Remember our words, and carry them to your leader."</p></div><div class="row"><button class="oval go big">We will remember</button></div>`);
        on(box, '.go', () => { closeModal(); w.moon.star = 'back'; alertMsg('Go home to camp. The leader is waiting to hear what the Star Ancestors said.', 6500); }); });
    });
  }
  function tellLeader(no) {
    const w = world, msg = w.msg; keys.clear(); finger = null; no = no || [];
    const opts = w.opts || (w.opts = MEANS.filter(m => m !== msg.mean).sort(() => Math.random() - .5).slice(0, 2).concat(msg.mean).sort(() => Math.random() - .5));
    modal(`<h2>Telling the leader</h2><canvas id="moon-canvas"></canvas><div class="talk stars"><p><b>The ${med()}:</b> "I spoke with the Star Ancestors. They said: ${msg.say}"</p></div><p>${no.length ? 'The leader thinks about it. "Hmm. Listen to the words one more time. What else could they mean?"' : 'The leader looks at you. "What do you think the words mean?"'}</p><div class="col">${opts.map((o, i) => `<button class="oval" data-o="${i}" ${no.includes(i) ? 'disabled' : ''}>${o}</button>`).join('')}</div>`, r => {
      $('modal-sheet').classList.add('wide'); scene($('moon-canvas'), drawTelling);
      opts.forEach((o, i) => on(r, `[data-o="${i}"]`, () => {
        if (o !== msg.mean) { snd.wrong(); return tellLeader(no.concat(i)); }
        closeModal(); msg.act(); w.opts = null; endMoon(); snd.right(); w.rings.push({ x: w.me.x, y: w.me.y - 40, t: 0, text: 'The stars are with us!', big: true }); alertMsg(msg.done, 6000); drawGoals();
      }));
    });
  }
  /* small moving pictures inside a card */
  function scene(cv, draw) { const t0 = performance.now(); let last = -1; const tick = now => { if (!cv.isConnected) return; const t = (now - t0) / 1000; if (t - last > .045) { last = t; const { c, w: W, h: H } = fit(cv); draw(c, W, H, calm ? 3 : t + .01); } requestAnimationFrame(tick); }; Art.load([world.an.id, ...world.rivals.map(r => r.an.id)], ['moonstone', 'stone', 'rock', 'coral', 'bush']); tick(t0); }
  function nightSky(c, W, H, t, floor) {
    const k = W / 640, sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0b1130'); sky.addColorStop(.65, '#26366e'); sky.addColorStop(1, '#41538f'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.save(); c.translate(W * .5, H * .2); c.rotate(-.22); for (let i = 0; i < 7; i++) { const g = c.createRadialGradient((i - 3) * W * .16, 0, 0, (i - 3) * W * .16, 0, W * .17); g.addColorStop(0, 'rgba(170,188,246,.17)'); g.addColorStop(1, 'rgba(170,188,246,0)'); c.fillStyle = g; c.fillRect(-W, -H, W * 2, H * 2); } c.restore();
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.3 + (i * 37 % 60) / 100 + .2 * Math.sin(t * 2 + i)})`; c.beginPath(); c.arc((i * 149.7) % W, (i * 83.3) % (H * .72), (.6 + i % 4 * .4) * k, 0, 7); c.fill(); }
    if (floor) { [[.6, '#2a3a68', 12, .013], [.7, '#1d2a4e', 9, .02]].forEach((q, n) => { c.fillStyle = q[1]; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, H * q[0] + Math.sin(x * q[3] / k + n * 2) * q[2] * k + Math.sin(x * .05 / k + n) * 3 * k); c.lineTo(W, H); c.fill(); }); } return k;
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
    at(c, W * .28, Y, 1.02 * k, () => Art.animal(c, w.an, { t: t + 1, mouth: Math.sin(t * 5) > .3 ? .5 : 0 })); at(c, W * .72, Y, 1.28 * k, () => Art.animal(c, w.an, { t: t + 2, crown: true }), -1); inNight(c, W, H, .6);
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
    const len = Math.hypot(dx, dy), sp = (205 + w.an.stats[1] * 11) * (w.stalk ? .5 : 1);
    if (w.leap) { dx = dy = 0; const q = w.leap; q.t += dt / .32; const e = Math.min(1, q.t); m.x = q.x0 + (q.x1 - q.x0) * e; m.y = q.y0 + (q.y1 - q.y0) * e; if (q.t >= 1) land(); }
    if (len && !w.leap) { m.x = clamp(m.x + dx / len * sp * dt, 40, WW - 40); m.y = clamp(m.y + dy / len * sp * dt, 70, WH - 14); if (Math.abs(dx) > .15) m.face = dx > 0 ? 1 : -1; }
    m.walk += ((len ? 1 : 0) - m.walk) * Math.min(1, dt * 12);
    const last = w.trail[0]; if (!last || dist(last, m) > 6) { w.trail.unshift({ x: m.x, y: m.y, face: m.face }); if (w.trail.length > 40) w.trail.pop(); }

    /* new land: the fog blows away, and you smell whose land it is */
    const zone = zoneAt(m.x, m.y);
    if (!w.seen[zone]) w.seen[zone] = true;
    w.fog.forEach((f, z) => { if (f > 0 && w.seen[z]) w.fog[z] = Math.max(0, f - dt * 2.2); });
    if (zone !== w.zone) { const o = w.owner[zone], r = o > 1 && o !== w.owner[w.zone] && w.rivals.find(q => q.id === o); w.zone = zone; if (r && r.friend) alertMsg(`Hello, ${r.clan}! Friends may cross this border.`, 2400); else if (r && r.mode !== 'flee' && !w.moon) alertMsg(`You smell ${r.clan}! You crossed their border.`, 2600); }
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
    const camp = zc(DEN); if (w.carry && Math.hypot(camp.x - m.x, camp.y - m.y) < 118) { w.stash += w.carry; w.rings.push({ x: camp.x, y: camp.y - 20, t: 0, text: '+' + w.carry + ' for the clan', big: true }); w.carry = 0; snd.drop(); checkGoals(); }

    /* herbs, and the medicine animal at camp */
    w.herbIn -= dt; if (w.herbIn < 0) { w.herbIn = 16; if (w.herbs.length < 4) addHerb(); }
    for (let k = w.herbs.length - 1; k >= 0; k--) if (dist(w.herbs[k], m) < 44 && w.herb < 3) { const h = w.herbs.splice(k, 1)[0]; w.herb++; snd.herb(); w.rings.push({ x: h.x, y: h.y, t: 0, text: 'Herb!' }); drawGoals(); }
    if (w.hp < 1 && Math.hypot(camp.x - m.x, camp.y - m.y) < 130) {
      if (w.herb) { w.herb--; w.hp = 1; snd.heal(); w.rings.push({ x: m.x, y: m.y - 40, t: 0, text: 'All better!', big: true }); alertMsg(`The medicine ${low(w.an)} used a healing herb. You feel great!`); drawGoals(); }
      else { w.hp = Math.min(1, w.hp + dt * .045); if (w.hp === 1) { snd.heal(); w.rings.push({ x: m.x, y: m.y - 40, t: 0, text: 'Rested!', big: true }); } if (Math.round(w.hp * 100) !== w.hpShown) drawGoals(); }
    }
    moonStep(dt); if (world !== w || modalOpen()) return;
    w.foodIn -= dt; if (w.foodIn < 0) { w.foodIn = 9; const theirs = w.owner.map((o, z) => o > 1 ? z : -1).filter(z => z >= 0); if (w.items.length < 9) addFood(theirs.length && Math.random() < .75 ? choice(theirs) : Math.floor(rand(0, COLS * ROWS))); }

    w.rivals.forEach(r => stepRival(r, dt, zone));
    if (world !== w || battle) return;
    if (w.chief && !w.moon) { const c = w.chief; c.face = m.x > c.x ? 1 : -1; if (c.wait > 0) c.wait -= dt; else if (dist(c, m) < 78) { c.wait = 3; askChief(); } }

    /* now and then a rival sneaks over to steal from you */
    if (!w.moon) w.sneakIn -= dt;
    if (w.sneakIn < 0) { w.sneakIn = rand(20, 30) - w.i; startSneak(); }
    w.rings = w.rings.filter(r => (r.t += dt) < 1);
    const v = view(), cx = aimX(m.x, v), cy = aimY(m.y, v); w.cam.x += (cx - w.cam.x) * Math.min(1, dt * 7); w.cam.y += (cy - w.cam.y) * Math.min(1, dt * 7);
    const ms = markState(), mb = $('mark-btn'), mt = ms.renew ? 'Renew' : 'Mark'; mb.classList.toggle('ready', ms.ok); if (mb.textContent !== mt) mb.textContent = mt;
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
      if (inHis && near < 520 && w.grace <= 0 && !r.friend && !w.moon) { r.mode = 'chase'; r.t = 0; r.mad = 0; r.bang = 1; r.wake = 1.1; Snd.call(r.an.id); alertMsg(`${r.clan} sees you! Run home, or get ready to battle!`, 2600); }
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
    const w = world, mine = w.owner.map((o, z) => o === 1 && z !== DEN ? z : -1).filter(z => z >= 0), rs = w.rivals.filter(r => r.mode === 'wander' && !r.friend);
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
  const BIG = ['tree', 'maple', 'acacia', 'palm', 'pine', 'snowpine', 'bamboo', 'kelp'];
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
    c.save(); c.translate(p.x + 84, p.y + 6); const n = Math.min(9, w.stash); Art.shade(c, 0, 1, 44, 14, .5); c.fillStyle = 'rgba(94,70,44,.6)'; c.beginPath(); c.ellipse(0, 0, 33, 9, 0, 0, 7); c.fill();
    c.font = '23px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; for (let i = 0; i < n; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, at = row === 0 ? i - 1.5 : row === 1 ? i - 5 : i - 7.5; c.fillText(w.an.steals.food[0], at * 14, -7 - row * 13); } c.restore();
    /* the medicine animal, with her herbs. When she is away at the Moonstone, the leader waits here */
    if (star) { c.save(); c.translate(p.x + 30, p.y + 52); Art.shade(c, 0, 0, 48, 9, .45); c.scale(.82, .82); Art.animal(c, w.an, { t: w.t + 9, crown: true }); c.restore(); label(c, 'Our leader', p.x + 30, p.y + 72, 17, '#fff', '#94651a'); }
    else { c.save(); c.translate(p.x - 104, p.y + 44); Art.shade(c, 0, 0, 34, 7, .45); c.scale(.56, .56); Art.animal(c, w.an, { t: w.t + 9 }); c.restore(); }
    c.font = '20px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText('🍀', p.x - 64, p.y + 40); if (w.herb) c.fillText('🍀', p.x - 52, p.y + 46);
    if (w.hp < .999) label(c, 'Medicine ' + low(w.an), p.x - 88, p.y + 62, 16, '#fff', '#3f8a3a');
    label(c, w.clan === 'your clan' ? 'Camp' : w.clan, p.x - 26, p.y - 122, 24, '#fff', MINE);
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
    w.owner.forEach((o, z) => { const p = zc(z); if (o && w.fog[z] < 1 && seen(p.x, p.y)) z === DEN ? L.push([p.y - 14, () => drawCamp(c)]) : L.push([p.y, () => { c.save(); if (z === STONES || z === ROCKZ) c.translate(-4, 62); drawFlag(c, z, o); drawScent(c, z, o); c.restore(); }]); });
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
    { const p = zc(STONES); if (w.fog[STONES] < 1 && seen(p.x, p.y)) { [[-80, -22, 1.05], [-30, -50, 1.25], [30, -50, 1.2], [82, -22, 1.05]].forEach((q, k) => L.push([p.y + q[1], () => { c.save(); c.translate(p.x + q[0], p.y + q[1]); Art.shade(c, 5, 1, 34, 9, .45); c.scale(q[2], q[2]); Art.deco(c, w.water ? 'coral' : 'stone', k); c.restore(); }])); tags.push(() => label(c, 'Meeting Stones', p.x, p.y - 8, 21, '#3a3842', 'rgba(255,255,255,.92)')); } }
    { const p = rockAt(); if (w.fog[ROCKZ] < 1 && seen(p.x, p.y)) { L.push([p.y, () => { c.save(); c.translate(p.x, p.y); Art.shade(c, 0, 1, 50, 12, .5); c.scale(1.15, 1.15); Art.deco(c, 'moonstone', 0); c.restore(); }]); tags.push(() => label(c, 'Moonstone', p.x, p.y + 24, 21, '#26356e', 'rgba(236,244,255,.94)')); } }
    w.rivals.forEach(r => { if (seen(r.x, r.y)) { L.push([r.y, () => {
      if (w.fog[zoneAt(r.x, r.y)] >= 1) return; put(c, r.an, r, .92, { t: w.t + r.id, walk: r.walk, hurt: r.mode === 'flee' });    }]); tags.push(() => { if (w.fog[zoneAt(r.x, r.y)] >= 1) return;
      label(c, r.friend ? r.clan + ' 💛' : r.clan, r.x, r.y + 19, 19, '#fff', RIVAL_COL[r.id]);
      if (r.mode === 'chase' || r.mode === 'sneak') label(c, '!', r.x, r.y - 122, 42, '#c93350', 'rgba(255,255,255,.92)');
      if (r.mode === 'steal') { c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.arc(r.x, r.y - 128, 17, 0, 7); c.stroke(); c.strokeStyle = '#c93350'; c.beginPath(); c.arc(r.x, r.y - 128, 17, -1.57, -1.57 + 6.28 * r.t / 8); c.stroke(); }
    }); } });
    if (w.chief && seen(w.chief.x, w.chief.y)) L.push([w.chief.y, () => put(c, w.chief.an, w.chief, 1.5, { t: w.t, crown: true })]);
    [[13, .62], [26, .62]].forEach((q, k) => { const p = w.trail[Math.min(q[0], w.trail.length - 1)]; if (p) L.push([p.y - .5, () => put(c, w.an, { x: p.x + (k ? -34 : 30) * (w.me.walk < .3 ? 1 : .4), y: p.y + (k ? 8 : -12), face: p.face }, q[1], { t: w.t + k + 3, walk: w.me.walk })]); if (p && k && w.moon && w.moon.star) tags.push(() => { const x = p.x - 34 * (w.me.walk < .3 ? 1 : .4), y = p.y + 8; emo('🍀', x, y - 78, 22); label(c, 'Medicine ' + low(w.an), x, y + 17, 16, '#fff', '#3f8a3a'); }); });
    L.push([w.me.y, () => { const hopY = w.leap ? Math.sin(Math.min(1, w.leap.t) * 3.14) * 46 : 0; c.save(); if (w.stalk && !w.leap) { c.translate(w.me.x, w.me.y); c.scale(1.05, .8); c.translate(-w.me.x, -w.me.y); } else if (hopY) c.translate(0, -hopY); put(c, w.an, w.me, 1.02, { t: w.t + 2, walk: w.me.walk, mouth: w.mark || w.leap ? .6 : 0 }); c.restore(); if (w.carry && !w.mark) { const top = w.me.y - (w.an.id === 'giraffe' ? 180 : 134), n = w.carry; c.fillStyle = 'rgba(255,255,255,.92)'; c.strokeStyle = Art.PENCIL; c.lineWidth = 2.2; c.beginPath(); c.ellipse(w.me.x, top, 13 + n * 10, 17, 0, 0, 7); c.fill(); c.stroke(); c.font = '21px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; for (let i = 0; i < n; i++) c.fillText(w.an.steals.food[0], w.me.x + (i - (n - 1) / 2) * 19, top + 1); } if (w.mark) { c.lineWidth = 9; c.strokeStyle = '#fff'; c.beginPath(); c.arc(w.me.x, w.me.y - 128, 17, 0, 7); c.stroke(); c.strokeStyle = MINE; c.beginPath(); c.arc(w.me.x, w.me.y - 128, 17, -1.57, -1.57 + 6.28 * w.mark.t); c.stroke(); } }]);
    L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    w.fog.forEach((f, z) => { if (f > 0) { const zx = z % COLS * ZW, zy = Math.floor(z / COLS) * ZH; if (zx + ZW + 60 > x0 && zx - 60 < x1 && zy + ZH + 60 > y0 && zy - 60 < y1) { c.globalAlpha = f; c.drawImage(fogSprite(), zx - 46, zy - 46); c.globalAlpha = 1; } } });
    if (w.night > .01) {   /* moonlight: dark blue everywhere, with a soft glow around you and the stones */
      c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = w.night; c.fillStyle = '#8c98da'; c.fillRect(x0 - 200, y0 - 200, x1 - x0 + 400, y1 - y0 + 400); c.globalCompositeOperation = 'source-over'; c.globalAlpha = w.night * .24; c.fillStyle = '#1d2878'; c.fillRect(x0 - 200, y0 - 200, x1 - x0 + 400, y1 - y0 + 400); c.globalAlpha = w.night; c.globalCompositeOperation = 'screen'; const sp = w.moon ? moonSpot() : zc(STONES);
      [[w.me.x, w.me.y - 40, 200, .13], [sp.x, sp.y - 50, 240, .4]].forEach(q => { const gr = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2]); gr.addColorStop(0, `rgba(255,238,170,${q[3]})`); gr.addColorStop(1, 'rgba(255,238,170,0)'); c.fillStyle = gr; c.fillRect(q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2); });
      c.globalCompositeOperation = 'source-over'; for (let i = 0; i < 16; i++) { const fx = x0 + ((i * 211 + Math.sin(w.t * .6 + i) * 60) % (x1 - x0)), fy = y0 + ((i * 137 + Math.cos(w.t * .5 + i * 2) * 50) % (y1 - y0)); c.globalAlpha = w.night * (.45 + .45 * Math.sin(w.t * 3 + i * 1.7)); c.fillStyle = '#fff3a0'; c.beginPath(); c.arc(fx, fy, 3.4, 0, 7); c.fill(); } c.restore();
    }
    tags.forEach(f => f());
    w.rings.forEach(r => { c.globalAlpha = 1 - r.t; if (r.big) { c.strokeStyle = MINE; c.lineWidth = 8; c.beginPath(); c.arc(r.x, r.y, 40 + r.t * 130, 0, 7); c.stroke(); } label(c, r.text, r.x, r.y - 50 - r.t * 46, r.big ? 40 : 32, '#fff', MINE); c.globalAlpha = 1; });
    c.restore();
    /* arrows on the edge of the screen for things you can't see */
    const point = (e, col, txt) => {
      const sx = (e.x - w.cam.x) * v.s + pw / 2, sy = (e.y - 40 - w.cam.y) * v.s + ph / 2; if (sx > 20 && sx < pw - 20 && sy > 20 && sy < ph - 20) return;
      const an = Math.atan2(sy - ph / 2, sx - pw / 2), x = clamp(sx, 46, pw - 46), y = clamp(sy, 190, ph - 210 < 200 ? ph - 60 : ph - 210); c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.stroke(); c.rotate(an); c.beginPath(); c.moveTo(25, -9); c.lineTo(38, 0); c.lineTo(25, 9); c.closePath(); c.fill(); c.stroke(); c.rotate(-an); c.font = '22px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(txt, 0, 1); c.restore();
    };
    if (w.chief) point(w.chief, '#c98a14', '👑'); if (w.moon) point(moonSpot(), '#2b3a80', w.moon.star === 'go' ? '⭐' : w.moon.star ? '🏕️' : '🌕'); w.rivals.forEach(r => { if (r.mode === 'sneak' || r.mode === 'steal') point(r, '#c93350', '!'); });
    if (Math.floor(w.t * 12) !== w.mt) { w.mt = Math.floor(w.t * 12); drawMini(); }
  }
  function drawMini() {
    const w = world, cv = $('mini-canvas'), c = cv.getContext('2d'), W = cv.width, H = cv.height, sx = W / WW, sy = H / WH; c.fillStyle = '#d9c79c'; c.fillRect(0, 0, W, H); if (!w.tiny) { w.tiny = document.createElement('canvas'); w.tiny.width = W; w.tiny.height = H; const q = w.tiny.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(w.ground, 0, 0, W, H); }
    w.owner.forEach((o, z) => { if (!w.seen[z]) return; const x = z % COLS * W / COLS, y = Math.floor(z / COLS) * H / ROWS; c.globalAlpha = 1; c.drawImage(w.tiny, x, y, W / COLS, H / ROWS, x, y, W / COLS + .5, H / ROWS + .5); if (!o) return; c.fillStyle = o === 1 ? MINE : RIVAL_COL[o]; c.globalAlpha = o === 1 && z !== DEN ? .22 + .43 * w.scent[z] : .62; c.fillRect(x + 1, y + 1, W / COLS - 2, H / ROWS - 2); }); c.globalAlpha = 1;
    const dot = (e, r, f) => { c.fillStyle = f; c.strokeStyle = Art.PENCIL; c.lineWidth = 2; c.beginPath(); c.arc(e.x * sx, e.y * sy, r, 0, 7); c.fill(); c.stroke(); };
    w.marks.forEach(k => { if (k.found) { c.fillStyle = '#ffd766'; c.strokeStyle = Art.PENCIL; c.lineWidth = 1.6; const x = k.x * sx, y = k.y * sy; c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x + 5, y + 4); c.lineTo(x - 5, y + 4); c.closePath(); c.fill(); c.stroke(); } });
    w.rivals.forEach(r => { const bad = r.mode === 'sneak' || r.mode === 'steal'; if (bad || w.seen[zoneAt(r.x, r.y)]) dot(r, bad ? 5 + Math.sin(w.t * 10) : 4, bad ? '#ffd766' : RIVAL_COL[r.id]); }); if (w.seen[ROCKZ]) dot(rockAt(), 4.5, '#cfe4ff'); if (w.chief) dot(w.chief, 6, '#ffd766'); dot(w.me, 5.5, '#fff');
  }
  /* the big fold-out map, like the one at the front of an adventure book */
  function openMapSheet() {
    if (!world || screen !== 'roam' || paused()) return; const w = world; snd.tap();
    modal(`<h2>The map of ${esc(w.clan)}</h2><canvas id="big-map"></canvas><p>${w.seen.filter(x => !x).length ? 'Walk into the fog to draw more of the map.' : 'You explored every piece of this place!'}</p><div class="row"><button class="oval go">Back to exploring</button></div>`, r => { $('modal-sheet').classList.add('wide'); on(r, '.go', closeModal); });
    const { c, w: W, h: H } = fit($('big-map')), zw = W / COLS, zh = H / ROWS, k = W / WW, small = W < 560; c.imageSmoothingQuality = 'high'; Art.parchment(c, W, H);
    /* land you have seen, painted onto old map paper with soft edges */
    { const lay = document.createElement('canvas'), d = c.getTransform().a; lay.width = W * d; lay.height = H * d; const q = lay.getContext('2d'); q.scale(d, d); q.filter = `blur(${zw * .055}px)`; w.owner.forEach((o, z) => { if (w.seen[z]) { q.fillStyle = '#000'; q.fillRect(z % COLS * zw - 1, Math.floor(z / COLS) * zh - 1, zw + 2, zh + 2); } }); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.drawImage(w.ground, 0, 0, W, H); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(222,190,132,.24)'; q.fillRect(0, 0, W, H); w.owner.forEach((o, z) => { if (o && w.seen[z]) { q.fillStyle = o === 1 ? MINE : RIVAL_COL[o]; q.globalAlpha = .2; q.fillRect(z % COLS * zw, Math.floor(z / COLS) * zh, zw, zh); } }); c.drawImage(lay, 0, 0, W, H); }
    w.owner.forEach((o, z) => { if (!w.seen[z]) label(c, '?', (z % COLS + .5) * zw, (Math.floor(z / COLS) + .5) * zh, small ? 20 : 30, 'rgba(112,82,46,.6)'); });
    w.decos.slice().sort((a, b) => a.y - b.y).forEach(d => { if (d.seed % 3 && w.seen[zoneAt(d.x, d.y - 1)]) { const q = small ? .32 : .5; c.save(); c.translate(d.x * k, d.y * k); Art.shade(c, 2, 0, 16 * q, 5 * q, .4); c.scale(q, q); Art.deco(c, d.kind, d.seed); c.restore(); } });
    if (w.seen[STONES]) [[-46, 0], [-16, -18], [18, -18], [48, 0]].forEach((q, i) => { const p = zc(STONES), z = small ? .34 : .56; c.save(); c.translate(p.x * k + q[0] * z, p.y * k + (q[1] - 8) * z); c.scale(z, z); Art.deco(c, w.water ? 'coral' : 'stone', i); c.restore(); });
    if (w.seen[ROCKZ]) { const p = rockAt(), z = small ? .34 : .55; c.save(); c.translate(p.x * k, p.y * k); c.scale(z, z); Art.deco(c, 'moonstone', 0); c.restore(); }
    c.lineWidth = small ? 2.4 : 3.4; c.setLineDash([9, 6]); c.lineCap = 'round';
    w.owner.forEach((o, z) => { if (!o || !w.seen[z]) return; const X = z % COLS, Y = Math.floor(z / COLS), x = X * zw + 2, y = Y * zh + 2, x2 = x + zw - 4, y2 = y + zh - 4; c.strokeStyle = o === 1 ? MINE : RIVAL_COL[o]; c.beginPath(); if (!X || w.owner[z - 1] !== o) { c.moveTo(x, y); c.lineTo(x, y2); } if (X === COLS - 1 || w.owner[z + 1] !== o) { c.moveTo(x2, y); c.lineTo(x2, y2); } if (!Y || w.owner[z - COLS] !== o) { c.moveTo(x, y); c.lineTo(x2, y); } if (Y === ROWS - 1 || w.owner[z + COLS] !== o) { c.moveTo(x, y2); c.lineTo(x2, y2); } c.stroke(); }); c.setLineDash([]);
    const fs = small ? 13 : 19;
    c.save(); c.translate(w.me.x * k, w.me.y * k + 6); const a = small ? .34 : .5; c.scale(w.me.face * a, a); Art.animal(c, w.an, { t: 1 }); c.restore();
    w.marks.forEach(q => { if (!q.found && !q.told) return; c.save(); c.translate(q.x * k, q.y * k); const s = (small ? .5 : .8) * (BIG.includes(q.kind) ? .8 : 1.3); c.scale(s, s); Art.deco(c, q.kind, q.seed); c.restore(); label(c, q.name, clamp(q.x * k, 62, W - 62), q.y * k + fs * .8, fs, '#3a3842', 'rgba(255,255,255,.9)'); });
    w.rivals.forEach(r => { const zs = w.owner.map((o, z) => o === r.id && w.seen[z] ? zc(z) : null).filter(Boolean); if (zs.length) label(c, r.clan, clamp(zs.reduce((a, p) => a + p.x, 0) / zs.length * k, 48, W - 48), zs.reduce((a, p) => a + p.y, 0) / zs.length * k - zh * .3, fs + 3, '#fff', RIVAL_COL[r.id]); });
    if (w.seen[STONES]) { const q = zc(STONES); label(c, 'Meeting Stones', q.x * k, q.y * k, fs, '#3a3842', 'rgba(255,255,255,.9)'); }
    if (w.seen[ROCKZ]) { const q = rockAt(); label(c, 'Moonstone', Math.min(q.x * k, W - 44), q.y * k + fs * .9, fs, '#26356e', 'rgba(236,244,255,.94)'); }
    /* a compass, like on a real map */
    { const R0 = small ? 15 : 27; c.save(); c.translate(W - R0 * 1.7, H - R0 * 1.8); c.strokeStyle = 'rgba(92,62,30,.85)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, R0 * .62, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); const L = i % 2 ? R0 * .62 : R0; c.fillStyle = '#5c3e1e'; c.beginPath(); c.moveTo(0, -L); c.lineTo(R0 * .14, 0); c.lineTo(0, 0); c.fill(); c.fillStyle = '#f3e6c4'; c.beginPath(); c.moveTo(0, -L); c.lineTo(-R0 * .14, 0); c.lineTo(0, 0); c.fill(); c.restore(); } label(c, 'N', 0, -R0 * 1.22, R0 * .56, '#5c3e1e'); c.restore(); }
    { const v = c.createRadialGradient(W / 2, H / 2, H * .5, W / 2, H / 2, W * .66); v.addColorStop(0, 'rgba(92,58,22,0)'); v.addColorStop(1, 'rgba(92,58,22,.34)'); c.fillStyle = v; c.fillRect(0, 0, W, H); }
    const p = zc(DEN); label(c, 'Camp', p.x * k, p.y * k - zh * .3, fs + 3, '#fff', MINE);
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
  function startBattle(r, defending, chief) {
    keys.clear(); finger = fingerEv = null; world.mark = null;
    const b = Battle.create(world.an, r.an, world.i + 1, !!chief, null, world.hp); world.stalk = false; world.leap = null; $('stalk-btn').classList.remove('on');
    if (chief && world.brave) b.foe.hp = Math.round(b.foe.hp * .85);      // the Star Ancestors' advice helps
    battle = { b, r, chief: !!chief, defending, busy: false, t: 0, fx: [], me: { dx: 0, hurt: 0, mouth: 0 }, foe: { dx: 0, hurt: 0, mouth: 0 }, shown: { me: b.me.hp, foe: b.foe.hp }, decos: [-.44, -.3, .28, .45].map((x, k) => ({ x, kind: world.place.deco[k], seed: k })) };
    show('battle'); Snd.call(r.an.id); $('battle-log').textContent = chief ? `The leader wants to battle ${world.clan}!` : defending ? `You caught ${r.clan} on your land!` : `${r.clan} wants you off their land!`; drawBattleUI();
  }
  function drawBattleUI() {
    const B = battle, b = B.b, me = b.me, foe = b.foe;
    const bar = (f, hp, title, st) => { const p = 100 * hp / f.max; return `<b>${title}</b><div class="bar" role="meter" aria-label="Health" aria-valuemin="0" aria-valuemax="${f.max}" aria-valuenow="${hp}"><i class="${p < 26 ? 'low' : p < 55 ? 'mid' : ''}" style="width:${p}%"></i></div><div class="st">${st}</div>`; };
    const st = (f, foeSide) => [f.wobbly && 'Wobbly! Hit it now!', f.shaky && 'Shaky', f.held && 'Can\'t use big moves', f.guard && 'Shield up'].filter(Boolean).join(', ') || `${Math.ceil(f.hp)} health`;
    const upd = (id, f, hp, title, s) => { const e = $(id), i = e.querySelector('i'); if (!i || e.dataset.t !== title) { e.innerHTML = bar(f, hp, title, s); e.dataset.t = title; return; } const p = 100 * hp / f.max; i.style.width = p + '%'; i.className = p < 26 ? 'low' : p < 55 ? 'mid' : ''; e.querySelector('.bar').setAttribute('aria-valuenow', hp); e.querySelector('.st').textContent = s; };
    upd('hp-me', me, B.shown.me, 'Your ' + me.an.name, st(me)); upd('hp-foe', foe, B.shown.foe, (B.chief ? 'Leader ' : '') + foe.an.name, st(foe));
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
    const you = 'Your ' + low(b.me.an), it = 'The ' + low(b.foe.an), log = t => { $('battle-log').textContent = t; };
    for (const e of ev) {
      if (battle !== B) return;
      const mine = e.side === 'me', who = mine ? you : it, A = mine ? B.me : B.foe, D = mine ? B.foe : B.me, dk = mine ? 'foe' : 'me';
      if (e.type === 'ready') { log(`${you} gets ready to dodge…`); A.duck = B.t; await wait(420); }
      else if (e.type === 'hit') {
        const team = e.move.kind === 'team'; log(team ? `Your ${section(world.sec).group} jumps in together!` : `${who} uses ${e.move.name}!`); A.act = { t: B.t, kind: e.move.kind }; if (e.move.kind === 'scare' || team) Snd.call((mine ? b.me : b.foe).an.id, .8); await wait(330); if (battle !== B) return;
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

  function backToWorld() { battle = null; world.grace = 3; show('roam'); checkGoals(); if (world.hp < .6) setTimeout(() => { if (world && !battle && screen === 'roam') alertMsg(`You are hurt. Rest at camp, or bring a healing herb 🍀 to the medicine ${low(world.an)}.`, 5000); }, 5200); }
  function won(B) {
    world.hp = Math.max(.25, B.b.me.hp / B.b.me.max);
    snd.win(); const w = world, r = B.r, an = w.an, f = an.steals.food; B.busy = false;
    if (B.chief) return winLevel();
    w.wins++; r.mode = 'flee'; r.t = 0; r.goal = homePoint(r); r.bang = 0;
    const theirs = w.owner.map((o, z) => o === r.id ? z : -1).filter(z => z >= 0), here = zoneAt(w.me.x, w.me.y);
    const target = theirs.includes(here) && next2(here).some(n => w.owner[n] === 1) ? here : theirs.filter(z => next2(z).some(n => w.owner[n] === 1)).sort((a, b) => dist(zc(a), w.me) - dist(zc(b), w.me))[0];
    const n = an.steals.land ? 2 : 3, food = () => { w.stash += n; closeModal(); snd.get(); backToWorld(); alertMsg(`You took ${n} ${f[0]}! ${r.clan} ran away. Hurry, you can mark their land now!`, 5000); };
    modal(`<h2>You win!</h2><canvas data-an="${an.id}"></canvas><p>${r.clan} runs away. What will your ${section(w.sec).group} ${B.defending ? 'take back' : 'steal'}?</p><div class="row"><button class="oval go f">${n} ${f[1]} ${f[0]}</button>${an.steals.land && target != null ? '<button class="oval go l">A piece of land</button>' : ''}</div>`, m => {
      on(m, '.f', food); on(m, '.l', () => { w.owner[target] = 1; w.scent[target] = 1; w.seen[target] = true; closeModal(); snd.mark(); const c = zc(target); backToWorld(); w.rings.push({ x: c.x, y: c.y, t: 0, text: 'Yours!', big: true }); alertMsg(`You took a piece of ${r.clan}'s land!`); checkGone(r.id); });
    });
  }
  function lost(B) {
    snd.lose(); const w = world, r = B.r; B.busy = false; let msg = 'The leader is still here. Rest a little, then try again!';
    if (!B.chief) { const mine = w.owner.map((o, z) => o === 1 && z !== DEN ? z : -1).filter(z => z >= 0).sort((a, b) => dist(zc(a), zc(r.home)) - dist(zc(b), zc(r.home))); if (w.carry) { msg = `The ${low(r.an)} took the ${w.an.steals.food[0]} you were carrying!`; w.carry = 0; } else msg = takeFromMe(r, mine.length ? mine[0] : DEN); r.mode = 'wander'; r.goal = homePoint(r); }
    w.hp = 1; alertMsg('');
    modal(`<h2>The ${low(r.an)} wins this one</h2><canvas data-an="${w.an.id}" data-hurt="1"></canvas><p>${msg}</p><p>The medicine ${low(w.an)} takes care of you, and you feel strong again.</p><p>Tip: when it gets ready for a big move, press Dodge. Then it is wobbly and your next hit is super strong.</p><div class="row"><button class="oval go">Back to camp</button></div>`, m => {
      on(m, '.go', () => { closeModal(); const d = zc(DEN); w.me.x = d.x + 20; w.me.y = d.y + 72; w.zone = DEN; w.trail = []; w.cam.x = d.x; w.cam.y = d.y; if (w.chief) w.chief.wait = 1; backToWorld(); });
    });
  }
  function winLevel() {
    const w = world, sec = w.sec, i = w.i, s = section(sec), first = doneIn(sec) < i + 1; if (first) S.done[sec] = i + 1; save();
    const nxt = PLACES[sec][i + 1], up = first && rankAt(i + 1) !== rankAt(i); if (up) setTimeout(snd.rank, 900);
    modal(`<h2>${w.place.name} is yours!</h2><canvas data-an="${w.an.id}" data-crown="1"></canvas><p>${nxt ? `${esc(w.clan)} beat the leader. Next stop: ${nxt.name}.` : `You won all 6 places! ${esc(w.clan)} rules the whole mountain. Try another section!`}</p>${up ? `<p class="rank">${esc(S.name || 'You')}, you are now ${a_an(rankAt(i + 1))} of ${esc(w.clan)}!</p>` : ''}<div class="row"><button class="oval go">${nxt ? 'Back to the mountain' : 'All the sections'}</button><button class="oval bk">Things about ${low(w.an)}s</button></div>`.replace(/Things about [^<]*/, 'Read about ' + low(w.an)), m => {
      const out = () => { closeModal(); battle = null; world = null; }; on(m, '.go', () => { out(); nxt ? openMap(sec) : openHome(); }); on(m, '.bk', () => { const id = w.an.id; out(); openBook(id); });
    });
  }

  const cvB = $('battle-canvas');
  function drawBattle() {
    const B = battle, w = world, { c, w: W, h: H } = fit(cvB), p = w.place, b = B.b, now = B.t, panel = $('battle-panel').offsetHeight, floor = Math.max(H * .42, H - panel - 12), hud = $('battle-hud').getBoundingClientRect().bottom + 6;
    const hz = Math.round(hud + (floor - hud) * .5), d = c.getTransform().a, key = [W, H, hz].join();
    if (B.backKey !== key) { B.backKey = key; const q = B.back = document.createElement('canvas'); q.width = Math.round(W * d); q.height = Math.round(H * d); const g = q.getContext('2d'); g.scale(d, d); Art.view(g, W, H, hz, p, Art.terrain(p, w.water)); }
    c.drawImage(B.back, 0, 0, W, H);
    const sc = clamp(Math.min(W / 430, (floor - hud) / 126), .75, 2.5);
    B.decos.forEach(d => { c.save(); c.translate(W / 2 + d.x * W, hz + 26 + (d.seed % 2) * 12); Art.shade(c, 4 * sc, 1, 24 * sc, 6 * sc, .4); c.scale(sc * .8, sc * .8); Art.deco(c, d.kind, d.seed); c.restore(); });
    const gap = Math.min(W * .25, sc * 122), X = { me: W / 2 - gap, foe: W / 2 + gap }, S1 = { me: sc, foe: sc * (B.chief ? 1.16 : .94) };
    const pos = {};
    ['foe', 'me'].forEach(k => {
      const F = B[k], dir = k === 'me' ? 1 : -1, f = b[k]; let dx = 0, dy = 0, rot = 0, mouth = 0, al = 1;
      if (F.act) { const q = (now - F.act.t) / .72; if (q < 1) { const go = Math.sin(Math.PI * clamp(q, 0, 1)), kd = F.act.kind; if (kd === 'scare') { dy = -go * 6; mouth = 1; } else if (kd !== 'heal') { dx = dir * go * gap * (kd === 'quick' ? .95 : 1.1); if (kd === 'leap' || kd === 'team') dy = -go * 62 * sc * .6; mouth = kd === 'strong' || kd === 'grab' ? 1 : .4; } } }
      if (F.duck) { const q = (now - F.duck) / .6; if (q < 1) { dx -= dir * Math.sin(Math.PI * q) * 58 * sc * .6; dy -= Math.sin(Math.PI * q) * 26; } }
      const hurt = F.hurt && now - F.hurt < .45; if (hurt) dx += Math.sin(now * 60) * 5; if (f.wobbly) rot = Math.sin(now * 6) * .07; if (B.over != null && ((k === 'me') !== B.over)) { rot = -.1; al = .9; }
      pos[k] = { x: X[k] + dx, y: floor + dy };
      if (k === 'me' && F.act && F.act.kind === 'team' && now - F.act.t < .8) [-52, -96].forEach((o, i) => { c.save(); c.translate(X.me + o * sc * .6 + dx * .92, floor + dy * .8 + (i ? 9 : -11)); c.scale(sc * .62, sc * .62); Art.animal(c, b.me.an, { t: now + i, walk: 1, mouth: .5 }); c.restore(); });
      c.save(); c.globalAlpha = al; Art.shade(c, X[k] + dx, floor + 2, 66 * S1[k], 11 * S1[k], .5); c.translate(pos[k].x, pos[k].y); c.rotate(rot * dir); c.scale(dir * S1[k], S1[k]); Art.animal(c, f.an, { t: now + 2, walk: F.act && now - F.act.t < .7 ? 1 : 0, mouth, hurt: hurt || (B.over != null && (k === 'me') !== B.over), crown: k === 'foe' && B.chief }); c.restore();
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
    e.innerHTML = `<h1>Things about the ${a.name}</h1><div class="pages">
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
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.AW = { get world() { return world; }, get battle() { return battle; }, get S() { return S; }, get puzzle() { return puzzle; }, startLevel, openMap, openBook, checkGoals };   // for testing at home only
})();
