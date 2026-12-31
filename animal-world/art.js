/* ===========================================================================
   art.js — draws every animal and every plant, in pencil and crayon
   ---------------------------------------------------------------------------
   Art.animal(ctx, animal, opts)  feet at (0,0), facing right, about 90 tall
     opts: t (seconds), walk (0..1), mouth (0..1), blink, hurt, crown
   Art.deco(ctx, kind, seed)      a tree, a rock, some coral… feet at (0,0)
   Everything is a filled shape with one dark pencil line around the outside,
   and a little crayon hatching rubbed over the top.
   =========================================================================== */
(function () {
  "use strict";
  const PENCIL = '#3a3842';
  const TAU = Math.PI * 2;
  const P = () => new Path2D();
  const ell = (x, y, rx, ry, r) => { const p = P(); p.ellipse(x, y, rx, ry, r || 0, 0, TAU); return p; };
  const poly = pts => { const p = P(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
  /* smooth closed blob through points */
  const blobPath = pts => {
    const p = P(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m0 = mid(pts[n - 1], pts[0]); p.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); p.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
    p.closePath(); return p;
  };
  const curve = (...a) => { const p = P(); p.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 4) p.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]); return p; };
  /* a limb: thick rounded stroke turned into a shape by stroking twice */
  const limb = (c, path, w, color) => {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.strokeStyle = PENCIL; c.lineWidth = w + 4.4; c.stroke(path);
    c.strokeStyle = color; c.lineWidth = w; c.stroke(path);
  };
  /* several shapes joined into one outline */
  const merge = (c, color, paths) => {
    c.lineJoin = 'round'; c.strokeStyle = PENCIL; c.lineWidth = 4.4;
    paths.forEach(p => c.stroke(p));
    c.fillStyle = color; paths.forEach(p => c.fill(p));
  };
  const line = (c, path, w, color) => { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = color || PENCIL; c.lineWidth = w || 2; c.stroke(path); };
  const shape = (c, color, p, w) => { c.fillStyle = color; c.fill(p); if (w !== 0) line(c, p, w || 2.2); };
  const inside = (c, paths, fn) => { c.save(); const u = P(); paths.forEach(p => u.addPath(p)); c.clip(u); fn(); c.restore(); };

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16), ch = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
    return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
  };

  /* crayon hatching, made once */
  let hatch = null; const pats = new WeakMap();
  function crayon(c) {
    if (!hatch) {
      const k = document.createElement('canvas'); k.width = k.height = 96; const h = k.getContext('2d');
      let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      h.lineCap = 'round';
      for (let i = 0; i < 120; i++) {
        const x = r() * 96, y = r() * 96, l = 10 + r() * 22;
        h.strokeStyle = r() < .5 ? 'rgba(255,255,255,.5)' : 'rgba(60,40,50,.28)'; h.lineWidth = .7 + r() * 1.3;
        for (const dx of [-96, 0, 96]) for (const dy of [-96, 0, 96]) { h.beginPath(); h.moveTo(x + dx, y + dy); h.lineTo(x + dx + l, y + dy - l * .8); h.stroke(); }
      }
      hatch = k;
    }
    if (!pats.has(c)) pats.set(c, c.createPattern(hatch, 'repeat'));
    return pats.get(c);
  }
  const rub = (c, paths, a) => { c.save(); c.globalAlpha *= a || .3; c.fillStyle = crayon(c); const u = P(); paths.forEach(p => u.addPath(p)); c.fill(u); c.restore(); };

  function eye(c, x, y, r, color, o) {
    if (o.blink || o.hurt) {
      line(c, o.hurt ? curve(x - r, y - r * .7, x, y, x + r * .3, y, x, y, x - r, y + r * .7) : curve(x - r, y, x, y + r * .8, x + r, y), 2.2); return;
    }
    shape(c, '#ffffff', ell(x, y, r, r * 1.12), 1.8);
    c.fillStyle = color; c.fill(ell(x + r * .18, y + .3, r * .72, r * .84));
    c.fillStyle = '#17151b'; c.fill(ell(x + r * .22, y + .3, r * .42, r * .56));
    c.fillStyle = '#fff'; c.fill(ell(x + r * .42, y - r * .34, r * .22, r * .22));
  }
  const crown = (c, x, y) => {
    const p = poly([[x - 13, y], [x - 15, y - 17], [x - 7, y - 9], [x, y - 20], [x + 7, y - 9], [x + 15, y - 17], [x + 13, y]]);
    shape(c, '#f6c33b', p, 2.4);
    [[-15, -18], [0, -21], [15, -18]].forEach(q => shape(c, '#e8718d', ell(x + q[0], y + q[1], 2.6, 2.6), 1.6));
  };

  /* ===================================================================== cats, wolves, bears, otter */
  function quad(c, a, o) {
    const L = 24 * (a.leg || 1), fat = a.fat || 1, hs = a.head || 1, t = o.t || 0, w = o.walk || 0;
    const bob = Math.sin(t * 13) * 1.6 * w + Math.sin(t * 2.2) * .7 * (1 - w);
    const by = -L - 15 * fat + bob, rx = 35, ry = 18.5 * fat;
    const hx = 33, hy = by - 25 * hs + (a.hump ? 6 : 0) + Math.sin(t * 2.2 + .6) * .8, hr = 20.5 * hs;
    const pw = (a.paw || 1), lw = 10.5 + 3.2 * (fat - .8) * 4 * .5;
    const legCol = a.marks === 'panda' || a.marks === 'socks' ? a.dark : a.marks === 'whitelegs' ? a.belly : a.body;
    const leg = (x, ph) => {
      const sw = Math.sin(t * 13 + ph) * 9 * w, up = Math.max(0, Math.cos(t * 13 + ph)) * 5 * w;
      return { path: curve(x, by + 6, x + sw * .3, by + 6 + (L * .6), x + sw, -5 - up), foot: ell(x + sw + 2.5, -4.6 - up, 7.2 * pw, 4.8 * pw), };
    };

    /* tail */
    const wag = Math.sin(t * 3.1) * 5;
    const tx = -rx + 3, ty = by - 4;
    if (a.tail === 'long' || a.tail === 'tuft') {
      const p = curve(tx, ty, tx - 24, ty + 14, tx - 27, ty - 8 + wag * .5, tx - 29, ty - 24, tx - 18 + wag, ty - 31);
      limb(c, p, 6.5, a.body);
      if (a.tip) {
        if (a.tail === 'tuft') shape(c, a.tip, blobPath([[tx - 25 + wag, ty - 28], [tx - 24 + wag, ty - 44], [tx - 12 + wag, ty - 45], [tx - 10 + wag, ty - 29]]));
        else { limb(c, curve(tx - 26, ty - 21, tx - 25, ty - 28, tx - 18 + wag, ty - 31), 6.5, a.tip); }
      }
      if (a.marks === 'stripes' || a.marks === 'tabby') [[-13, 5], [-22, 1], [-28, -12]].forEach(q => line(c, curve(tx + q[0] - 1, ty + q[1] - 4, tx + q[0] + 1, ty + q[1], tx + q[0] + 1, ty + q[1] + 4), 3, a.dark));
    } else if (a.tail === 'thick') {
      limb(c, curve(tx, ty + 3, tx - 26, ty + 20, tx - 36, ty + 4 + wag * .5, tx - 41, ty - 8, tx - 33 + wag, ty - 16), a.marks === 'rosettes' ? 13 : 9, a.body);
      if (a.marks === 'rosettes') [[-14, 9], [-25, 10], [-35, 0]].forEach(q => line(c, ell(tx + q[0], ty + q[1], 2.6, 3.2), 2, a.dark));
    } else if (a.tail === 'bushy') {
      const y2 = ty + 6 + wag * .6;
      shape(c, a.body, blobPath([[tx + 6, ty - 4], [tx - 12, y2 - 16], [tx - 36, y2 - 16], [tx - 50, y2 - 1], [tx - 34, y2 + 11], [tx - 10, y2 + 9], [tx + 6, ty + 7]]), 2.4);
      if (a.tip) shape(c, a.tip, blobPath([[tx - 34, y2 - 15], [tx - 51, y2 - 6], [tx - 50, y2 + 4], [tx - 33, y2 + 10], [tx - 38, y2 - 2]]), 2);
    } else if (a.tail === 'curl') {
      limb(c, curve(tx + 2, ty - 2, tx - 18, ty - 10, tx - 10, ty - 25, tx - 2, ty - 34, tx + 9 + wag * .4, ty - 23), 12, a.body);
      limb(c, curve(tx - 6, ty - 27, tx, ty - 32, tx + 9 + wag * .4, ty - 23), 10, a.tip || a.belly);
    } else if (a.tail === 'stub') {
      limb(c, curve(tx + 2, ty - 4, tx - 7, ty - 10, tx - 10 + wag * .3, ty - 15), 9, a.body);
      limb(c, curve(tx - 9, ty - 13, tx - 10, ty - 15, tx - 10 + wag * .3, ty - 16), 8, a.tip);
    } else {
      shape(c, a.body, ell(tx - 1, ty - 3, 6, 5.5), 2.2);
    }

    /* far legs */
    const farCol = shade2(legCol, .84);
    [[-17, Math.PI], [23, 0]].forEach(q => { const l = leg(q[0], q[1]); limb(c, l.path, lw, farCol); shape(c, farCol, l.foot, 2.2); });

    /* mane goes behind the head */
    const maneP = [];
    if (a.mane) {
      const pts = []; for (let i = 0; i < 26; i++) { const an = i / 26 * TAU, r = i % 2 ? 36 : 30; pts.push([hx - 3 + Math.cos(an) * r, hy + 4 + Math.sin(an) * r * 1.02]); }
      maneP.push(blobPath(pts));
    }

    /* near legs + body + neck + head as one shape */
    const body = a.hump
      ? blobPath([[-rx - 2, by], [-rx + 4, by - ry * 1.1], [-4, by - ry * 1.05], [12, by - ry * 1.55], [30, by - ry * .9], [rx + 4, by + 4], [22, by + ry * 1.12], [-16, by + ry * 1.12], [-rx, by + ry * .8]])
      : ell(-1, by, rx, ry);
    const neck = poly([[8, by - ry * .8], [hx - 13 * hs, hy], [hx + 13 * hs, hy + 6], [33, by + 7]]);
    const head = ell(hx, hy, hr * 1.04, hr * .95);
    const nl = [[-23, 0], [17, Math.PI]].map(q => leg(q[0], q[1]));
    nl.forEach(l => { limb(c, l.path, lw, legCol); shape(c, a.marks === 'whitelegs' ? a.belly : legCol, l.foot, 2.2); });
    if (a.mane) {
      merge(c, a.body, [body, neck]); shape(c, a.mane, maneP[0], 2.4); rub(c, maneP, .45); merge(c, a.body, [head]);
    } else merge(c, a.body, [body, neck, head]);
    nl.forEach(l => { c.strokeStyle = legCol; c.lineWidth = lw; c.lineCap = 'round'; if (legCol === a.body) c.stroke(l.path); });

    /* markings */
    const D = a.dark;
    inside(c, [body, neck], () => {
      c.fillStyle = a.belly; c.fill(ell(4, by + ry * 1.02, rx * .82, ry * .5));
      if (a.marks === 'stripes') [-28, -17, -6, 5, 16].forEach((x, i) => { shape(c, D, poly([[x - 3, by - ry - 3], [x + 4, by - ry - 3], [x + 1 + (i % 2) * 2, by + (i % 2 ? 2 : 7)]]), 0); });
      if (a.marks === 'tabby') [-25, -13, -1, 11].forEach(x => line(c, curve(x, by - ry - 2, x + 4, by - 8, x, by - 1), 3.6, D));
      if (a.marks === 'spots') for (let i = 0; i < 24; i++) { const x = -31 + (i * 13.7) % 62, y = by - ry + 4 + ((i * 7.3) % (ry * 1.35)); c.fillStyle = D; c.fill(ell(x, y, 1.9, 1.7)); }
      if (a.marks === 'rosettes') for (let i = 0; i < 13; i++) { const x = -29 + (i * 17.3) % 58, y = by - ry + 6 + ((i * 9.1) % (ry * 1.2)); c.lineWidth = 2; c.strokeStyle = D; c.beginPath(); c.arc(x, y, 3.6, i, i + 4.6); c.stroke(); }
      if (a.marks === 'saddle') { c.fillStyle = D; c.globalAlpha = .55; c.fill(ell(-5, by - ry * 1.02, rx * .9, ry * .62)); c.globalAlpha = 1; }
      if (a.marks === 'panda') { c.fillStyle = D; c.fill(ell(17, by, 13, ry * 1.5, .16)); }
    });
    if (a.marks === 'panda') nl.forEach(l => limb2(c, l.path, lw, D));

    /* far ear, near ear */
    const er = (x, dir) => {
      const inner = a.earColor ? shade2(a.dark, 1.5) : '#e9a2a0';
      if (a.ear === 'point' || a.ear === 'tuft' || a.ear === 'huge') {
        const k = a.ear === 'huge' ? 1.9 : 1, wd = a.ear === 'huge' ? 1.5 : 1, top = hy - hr * .62;
        const tipX = x + dir * 5 * k, tipY = top - 19 * k;
        shape(c, a.body, poly([[x - 9 * wd, top + 5], [tipX, tipY], [x + 9 * wd, top + 5]]), 2.4);
        c.fillStyle = a.ear === 'huge' ? '#f3b9ac' : inner; c.fill(poly([[x - 4.5 * wd, top + 3], [tipX * .86 + x * .14, tipY + 6 * k], [x + 4.5 * wd, top + 3]]));
        if (a.earTip) shape(c, a.earTip, poly([[x + (tipX - x) * .5 - 4.7, top - 7], [tipX, tipY], [x + (tipX - x) * .5 + 4.7, top - 7]]), 1.6);
        if (a.ear === 'tuft') line(c, curve(tipX, tipY + 2, tipX + dir, tipY - 5, tipX + dir * 3, tipY - 11), 3.4, '#2f2a2a');
      } else {
        const r = a.ear === 'tiny' ? 4.6 : a.ear === 'bear' ? 8 : 7.4, ey = hy - hr * (a.ear === 'tiny' ? .62 : .78);
        shape(c, a.earColor || a.body, ell(x, ey, r, r), 2.4);
        if (a.ear !== 'tiny') { c.fillStyle = a.earColor ? shade2(a.earColor, 1.6) : inner; c.globalAlpha = .8; c.fill(ell(x, ey + 1, r * .5, r * .5)); c.globalAlpha = 1; }
      }
    };
    er(hx - 12 * hs, -1); er(hx + 11 * hs, 1);
    c.fillStyle = a.body; c.fill(ell(hx, hy + 1, hr * .98, hr * .88));

    /* face */
    inside(c, [head], () => {
      if (a.ruff) { c.fillStyle = a.ruff; c.fill(ell(hx + 2, hy + 15, hr * 1.1, hr * .55)); }
      if (a.cheeks) { c.fillStyle = a.cheeks; c.fill(ell(hx - 4, hy + 12, 13, 8)); c.fill(ell(hx + 16, hy + 11, 11, 8)); if (a.marks === 'whitelegs') { c.fill(ell(hx - 1, hy + 2, 8, 9)); c.fill(ell(hx + 13, hy + 2, 7, 9)); } }
      if (a.marks === 'stripes') {
        [[-1, 0], [4.5, 1.5], [10, 0]].forEach(q => shape(c, D, poly([[hx + q[0] - 2, hy - hr], [hx + q[0] + 2, hy - hr], [hx + q[0] + .2, hy - hr * .42 + q[1]]]), 0));
        [[-20, 2], [-20, 9]].forEach(q => shape(c, D, poly([[hx + q[0], hy + q[1] - 2.5], [hx + q[0], hy + q[1] + 2.5], [hx + q[0] + 9, hy + q[1]]]), 0));
      }
      if (a.marks === 'tabby') [[-1], [5], [11]].forEach(q => line(c, curve(hx + q[0], hy - hr, hx + q[0] + .5, hy - hr * .7, hx + q[0] + .5, hy - hr * .45), 3, D));
      if (a.marks === 'spots' || a.marks === 'rosettes') for (let i = 0; i < 9; i++) { c.fillStyle = D; c.fill(ell(hx - 15 + (i * 7.1) % 28, hy - hr * .92 + (i * 3.1) % 8, 1.4, 1.4)); }
      if (a.marks === 'panda') { c.fillStyle = D; c.fill(ell(hx - 1.5, hy + .5, 6.8, 8.2, .5)); c.fill(ell(hx + 13.5, hy + .5, 6.4, 8, -.4)); }
    });
    rub(c, [body, neck, head], .3);

    const mz = a.muzzle, open = o.mouth || 0;
    let nx, ny;
    if (mz === 'dog') {
      const m = blobPath([[hx + 4, hy + 2], [hx + 18, hy + 1], [hx + 29, hy + 4], [hx + 30, hy + 10], [hx + 18, hy + 14 + open * 2], [hx + 4, hy + 14]]);
      if (open) shape(c, '#b5404f', ell(hx + 17, hy + 13 + open * 4, 8, 3 + open * 4.5), 2);
      shape(c, a.cheeks || a.belly, m, 2.2); nx = hx + 27; ny = hy + 4.5;
    } else if (mz === 'bear') {
      if (open) shape(c, '#b5404f', ell(hx + 12, hy + 14 + open * 3, 8, 4 + open * 5), 2);
      shape(c, a.muz, ell(hx + 13, hy + 8, 11.5, 8.2), 2.2); nx = hx + 17; ny = hy + 4;
    } else {
      if (open) shape(c, '#b5404f', ell(hx + 9, hy + 12 + open * 4, 7.5, 3 + open * 6), 2);
      c.fillStyle = a.belly; c.fill(ell(hx + 4.5, hy + 9, 7, 5.6)); c.fill(ell(hx + 13.5, hy + 9, 6.6, 5.6)); nx = hx + 9.5; ny = hy + 5;
    }
    if (open) { c.fillStyle = '#fff'; c.fill(poly([[nx - 6, hy + 12], [nx - 3, hy + 12], [nx - 4.4, hy + 17]])); c.fill(poly([[nx + 0, hy + 12], [nx + 3, hy + 12], [nx + 1.6, hy + 17]])); }
    c.fillStyle = mz === 'cat' && !a.mane && a.marks !== 'stripes' ? '#d97f86' : '#2c2529';
    c.fill(blobPath([[nx - 4.4, ny - 2.4], [nx + 4.4, ny - 2.4], [nx + 1, ny + 3.2], [nx - 1, ny + 3.2]]));
    if (!open) line(c, curve(nx - 6, ny + 7, nx - 2.5, ny + 8.6, nx - .2, ny + 3.6, nx + 2.5, ny + 8.6, nx + 5, ny + 6.6), 1.9);
    if (mz === 'cat') { [[0], [3]].forEach(q => { line(c, curve(hx - 3, hy + 8 + q[0], hx - 14, hy + 6 + q[0] * 1.6, hx - 22, hy + 6 + q[0] * 2.2), 1); line(c, curve(hx + 18, hy + 8 + q[0], hx + 26, hy + 6 + q[0] * 1.6, hx + 32, hy + 6 + q[0] * 2.2), 1); }); }
    if (a.tear) { line(c, curve(hx + 3, hy + 1, hx + 4, hy + 6, hx + 2, hy + 11), 2.4, D); line(c, curve(hx + 15, hy + 1, hx + 15, hy + 6, hx + 17, hy + 11), 2.4, D); }
    if (a.eyeRing) { c.fillStyle = a.eyeRing; c.fill(ell(hx - .5, hy - 2, 6.4, 6.8)); c.fill(ell(hx + 13, hy - 2, 6, 6.6)); }
    const e = a.marks === 'panda' ? 4 : 5.1;
    eye(c, hx - .5, hy - 2 + (a.marks === 'panda' ? 1.5 : 0), e, a.eye, o); eye(c, hx + 13.4, hy - 2 + (a.marks === 'panda' ? 1.5 : 0), e * .94, a.eye, o);
    if (o.crown) crown(c, hx + 1, hy - hr * .9);
  }
  /* shade that accepts hex or rgb() */
  function shade2(col, f) {
    if (col[0] === '#') return shade(col, f);
    const n = col.match(/[\d.]+/g).map(Number); return `rgb(${n.slice(0, 3).map(v => Math.min(255, Math.round(v * f))).join(',')})`;
  }
  const limb2 = (c, path, w, color) => { c.save(); c.lineCap = 'round'; c.strokeStyle = color; c.lineWidth = w; c.stroke(path); c.restore(); };

  /* ===================================================================== sharks, dolphin, orca */
  function fish(c, a, o) {
    const t = o.t || 0, k = a.kind, sw = Math.sin(t * (o.walk ? 9 : 3)) * (o.walk ? 6 : 3), y0 = -38 + Math.sin(t * 2) * 2;
    c.save(); c.translate(0, y0);
    const mam = k === 'orca' || k === 'dolphin';
    const tail = mam
      ? blobPath([[-38, -3], [-54, -10 + sw], [-70, -22 + sw * 1.6], [-64, -5 + sw * 1.4], [-72, 12 + sw * 1.6], [-54, 4 + sw], [-38, 6]])
      : blobPath([[-38, -4], [-52, -8 + sw * .4], [-66, -32 + sw], [-61, -5 + sw], [-67, 17 + sw], [-52, 6 + sw * .4], [-38, 5]]);
    const far = blobPath([[8, 10], [0, 30], [-12, 33], [-6, 12]]);
    shape(c, shade2(a.body, .8), far, 2.4);
    const fin = k === 'orca' ? blobPath([[-12, -16], [-13, -46], [-4, -48], [6, -18]]) : blobPath([[-12, -14], [-20, -36], [-10, -37], [10, -16]]);
    let body;
    if (k === 'dolphin') body = blobPath([[-46, 0], [-26, -17], [4, -22], [30, -19], [40, -8], [58, -3], [58, 3], [40, 6], [22, 16], [-8, 16], [-36, 7]]);
    else if (k === 'orca') body = blobPath([[-46, 0], [-26, -20], [4, -25], [34, -21], [52, -4], [44, 11], [20, 21], [-10, 20], [-36, 9]]);
    else if (k === 'hammer') body = blobPath([[-46, 0], [-24, -16], [6, -20], [32, -15], [42, -4], [36, 7], [14, 17], [-10, 16], [-36, 7]]);
    else body = blobPath([[-46, 0], [-24, -19], [6, -24], [36, -18], [62, -5], [46, 6], [18, 19], [-10, 18], [-36, 8]]);
    merge(c, a.body, [tail, fin, body]);
    inside(c, [body], () => {
      c.fillStyle = a.belly;
      c.fill(k === 'orca' ? blobPath([[56, 0], [34, 2], [8, 8], [-14, 10], [-26, 0], [-34, 4], [-30, 26], [20, 30], [60, 16]]) : blobPath([[66, 1], [36, 3], [6, 6], [-40, 5], [-40, 26], [30, 30], [66, 14]]));
      if (k === 'orca') { c.fill(ell(26, -9, 9, 5, -.15)); c.fillStyle = '#9aa0ad'; c.fill(ell(-14, -19, 9, 4, -.3)); }
    });
    rub(c, [body, fin, tail], .28);
    if (!mam) [0, 5, 10].forEach(x => line(c, curve(14 + x, -7, 17 + x, 0, 14 + x, 6), 1.9));
    shape(c, a.body, blobPath([[14, 8], [2, 31 + sw * .5], [-10, 33 + sw * .5], [-3, 11]]), 2.4);
    const m = o.mouth || 0;
    if (k === 'hammer') {
      const h = blobPath([[34, -9], [37, -30], [47, -34], [53, -28], [51, -2], [54, 18], [47, 24], [38, 20], [34, 4]]);
      shape(c, a.body, h, 2.4); rub(c, [h], .28);
      eye(c, 46, -27, 4.6, '#d0a92e', o); eye(c, 47, 17, 4.6, '#d0a92e', o);
      if (m) { shape(c, '#b5404f', ell(34, 9, 7, 4 + m * 3), 2); } else line(c, curve(26, 9, 32, 12, 37, 8), 2.2);
      if (o.crown) { c.save(); c.translate(24, -14); crown(c, 0, 0); c.restore(); }
    } else {
      if (k === 'shark') {
        if (m) { shape(c, '#b5404f', blobPath([[56, 1], [40, 1], [32, 6], [40, 10 + m * 9], [52, 6 + m * 6]]), 2.2); c.fillStyle = '#fff';[36, 41, 46, 51].forEach(x => c.fill(poly([[x, 2.5], [x + 4, 2.2], [x + 2, 7]]))); }
        else { line(c, curve(55, 2, 44, 9, 32, 5), 2.2); c.fillStyle = '#fff';[37, 42, 47].forEach(x => { const q = poly([[x, 6], [x + 4, 5.6], [x + 2, 9.4]]); c.fill(q); line(c, q, 1); }); }
      } else if (k === 'dolphin') { if (m) shape(c, '#b5404f', poly([[56, 2], [40, 3], [52, 10 + m * 4]]), 2); else line(c, curve(57, 1, 44, 5, 35, 1), 2); }
      else { if (m) { shape(c, '#b5404f', blobPath([[52, 2], [38, 3], [30, 6], [42, 14 + m * 5]]), 2); } else line(c, curve(52, 2, 42, 8, 32, 4), 2); }
      eye(c, k === 'shark' ? 40 : k === 'orca' ? 38 : 35, k === 'orca' ? -4 : -8, k === 'orca' ? 3.8 : 4.8, k === 'shark' ? '#5b7285' : '#6b86a0', o);
      if (o.crown) crown(c, 24, -20);
    }
    c.restore();
  }

  function octopus(c, a, o) {
    const t = o.t || 0, y = -40 + Math.sin(t * 2) * 2, sp = o.walk ? 7 : 2.4;
    const arm = (i, col) => {
      const s = (i - 3.5), x = s * 6.5, wv = Math.sin(t * sp + i * 1.3) * 6;
      const p = curve(x * .8, y + 16, x * 1.7 + wv, y + 30, x * 2 + wv * .3, -9, x * 2.2 - wv, 2, x * 2.7 + Math.sign(s) * 7, -4 + Math.abs(wv) * -.6);
      limb(c, p, 8.6, col);
      c.fillStyle = a.belly; for (let q = 0; q < 3; q++) c.fill(ell(x * (1.75 + q * .13) + wv * (.5 - q * .2), y + 25 + q * 6, 1.6, 1.6));
    };
    [1, 2, 5, 6].forEach(i => arm(i, shade2(a.body, .82))); [0, 3, 4, 7].forEach(i => arm(i, a.body));
    const head = blobPath([[-23, y + 14], [-31, y - 14], [-20, y - 40], [6, y - 45], [27, y - 30], [29, y - 4], [23, y + 17], [0, y + 25]]);
    shape(c, a.body, head, 2.6);
    inside(c, [head], () => { c.fillStyle = a.dark; c.globalAlpha = .35;[[-14, -24, 5], [-4, -34, 3.5], [-20, -8, 3.5], [10, -33, 4], [-9, -13, 3]].forEach(q => c.fill(ell(q[0], y + q[1], q[2], q[2]))); c.globalAlpha = 1; });
    rub(c, [head], .3);
    eye(c, 5, y - 4, 7, '#f2c14e', o); eye(c, 21, y - 4, 6.4, '#f2c14e', o);
    if (o.mouth) shape(c, '#7c2430', ell(13, y + 11, 4 + o.mouth * 2, 3 + o.mouth * 4), 2); else line(c, curve(8, y + 9, 13, y + 13, 18, y + 9), 2.2);
    if (o.crown) crown(c, 0, y - 40);
  }

  function turtle(c, a, o) {
    const t = o.t || 0, w = o.walk || 0, fl = a.flippers, y = fl ? -30 + Math.sin(t * 2) * 2 : -20, sw = Math.sin(t * 8) * 7 * w + Math.sin(t * 2) * 2;
    shape(c, a.body, a.spiky ? poly([[-36, y + 6], [-66, y + 15 + sw * .4], [-34, y + 13]]) : blobPath([[-34, y + 4], [-50, y + 12], [-34, y + 13]]), 2.3);
    if (fl) {
      shape(c, shade2(a.body, .84), blobPath([[16, y + 8], [2, y + 26 + sw], [-12, y + 32 + sw], [4, y + 8]]), 2.3);
    } else [[-18, 0], [22, 2]].forEach(q => { limb(c, curve(q[0], y + 8, q[0], y + 12, q[0] + Math.sin(t * 8 + q[1]) * 5 * w, -6), 11, shade2(a.body, .84)); });
    /* neck + head */
    const hx = 50, hy = y - 8 + Math.sin(t * 2.3) * 1.4;
    limb(c, curve(26, y + 4, 38, y + 4, hx - 3, hy + 3), 13, a.body);
    const head = blobPath([[hx - 14, hy - 8], [hx - 2, hy - 15], [hx + 12, hy - 11], [hx + (a.spiky ? 20 : 17), hy + 1], [hx + 8, hy + 10], [hx - 10, hy + 9]]);
    if (o.mouth) shape(c, '#b5404f', ell(hx + 8, hy + 8, 8, 3 + o.mouth * 5), 2);
    shape(c, a.body, head, 2.4);
    inside(c, [head], () => { c.fillStyle = a.dark; c.globalAlpha = .3;[[-6, -9, 4], [1, -13, 3.5], [-9, 0, 4]].forEach(q => c.fill(ell(hx + q[0], hy + q[1], q[2], q[2]))); c.globalAlpha = 1; });
    /* shell */
    shape(c, a.belly, blobPath([[-38, y + 6], [-30, y + 17], [22, y + 17], [34, y + 5]]), 2.3);
    const shell = blobPath([[-42, y + 10], [-38, y - 14], [-14, y - 32], [14, y - 30], [34, y - 10], [36, y + 10], [0, y + 13]]);
    if (a.spiky) [[-32, -16], [-18, -27], [-2, -31], [14, -28]].forEach(q => shape(c, a.shellDark, poly([[q[0] - 7, y + q[1] + 7], [q[0] - 4, y + q[1] - 9], [q[0] + 6, y + q[1] + 5]]), 2.2));
    shape(c, a.shell, shell, 2.6);
    inside(c, [shell], () => { [[-22, -8], [-3, -12], [16, -6]].forEach(q => { const p = poly([0, 1, 2, 3, 4, 5].map(i => [q[0] + Math.cos(i * TAU / 6) * 10.5, y + q[1] + Math.sin(i * TAU / 6) * 10])); c.fillStyle = shade2(a.shell, 1.16); c.fill(p); line(c, p, 2.4, a.shellDark); });[[-34, 6], [-13, 8], [7, 8], [28, 6]].forEach(q => line(c, curve(q[0], y + q[1] - 5, q[0], y + q[1], q[0] - 1, y + q[1] + 8), 2.2, a.shellDark)); });
    rub(c, [shell, head], .3);
    if (fl) shape(c, a.body, blobPath([[24, y + 6], [22, y + 24 - sw], [4, y + 37 - sw], [-1, y + 32 - sw], [8, y + 8]]), 2.4), shape(c, a.body, blobPath([[-24, y + 10], [-30, y + 24 + sw * .6], [-42, y + 26 + sw * .6], [-36, y + 10]]), 2.3);
    else [[-26, 2.6], [14, .4]].forEach(q => { const fx = q[0] + Math.sin(t * 8 + q[1]) * 5 * w; limb(c, curve(q[0], y + 10, q[0], y + 13, fx, -6), 12, a.body); shape(c, a.body, ell(fx + 3, -4.6, 8.5, 4.8), 2.2); });
    eye(c, hx + 5, hy - 5, 4.6, a.spiky ? '#c9a23c' : '#3a2f24', o);
    if (!o.mouth) line(c, a.spiky ? curve(hx + 19, hy + 1, hx + 13, hy + 5, hx + 2, hy + 3) : curve(hx + 15, hy + 2, hx + 9, hy + 6, hx + 2, hy + 2), 2);
    if (o.crown) crown(c, hx - 1, hy - 12);
  }

  function bird(c, a, o) {
    const t = o.t || 0, w = o.walk || 0, fly = w > .3, fl = fly ? Math.sin(t * 15) : 0, y = fly ? -42 + Math.sin(t * 5) * 3 : -36 + Math.sin(t * 2.2) * .8;
    /* tail, legs */
    shape(c, a.tail || a.body, blobPath([[-18, y + 8], [-42, y + 20], [-46, y + 30], [-34, y + 31], [-10, y + 20]]), 2.4);
    if (!fly) [[-5], [8]].forEach(q => { line(c, curve(q[0], y + 22, q[0], y + 28, q[0] + 1, -4), 5.4); line(c, curve(q[0], y + 22, q[0], y + 28, q[0] + 1, -4), 2.6, '#f0b63a');[-5, 1, 7].forEach(d => { line(c, curve(q[0] + 1, -4, q[0] + 1 + d * .6, -3, q[0] + 1 + d, -.5), 3.6); line(c, curve(q[0] + 1, -4, q[0] + 1 + d * .6, -3, q[0] + 1 + d, -.5), 1.6, '#f0b63a'); }); });
    if (fly) shape(c, shade2(a.body, .8), blobPath([[-4, y - 4], [-8, y - 20 - fl * 26], [-26, y - 34 - fl * 34], [-34, y - 24 - fl * 26], [-16, y + 6]]), 2.4);
    const body = blobPath([[-24, y + 10], [-18, y - 14], [4, y - 24], [24, y - 12], [24, y + 12], [6, y + 27], [-14, y + 23]]);
    const hx = 16, hy = y - 27, hr = a.owl ? 22 : 17.5;
    const head = a.owl ? ell(hx - 4, hy, hr * 1.08, hr * .96) : ell(hx, hy, hr, hr * .95);
    if (a.head === a.body) merge(c, a.body, [body, head]); else { shape(c, a.body, body, 2.5); }
    inside(c, [body], () => {
      c.fillStyle = a.belly; c.fill(ell(17, y + 6, 17, 24, .15));
      c.fillStyle = a.dark;
      if (a.marks === 'bars' || a.marks === 'chestbars') for (let i = 0; i < 5; i++) line(c, curve(5, y - 6 + i * 7, 15, y - 2 + i * 7, 27, y - 8 + i * 7), a.marks === 'bars' ? 2.6 : 1.9, a.dark);
      if (a.marks === 'flecks') for (let i = 0; i < 10; i++) line(c, curve(-14 + (i * 11) % 36, y - 4 + (i * 6.7) % 26, -12 + (i * 11) % 36, y - 2 + (i * 6.7) % 26, -9 + (i * 11) % 36, y - 4 + (i * 6.7) % 26), 2, a.dark);
    });
    if (a.tufts) { shape(c, a.dark, poly([[hx - 25, hy - 9], [hx - 25, hy - 34], [hx - 8, hy - 18]]), 2.3); shape(c, a.dark, poly([[hx + 1, hy - 18], [hx + 18, hy - 33], [hx + 15, hy - 8]]), 2.3); }
    if (a.head !== a.body) shape(c, a.head, head, 2.5);
    inside(c, [head], () => { if (a.cheek) { c.fillStyle = a.cheek; c.fill(ell(hx + 2, hy + 12, 14, 9)); c.fillStyle = a.head; c.fill(ell(hx + 6, hy + 8, 4.6, 8)); } if (a.marks === 'flecks') for (let i = 0; i < 6; i++) line(c, curve(hx - 20 + i * 7, hy - 14 + (i % 2) * 3, hx - 18 + i * 7, hy - 12 + (i % 2) * 3, hx - 16 + i * 7, hy - 14 + (i % 2) * 3), 1.8, a.dark); });
    /* wing */
    const wing = fly
      ? blobPath([[4, y - 8], [-2, y - 28 - fl * 30], [-22, y - 44 - fl * 38], [-36, y - 32 - fl * 30], [-24, y - 8 - fl * 8], [-14, y + 10]])
      : blobPath([[-2, y - 12], [-20, y - 10], [-32, y + 10], [-34, y + 26], [-16, y + 19], [2, y + 6]]);
    shape(c, shade2(a.body, a.owl && a.marks === 'flecks' ? .95 : .9), wing, 2.4);
    if (!fly) [[-24, 14], [-17, 11], [-9, 7]].forEach(q => line(c, curve(q[0] + 4, y + q[1] - 12, q[0] + 2, y + q[1] - 4, q[0] - 4, y + q[1] + 4), 1.8, a.dark));
    rub(c, [body, head, wing], .28);
    const m = o.mouth || 0;
    if (a.owl) {
      const e1 = [hx - 11, hy], e2 = [hx + 8, hy];
      [e1, e2].forEach(e => { shape(c, a.face, ell(e[0], e[1], 10.8, 11.6), 1.8); });
      eye(c, e1[0] + 1, e1[1], 7, a.eye, o); eye(c, e2[0] + 1, e2[1], 6.7, a.eye, o);
      if (m) shape(c, '#b5404f', ell(hx - 1, hy + 13, 4, 3 + m * 4), 2);
      shape(c, a.beak, poly([[hx - 5, hy + 4], [hx + 3, hy + 4], [hx - 1, hy + 13]]), 1.8);
      if (a.tufts) { line(c, curve(hx - 21, hy - 12, hx - 12, hy - 11, hx - 3, hy - 5), 3, a.dark); line(c, curve(hx + 17, hy - 12, hx + 8, hy - 11, hx + 1, hy - 5), 3, a.dark); }
      if (o.crown) crown(c, hx - 4, hy - 17);
    } else {
      const bx = hx + 13;
      if (m) shape(c, '#b5404f', poly([[bx, hy + 3], [bx + 14, hy + 7 + m * 4], [bx + 2, hy + 10 + m * 5]]), 2);
      shape(c, a.beak, a.beakShape === 'long'
        ? blobPath([[bx - 1, hy - 6], [bx + 14, hy - 5], [bx + 27, hy + 5], [bx + 12, hy + 6], [bx - 1, hy + 6]])
        : blobPath([[bx - 1, hy - 6], [bx + 12, hy - 7], [bx + 20, hy + 2], [bx + 17, hy + 13], [bx + 11, hy + 5], [bx - 1, hy + 6]]), 2.3);
      if (a.cere) { c.fillStyle = a.cere; c.fill(ell(bx + 3, hy - 1, 3.6, 4.4)); }
      if (a.eyeRing) { c.fillStyle = a.eyeRing; c.fill(ell(hx + 5, hy - 3, 6.6, 6.8)); }
      eye(c, hx + 5, hy - 3, 5, a.eye, o);
      if (a.brow && !o.hurt) line(c, curve(hx - 3, hy - 9, hx + 5, hy - 9.5, hx + 12, hy - 5), 3, '#c7b8a8');
      if (o.crown) crown(c, hx, hy - 15);
    }
  }

  function newt(c, a, o) {
    const t = o.t || 0, w = o.walk || 0, sw = Math.sin(t * (w ? 9 : 2.4)) * (w ? 6 : 3), y = -21 + Math.sin(t * 2) * 1.2;
    const tail = blobPath([[-20, y - 13], [-44, y - 13 + sw * .5], [-72, y - 6 + sw * 1.4], [-58, y + 7 + sw], [-20, y + 11]]);
    [[-20, 1], [20, 2.5]].forEach(q => limb(c, curve(q[0], y + 7, q[0] - 3, y + 12, q[0] + 1 + Math.sin(t * 9 + q[1]) * 5 * w, -5), 7.4, shade2(a.body, .84)));
    if (a.gills) for (const s of [0, 1]) [-1, 0, 1].forEach(i => {
      const gx = 19 + s * 6, gy = y - 16, ex = gx - 21 + i * 5 + Math.sin(t * 3 + i) * 2, ey = gy - 18 + (i + 1) * 13;
      limb(c, curve(gx, gy + 4, (gx + ex) / 2 - 2, ey - 2, ex, ey), 4.6, a.gills);
      for (let k = 1; k < 4; k++) { const px = gx + (ex - gx) * k / 3.4, py = gy + 4 + (ey - gy - 4) * k / 3.4; line(c, curve(px - 3, py - 6, px, py, px + 2, py + 6), 2.2, a.gills); }
    });
    if (a.gills) [-1, 0, 1].forEach(i => {   /* the far-side gills peek out past the face */
      const gx = 46, gy = y - 14, ex = gx + 24 - i * 1 + Math.sin(t * 3 + i + 1) * 2, ey = gy - 15 + (i + 1) * 9;
      limb(c, curve(gx, gy, (gx + ex) / 2 + 2, ey - 3, ex, ey), 4.2, shade2(a.gills, .9));
      for (let k = 2; k < 5; k++) { const px = gx + (ex - gx) * k / 4.4, py = gy + (ey - gy) * k / 4.4; line(c, curve(px + 2, py - 5, px, py, px - 1, py + 5), 2, shade2(a.gills, .9)); }
    });
    const body = ell(-1, y, 30, 14.5), head = blobPath([[14, y - 16], [30, y - 27], [52, y - 22], [60, y - 6], [50, y + 8], [26, y + 10], [14, y + 4]]);
    merge(c, a.body, [tail, body, head]);
    inside(c, [body, head], () => { c.fillStyle = a.belly; c.fill(ell(4, y + 14, 34, 8)); c.fill(ell(42, y + 9, 18, 6)); });
    if (a.spots) inside(c, [body, head, tail], () => { c.fillStyle = a.spots;[[-22, -8, 7, 4], [-6, -9, 6, 5], [8, -5, 6, 4], [-14, 3, 5, 3.4], [2, 4, 5, 3], [24, -18, 6, 4], [50, -20, 6, 3.4], [-40, -3 + sw * .4, 6, 3.4], [-56, -1 + sw, 5, 3], [26, 0, 4, 3]].forEach(q => c.fill(ell(q[0], y + q[1], q[2], q[3], .3))); });
    rub(c, [body, head, tail], .28);
    if (a.gills) { c.fillStyle = '#ef8fa8'; c.globalAlpha = .6; c.fill(ell(28, y - 1, 4.4, 3)); c.fill(ell(53, y - 1, 3.6, 3)); c.globalAlpha = 1; }
    [[-24, 0], [13, 1.8]].forEach(q => { const fx = q[0] + 2 + Math.sin(t * 9 + q[1] + 3) * 5 * w; limb(c, curve(q[0], y + 7, q[0] - 3, y + 13, fx, -5), 7.8, a.body);[-4, 1, 6].forEach(d => limb(c, curve(fx, -4, fx + d * .6, -3, fx + d, -2), 2.6, a.body)); });
    if (a.eyeRing) { c.fillStyle = a.eyeRing; c.fill(ell(34, y - 13, 6.4, 6.4)); c.fill(ell(50, y - 13, 6, 6.2)); }
    if (o.blink || o.hurt) { eye(c, 34, y - 13, 4, a.eye, o); eye(c, 50, y - 13, 4, a.eye, o); }
    else[34, 50].forEach(x => { c.fillStyle = a.eye; c.fill(ell(x, y - 13, 4.2, 4.6)); c.fillStyle = '#fff'; c.fill(ell(x + 1.4, y - 14.8, 1.4, 1.4)); });
    if (o.mouth) shape(c, '#b5404f', ell(43, y - 1, 7, 2.4 + o.mouth * 5), 2); else line(c, curve(31, y - 5, 43, y + 5, 54, y - 5), 2.3);
    if (o.crown) crown(c, 38, y - 23);
  }

  function frog(c, a, o) {
    const t = o.t || 0, w = o.walk || 0, hop = Math.abs(Math.sin(t * 7)) * 15 * w, y = -24 - hop;
    limb(c, curve(18, y + 8, 22, y + 14, 25, -4 - hop * .8), 8, shade2(a.body, .84));
    const back = blobPath([[-22, y - 4], [-42, y + 4], [-42, y + 18], [-22, y + 21], [-6, y + 12]]);
    shape(c, a.body, back, 2.4); shape(c, a.body, blobPath([[-34, -9 - hop * .6], [-40, -1 - hop * .4], [-10, -1 - hop * .4], [-14, -8 - hop * .6]]), 2.2);
    const body = blobPath([[-30, y + 8], [-20, y - 18], [10, y - 28], [40, y - 20], [46, y - 2], [30, y + 16], [-10, y + 19]]);
    const b1 = ell(13, y - 24, 10, 10), b2 = ell(33, y - 23, 9.4, 9.6);
    merge(c, a.body, [body, b1, b2]);
    inside(c, [body], () => { c.fillStyle = a.belly; c.fill(blobPath([[50, y - 2], [30, y + 1], [6, y + 2], [-4, y + 22], [40, y + 24]])); c.fillStyle = a.dark; c.globalAlpha = .5;[[-14, -4, 5], [-4, -13, 4], [-18, 7, 4]].forEach(q => c.fill(ell(q[0], y + q[1], q[2], q[2] * .8))); c.globalAlpha = 1; });
    line(c, ell(4, y - 6, 5, 5), 2, a.dark); rub(c, [body, back], .28);
    limb(c, curve(10, y + 10, 14, y + 16, 15, -4 - hop * .8), 8.6, a.body);[-4, 2, 8].forEach(d => limb(c, curve(15, -4 - hop * .8, 15 + d * .7, -3 - hop * .8, 15 + d, -2 - hop * .8), 3, a.body));
    eye(c, 14, y - 25, 6.4, a.eye, o); eye(c, 34, y - 24, 6, a.eye, o);
    if (o.mouth) shape(c, '#b5404f', ell(28, y - 1, 13, 3 + o.mouth * 6), 2.2); else line(c, curve(8, y - 6, 28, y + 6, 45, y - 6), 2.5);
    if (o.crown) crown(c, 22, y - 32);
  }

  /* ===================================================================== elephant, giraffe, rhino, hippo, zebra */
  function giant(c, a, o) {
    const t = o.t || 0, w = o.walk || 0, k = a.kind, L = a.leg, bob = Math.sin(t * 9) * 1.4 * w + Math.sin(t * 2) * .6 * (1 - w), m = o.mouth || 0;
    const rx = a.rx, ry = a.ry, by = -L - ry * .72 + bob, lw = a.lw, D = a.dark;
    const leg = (x, ph) => { const sw = Math.sin(t * 9 + ph) * 7 * w, up = Math.max(0, Math.cos(t * 9 + ph)) * 4 * w; return { p: curve(x, by + ry * .3, x + sw * .3, by + ry * .3 + (L * .7), x + sw, -4 - up), x: x + sw, up }; };
    const foot = l => {
      const y = -3.4 - l.up;
      if (k === 'elephant' || k === 'rhino' || k === 'hippo') [-lw * .3, 0, lw * .3].forEach(d => { c.fillStyle = '#efe6d8'; c.fill(ell(l.x + d + 1, y + .8, lw * .15, 2)); });
      else limb2(c, curve(l.x, y - 3, l.x, y - 1, l.x + .6, y + 1), lw - .5, D);
    };
    /* tail */
    const tx = -rx + 2, wag = Math.sin(t * 3) * 4;
    limb(c, curve(tx, by - ry * .3, tx - 9, by, tx - 8 + wag, by + ry * .7), 3.6, a.body);
    if (k !== 'hippo') shape(c, D, ell(tx - 8 + wag, by + ry * .75 + 3, 3.4, 5.4), 2);
    /* far legs */
    [[-rx * .5, Math.PI], [rx * .68, 0]].forEach(q => { const l = leg(q[0], q[1]); limb(c, l.p, lw, shade2(a.body, .82)); foot(l); });
    const body = k === 'rhino' ? blobPath([[-rx - 3, by], [-rx + 3, by - ry * 1.15], [-6, by - ry * 1.02], [16, by - ry * 1.42], [rx + 6, by - ry * .6], [rx + 5, by + ry * .7], [10, by + ry * 1.18], [-rx * .8, by + ry * 1.05]]) : ell(0, by, rx, ry);
    let hx, hy, head, neck, hr;
    if (k === 'giraffe') { hx = 40; hy = by - 63 + Math.sin(t * 2) * 1.2; neck = poly([[2, by - ry * .75], [hx - 8, hy + 4], [hx + 5, hy + 8], [rx + 1, by + 2]]); head = blobPath([[hx - 12, hy - 7], [hx, hy - 12], [hx + 13, hy - 7], [hx + 26, hy + 2], [hx + 25, hy + 11], [hx + 10, hy + 11], [hx - 9, hy + 9]]); hr = 11; }
    else if (k === 'zebra') { hx = 38; hy = by - 27 + Math.sin(t * 2) * .8; neck = poly([[4, by - ry * .8], [hx - 13, hy - 4], [hx + 7, hy + 12], [rx + 1, by + 6]]); head = blobPath([[hx - 14, hy - 9], [hx, hy - 15], [hx + 14, hy - 9], [hx + 27, hy + 5], [hx + 25, hy + 17], [hx + 9, hy + 15], [hx - 11, hy + 10]]); hr = 14; }
    else if (k === 'elephant') { hx = 36; hy = by - 17 + Math.sin(t * 2) * .8; neck = ell(24, by - 8, 17, 18); head = ell(hx, hy, 20, 20.5); hr = 20; }
    else if (k === 'rhino') { hx = 45; hy = by - 5 + Math.sin(t * 2) * .8; neck = ell(30, by - 5, 18, 17); head = blobPath([[hx - 19, hy - 12], [hx - 2, hy - 17], [hx + 13, hy - 6], [hx + 27, hy + 1], [hx + 27, hy + 14], [hx + 8, hy + 17], [hx - 17, hy + 12]]); hr = 16; }
    else { hx = 42; hy = by - 9 + Math.sin(t * 2) * .8; neck = ell(28, by - 3, 17, 18); head = blobPath([[hx - 18, hy - 9], [hx - 5, hy - 19], [hx + 9, hy - 14], [hx + 20, hy - 6], [hx + 32, hy], [hx + 32, hy + 16], [hx + 12, hy + 21], [hx - 15, hy + 14]]); hr = 17; }
    /* near legs, then everything joined up */
    const nl = [[-rx * .72, 0], [rx * .42, Math.PI]].map(q => leg(q[0], q[1])); nl.forEach(l => { limb(c, l.p, lw, a.body); foot(l); });
    if (k === 'zebra' || k === 'giraffe') {   /* mane down the back of the neck */
      const n = 9, x0 = k === 'zebra' ? hx - 5 : hx - 7, y0 = hy - (k === 'zebra' ? 17 : 6), x1 = 2, y1 = by - ry * .95; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; limb(c, curve(x + 4, y + 5, x, y, x - 4, y - (k === 'zebra' ? 5 : 1)), 4.4, k === 'zebra' && i % 2 ? '#fff' : D); }
    }
    const far = k === 'elephant';
    if (far) shape(c, shade2(a.body, .82), blobPath([[hx + 8, hy - 16], [hx + 24, hy - 27], [hx + 33, hy - 12], [hx + 24, hy + 6], [hx + 10, hy + 6]]), 2.4);
    merge(c, a.body, [body, neck, head]); nl.forEach(l => limb2(c, l.p, lw, a.body));
    inside(c, [body, neck], () => {
      if (k !== 'zebra') { c.fillStyle = a.belly; c.fill(ell(2, by + ry * 1.05, rx * .8, ry * .42)); }
      if (k === 'zebra') [-32, -22, -12, -2, 8, 18].forEach((x, i) => line(c, curve(x, by - ry - 3, x + 7 - i, by - 2, x + 1, by + ry + 3), 4, D));
      if (k === 'zebra') [0, 1, 2, 3].forEach(i => line(c, curve(8 + i * 7, by - 18 - i * 6, 20 + i * 5, by - 12 - i * 6, 28 + i * 4, by - 2 - i * 5), 3.6, D));
      if (k === 'giraffe') { const sp = [[-27, -5, 6], [-15, -9, 7], [-1, -9, 7], [13, -8, 7], [-21, 5, 6], [-7, 4, 7], [8, 4, 7], [23, 1, 6]]; for (let i = 0; i < 6; i++) sp.push([17 + i * 3.8 - (i % 2) * 5, -20 - i * 7.6, 4.6]); sp.forEach((q, i) => { c.fillStyle = D; c.fill(poly([0, 1, 2, 3, 4].map(j => [q[0] + Math.cos(j * 1.257 + i) * q[2], by + q[1] + Math.sin(j * 1.257 + i) * q[2] * .92]))); }); }
    });
    if (k === 'zebra') nl.forEach(l => { c.save(); c.setLineDash([3.6, 5.4]); c.lineCap = 'butt'; c.strokeStyle = D; c.lineWidth = lw; c.stroke(l.p); c.restore(); foot(l); });
    if (k === 'rhino') { line(c, curve(17, by - ry * 1.2, 11, by, 18, by + ry * .95), 1.9, D); line(c, curve(-17, by - ry * .9, -11, by, -18, by + ry * .9), 1.9, D); }
    rub(c, [body, neck, head], .3);
    const ear = (x, y, rw, rh, r) => { shape(c, a.body, ell(x, y, rw, rh, r), 2.3); c.fillStyle = '#e9a2a0'; c.fill(ell(x, y, rw * .45, rh * .6, r)); };
    let ex = hx + 1, ey = hy - 4, er = 4.6;
    if (k === 'giraffe') {
      [[-3], [6]].forEach(q => { limb(c, curve(hx + q[0], hy - 9, hx + q[0], hy - 14, hx + q[0] - 1, hy - 18), 3.4, a.body); shape(c, D, ell(hx + q[0] - 1, hy - 20, 3.4, 3), 2); }); ear(hx - 13, hy - 8, 7, 3.8, .3);
      inside(c, [head], () => { c.fillStyle = a.belly; c.fill(ell(hx + 23, hy + 7, 10, 8)); }); ex = hx + 5; ey = hy - 3;
      if (m) shape(c, '#6b4a7c', blobPath([[hx + 18, hy + 8], [hx + 28, hy + 10], [hx + 33, hy + 20 + m * 5], [hx + 26, hy + 18]]), 2); else line(c, curve(hx + 25, hy + 7, hx + 18, hy + 10, hx + 12, hy + 7), 1.9);
      c.fillStyle = PENCIL; c.fill(ell(hx + 23, hy + 1, 1.5, 1.2));
    } else if (k === 'zebra') {
      ear(hx - 7, hy - 19, 4.4, 8.6, -.2); ear(hx + 3, hy - 19, 4.2, 8.4, .25);
      inside(c, [head], () => { c.fillStyle = D; c.fill(ell(hx + 25, hy + 12, 9, 9)); [[-7, -14, -9, 0, -6, 12], [-1, -15, -2, -8, 1, -5]].forEach(q => line(c, curve(hx + q[0], hy + q[1], hx + q[2], hy + q[3], hx + q[4], hy + q[5]), 3, D)); });
      ex = hx + 5; ey = hy - 3; if (m) { shape(c, '#b5404f', ell(hx + 16, hy + 15, 7, 2 + m * 5), 2); } c.fillStyle = '#fff'; c.fill(ell(hx + 23, hy + 7, 1.6, 1.3));
    } else if (k === 'elephant') {
      const lift = m * 34 + Math.sin(t * 2.4) * 2;
      if (m) shape(c, '#b5404f', ell(hx + 13, hy + 18, 6, 4 + m * 3), 2);
      limb(c, curve(hx + 15, hy + 5, hx + 27, hy + 20 - lift * .3, hx + 26, hy + 36 - lift, hx + 27, hy + 47 - lift * 1.3, hx + 36, hy + 43 - lift * 1.5), 10.5, a.body);
      [[24, 19], [26, 28], [26, 36]].forEach((q, i) => { if (!m) line(c, curve(hx + q[0] - 5, hy + q[1] + 1, hx + q[0], hy + q[1] + 2.4, hx + q[0] + 4.4, hy + q[1]), 1.5, D); });
      shape(c, '#fffaf0', blobPath([[hx + 7, hy + 11], [hx + 12, hy + 23], [hx + 24, hy + 26], [hx + 14, hy + 13]]), 2.1);
      const fl = Math.sin(t * 2.6) * 2.4, eP = blobPath([[hx - 6, hy - 17], [hx - 25, hy - 24], [hx - 37 - fl, hy - 7], [hx - 31 - fl, hy + 15], [hx - 15, hy + 19], [hx - 4, hy + 3]]); shape(c, shade2(a.body, .95), eP, 2.6); inside(c, [eP], () => { c.fillStyle = '#e0a5a2'; c.globalAlpha *= .55; c.fill(ell(hx - 20 - fl * .5, hy - 2, 11, 14)); }); rub(c, [eP], .25);
      ex = hx + 8; ey = hy - 5;
    } else if (k === 'rhino') {
      ear(hx - 13, hy - 17, 4.4, 7.4, -.3); ear(hx - 4, hy - 19, 4.2, 7, .2);
      shape(c, '#e9dfcc', blobPath([[hx + 17, hy + 1], [hx + 24, hy - 9], [hx + 34, hy - 25], [hx + 32, hy - 5], [hx + 29, hy + 4]]), 2.3); shape(c, '#e9dfcc', poly([[hx + 8, hy - 8], [hx + 15, hy - 18], [hx + 17, hy - 3]]), 2.2);
      if (m) shape(c, '#b5404f', ell(hx + 16, hy + 15, 8, 2.4 + m * 4), 2); else line(c, curve(hx + 26, hy + 10, hx + 18, hy + 14, hx + 9, hy + 10), 2);
      c.fillStyle = PENCIL; c.fill(ell(hx + 24, hy + 5, 1.7, 1.4)); ex = hx; ey = hy - 2;
    } else {
      ear(hx - 11, hy - 17, 4.4, 5, 0); ear(hx + 1, hy - 19, 4.2, 4.8, 0);
      inside(c, [head], () => { c.fillStyle = a.belly; c.globalAlpha *= .75; c.fill(ell(hx + 22, hy + 14, 17, 9)); });
      if (m) { shape(c, '#c4566a', blobPath([[hx + 30, hy + 4], [hx + 6, hy + 5], [hx - 1, hy + 12], [hx + 10, hy + 20 + m * 8], [hx + 29, hy + 18 + m * 9]]), 2.4); [[24, 6], [13, 7]].forEach(q => shape(c, '#fffaf0', poly([[hx + q[0], hy + q[1]], [hx + q[0] + 5, hy + q[1]], [hx + q[0] + 2.5, hy + q[1] + 8]]), 1.4)); }
      else { line(c, curve(hx + 31, hy + 9, hx + 18, hy + 15, hx + 3, hy + 8), 2.2); [[20], [12]].forEach(q => shape(c, '#fffaf0', poly([[hx + q[0], hy + 11], [hx + q[0] + 4, hy + 11], [hx + q[0] + 2, hy + 15.5]]), 1.2)); }
      [[21], [28]].forEach(q => { c.fillStyle = PENCIL; c.fill(ell(hx + q[0], hy - 2, 1.8, 1.4)); }); ex = hx + 1; ey = hy - 8;
    }
    eye(c, ex, ey, er, a.eye, o);
    if (o.crown) crown(c, hx - 1, hy - (k === 'giraffe' ? 20 : k === 'hippo' || k === 'rhino' ? 17 : k === 'zebra' ? 14 : 19));
  }

  const PLANS = { quad, fish, octopus, turtle, bird, newt, frog, giant };
  function animal(c, an, o) {
    o = o || {}; const t = o.t || 0;
    const blink = o.blink || ((t + an.name.length * .37) % 4.1) < .12;
    c.save(); PLANS[an.art.plan](c, an.art, Object.assign({}, o, { blink })); c.restore();
  }

  /* ===================================================================== plants, rocks, reef… */
  const leafy = (c, x, y, r, col) => { const pts = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU, k = i % 2 ? r * 1.06 : r * .9; pts.push([x + Math.cos(an) * k, y + Math.sin(an) * k * .92]); } const p = blobPath(pts); shape(c, col, p, 2.6); rub(c, [p], .4); };
  const trunk = (c, h, w, col) => shape(c, col || '#8c6242', blobPath([[-w, 1], [-w * .7, -h * .5], [-w * .8, -h], [w * .8, -h], [w * .7, -h * .5], [w * 1.1, 1]]), 2.4);
  const rockP = s => blobPath([[-20, 1], [-19, -14 - s * 4], [-6, -24 - s * 5], [11, -20], [21, -7], [18, 2]]);
  const blades = (c, col, n, h, sp) => { for (let i = 0; i < n; i++) { const s = i - (n - 1) / 2; line(c, curve(s * sp, 0, s * sp, -h * .6, s * sp * 1.9, -h + Math.abs(s) * 3), 5.6); } for (let i = 0; i < n; i++) { const s = i - (n - 1) / 2; line(c, curve(s * sp, 0, s * sp, -h * .6, s * sp * 1.9, -h + Math.abs(s) * 3), 2.8, col); } };
  const petals = (c, x, y, r, col, mid) => { for (let i = 0; i < 5; i++) shape(c, col, ell(x + Math.cos(i * TAU / 5 - 1.57) * r, y + Math.sin(i * TAU / 5 - 1.57) * r, r * .72, r * .72), 1.7); shape(c, mid || '#f6c33b', ell(x, y, r * .6, r * .6), 1.5); };
  const conifer = (c, col, snow) => { trunk(c, 14, 5); [[0, 26, 30], [-20, 22, 27], [-38, 16, 26]].forEach(q => { const p = poly([[-q[1], q[0] - 10], [0, q[0] - 10 - q[2]], [q[1], q[0] - 10]]); shape(c, col, p, 2.6); rub(c, [p], .35); if (snow) { c.fillStyle = '#fff'; c.fill(poly([[-q[1] * .42, q[0] - 10 - q[2] * .55], [0, q[0] - 11 - q[2] + 3], [q[1] * .42, q[0] - 10 - q[2] * .55], [q[1] * .15, q[0] - 10 - q[2] * .4], [-q[1] * .1, q[0] - 10 - q[2] * .5]])); } }); };
  const DECO = {
    tree: (c, s) => { trunk(c, 30, 6); leafy(c, 0, -52, 28, ['#5f9f4f', '#74b05a', '#4f8f4c'][s % 3]); },
    maple: (c, s) => { trunk(c, 30, 6); leafy(c, 0, -52, 27, ['#e07a3a', '#d95945', '#eeb23e'][s % 3]); },
    acacia: c => { trunk(c, 42, 4.5); shape(c, '#8ba14a', blobPath([[-38, -44], [-22, -60], [8, -64], [36, -54], [40, -44], [0, -40]]), 2.6); },
    palm: c => { limb(c, curve(0, 0, 3, -26, 10, -50), 7, '#a97c4e');[[-24, -48], [-14, -68], [12, -74], [34, -62], [36, -42]].forEach(q => shape(c, '#4e9a52', blobPath([[10, -48], [(q[0] + 10) / 2 - 3, (q[1] - 60) / 2], [q[0], q[1]], [(q[0] + 10) / 2 + 5, (q[1] - 42) / 2]]), 2.2)); },
    pine: c => conifer(c, '#4d8a63'), snowpine: c => conifer(c, '#5c8f86', true),
    bush: (c, s) => leafy(c, 0, -13, 17, ['#79b356', '#6aa554'][s % 2]),
    berry: (c, s) => { leafy(c, 0, -15, 19, '#6aa554');[[-9, -18], [2, -25], [9, -13], [-2, -9], [-12, -8]].forEach(q => shape(c, s % 2 ? '#5b62b8' : '#d8435a', ell(q[0], q[1], 3.6, 3.6), 1.6)); },
    flower: (c, s) => { line(c, curve(0, 0, 2, -8, 0, -15), 2.6, '#4f8f4c'); petals(c, 0, -19, 5.4, ['#e8718d', '#f6f3ff', '#8d7bc4', '#f59b4b'][s % 4], s % 4 === 1 ? '#f6c33b' : '#fdeeb0'); if (s % 2) { line(c, curve(11, 0, 11, -5, 12, -8), 2.4, '#4f8f4c'); petals(c, 12, -11, 3.8, '#fff'); } },
    grass: c => blades(c, '#7f9f45', 5, 20, 4.2), reed: c => { blades(c, '#6f9a52', 4, 40, 5);[[-13, -39], [5, -44]].forEach(q => shape(c, '#8c5a3a', ell(q[0], q[1], 3.6, 8), 2)); },
    fern: c => { [[-24, -18], [-14, -34], [2, -40], [18, -32], [26, -16]].forEach(q => shape(c, '#4c9458', blobPath([[0, 0], [q[0] * .5 - 5, q[1] * .7], [q[0], q[1]], [q[0] * .5 + 5, q[1] * .5]]), 2)); },
    mushroom: c => { shape(c, '#f5ead8', blobPath([[-6, 1], [-4, -14], [4, -14], [6, 1]]), 2.2); shape(c, '#d9534a', blobPath([[-16, -11], [-11, -25], [0, -29], [11, -25], [16, -11], [0, -9]]), 2.4); c.fillStyle = '#fff';[[-6, -19, 2.6], [5, -21, 3], [9, -14, 1.8]].forEach(q => c.fill(ell(q[0], q[1], q[2], q[2]))); },
    rock: (c, s) => { const p = rockP(s % 3); shape(c, ['#a7a9b4', '#b8b0a4', '#959aa8'][s % 3], p, 2.6); rub(c, [p], .4); line(c, curve(-8, -14, -2, -17, 4, -13), 1.8, '#777b88'); },
    cactus: c => { limb(c, curve(0, 0, 0, -20, 0, -44), 13, '#6da25c'); limb(c, curve(-2, -18, -17, -17, -16, -32), 8, '#6da25c'); limb(c, curve(2, -24, 17, -23, 16, -38), 8, '#6da25c'); limb2(c, curve(0, -2, 0, -20, 0, -44), 12.6, '#6da25c'); petals(c, 0, -52, 3.6, '#e8718d'); },
    bamboo: c => [-11, 0, 11].forEach((x, i) => { const h = 58 + (i % 2) * 14; limb(c, curve(x, 0, x, -h / 2, x + 1, -h), 6, '#8fc05a'); for (let y = 14; y < h; y += 15) line(c, curve(x - 3, -y, x, -y - 1, x + 3, -y), 1.8, '#5c8a35'); shape(c, '#6cab4b', blobPath([[x, -h + 4], [x + 9, -h - 7], [x + 18, -h - 2], [x + 8, -h + 6]]), 1.8); }),
    ice: c => { const p = poly([[-22, 1], [-15, -22], [-3, -34], [9, -20], [21, -12], [24, 1]]); shape(c, '#bfe3f5', p, 2.6); c.fillStyle = '#fff'; c.globalAlpha = .75; c.fill(poly([[-12, -20], [-3, -32], [1, -21], [-6, -10]])); c.globalAlpha = 1; },
    hay: c => { shape(c, '#e9c45a', ell(0, -17, 23, 17), 2.6);[13, 8, 3.5].forEach(r => line(c, ell(0, -17, r * 1.3, r), 1.8, '#b98f2e')); },
    lily: c => { shape(c, '#58a567', blobPath([[-22, 0], [-12, -9], [10, -9], [23, -1], [10, 7], [2, 0], [-8, 7]]), 2.2); petals(c, -2, -8, 5, '#f4a9c4'); },
    crystal: (c, s) => { const col = ['#a8d7f0', '#c9b3f2', '#f3b6d6'][s % 3];[[-12, 24, -.35], [10, 28, .3], [0, 42, 0]].forEach(q => { c.save(); c.translate(q[0], 0); c.rotate(q[2]); const p = poly([[-7, 1], [-8, -q[1] * .7], [0, -q[1]], [8, -q[1] * .7], [7, 1]]); shape(c, col, p, 2.4); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(poly([[-5, -4], [-5, -q[1] * .66], [-1, -q[1] * .8], [-1, -4]])); c.restore(); }); },
    coral: (c, s) => { const col = ['#ef7d6b', '#f3a64a', '#d977b4'][s % 3];[[0, 0, -2, -22, 0, -44], [-1, -14, -16, -18, -18, -36], [1, -18, 16, -20, 17, -38]].forEach(q => limb(c, curve(...q), 8, col)); limb2(c, curve(0, 0, -2, -22, 0, -44), 7.6, col); },
    kelp: c => [-9, 3, 14].forEach((x, i) => { const h = 62 - i * 9; limb(c, curve(x, 0, x + 12, -h * .25, x, -h * .5, x - 12, -h * .75, x + 2, -h), 5.4, ['#6f9a3e', '#839f3a', '#5e8a44'][i]); }),
    seaweed: c => [-7, 5].forEach((x, i) => limb(c, curve(x, 0, x + 8, -9, x, -18, x - 8, -26, x + 1, -34 + i * 8), 4.6, '#4f9e6e')),
    shell: c => { const p = blobPath([[-13, 0], [-15, -12], [0, -21], [15, -12], [13, 0]]); shape(c, '#f7cdbb', p, 2.3);[-7, 0, 7].forEach(x => line(c, curve(x * .3, -1, x * .8, -9, x * 1.1, -16), 1.6, '#c98873')); },
    star: c => { const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 16, an = i * TAU / 10 - 1.57; pts.push([Math.cos(an) * r, -10 + Math.sin(an) * r * .8]); } shape(c, '#f0915a', poly(pts), 2.3); },
    barrel: c => { shape(c, '#9c7148', blobPath([[-15, 1], [-19, -16], [-14, -33], [14, -33], [19, -16], [15, 1]]), 2.5);[-8, -25].forEach(y => line(c, curve(-17, y, 0, y + 3, 17, y), 3, '#6b4a2c')); },
    bubbles: c => [[-6, -8, 7], [7, -20, 5], [-3, -32, 4]].forEach(q => { c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(ell(q[0], q[1], q[2], q[2])); line(c, ell(q[0], q[1], q[2], q[2]), 1.8, 'rgba(255,255,255,.85)'); })
  };
  const deco = (c, kind, seed) => { c.save(); (DECO[kind] || DECO.rock)(c, seed || 0); c.restore(); };

  /* draw an animal into a <canvas> element, fitted and centred */
  function portrait(canvas, an, o) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), r = canvas.getBoundingClientRect();
    const w = r.width || +canvas.getAttribute('width'), h = r.height || +canvas.getAttribute('height');
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const c = canvas.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    const big = an.art.plan === 'giant', s = Math.min(w / (big ? 142 : 164), h / ((an.art.tall || 128) + (o && o.crown ? 16 : 0))); c.translate(w / 2 + (big ? -15 : 9) * s, h - 9 * s); c.scale(s, s);
    c.fillStyle = 'rgba(50,40,60,.14)'; c.fill(ell(0, 0, 42, 6)); animal(c, an, o || { t: 1 });
  }

  window.Art = { animal, deco, portrait, rub, PENCIL };
})();
