/* Builds data/words.js, data/boards.js and data/dict.js from the lists in this folder.
   Run from anywhere: node family/tools/build.js
   It stops with a message if a word has the wrong length, a Pokemon has the wrong
   type, or a board cannot be made. Every Word Trails board is checked: all 48 letters
   are used once, the golden word touches two opposite sides, and each word can be
   traced in only one place. */
'use strict';
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'data');
const E = require('./words-everyday.js'), S = require('./words-science.js'), T = require('./themes.js');
const DICT = JSON.parse(fs.readFileSync(path.join(__dirname, 'dictionary.json'), 'utf8')); // {len: "word word"}

/* ---- Pokemon facts come from the Pokemon Quest data ---- */
global.window = {};
const PQ = path.join(__dirname, '..', '..', 'pokemon-quest');
['pokedex', 'dex-more-1', 'dex-more-2', 'dex-more-3', 'dex-alolan', 'dex-all'].forEach(f => require(path.join(PQ, f + '.js')));
const DEX = window.DEX, byName = {};
DEX.POKEMON.forEach(p => { const k = p.name.toUpperCase(); if (/^[A-Z]+$/.test(k) && !byName[k]) byName[k] = p; });
const REGION = Object.fromEntries(DEX.REGIONS.map(r => [r.id, r.name]));
const pokeClue = n => {
  const p = byName[n]; if (!p) throw Error('Not a Pokemon: ' + n);
  const fam = DEX.CHAINS.map(c => c.ids).find(ids => ids.includes(p.id));
  const mates = (fam || []).filter(i => i !== p.id).map(i => DEX.byId[i]).filter(Boolean).map(q => q.name);
  const near = mates.length && !mates.some(m => m.toUpperCase().includes(n)) ? ` Same family as ${mates[0]}.` : '';
  return `${p.types.join(' and ')} type, number ${p.dex}, from ${REGION[p.region]}.${near}`;
};

/* ---- repeatable random numbers, so a rebuild gives the same boards ---- */
let seed = 1;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const die = m => { console.error('STOP: ' + m); process.exit(1); };

/* ---- Word Guess lists ---- */
const parse = (txt, min, max) => txt.trim().split('\n').map(l => {
  const i = l.indexOf(':'), w = l.slice(0, i).trim(), c = l.slice(i + 1).trim();
  if (!/^[A-Z]+$/.test(w) || w.length < min || w.length > max) die('Bad word length: ' + l);
  if (new RegExp('\\b' + w + '\\b', 'i').test(c)) die('The clue gives away the word: ' + l);
  return [w, c];
});
/* daily = one per day, in order. bonus = extras and races. team = solved together. */
const split = (list, d, b) => { const n = list.length, x = Math.round(n * d), y = Math.round(n * (d + b)); return { daily: list.slice(0, x), bonus: list.slice(x, y), team: list.slice(y) }; };
seed = 2027;
const iris = split(shuffle(parse(E.iris, 5, 5)), .6, .4), george = split(shuffle(parse(E.george, 5, 5)), .6, .4);
const ev = { remote: 'Remote Sensing', solar: 'Solar System', circuit: 'Circuit Lab' };
const sciBy = Object.keys(ev).map(k => shuffle(parse(S[k], 4, 8)).map(x => [...x, ev[k]]));
const sciAll = []; for (let i = 0; i < Math.max(...sciBy.map(a => a.length)); i++) sciBy.forEach(a => a[i] && sciAll.push(a[i])); // take turns between events
const sci = split(sciAll, .5, .3);
const five = shuffle(Object.keys(byName).filter(n => n.length === 5)).map(n => [n, pokeClue(n)]);
const six = shuffle([...new Set(E.pokeSix)]).map(n => [n, pokeClue(n)]);
const teamPoke = six.slice(0, 22), mash = [];
sci.team.slice(0, 22).forEach((s, i) => mash.push([s[0], s[1], s[2]], [...teamPoke[i], 'Pokémon']));
const WORDS = {
  'iris.every': { daily: iris.daily, bonus: iris.bonus },
  'iris.poke': { daily: five.slice(0, 38), bonus: [...five.slice(38), ...six.slice(22)] },
  'george.every': { daily: george.daily, bonus: george.bonus },
  'george.sci': { daily: sci.daily, bonus: sci.bonus },
  'team.every': { daily: shuffle(parse(E.team, 5, 5)).slice(0, 38), bonus: [] },
  'team.mash': { daily: mash.slice(0, 30), bonus: mash.slice(30) }
};
{ const all = parse(E.team, 5, 5).map(x => x[0]); const d = new Set(WORDS['team.every'].daily.map(x => x[0])); WORDS['team.every'].bonus = parse(E.team, 5, 5).filter(x => !d.has(x[0])); if (new Set(all).size !== all.length) die('Repeated team word'); }

/* ---- Word Trails boards: 6 across, 8 down ---- */
const LIMIT = 6000, W = 6, H = 8, N = 48;
const NB = Array.from({ length: N }, (_, i) => { const r = Math.floor(i / W), c = i % W, o = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if ((x || y) && r + y >= 0 && r + y < H && c + x >= 0 && c + x < W) o.push((r + y) * W + c + x); return o; });
const crosses = (used, a, b) => { // two diagonal steps may not cross each other
  const d = b - a; if (Math.abs(d) === 1 || Math.abs(d) === W) return false;
  const ra = Math.floor(a / W), ca = a % W, rb = Math.floor(b / W), cb = b % W;
  return used.has(Math.min(ra * W + cb, rb * W + ca) + '-' + Math.max(ra * W + cb, rb * W + ca));
};
const key = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
const regionsOk = (occ, lens) => { // every empty patch must be fillable by some of the remaining lengths
  const seen = new Uint8Array(N);
  const sums = new Set([0]); lens.forEach(l => [...sums].forEach(s => sums.add(s + l)));
  for (let i = 0; i < N; i++) if (!occ[i] && !seen[i]) { let n = 0; const st = [i]; seen[i] = 1; while (st.length) { const k = st.pop(); n++; for (const m of NB[k]) if (!occ[m] && !seen[m]) { seen[m] = 1; st.push(m); } } if (!sums.has(n)) return false; }
  return true;
};
function layout(gold, words) {
  let steps = 0, i0 = false; // i0: the golden word is down, now filling in
  const occ = new Uint8Array(N), edges = new Set(), paths = [];
  const order = words.slice().sort((a, b) => b.length - a.length);
  function walk(len, p, done, ok) { // extend path p to len cells
    if (++steps > LIMIT) return false;
    if (p.length === len) return ok(p) && done(p);
    const a = p[p.length - 1];
    const opts = shuffle(NB[a].filter(m => !occ[m] && !crosses(edges, a, m)));
    if (i0) opts.sort((x, y) => NB[x].filter(m => !occ[m]).length - NB[y].filter(m => !occ[m]).length); // hug the edges, leave no holes
    for (const m of opts) { occ[m] = 1; edges.add(key(a, m)); p.push(m); if (walk(len, p, done, ok)) return true; p.pop(); edges.delete(key(a, m)); occ[m] = 0; }
    return false;
  }
  function place(i) {
    if (i === order.length) return true;
    const rest = order.slice(i).map(w => w.length); if (!regionsOk(occ, rest)) return false;
    let best = -1, bn = 99; // start at the most boxed-in empty cell
    for (let k = 0; k < N; k++) if (!occ[k]) { const f = NB[k].filter(m => !occ[m]).length + rnd() * .5; if (f < bn) { bn = f; best = k; } }
    const tried = new Set();
    for (let j = i; j < order.length; j++) {
      if (tried.has(order[j].length)) continue; tried.add(order[j].length);
      [order[i], order[j]] = [order[j], order[i]];
      occ[best] = 1;
      if (walk(order[i].length, [best], p => { paths[i] = p.slice(); return place(i + 1); }, () => true)) return true;
      occ[best] = 0;
      [order[i], order[j]] = [order[j], order[i]];
      if (steps > LIMIT) return false;
    }
    return false;
  }
  const L = gold.length, across = rnd() < .5 && L <= 12 || L < 8;
  const starts = shuffle(across ? Array.from({ length: H }, (_, r) => r * W) : Array.from({ length: W }, (_, c) => c));
  const atEnd = k => across ? k % W === W - 1 : k >= N - W;
  for (const s of starts.slice(0, 3)) {
    occ[s] = 1;
    let goldPath = null;
    if (walk(L, [s], p => { goldPath = p.slice(); i0 = true; const r = place(0); i0 = false; return r; }, p => atEnd(p[p.length - 1]))) {
      let last = null; // same shapes, many ways to write the words in: try until nothing can be read twice
      for (let t = 0; t < 60; t++) {
        const g = Array(N), put = (w, p) => { if (rnd() < .5) p = p.slice().reverse(); p.forEach((k, i) => g[k] = w[i]); return p; };
        const mix = shuffle(order), slot = order.map(w => mix.splice(mix.findIndex(x => x.length === w.length), 1)[0]);
        const out = [[gold, put(gold, goldPath)], ...slot.map((w, i) => [w, put(w, paths[i])])];
        last = { g: g.join(''), w: out }; if (!check(last)) return last;
      }
      return last;
    }
    occ.fill(0); edges.clear();
  }
  return null;
}
function traces(g, w) { // all different sets of cells that spell w
  const sets = new Set();
  const go = (k, i, p) => { if (g[k] !== w[i] || p.includes(k)) return; p.push(k); if (i === w.length - 1) sets.add(p.slice().sort((a, b) => a - b).join()); else NB[k].forEach(m => go(m, i + 1, p)); p.pop(); };
  for (let k = 0; k < N; k++) go(k, 0, []);
  return sets;
}
function check(b) {
  if (b.g.length !== N || /[^A-Z]/.test(b.g)) return 'letters missing';
  const used = new Set(b.w.flatMap(x => x[1])); if (used.size !== N || b.w.reduce((n, x) => n + x[1].length, 0) !== N) return 'cells overlap';
  for (const [w, p] of b.w) {
    if (p.map(k => b.g[k]).join('') !== w) return 'path does not spell ' + w;
    for (let i = 1; i < p.length; i++) if (!NB[p[i - 1]].includes(p[i])) return 'broken path ' + w;
    if (traces(b.g, w).size !== 1) return 'two ways to spell ' + w;
  }
  const c = b.w[0][1], col = c.map(k => k % W), row = c.map(k => Math.floor(k / W));
  if (!(col.includes(0) && col.includes(W - 1)) && !(row.includes(0) && row.includes(H - 1))) return 'golden word does not span';
  return '';
}
function pick(pool, total, avoid, need) { // words adding up to total, preferring ones not in avoid
  let best = null, bs = -1;
  for (let t = 0; t < 600; t++) {
    let sum = 0; const ws = [];
    for (const w of shuffle(pool)) if (sum + w.length <= total) { ws.push(w); sum += w.length; }
    if (sum !== total || ws.length < 4 || ws.length > 8) continue;
    if (need && !need(ws)) continue;
    const s = ws.filter(w => !avoid.has(w)).length / ws.length + rnd() * .15; if (s > bs) { bs = s; best = ws; }
  }
  return best;
}
const failed = [];
function boards(title, gold, pool, extra, need) {
  const out = []; let avoid = new Set();
  for (let v = 0; v < 2; v++) {
    let b = null; const why = {};
    for (let t = 0; t < 3000 && !b; t++) {
      const ws = pick(pool, N - gold.length, t < 2000 ? avoid : new Set(), need);
      if (!ws) { failed.push(`${title}: no words add up to ${N - gold.length} letters`); return [{ t: title, g: '', w: [] }, { t: title, g: '', w: [] }]; }
      const x = layout(gold, ws), e = x ? check(x) : 'no fit'; if (!e) b = x; else why[e] = (why[e] || 0) + 1;
    }
    if (!b) { failed.push(title + ' ' + JSON.stringify(why)); return [{ t: title, g: '', w: [] }, { t: title, g: '', w: [] }]; }
    const flat = { t: title, g: b.g, w: b.w.map(([w, p]) => [w, p]), ...extra };
    if (out[0] && out[0].w.slice(1).map(x => x[0]).sort().join() === b.w.slice(1).map(x => x[0]).sort().join()) flat.same = 1;
    out.push(flat); avoid = new Set(b.w.map(x => x[0]));
  }
  return out;
}
const lines = t => t.trim().split('\n').map(l => l.split('|').map(s => s.trim()));
const okWords = (title, gold, ws) => {
  if (!/^[A-Z]{6,14}$/.test(gold)) die(`"${title}": golden word must be 6 to 14 letters`);
  ws.forEach(w => { if (!/^[A-Z]{3,11}$/.test(w)) die(`"${title}": bad word ${w}`); });
  if (new Set(ws).size !== ws.length) die(`"${title}": repeated word`);
  return ws.filter(w => w.length >= 4);
};
const BOARDS = {};
const arrange = (name, sets, dailyShare) => { // both boards of a theme stay in one pile, far apart
  const s = shuffle(sets), n = Math.round(s.length * dailyShare), lay = a => [...a.map(x => x[0]), ...a.map(x => x[1])];
  BOARDS[name] = { daily: lay(s.slice(0, n)), bonus: lay(s.slice(n)) };
};
seed = 48; const t0 = Date.now();
['iris', 'george'].forEach(k => arrange(k + '.every', lines(T[k]).map(([t, g, w]) => boards(t, g, okWords(t, g, w.split(/\s+/)))), .6));
arrange('iris.poke', lines(T.poke).map(([t, g, w]) => {
  let ws = w.split(/\s+/); const type = ws[0][0] === '@' ? ws.shift().slice(1) : null;
  if (type) ws.forEach(n => { if (!byName[n] || !byName[n].types.includes(type)) die(`${n} is not a ${type} type`); });
  return boards(t, g, okWords(t, g, ws));
}), .6);
const EV = { RS: 'Remote Sensing', SS: 'Solar System', CL: 'Circuit Lab' };
{ const by = { RS: [], SS: [], CL: [] };
  lines(T.sci).forEach(([e, t, g, w, f]) => by[e].push(boards(t, g, okWords(t, g, w.split(/\s+/)), { e: EV[e], f })));
  const d = [], b = []; Object.keys(by).forEach(k => by[k] = shuffle(by[k]));
  for (let i = 0; i < 12; i++) ['RS', 'SS', 'CL'].forEach(k => (i < 7 ? d : b).push(by[k][i]));
  const lay = a => [...a.map(x => x[0]), ...a.map(x => x[1])]; BOARDS['george.sci'] = { daily: lay(d), bonus: lay(b) }; }
arrange('team.mash', lines(T.mash).map(([t, g, w]) => {
  const [p, s] = w.split('/').map(x => x.trim().split(/\s+/)); p.forEach(n => { if (!byName[n]) die('Not a Pokemon: ' + n); });
  const bs = boards(t, g, okWords(t, g, [...p, ...s]), {}, ws => { const k = ws.filter(x => p.includes(x)).length; return k >= 2 && ws.length - k >= 2; });
  bs.forEach(b => b.p = b.w.slice(1).map(x => x[0]).filter(x => p.includes(x)).length); return bs;
}), .65);

if (failed.length) die('Could not lay out:\n' + failed.join('\n'));

/* ---- words accepted as guesses ---- */
const extra = {}; const add = w => (extra[w.length] = extra[w.length] || new Set()).add(w);
Object.keys(byName).filter(n => n.length >= 5 && n.length <= 6).forEach(add);
[S.remote, S.solar, S.circuit].forEach(t => parse(t, 4, 8).forEach(x => add(x[0]))); [E.iris, E.george, E.team].forEach(t => parse(t, 5, 5).forEach(x => add(x[0])));
const dict = {}; for (const l in DICT) { const s = new Set(DICT[l].split(' ')); (extra[l] || []).forEach(w => s.add(w)); dict[l] = [...s].sort().join('').toLowerCase(); }

const note = '/* GENERATED by tools/build.js. Do not edit by hand. */\n';
fs.writeFileSync(path.join(OUT, 'words.js'), note + 'window.FG_WORDS=' + JSON.stringify(WORDS) + ';\n');
fs.writeFileSync(path.join(OUT, 'boards.js'), note + 'window.FG_BOARDS=' + JSON.stringify(BOARDS) + ';\n');
fs.writeFileSync(path.join(OUT, 'dict.js'), note + '/* English words from SCOWL (see DICTIONARY-LICENSE.txt), plus Pokemon and science words. */\nwindow.FG_DICT=' + JSON.stringify(dict) + ';\n');
for (const k in WORDS) console.log('guess ', k, 'daily', WORDS[k].daily.length, 'bonus', WORDS[k].bonus.length);
for (const k in BOARDS) { const a = [...BOARDS[k].daily, ...BOARDS[k].bonus]; a.forEach(b => { const e = check(b); if (e) die(e); }); console.log('trails', k, 'daily', BOARDS[k].daily.length, 'bonus', BOARDS[k].bonus.length, 'same words twice:', a.filter(b => b.same).length); }
console.log('done in', ((Date.now() - t0) / 1000).toFixed(1), 's');
