/* Animal World art: real nature style.
   The animals and plants are small painted pictures in art/, baked by tools/bake.py (sprites.js says where each one sits).
   This file shows them, and paints the ground, skies and mist. Feet are at 0,0 and every animal looks to the right. */
(function () {
  'use strict';
  const PENCIL = '#4a3c33', TAU = Math.PI * 2, SP = window.SPRITES, V = '?v=n1', store = {}, swims = ['whiteshark', 'hammerhead', 'orca', 'dolphin', 'octopus', 'seaturtle'];
  const HEAD = { lynx: [51, -99], wolf: [61, -99], redfox: [49, -80], fennec: [43, -68], arcticfox: [47, -73], husky: [57, -95], housecat: [43, -77], hornedowl: [14, -99] }, SIZE = { housecat: .98, fennec: .95, pygmyhippo: .9, kookaburra: .86, meerkat: .94 };
  const kOf = id => SIZE[id] || SP.a[id].k;
  /* the same animal in another coat (1 to 5), or 'dark' for the shadows of the Dark Forest. The picture is painted over once and kept */
  const COATS = { 1: ['multiply', '#f4cf9c'], 2: ['multiply', '#bccadf'], 3: ['multiply', '#98827a'], 4: ['screen', '#4c4438'], 5: ['multiply', '#eaa983'], dark: ['multiply', '#57487e'], star: ['screen', '#6f8fe0'] }, dyed = {};
  function dye(name, coat) {
    const p = pic(name); if (!coat || !COATS[coat] || !p.ok) return p.img; const key = name + coat; if (dyed[key]) return dyed[key];
    const old = Object.keys(dyed); if (old.length > 44) delete dyed[old[0]];
    const g = dyed[key] = document.createElement('canvas'), q = g.getContext('2d'); g.width = p.img.naturalWidth; g.height = p.img.naturalHeight; q.drawImage(p.img, 0, 0); q.globalCompositeOperation = COATS[coat][0]; q.fillStyle = COATS[coat][1]; q.fillRect(0, 0, g.width, g.height);
    if (coat === 'dark') { q.globalCompositeOperation = 'screen'; q.fillStyle = '#0d061c'; q.fillRect(0, 0, g.width, g.height); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#a89ac4'; q.fillRect(0, 0, g.width, g.height); } q.globalCompositeOperation = 'destination-in'; q.drawImage(p.img, 0, 0); return g;
  }
  /* dark smoke around a shadow */
  function smoke(c, t, k) { c.save(); c.scale(k, k); for (let i = 0; i < 9; i++) { const q = (t * .22 + i * .137) % 1, x = Math.sin(i * 2.4 + t * .5) * 58, y = 4 - q * 92, R = 20 + q * 22, a = Math.sin(q * 3.14) * .42, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(34,18,62,${a})`); g.addColorStop(1, 'rgba(34,18,62,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); } c.restore(); }

  function pic(name) {
    let p = store[name]; if (p) return p;
    p = store[name] = { ok: false, img: new Image(), wait: [] };
    p.img.onload = () => { const go = () => { p.ok = true; p.wait.splice(0).forEach(f => f()); }; p.img.decode ? p.img.decode().then(go, go) : go(); };
    p.img.onerror = () => { p.wait.splice(0).forEach(f => f()); if (!p.again) { p.again = true; setTimeout(() => { p.img.src = 'art/' + name + '.webp' + V + 'r'; }, 1500); } };
    p.img.decoding = 'async'; p.img.src = 'art/' + name + '.webp' + V; return p;
  }
  const ready = names => Promise.all(names.map(n => { const p = pic(n); return p.ok ? 0 : new Promise(r => p.wait.push(r)); }));
  const load = (ids, kinds) => ready([].concat(...(ids || []).map(i => [i, i + '-walk']), (kinds || []).map(k => 'scene-' + k)));
  const frame = (c, m, img, i) => c.drawImage(img, i * m.w, 0, m.w, m.h, m.x, m.y, m.w / m.S, m.h / m.S);

  function crown(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k); const g = c.createLinearGradient(-11, 0, 11, 0); g.addColorStop(0, '#fbe08a'); g.addColorStop(.45, '#dfaa35'); g.addColorStop(1, '#94651a');
    c.beginPath(); c.moveTo(-12, 3); c.lineTo(-14, -13); c.lineTo(-6.4, -5); c.lineTo(0, -17); c.lineTo(6.4, -5); c.lineTo(14, -13); c.lineTo(12, 3); c.quadraticCurveTo(0, 7, -12, 3); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(80,48,12,.8)'; c.stroke();
    [[-14, -13, '#fff1b8'], [0, -17, '#fff1b8'], [14, -13, '#fff1b8'], [-6.6, 0, '#a8283a'], [0, 1, '#3f6fa0'], [6.6, 0, '#a8283a']].forEach(q => { c.fillStyle = q[2]; c.beginPath(); c.arc(q[0], q[1], 1.9, 0, TAU); c.fill(); }); c.restore();
  }

  /* o: t (seconds), walk (0..1), mouth (0..1), blink, hurt, crown */
  function animal(c, an, o) {
    o = o || {}; const id = an.id, m = SP.a[id], t = o.t || 0, k = kOf(id), swim = swims.includes(id), big = pic(id);
    const moving = !o.hurt && !(o.mouth > .3) && (o.walk > .25 || (swim && t > 1.01)), run = moving ? pic(id + '-walk') : null; if (!big.ok && !(run && run.ok)) return;
    c.save(); c.scale(k, k); c.imageSmoothingQuality = 'high'; if (o.coat === 'dark' && !o.plain) { c.shadowColor = 'rgba(164,110,240,.8)'; c.shadowBlur = 9; }
    if (swim) c.translate(0, Math.sin(t * 1.7) * 2.4);
    if (run && run.ok) frame(c, m.w, dye(id + '-walk', o.coat), Math.floor(t * (o.walk > .25 ? 10.5 : 5)) % 6);
    else if (big.ok) { const breathe = 1 + Math.sin(t * 2.1 + id.length) * .009, blink = o.blink || ((t + id.length * .37) % 4.1) < .13; c.scale(1, breathe); frame(c, m.s, dye(id, o.coat), o.hurt ? 2 : o.mouth > .3 ? 1 : blink ? 3 : 0); }
    if (o.crown) { const h = HEAD[id] || m.hd, up = o.mouth > .3 ? -3 : o.hurt ? 7 : 0; crown(c, h[0], h[1] + 1 + up, 1 / k); }
    c.restore();
  }

  /* an ancestor made of starlight */
  const ghosts = {};
  function spirit(c, an, t, seed) {
    const id = an.id, m = SP.a[id].s, p = pic(id); if (!p.ok) return; let g = ghosts[id];
    if (!g) {
      g = ghosts[id] = document.createElement('canvas'); g.width = m.w; g.height = m.h; const q = g.getContext('2d'); q.drawImage(p.img, 0, 0, m.w, m.h, 0, 0, m.w, m.h); q.globalCompositeOperation = 'source-atop'; const l = q.createLinearGradient(0, 0, 0, m.h); l.addColorStop(0, 'rgba(226,240,255,.82)'); l.addColorStop(.6, 'rgba(120,164,238,.8)'); l.addColorStop(1, 'rgba(70,96,190,.85)'); q.fillStyle = l; q.fillRect(0, 0, m.w, m.h);
      let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const x = r() * m.w, y = r() * m.h, z = .8 + r() * 2.4; q.fillStyle = `rgba(255,255,255,${.5 + r() * .5})`; q.beginPath(); q.moveTo(x, y - z * 2); q.quadraticCurveTo(x, y, x + z * 2, y); q.quadraticCurveTo(x, y, x, y + z * 2); q.quadraticCurveTo(x, y, x - z * 2, y); q.quadraticCurveTo(x, y, x, y - z * 2); q.fill(); }
      q.globalCompositeOperation = 'destination-out'; const f = q.createLinearGradient(0, m.h * .55, 0, m.h); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.92)'); q.fillStyle = f; q.fillRect(0, 0, m.w, m.h);
    }
    const k = kOf(id); c.save(); c.scale(k, k); c.translate(0, Math.sin(t * 1.1 + seed) * 2.5); const a = c.globalAlpha; c.globalAlpha = a * .9; c.shadowColor = 'rgba(190,220,255,.9)'; c.shadowBlur = 22; c.drawImage(g, m.x, m.y, m.w / m.S, m.h / m.S); c.shadowBlur = 0;
    for (let i = 0; i < 9; i++) { const x = m.x + ((i * 61 + seed * 17) % 100) / 100 * m.w / m.S, y = m.y + ((i * 37 + seed * 29) % 80) / 100 * m.h / m.S, z = 1.3 + Math.sin(t * 2.4 + i * 1.9) * 1.1; if (z > .5) { c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y - z * 2); c.quadraticCurveTo(x, y, x + z * 2, y); c.quadraticCurveTo(x, y, x, y + z * 2); c.quadraticCurveTo(x, y, x - z * 2, y); c.quadraticCurveTo(x, y, x, y - z * 2); c.fill(); } } c.restore();
  }

  const deco = (c, kind, seed) => { const m = SP.d[kind] || SP.d.rock, p = pic('scene-' + (SP.d[kind] ? kind : 'rock')); if (p.ok) { c.imageSmoothingQuality = 'high'; frame(c, m, p.img, (seed || 0) % m.n); } };

  /* draw an animal into a <canvas> element, fitted and centred; if its picture is still loading, draw again when it arrives */
  function portrait(canvas, an, o) {
    const p = pic(an.id); if (!p.ok) p.wait.push(() => { if (p.ok && canvas.isConnected) portrait(canvas, an, o); });
    const dpr = Math.min(2, window.devicePixelRatio || 1), r = canvas.getBoundingClientRect(), w = r.width || +canvas.getAttribute('width'), h = r.height || +canvas.getAttribute('height');
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); if (!w || !h) return;
    const m = SP.a[an.id].s, k = kOf(an.id), W = m.w / m.S * k, H = -m.y * k + (o && o.crown ? 14 : 0), s = Math.min((w - 8) / W, (h - 12) / H, an.id === 'giraffe' ? 9 : h / 104), mid = (m.x + m.w / m.S / 2) * k;
    c.translate(w / 2 - mid * s, h - 8 * s); c.scale(s, s); shade(c, mid, 0, W * .36, 6, .28); animal(c, an, o || { t: 1 });
  }
  /* a soft shadow on the ground */
  const shade = (c, x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, .1, 0, 0, 1); g.addColorStop(0, `rgba(30,26,20,${a})`); g.addColorStop(.6, `rgba(30,26,20,${a * .6})`); g.addColorStop(1, 'rgba(30,26,20,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };

  /* ===================================================================== land, water and sky */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), str = (q, a) => `rgba(${q.map(v => Math.max(0, Math.min(255, Math.round(v)))).join()},${a == null ? 1 : a})`, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  function terrain(p, water) { const n = p.name; return water ? 'sea' : p.type ? p.type : /Snowy|Snowf|Ice/.test(n) ? 'snow' : /Cave/.test(n) ? 'cave' : /Desert|Canyon|Dusty|Waterhole|Creek|Savanna/.test(n) ? 'sand' : /Rocky|Cliffs|Tundra|Snowcap/.test(n) ? 'rock' : /River|Pond|Marsh|Swamp|Canals/.test(n) ? 'marsh' : 'grass'; }
  /* the bright crayon colour of a place, as it would look outdoors */
  function natural(hex, type) { const c = rgb(hex), g = c[0] * .3 + c[1] * .59 + c[2] * .11; let q = mix(c, [g, g, g], type === 'snow' ? .3 : .26); if (type === 'grass') q = mix(q, [118, 132, 74], .42); if (type === 'marsh') q = mix(q, [106, 124, 78], .56); if (type === 'cave') q = mix(q, [74, 70, 92], .6); if (type === 'sand') q = mix(q, [186, 154, 106], .3); if (type === 'rock') q = mix(q, [142, 138, 112], .4); return q.map(v => v * ({ snow: .98, sand: .95, sea: .86, cave: .9 }[type] || .92)); }
  function ground(c, W, H, p, type, o) {
    o = o || {}; const z = o.scale || 1, base = natural(p.ground, type), area = W * H / (z * z); let s = o.seed || 91; const r = () => (s = s * 16807 % 2147483647) / 2147483647, hi = [255, 246, 214], lo = type === 'sea' ? [10, 44, 66] : type === 'snow' ? [120, 146, 182] : [44, 40, 26];
    c.save(); c.fillStyle = str(base); c.fillRect(0, 0, W, H);
    for (let i = 0, n = area / 15000; i < n; i++) { const R = (70 + r() * 150) * z, x = r() * W, y = r() * H, up = r() < .5; c.save(); c.translate(x, y); c.scale(1, .55); const g = c.createRadialGradient(0, 0, 0, 0, 0, R), q = up ? hi : lo, a = (up ? .16 : .17) * (type === 'snow' ? .9 : 1); g.addColorStop(0, str(q, a)); g.addColorStop(1, str(q, 0)); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); c.restore(); }
    const strokes = (n, cols, wd, f) => { c.lineCap = 'round'; cols.forEach(col => { c.strokeStyle = col; c.lineWidth = wd * z; c.beginPath(); for (let i = 0; i < n / cols.length; i++) f(r() * W, r() * H); c.stroke(); }); };
    const blades = (n, col, h) => strokes(n, [str(mix(col, lo, .5), .62), str(mix(col, lo, .26), .7), str(mix(col, hi, .2), .62), str(mix(col, hi, .42), .5)], 1.25, (x, y) => { const l = (r() - .5) * 6 * z, q = (h + r() * h) * z; c.moveTo(x, y); c.quadraticCurveTo(x + l * .3, y - q * .6, x + l, y - q); });
    const pebbles = (n, col) => { for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, q = (1.3 + r() * 3.4) * z, k = r() * .5; c.fillStyle = str(lo, .3); c.beginPath(); c.ellipse(x + q * .3, y + q * .4, q * 1.1, q * .7, 0, 0, TAU); c.fill(); c.fillStyle = str(mix(col, k < .25 ? lo : hi, k), .95); c.beginPath(); c.ellipse(x, y, q, q * .68, r(), 0, TAU); c.fill(); c.fillStyle = str(hi, .3); c.beginPath(); c.ellipse(x - q * .25, y - q * .25, q * .4, q * .2, 0, 0, TAU); c.fill(); } };
    const pools = n => { for (let i = 0; i < n; i++) pool(c, r() * W, r() * H, (34 + r() * 46) * z, (12 + r() * 12) * z); };
    if (type === 'grass') { blades(area / 95, base, 5); pebbles(area / 42000, [146, 138, 122]); for (let i = 0; i < area / 16000; i++) { c.fillStyle = ['rgba(236,228,196,.9)', 'rgba(206,176,84,.9)', 'rgba(150,120,170,.85)'][i % 3]; const x = r() * W, y = r() * H; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + r() * 22 * z, y + r() * 12 * z, 1.5 * z, 0, TAU); c.fill(); } } }
    else if (type === 'marsh') { pools(area / 46000); blades(area / 105, base, 6); pebbles(area / 40000, [126, 122, 104]); }
    else if (type === 'sand') { strokes(area / 1500, [str(lo, .13), str(hi, .22)], 1.6, (x, y) => { const w = (18 + r() * 34) * z; c.moveTo(x, y); c.quadraticCurveTo(x + w * .5, y - 5 * z, x + w, y + (r() - .5) * 4 * z); }); pebbles(area / 5200, mix(base, [140, 104, 76], .5)); blades(area / 700, [166, 148, 86], 5); for (let i = 0; i < area / 60000; i++) crack(r() * W, r() * H, 34 * z, str(lo, .24)); }
    else if (type === 'rock') { for (let i = 0; i < area / 26000; i++) crack(r() * W, r() * H, 46 * z, str(lo, .28)); pebbles(area / 3600, [148, 142, 132]); blades(area / 260, [124, 128, 78], 5); }
    else if (type === 'cave') { for (let i = 0; i < area / 15000; i++) crack(r() * W, r() * H, 56 * z, str([20, 16, 34], .42)); pebbles(area / 4200, [116, 110, 134]); for (let i = 0; i < area / 9000; i++) { c.fillStyle = `rgba(206,214,255,${.3 + r() * .5})`; c.beginPath(); c.arc(r() * W, r() * H, (.7 + r()) * z, 0, TAU); c.fill(); } }
    else if (type === 'snow') { strokes(area / 5200, [str([124, 150, 186], .2), str([255, 255, 255], .8)], 3.4, (x, y) => { const w = (40 + r() * 80) * z; c.moveTo(x, y); c.bezierCurveTo(x + w * .3, y - 9 * z, x + w * .6, y + 6 * z, x + w, y - 3 * z); }); for (let i = 0; i < area / 1500; i++) { c.fillStyle = r() < .5 ? 'rgba(255,255,255,.95)' : 'rgba(132,160,198,.35)'; c.beginPath(); c.arc(r() * W, r() * H, (.6 + r() * 1.3) * z, 0, TAU); c.fill(); } pebbles(area / 60000, [128, 130, 138]); }
    else { pebbles(area / 6200, mix(base, [206, 192, 156], .5)); strokes(area / 2600, [str(lo, .12), str(hi, .15)], 2.2, (x, y) => { const w = (20 + r() * 40) * z; c.moveTo(x, y); c.quadraticCurveTo(x + w * .5, y - 6 * z, x + w, y); }); /* sunlight through the water */ c.lineJoin = 'round'; [[7, .07], [2.6, .17]].forEach(q => { let s2 = s; c.strokeStyle = `rgba(226,250,246,${q[1]})`; c.lineWidth = q[0] * z; c.beginPath(); const step = 74 * z, at = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5, g = Math.sin(i * 269.5 + j * 183.3) * 43758.5; return [(i + (h - Math.floor(h)) * .9) * step, (j + (g - Math.floor(g)) * .9) * step * .66]; }; for (let i = -1; i < W / step + 1; i++) for (let j = -1; j < H / (step * .66) + 1; j++) { const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 11 * z, b[0], b[1]); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + d[0]) / 2 + 12 * z, (a[1] + d[1]) / 2, d[0], d[1]); } c.stroke(); s = s2; }); }
    c.restore();
    function crack(x, y, L, col) { c.strokeStyle = col; c.lineWidth = 1.3 * z; c.beginPath(); c.moveTo(x, y); let a = r() * TAU; for (let k = 0; k < 5; k++) { a += (r() - .5) * 1.3; x += Math.cos(a) * L * .25; y += Math.sin(a) * L * .16; c.lineTo(x, y); } c.stroke(); }
  }
  function pool(c, x, y, rx, ry) { c.save(); c.translate(x, y); c.fillStyle = 'rgba(52,44,28,.34)'; c.beginPath(); c.ellipse(0, 1.5, rx * 1.07, ry * 1.12, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, '#4d7480'); g.addColorStop(.6, '#7fa9b0'); g.addColorStop(1, '#a9c9c8'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill(); c.clip(); c.strokeStyle = 'rgba(236,248,246,.5)'; c.lineWidth = Math.max(.8, ry * .07); [[-.5, -.25, .5], [.1, .2, .6], [-.3, .55, .4]].forEach(q => { c.beginPath(); c.moveTo(q[0] * rx, q[1] * ry); c.quadraticCurveTo((q[0] + q[2] / 2) * rx, (q[1] - .16) * ry, (q[0] + q[2]) * rx, q[1] * ry); c.stroke(); }); c.restore(); }

  /* the view behind a battle: sky, far hills, near ground */
  function view(c, W, H, hz, p, type) {
    const sky = mix(rgb(p.sky), [198, 210, 214], .25), base = natural(p.ground, type), sea = type === 'sea', cave = type === 'cave', top = sea ? [70, 146, 166] : cave ? [30, 26, 48] : mix(sky, [112, 154, 190], .55), low = sea ? mix(base, [150, 206, 206], .4) : cave ? [92, 84, 122] : mix(sky, [255, 244, 220], .5), g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, str(top)); g.addColorStop(1, str(low)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    let s = 37; const r = () => (s = s * 16807 % 2147483647) / 2147483647, puff = (x, y, R, sq, col, a) => { c.save(); c.translate(x, y); c.scale(1, sq); const q = c.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, str(col, a)); q.addColorStop(1, str(col, 0)); c.fillStyle = q; c.fillRect(-R, -R, R * 2, R * 2); c.restore(); };
    if (sea) for (let i = 0; i < 7; i++) { const x = W * (i / 6 + r() * .1), w = W * (.03 + r() * .06); const q = c.createLinearGradient(0, 0, 0, hz * 1.3); q.addColorStop(0, 'rgba(236,255,250,.3)'); q.addColorStop(1, 'rgba(236,255,250,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w * 2.4 - W * .1, hz * 1.3); c.lineTo(x - W * .12, hz * 1.3); c.fill(); }
    else if (!cave) for (let i = 0; i < 7; i++) { const x = r() * W, y = hz * (.1 + r() * .5), R = W * (.05 + r() * .06); for (let k = 0; k < 7; k++) puff(x + (k - 3) * R * .55, y + r() * R * .2, R * (.6 + r() * .5), .42, [255, 253, 246], .55); }
    /* ridges fade into the distance */
    [[.36, .62, .07], [.2, .38, .05], [.08, .16, .03]].forEach((q, n) => { const col = mix(mix(base, sea || cave ? [20, 40, 60] : [84, 104, 92], .35), low, q[1]); c.fillStyle = str(col); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) { const u = x / W * 6.28; c.lineTo(x, hz - hz * q[0] * (.5 + .28 * Math.sin(u * (.9 + n * .5) + n * 2) + .16 * Math.sin(u * 2.7 + n) + .06 * Math.sin(u * 8 + n * 4) + (type === 'rock' || type === 'snow' ? .12 * Math.abs(Math.sin(u * 5 + n)) : 0))); } c.lineTo(W, H); c.fill(); });
    c.save(); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, hz + Math.sin(x * .011) * 7); c.lineTo(W, H); c.clip(); c.translate(0, hz - 12); ground(c, W, H - hz + 12, p, type, { scale: Math.max(.8, Math.min(1.7, W / 760)), seed: 53 }); const f = c.createLinearGradient(0, 0, 0, (H - hz) * .5); f.addColorStop(0, str(low, .6)); f.addColorStop(1, str(low, 0)); c.fillStyle = f; c.fillRect(0, 0, W, H); c.restore();
    const v = c.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .35, W / 2, H * .45, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(30,22,14,0)'); v.addColorStop(1, 'rgba(30,22,14,.3)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  }
  /* old map paper */
  function parchment(c, W, H) { const g = c.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, W * .72); g.addColorStop(0, '#efe2c2'); g.addColorStop(.7, '#e2cfa3'); g.addColorStop(1, '#bf9f6c'); c.fillStyle = g; c.fillRect(0, 0, W, H); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { const R = 10 + r() * W * .09, x = r() * W, y = r() * H, q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(132,96,50,${.03 + r() * .06})`); q.addColorStop(1, 'rgba(132,96,50,0)'); c.fillStyle = q; c.fillRect(x - R, y - R, R * 2, R * 2); } c.strokeStyle = 'rgba(122,88,46,.12)'; c.lineWidth = .7; c.beginPath(); for (let i = 0; i < 240; i++) { const x = r() * W, y = r() * H; c.moveTo(x, y); c.lineTo(x + 4 + r() * 12, y + (r() - .5) * 3); } c.stroke(); }

  window.Art = { animal, smoke, spirit, deco, portrait, load, crown, shade, ground, pool, view, parchment, terrain, natural: (h, t) => str(natural(h, t)), PENCIL };
})();
