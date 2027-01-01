/* Real nature art, part 1: cats, wolves and foxes, bears, otters.
   Every animal faces right with its feet at y = 0. P = pose: { ph: walk phase or null, open: mouth 0..1, hurt }. */
(function () {
"use strict";
const { cap, ell, chain, cells, hex } = Paint, PI = Math.PI;
const mixc = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t) => mixc(c, '#33262a', t == null ? .3 : t);
const INK = '#2a1b18';
/* comb the fur of every part added since i0: which way it lies, and how long it is */
const comb = (p, i0, dir, fur) => { for (let i = i0; i < p.length; i++) { if (p[i].dir == null && dir != null) p[i].dir = dir; if (p[i].fur == null && fur != null) p[i].fur = fur; } };
/* vector helpers for faces */
const E = (c, x, y, rx, ry, f, r) => { c.beginPath(); c.ellipse(x, y, rx, ry, r || 0, 0, 7); c.fillStyle = f; c.fill(); };
const Q = (c, w, s, ...a) => { c.beginPath(); c.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 4) c.quadraticCurveTo(a[i], a[i + 1], a[i + 2], a[i + 3]); c.lineWidth = w; c.strokeStyle = s; c.stroke(); };
const poly = (c, pts, f, w) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
const blob = (c, pts, f, w) => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(pts[n - 1], pts[0]); c.beginPath(); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } };
/* a natural eye with a dark rim and a pale line under it. ang tilts it, col is the iris */
function eye(c, x, y, r, P, o) {
  o = o || {}; r *= o.k || .8; const col = o.col || '#c08a34';
  if (P.hurt || P.blink) { Q(c, r * .7, INK, x - r * 1.5, y - r * .2, x, y + r * .9, x + r * 1.6, y - r * .1); Q(c, r * .4, 'rgba(255,244,220,.35)', x - r * 1.3, y + r * .9, x, y + r * 1.7, x + r * 1.5, y + r * .8); return; }
  c.save(); c.translate(x, y); c.rotate(o.ang || 0); const path = () => { c.beginPath(); c.moveTo(-r * 1.5, r * .5); c.quadraticCurveTo(-r * .2, -r * 1.5, r * 1.6, -r * .1); c.quadraticCurveTo(r * .3, r * 1.2, -r * 1.5, r * .5); };
  Q(c, r * .55, 'rgba(255,244,220,.45)', -r * 1.4, r * 1.25, r * .2, r * 1.75, r * 1.9, r * .6);
  path(); c.fillStyle = INK; c.fill(); c.lineWidth = r * .6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); path(); c.clip(); E(c, r * .15, 0, r * 1.05, r * 1.02, dk(col, .35)); E(c, r * .15, r * .12, r * .92, r * .88, col); E(c, r * .15, r * .5, r * .6, r * .4, 'rgba(255,240,200,.35)');
  E(c, r * .24, 0, r * .46, r * .5, '#0d0808'); E(c, r * .48, -r * .4, r * .22, r * .22, '#fff'); c.restore();
}
const brow = (c, w, ...a) => Q(c, w * .5, 'rgba(42,27,24,.45)', ...a);

/* ------------------------------------------------------------------ legs. x,y = hip or shoulder, fx = where the foot rests */
function hind(p, o, ph, z, col) {
  const H = -o.y, sw = ph == null ? 0 : Math.sin(ph) * o.amp, up = ph == null ? 0 : Math.max(0, Math.cos(ph)) * H * .16, gx = o.fx + sw, k = o.k;
  p.push(...chain([[o.x, o.y, o.r], [o.x + H * .17 + sw * .4, -H * .66 - up * .3, o.r * .6 * k], [gx - H * .05, -H * .34 - up * .9, o.r * .31 * k], [gx, -Math.max(H * .09, o.r * .26 * k) - up, o.r * .26 * k]], { c: col, z }));
  p.push(ell(gx + o.paw * .62, -o.paw * .5 - up, o.paw, o.paw * .5, { c: o.pc || col, z: z + 3, fur: .7 })); if (z > 0) (p.toes = p.toes || []).push([gx + o.paw * .62, -up, o.paw]);
}
function fore(p, o, ph, z, col) {
  const H = -o.y, sw = ph == null ? 0 : Math.sin(ph) * o.amp, up = ph == null ? 0 : Math.max(0, Math.cos(ph)) * H * .15, gx = o.fx + sw, k = o.k;
  p.push(...chain([[o.x, o.y, o.r], [o.x - H * .08 + sw * .15, -H * .59 - up * .2, o.r * .56 * k], [gx - H * .02 - up * .3, -H * .3 - up * .9, o.r * .41 * k], [gx, -Math.max(H * .1, o.r * .36 * k) - up, o.r * .36 * k]], { c: col, z }));
  p.push(ell(gx + o.paw * .6, -o.paw * .52 - up, o.paw * 1.02, o.paw * .53, { c: o.pc || col, z: z + 3, fur: .7 })); if (z > 0) (p.toes = p.toes || []).push([gx + o.paw * .6, -up, o.paw]);
}
/* pointed tufts of hair, spreading between two angles */
function tufts(p, cx, cy, a0, a1, n, r0, len, cols, z, o) { o = o || {}; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), l = len * (.8 + .4 * Math.abs(Math.sin(i * 2.7 + r0))), x = cx + Math.cos(a) * r0, y = cy + Math.sin(a) * r0, b = a + (o.sweep || 0) + .22 * Math.sin(i * 1.9), w = o.w || len * .34; p.push(...chain([[x, y, w], [x + Math.cos(b) * l * .55, y + Math.sin(b) * l * .55, w * .66], [x + Math.cos(b + .2) * l, y + Math.sin(b + .2) * l, .5]], { c: cols[i % cols.length], z: z + (i % 3) * 1.3, flat: .8, fur: Math.min(6, len * .24) })); } }
const tailTo = (pts, sway) => pts.map((q, i) => [q[0], q[1] + sway * Math.pow(i / (pts.length - 1), 1.4) * 8, q[2]]);

/* the body every four-legged hunter shares */
function body(p, o, P) {
  const L = o.len, c = o.c, l = o.l, H = o.H, by = -H, d = dk(c, .32), ph = P.ph, amp = o.amp || H * .24, bob = ph == null ? 0 : Math.sin(ph * 2) * .9, y = by + bob;
  const hx = -39 * L, sx = 25 * L, k = o.legk || 1, paw = o.paw || 7.4, lc = o.legc || c, ld = dk(lc, .34);
  const h = { x: hx, y: y + 3, r: o.rh, fx: hx - 2, amp, k, paw, pc: o.pawc }, f = { x: sx, y: y + 5, r: o.rs || o.rb * .64, fx: sx - 1, amp, k, paw: paw * 1.04, pc: o.pawc };
  const i0 = p.length;
  hind(p, Object.assign({}, h, { x: hx + 4, fx: hx + (ph == null ? 14 : 3), pc: o.pawc && dk(o.pawc, .3) }), ph == null ? null : ph + PI, -17, ld); fore(p, Object.assign({}, f, { x: sx + 5, fx: sx + (ph == null ? 17 : 4), pc: o.pawc && dk(o.pawc, .3) }), ph, -17, ld);
  p.push(ell(15 * L, y, 27 * L, o.rb, { c, rot: -.05, m: 1, dir: PI * .97 }), ...chain([[14 * L, y + .5, o.rb], [-8 * L, y - (o.arch || 0), o.rw], [-31 * L, y - .5, o.rw * .95]], { c, m: 1 }), ell(hx + 1, y + 2, o.rh * 1.06, o.rh * 1.02, { c, z: 3, m: 1, dir: PI * .78 }));
  p.push(...chain([[23 * L, y + o.rb * .74, o.rb * .42], [0, y + o.rw * .84, o.rw * .42], [-22 * L, y + o.rw * .56, o.rw * .36]], { c: l, z: 3, m: 2, dir: PI * .95, fur: (o.fur || 1) * 2.6 }), ell(sx, y + 3, o.rs || o.rb * .7, o.rb * .95, { c, z: 5, rot: .2, m: 1, dir: PI * .62 }));
  hind(p, h, ph, 8, lc); fore(p, f, ph == null ? null : ph + PI, 9, lc);
  comb(p, i0, null, (o.fur || 1) * 1.7); return { y, hx, sx };
}
const claws = (c, xs) => xs.forEach(q => Q(c, .8, INK, q, -4.4, q + .8, -2.8, q + .4, -1.2));
const gape = (up, lo, c, o) => { /* open mouth: up = upper lip points, lo = lower jaw points (both back to front) */ poly(c, up.concat(lo.slice().reverse()), '#4a1418', .5); o = o || {}; const f = up[up.length - 1], b = lo[lo.length - 1]; blob(c, [[lo[0][0] + 1, lo[0][1] - 1], [(lo[0][0] + b[0]) / 2, (lo[0][1] + b[1]) / 2 - 3.6], [b[0] - 2, b[1] - 2], [(lo[0][0] + b[0]) / 2, (lo[0][1] + b[1]) / 2]], '#c06a68'); const w = o.w || 2.2, F = o.f || 5; [[f[0] - 1.5, f[1], 1], [f[0] - 5.6, f[1] + .2, .6]].forEach(q => poly(c, [[q[0] - w, q[1]], [q[0] + .4, q[1]], [q[0] - w * .4, q[1] + F * q[2]]], '#f6efdd', .3)); [[b[0] - 1.4, b[1], 1], [b[0] - 5, b[1], .55]].forEach(q => poly(c, [[q[0] - w, q[1]], [q[0] + .3, q[1]], [q[0] - w * .5, q[1] - F * .75 * q[2]]], '#f6efdd', .3)); };

/* ================================================================== CATS */
function catHead(p, X, Y, s, o, P) {
  const sn = o.sn || 1, f = x => X + (x > 6 ? 6 + (x - 6) * sn : x) * s, g = y => Y + y * s, c = o.hc || o.c, l = o.l, br = o.bridge || mixc(c, l, .25), op = P.open * .55;
  const R = (x, y) => { const px = 4, py = 8, a = op, dx = x - px, dy = y - py; return [px + dx * Math.cos(a) - dy * Math.sin(a), py + dx * Math.sin(a) + dy * Math.cos(a)]; }, j0 = R(3, 11), j1 = R(18.5, 13.9);
  const i0 = p.length;
  /* far ear, near ear */
  const ear = (dx, z, cc) => { if (o.ear === 'round') { p.push(ell(f(-9 + dx), g(-12), 5.6 * s, 5.8 * s, { c: cc, z, m: 3 }), ell(f(-8.2 + dx), g(-11), 3.2 * s, 3.5 * s, { c: '#6b3f30', z: z + 4, flat: .4, m: 3 })); } else { const k = o.earK || 1; p.push(...chain([[f(-5 + dx), g(-7), 6.4 * s], [f(-7.4 + dx), g(-7 - 9 * k), 4.6 * s], [f(-9.4 + dx), g(-7 - 18 * k), .7]], { c: cc, z, flat: .7, m: 3 }), ...chain([[f(-4.4 + dx), g(-9), 3.4 * s], [f(-7 + dx), g(-9 - 9 * k), 2 * s], [f(-8.6 + dx), g(-8 - 14 * k), .5]], { c: '#8a5c4e', z: z + 4, flat: .4, m: 3 })); if (o.ear === 'tuft') p.push(...chain([[f(-8.8 + dx), g(-20), 1.5], [f(-10.6 + dx), g(-27), 1.1], [f(-10 + dx), g(-32), .4]], { c: '#231d1b', z: z + 3, m: 3 })); } };
  ear(8.5, 6, dk(c, .3));
  p.push(ell(f(0), g(0), 14 * s, 13 * s, { c, z: 21, m: 3 }), cap(f(6), g(-2.9), 7.4 * s, f(22), g(2.1), 6.1 * s, { c: br, z: 22.5, m: 4 }), ell(f(19.5), g(7.1), 7.8 * s * (.6 + .4 * sn), 6 * s, { c: l, z: 25, rot: .12, m: 4 }), cap(f(j0[0]), g(j0[1]), 8.4 * s, f(j1[0]) - 1.5 * s, g(j1[1]) - .8 * s, 4.1 * s, { c: l, z: 20, m: 4 }), ell(f(2.4), g(7.6), 9.4 * s, 8.6 * s, { c: o.cheek || mixc(c, l, .35), z: 23.5, m: 3 }), ell(f(7.5), g(-6.9), 5.2 * s, 3.1 * s, { c, z: 28, rot: .25, m: 3 }));
  comb(p, i0, PI * .92, 1.15); ear(0, 23, c); comb(p, i0, -PI * .6, 1.3);
  return cx => {
    cx.save(); cx.translate(X, Y); cx.scale(s, s); const h = x => x > 6 ? 6 + (x - 6) * sn : x, N = h(22.4);
    if (P.open > .3) { const a = R(18.5, 9.6), b = R(5, 9.4); gape([[h(4), 9.4], [h(14), 12], [h(22), 11.6]], [[h(b[0]), b[1]], [h(a[0] - 1), a[1]]].concat([[h(a[0] + 2.4), a[1] - .4]]), cx, { f: 5.4 }); }
    blob(cx, [[N + 1, -2.4], [N + 4, -3], [N + 6.6, -2], [N + 6.4, .8], [N + 4, 2.8], [N + 2.4, .8]], dk(o.nose || INK, .25)); E(cx, N + 4.2, -1.4, 1.1, .4, 'rgba(255,255,255,.35)', .2);
    if (P.open <= .3) Q(cx, .9, INK, N + 3, 3.4, N + 3.6, 7.6, N + 1.2, 10.6, h(17), 13, h(9.6), 10.6);
    [[16, 6.2], [18.8, 8.2], [14, 8.4], [21.6, 6.8]].forEach(q => E(cx, h(q[0]), q[1], .6, .6, INK));
    eye(cx, h(9.8), -3, 2.65, P, { col: o.eye }); if (!P.hurt) { brow(cx, 1.5, h(5), -8, h(10), -8.8, h(14.8), -5); Q(cx, .7, INK, h(12.8), -2.4, h(15), 0, h(16.4), 2.2); }
    if (o.tear) Q(cx, 1.9, INK, h(12), -1.4, h(14), 3.6, h(10.4), 9.4);
    [[17, 6.4, 33, 6.6], [16.6, 8, 32, 12.4], [15, 8.2, 27, 17]].forEach(q => Q(cx, .34, 'rgba(255,250,235,.9)', h(q[0]), q[1], (h(q[0]) + q[2] * (.5 + .5 * sn)) / 2, q[1] - .8, q[2] * (.5 + .5 * sn), q[3])); cx.restore();
  };
}
const K = v => Math.max(0, Math.min(1, v));
const put = (c, to, k) => { const T = to; for (let i = 0; i < 3; i++) c[i] += (T[i] - c[i]) * k; };
const DARK = [46, 32, 26];
const tigerMark = (x, y, c, f, m, h) => { const w = f(x * .05, y * .09) * 9, s = Math.sin((x * .52 + w + (y > -34 ? y * .25 : 0))); const lim = m > 2.4 ? .62 : .42 + Math.max(0, (y + 52) * .012); const s2 = m > 2.4 ? Math.sin(x * .55 - y * .5 + w) : y > -38 ? Math.sin(y * .62 + w * .7) : s; put(c, DARK, K((s2 - lim) * 7) * (m > 3.4 ? 0 : 1)); };
const tabbyMark = (x, y, c, f, m) => { if (m > 3.4) return; const w = f(x * .06, y * .1) * 7, s = m > 2.4 ? Math.sin(y * .8 + x * .3 + w) : y > -32 ? Math.sin(y * .7 + w) : Math.sin(x * .46 + w); put(c, [98, 58, 30], K((s - .38) * 5) * .85); };
const spotMark = (x, y, c, f, m) => { if (m > 3.4) return; const q = cells(x * .24, y * .27); put(c, DARK, K((.3 - q[0]) * 9)); };
const roseMark = (x, y, c, f, m) => { if (m > 3.4) return; const u = m > 2.4 ? .3 : .125, q = cells(x * u, y * u * 1.12), n = f(x * .3, y * .3); if (m > 2.4) { put(c, [70, 66, 64], K((.3 - q[0]) * 8)); return; } const ring = K((q[0] - .2) * 12) * K((.44 - q[0]) * 12) * K((n - .34) * 9); put(c, [72, 68, 66], ring); put(c, [158, 152, 142], K((.2 - q[0]) * 8) * .5); };

/* rings with a warm middle: jaguars have big ones with dots inside, leopards have small ones */
const ringMark = (u0, ink, mid, dot) => (x, y, c, f, m) => { if (m > 3.4) return; const u = m > 2.4 ? .3 : u0, q = cells(x * u, y * u * 1.12), n = f(x * .3, y * .3); if (m > 2.4) { put(c, ink, K((.3 - q[0]) * 8)); return; } put(c, mid, K((.3 - q[0]) * 8) * .6); put(c, ink, K((q[0] - .24) * 12) * K((.47 - q[0]) * 12) * K((n - .43) * 9)); if (dot) put(c, ink, K((.085 - q[0]) * 30)); };
const CAT = {
  jaguar: { c: '#c8924c', l: '#f0e0c0', H: 52, len: 1, rb: 20.4, rw: 18, rh: 17.4, paw: 8.6, legk: 1.14, hs: 1.1, hx: 61, hy: -76, ear: 'round', eye: '#b98a34', nose: '#8d5a50', mark: ringMark(.1, [40, 28, 22], [156, 98, 46], 1), tail: [[-50, -58, 4.2], [-66, -48, 3.8], [-76, -32, 3.6], [-88, -28, 3.4], [-95, -36, 2]], tip: '#2e211c', tipAt: 3 },
  leopard: { c: '#dcb478', l: '#f6ead2', H: 56, len: 1, rb: 18, rw: 15, rh: 15.6, paw: 8, legk: 1.06, hs: .96, hx: 60, hy: -82, sn: .84, ear: 'round', eye: '#8fb0a0', nose: '#8d5a50', mark: ringMark(.15, [50, 36, 28], [186, 130, 74]), tail: [[-48, -60, 5], [-66, -52, 5], [-82, -38, 5.2], [-98, -42, 5], [-105, -54, 3]] },
  mountainlion: { c: '#b98a5c', l: '#efe2cc', H: 58, len: 1.02, rb: 17.6, rw: 14.4, rh: 16, paw: 7.8, legk: 1.04, hs: .9, hx: 62, hy: -84, sn: .7, ear: 'round', eye: '#b3a24e', nose: '#a4655a', mark: (x, y, c, f, m) => { if (m < 2.4) put(c, [142, 100, 66], K((f(x * .06, y * .1) - .5) * 4) * .5); }, tail: [[-50, -62, 4.4], [-68, -54, 4.2], [-82, -36, 4.2], [-97, -32, 4.2], [-106, -42, 2.6]], tip: '#4a3428', tipAt: 3 },
  serval: { c: '#d3a768', l: '#f6ebd4', H: 62, len: .78, rb: 15, rw: 11.6, rh: 13, paw: 5.8, legk: .84, hs: .8, hx: 48, hy: -92, sn: .74, ear: 'tall', earK: 1.55, eye: '#b9a04c', mark: (x, y, c, f, m) => { if (m > 3.4) return; const q = cells(x * .15, y * .17); put(c, [44, 32, 26], K((.3 - q[0]) * 9)); }, tail: [[-36, -64, 3.4], [-48, -58, 3.2], [-56, -46, 3.2], [-60, -36, 2]], tip: '#2e211c', tipAt: 2 },
  housecat: { kitty: 1, c: '#c08548', l: '#f1e2c8', H: 41, len: .82, rb: 13.6, rw: 12, rh: 12.4, rs: 10, paw: 4.9, legk: .86, hs: 1.12, hx: 40, hy: -66, eye: '#a9b64e', mark: tabbyMark, pawc: '#ecd9ba', tail: [[-36, -44, 3.6], [-52, -40, 3.2], [-64, -50, 3.2], [-68, -68, 3.2], [-62, -82, 1.8]], arch: 1 },
  lynx: { c: '#b29a7a', l: '#ece4d6', H: 54, len: .82, rb: 17, rw: 14.4, rh: 15.4, paw: 9.4, legk: 1.14, hs: 1.02, hx: 48, hy: -86, sn: .6, ear: 'tuft', earK: 1, eye: '#c39a45', nose: '#8d5a50', mark: (x, y, c, f, m) => { if (m < 2.4) put(c, [104, 78, 56], K((.2 - cells(x * .2, y * .2)[0]) * 9) * .7); }, tail: [[-36, -60, 4.6], [-44, -62, 4.6], [-50, -58, 4]], tip: '#231d1b', tipAt: 1, ruff: ['#efe8dc', '#8c7760'] },
  cheetah: { c: '#d2a566', l: '#f1e4c8', H: 65, len: .98, rb: 17.4, rw: 12, rh: 14, paw: 6.4, legk: .84, hs: .84, hx: 62, hy: -93, sn: .72, ear: 'round', eye: '#b8752c', tear: 1, mark: spotMark, tail: [[-46, -68, 3.4], [-64, -62, 2.9], [-78, -46, 2.9], [-92, -46, 3], [-99, -52, 1.6]], tip: '#2e211c', tipAt: 3, arch: -1 },
  snowleopard: { c: '#bdb9b0', l: '#f1eee8', H: 50, len: .96, rb: 18, rw: 15.4, rh: 16.6, paw: 9, legk: 1.12, hs: .95, hx: 58, hy: -77, sn: .68, ear: 'round', eye: '#a3b3a0', nose: '#8d6660', mark: roseMark, tail: [[-46, -54, 6.4], [-64, -44, 6.8], [-82, -36, 7.4], [-98, -44, 7.4], [-104, -58, 5]] },
  lion: { c: '#c99a58', l: '#ead2a6', H: 60, len: 1, rb: 19, rw: 16.8, rh: 16, paw: 7.6, hs: 1, hx: 63, hy: -90.5, ear: 'round', mane: ['#5e3218', '#8c5426', '#a8682f'], tail: [[-52, -66, 3], [-68, -58, 2.5], [-77, -40, 2.2], [-84, -28, 2]], tuft: '#4e2a16' },
  tiger: { c: '#cd7a30', l: '#f3e9d8', H: 58, len: 1.04, rb: 20, rw: 18, rh: 17, paw: 8.6, legk: 1.1, hs: 1.08, hx: 64, hy: -84, ear: 'round', eye: '#c79a3e', cheek: '#f3e9d8', nose: '#a4655a', mark: tigerMark, tail: [[-54, -64, 4.4], [-72, -56, 4], [-84, -38, 3.8], [-98, -36, 3.6], [-105, -46, 2]], tip: '#2e211c', tipAt: 3 }
};
function kittyHead(p, X, Y, s, o, P) {
  const f = x => X + x * s, g = y => Y + y * s, c = o.c, l = o.l, op = P.open, i0 = p.length;
  const ear = (dx, z, cc) => p.push(...chain([[f(-3 + dx), g(-6), 5.8 * s], [f(-4.6 + dx), g(-13), 4 * s], [f(-6 + dx), g(-20.5), .6]], { c: cc, z, flat: .6, m: 3 }), ...chain([[f(-2.2 + dx), g(-9), 3 * s], [f(-4 + dx), g(-13.4), 1.9 * s], [f(-5.2 + dx), g(-18), .4]], { c: '#a8786a', z: z + 3.4, flat: .4, m: 5 }));
  ear(9, 4, dk(c, .3)); p.push(ell(f(0), g(0), 12.4 * s, 11.4 * s, { c, z: 14, m: 3 }), ell(f(1), g(4), 10.4 * s, 8 * s, { c: mixc(c, l, .35), z: 15.5, m: 3 }), ...chain([[f(5), g(-1.4), 6.4 * s], [f(10.6), g(1.6), 4.4 * s]], { c: mixc(c, l, .2), z: 17, m: 4 }), ell(f(10), g(4.8), 4.9 * s, 3.7 * s, { c: l, z: 19, m: 4 }), ell(f(8), g(8.2 + op * 2.4), 4.6 * s, 2.9 * s, { c: l, z: 16.5, m: 4 }));
  comb(p, i0, PI * .92, 1); ear(-1, 15, c); comb(p, i0, -PI * .6, 1.1);
  return cx => { cx.save(); cx.translate(X, Y); cx.scale(s, s);
    if (op > .3) { poly(cx, [[4.6, 6.4], [9.4, 7.4], [14, 6.4], [12.6, 10], [8, 11]], '#4a1418'); blob(cx, [[6.4, 8.4], [9.6, 8.6], [11.6, 9.8], [8, 10.8]], '#c06a68'); [[12.8, 6.6, 3.4], [10.2, 7.2, 2.2]].forEach(q => poly(cx, [[q[0] - 1, q[1]], [q[0] + .8, q[1]], [q[0], q[1] + q[2]]], '#f6efdd')); }
    blob(cx, [[12.4, 1], [14.6, .7], [15.6, 1.8], [14.6, 3.2], [13.4, 2.6]], '#b9786c'); if (op <= .3) Q(cx, .6, INK, 14.2, 3.2, 14.2, 5, 12.6, 6, 10, 7, 7.4, 6.2);
    [[9.6, 4.2], [11, 5], [8.6, 5.4]].forEach(q => E(cx, q[0], q[1], .32, .32, INK)); eye(cx, 6.6, -1.6, 2.9, P, { col: o.eye, k: 1 }); Q(cx, .6, INK, 9.8, -1, 11, .2, 11.6, 1.6);
    [[10.4, 4, 25, 2.4], [10.4, 4.8, 25, 6.6], [9.6, 5.4, 22, 10.6]].forEach(q => Q(cx, .3, 'rgba(255,252,240,.95)', q[0], q[1], (q[0] + q[2]) / 2, q[1] - 1.4, q[2], q[3])); cx.restore(); };
}
function cat(id, P) {
  const o = CAT[id], p = [], sway = P.ph == null ? 0 : Math.sin(P.ph);
  const T = tailTo(o.tail, sway); p.push(...chain(T, { c: o.c, z: -6, m: 1, fur: id === 'snowleopard' ? 3.4 : 1.6 })); if (o.tip) p.push(...chain(T.slice(o.tipAt).map(q => [q[0], q[1], q[2] * 1.06]).concat(T.length - o.tipAt < 2 ? [[T[T.length - 1][0] - 1, T[T.length - 1][1] + 2, 3.4]] : []), { c: o.tip, z: -5 })); if (o.tuft) { const e = T[T.length - 1]; p.push(ell(e[0] - 2, e[1] + 5, 4.2, 6.6, { c: o.tuft, z: -3, fur: 4, dir: PI * .62 }), ...chain([[e[0] - 3, e[1] + 8, 3], [e[0] - 6, e[1] + 16, .4]], { c: o.tuft, z: -3, fur: 4, dir: PI * .62 })); }
  const b = body(p, o, P), HX = o.hx, HY = o.hy + (P.ph == null ? 0 : Math.sin(P.ph * 2 + 1) * 1.1) + (P.hurt ? 7 : 0) - P.open * 3;
  p.push(...chain([[b.sx - 4, b.y - 3, o.rb * .8], [(b.sx + HX) / 2 - 1, (b.y + HY) / 2 - 1, o.rb * .66], [HX - 5, HY + 4, 10.4 * o.hs]], { c: o.c, z: 6, m: 1, dir: PI * .84, fur: 2.2 }));
  if (o.mane) { const m = o.mane, x = HX, y = HY; p.push(ell(x - 20, y + 17.5, 17, 22, { c: m[0], z: 7, rot: .35, fur: 8, radial: [x - 3, y + 2] }), ell(x - 15, y + 32, 10, 13, { c: m[0], z: 9, fur: 8, dir: PI * .56 })); tufts(p, x - 19, y + 16, PI * .42, PI * 1.42, 17, 17, 21, [m[0], m[1], m[0]], 5, { w: 8 }); tufts(p, x - 13, y + 10, PI * .36, PI * 1.62, 17, 12, 17, [m[1], m[0], m[2]], 10, { w: 7.4 }); tufts(p, x - 7, y - .5, PI * .6, PI * 1.78, 13, 10, 15, [m[2], m[1], m[0]], 15, { w: 7 }); tufts(p, x - 11, y + 18, PI * .2, PI * .62, 7, 10, 24, [m[1], m[0]], 12, { w: 7.6 }); }
  if (o.ruff) tufts(p, HX - 3, HY + 7, PI * .32, PI * .92, 7, 6, 16 * o.hs, o.ruff, 17, { w: 5 });
  else if (!o.mane && !o.kitty) tufts(p, b.sx + 5, b.y + 5, PI * .25, PI * .6, 4, 7, 11, [o.l, mixc(o.c, o.l, .5)], 6, { w: 4 });
  const face = (o.kitty ? kittyHead : catHead)(p, HX, HY, o.hs, o, P);
  return { box: [-112, -128, 106, 7], fur: 1.7, n: 52000, parts: p, mark: o.mark, face: c => { face(c);   } };
}

/* ================================================================== WOLVES AND FOXES */
const DOG = {
  wolf: { c: '#8d877d', l: '#ddd6ca', d: '#4e4841', H: 60, len: .92, rb: 18.4, rw: 13.6, rh: 14.6, paw: 7, hs: 1, hx: 58, hy: -89, sn: 1, ek: 1, eye: '#c39a45', saddle: 1, ruff: ['#cbc3b6', '#847b70'], tail: [[-44, -60, 5], [-58, -52, 8], [-70, -38, 8], [-76, -24, 1]], tt: '#3f3a35' },
  redfox: { c: '#bd632c', l: '#efe6d8', d: '#8a4520', H: 47, len: .78, rb: 13.6, rw: 10.6, rh: 11.6, paw: 5.4, legk: .86, hs: .84, hx: 47, hy: -71, sn: 1, ek: 1.28, eye: '#b8812f', socks: 1, eartip: '#2c201b', ruff: ['#efe6d8', '#cf8a58'], tail: [[-34, -48, 4.4], [-52, -44, 9.4], [-74, -38, 10.6], [-94, -34, 2]], tt: '#f4eee4' },
  fennec: { c: '#d6b488', l: '#f8efdf', d: '#ab8455', H: 37, len: .66, rb: 12, rw: 9.6, rh: 10.6, paw: 4.8, legk: .86, hs: .84, hx: 39, hy: -58, sn: .66, ek: 1.62, ew: 1.55, eye: '#5a3a22', ruff: ['#f8efdf', '#cda878'], tail: [[-28, -38, 3.8], [-44, -34, 7.4], [-62, -28, 8], [-76, -24, 1.4]], tt: '#3e2f25' },
  arcticfox: { c: '#e6e5e1', l: '#faf9f6', d: '#c8c7c4', H: 40, len: .76, rb: 15, rw: 13, rh: 13.4, paw: 6.4, hs: .86, hx: 44, hy: -63, sn: .72, ek: .72, eye: '#8a6a3a', ruff: ['#f8f7f4', '#d5d4d0'], tail: [[-34, -42, 5], [-52, -38, 10], [-74, -32, 11], [-92, -28, 2]], tt: '#ffffff', fluffy: 1 },
  husky: { c: '#59585c', l: '#f3f1ed', d: '#363539', H: 57, len: .86, rb: 18, rw: 14.6, rh: 14.6, paw: 7.4, legk: 1.05, hs: .98, hx: 54, hy: -86, sn: .9, ek: .95, eye: '#8fc3de', legc: '#ebe8e2', mask: 1, ruff: ['#f3f1ed', '#77757a'], tail: [[-38, -64, 5], [-52, -78, 7], [-46, -96, 8], [-30, -94, 6], [-24, -84, 1.4]], tt: '#f3f1ed' }
};
function dog(id, P) {
  const o = DOG[id], p = [], s = o.hs, sway = P.ph == null ? 0 : Math.sin(P.ph), T = tailTo(o.tail, sway);
  p.push(...chain(T, { c: o.c, z: -4, fur: 4.4 })); { const a = T[T.length - 2], e = T[T.length - 1]; p.push(...chain([[a[0] + (e[0] - a[0]) * .25, a[1] + (e[1] - a[1]) * .25, a[2] * .96], [a[0] + (e[0] - a[0]) * .6, a[1] + (e[1] - a[1]) * .6, a[2] * .62], e], { c: o.tt, z: -2.6, fur: 4.4 })); for (let i = 1; i < T.length - 1; i++) tufts(p, T[i][0], T[i][1], PI * .45, PI * .95, 3, T[i][2] * .5, T[i][2] * 1.1, [o.c, o.d], -5, { w: T[i][2] * .4 }); }
  const b = body(p, o, P), X = o.hx, Y = o.hy + (P.ph == null ? 0 : Math.sin(P.ph * 2 + 1) * 1.1) + (P.hurt ? 8 : 0) - P.open * 3, f = x => X + x * s, g = y => Y + y * s, sn = o.sn;
  p.push(...chain([[b.sx - 5, b.y - 3, o.rb * .82], [(b.sx + X) / 2 - 2, (b.y + Y) / 2, o.rb * .72], [X - 5, Y + 4, 10 * s]], { c: o.c, z: 6, dir: PI * .84, fur: 3 }));
  tufts(p, X - 9 * s, Y + 13 * s, PI * .28, PI * .95, 9, 8 * s, 19 * s, o.ruff, 8, { w: 6 * s }); tufts(p, X - 12 * s, Y + 24 * s, PI * .3, PI * .74, 5, 8 * s, 17 * s, [o.ruff[0], o.l], 11, { w: 5.4 * s });
  if (o.saddle || o.fluffy) for (let i = 0; i < 0; i++) p.push(...chain([[b.sx - 6 - i * 9 * o.len, b.y - o.rw * .74, 5], [b.sx - 17 - i * 9 * o.len, b.y - o.rw * 1.02, .6]], { c: o.saddle ? o.d : o.c, z: 5, flat: .8 }));
  const i0 = p.length;
  const ear = (dx, z, c) => { const k = o.ek, w = o.ew || 1; p.push(...chain([[f(-4 + dx), g(-6), 6.6 * s * w], [f(-6.6 + dx), g(-6 - 10 * k), 4.6 * s * w], [f(-9 + dx), g(-6 - 20 * k), .7]], { c, z, flat: .7 }), ...chain([[f(-3.6 + dx), g(-9), 3.6 * s * w], [f(-6 + dx), g(-8 - 9 * k), 2.4 * s * w], [f(-8 + dx), g(-7 - 15 * k), .5]], { c: '#8a5f52', z: z + 4, flat: .4 })); if (o.eartip) p.push(...chain([[f(-7 + dx), g(-6 - 13 * k), 3.2 * s], [f(-9 + dx), g(-6 - 20 * k), .9]], { c: o.eartip, z: z + 4.6, flat: .5 })); };
  ear(8, 8, dk(o.c, .3)); const op = P.open * .5, R = (x, y) => { const dx = x - 3, dy = y - 6; return [3 + dx * Math.cos(op) - dy * Math.sin(op), 6 + dx * Math.sin(op) + dy * Math.cos(op)]; }, j1 = R(23 * sn, 9.4), j0 = R(4, 9);
  p.push(ell(f(0), g(0), 13 * s, 12 * s, { c: o.c, z: 21 }), ...chain([[f(5), g(-1), 8 * s], [f(5 + 11 * sn), g(2), 5.4 * s], [f(5 + 22 * sn), g(3.8), 4 * s]], { c: o.mask || o.l ? mixc(o.c, o.l, .3) : o.c, z: 23 }), ...chain([[f(3), g(5.4), 6.4 * s], [f(5 + 11 * sn), g(6.4), 4.4 * s], [f(5 + 20 * sn), g(6.8), 3.2 * s]], { c: o.l, z: 24.6 }), ...chain([[f(j0[0]), g(j0[1]), 6.4 * s], [f((j0[0] + j1[0]) / 2), g((j0[1] + j1[1]) / 2 + .6), 4 * s], [f(j1[0]), g(j1[1]), 2.8 * s]], { c: o.l, z: 20 }), ell(f(-1), g(6.6), 9.6 * s, 8.4 * s, { c: o.l, z: 23 }), ell(f(6.6), g(-5.6), 5 * s, 3 * s, { c: o.mask ? '#ffffff' : o.c, z: 27, rot: .25 }));
  if (o.mask) p.push(ell(f(8), g(-1), 7 * s, 5 * s, { c: '#ffffff', z: 24 }));
  tufts(p, f(-3), g(7), PI * .4, PI * .98, 5, 5 * s, 11 * s, [o.l, o.ruff[1]], 20, { w: 4 * s }); comb(p, i0, PI * .93, 1.2); ear(0, 22, o.c); comb(p, i0, -PI * .6, 1.4);
  return { box: [-112, -128, 102, 7], fur: 2, n: 52000, parts: p, mark: o.saddle ? (x, y, c, n, m) => { const k = K((b.y - 4 + n(x * .08, y * .1) * 10 - y) / 9) * K((b.sx + 12 - x) / 12) * K((x - b.hx + 14) / 10); put(c, [84, 77, 70], k * .75); } : o.socks ? (x, y, c, n, m) => { if (x < 40 && x > -44) put(c, [44, 32, 27], K((y + 25 + n(x * .2, y * .2) * 5) / 9)); } : o.fluffy || id === 'fennec' ? null : (x, y, c, n, m) => { }, face: c => {
    if (P.ph == null) claws(c, []); c.save(); c.translate(X, Y); c.scale(s, s); const N = 5 + 22 * sn;
    if (P.open > .3) { const a = R(23 * sn, 6.4), q = R(5, 7); gape([[5, 7.4], [N - 9, 9.6], [N + .5, 8.6]], [q, [(q[0] + a[0]) / 2, (q[1] + a[1]) / 2], a], c, { f: 5, w: 2 }); }
    blob(c, [[N - 1, -1], [N + 3, -1.6], [N + 5.4, .6], [N + 4, 4], [N, 3.4]], INK); E(c, N + 2, 0, 1.2, .5, 'rgba(255,255,255,.5)');
    if (P.open <= .3) Q(c, .85, INK, N + 2.6, 4, N + 1.6, 7.6, N - 4, 8, N - 10, 8.6, 6, 7.4);
    [[N - 6, 4.6], [N - 9, 5.6], [N - 3.4, 5.4]].forEach(q => E(c, q[0], q[1], .5, .5, INK));
    eye(c, 9.4, -2.2, 2.5, P, { col: o.eye }); if (!P.hurt) { brow(c, 1.5, 4.6, -7, 9.4, -7.8, 14, -4); Q(c, .65, INK, 12.4, -1.4, 14.4, .4, 16.4, .6); }  c.restore();
  } };
}

/* ================================================================== BEARS */
const BEAR = {
  brownbear: { c: '#76502f', l: '#96704c', muz: '#a98360', H: 52, len: 1, rb: 24, rw: 22, rh: 20.4, rs: 17, paw: 9.6, hs: 1, hx: 70, hy: -66, hump: 1, claw: '#d3c3a0' },
  polarbear: { c: '#e6dfcd', l: '#f5f0e3', muz: '#ece5d4', H: 56, len: 1.06, rb: 23, rw: 22, rh: 21, rs: 16.4, paw: 10, hs: .88, hx: 80, hy: -76, long: 1, claw: '#3a332e' },
  blackbear: { c: '#332e2d', l: '#4a4340', muz: '#9a7552', H: 49, len: .92, rb: 21, rw: 20, rh: 18.6, rs: 15, paw: 8.4, hs: .92, hx: 62, hy: -66, claw: '#8d8478' },
  sunbear: { c: '#26211f', l: '#3a3330', muz: '#b08a5e', H: 47, len: .8, rb: 18.6, rw: 16.6, rh: 16.4, rs: 14, paw: 8.6, hs: .92, hx: 53, hy: -66, claw: '#d8cbb0', chest: '#dfa63e' },
  panda: { c: '#ece8de', l: '#f8f5ee', muz: '#f4f0e6', H: 49, len: .88, rb: 24, rw: 24, rh: 21, rs: 17, paw: 9, hs: 1.06, hx: 58, hy: -64, panda: 1, claw: '#6b645c' }
};
function bear(id, P) {
  const o = BEAR[id], p = [], s = o.hs, black = '#2c2727'; if (o.panda) o.legc = black;
  p.push(ell(-39 * o.len - o.rh + 2, -o.H - 2, 4.6, 4.4, { c: o.c, z: -4 }));
  const b = body(p, Object.assign({ amp: 9, legk: 1.16, fur: 1.5, arch: 2 }, o), P), X = o.hx + (P.hurt ? -2 : 0), Y = o.hy + (P.ph == null ? 0 : Math.sin(P.ph * 2 + 1) * 1.1) + (P.hurt ? 7 : 0) - P.open * 5, f = x => X + x * s, g = y => Y + y * s, hc = o.c, ec = o.panda ? black : hc, L = o.long ? 1.1 : o.panda ? .74 : 1;
  /* deep belly, shoulder hump */
  p.push(ell(-8 * o.len, b.y + 6, 32 * o.len, o.rw * .9, { c: o.c, z: 2, dir: PI * .95, fur: 2.6 })); if (o.hump) p.push(ell(b.sx - 3, b.y - 15, 20, 14, { c: o.c, z: 4, dir: PI * .85, fur: 3.4 }));
  if (o.panda) p.push(...chain([[b.sx - 1, b.y - 11, 9.4], [b.sx + 1, b.y - 1, 13], [b.sx + 1, b.y + 12, 12]], { c: black, z: 15, dir: PI * .6, fur: 2.6 }));
  p.push(...chain([[b.sx - 4, b.y - 4, o.rb * .92], [(b.sx + X) / 2 - 1, (b.y + Y) / 2 - 2, o.rb * (o.long ? .66 : .82)], [f(-5), g(1), 14.6 * s]], { c: hc, z: 5, dir: PI * .84, fur: 3 }));
  if (o.chest) p.push(...chain([[b.sx + 9, b.y - 12, 2.6], [b.sx + 15, b.y + 1, 4.4], [b.sx + 11, b.y + 13, 3]], { c: o.chest, z: 20, flat: .5, dir: PI * .6, fur: 1.6 }));
  const i0 = p.length, op = P.open * .42, T = (x, y) => { const dx = x - 5, dy = y - 9; return [f(5 + dx * Math.cos(op) - dy * Math.sin(op)), g(9 + dx * Math.sin(op) + dy * Math.cos(op))]; }, a = T(7, 11), e = T(8 + 16 * L, 13.6);
  const ear = (dx, dy, z, c) => p.push(ell(f(-7 + dx), g(-12.4 + dy), 5 * s, 5.2 * s, { c, z }), ell(f(-6.4 + dx), g(-11.4 + dy), 2.7 * s, 2.9 * s, { c: o.panda ? '#1f1b1b' : mixc(c, '#2a1c16', .5), z: z + 3.4, flat: .4 }));
  ear(11, -.6, 3, dk(ec, .3));
  p.push(ell(f(0), g(0), 14.6 * s, 13.4 * s, { c: hc, z: 12 }), ell(f(-1), g(6), 12.6 * s, 10.6 * s, { c: hc, z: 13 }), ...chain([[f(6), g(1), 9.6 * s], [f(6 + 11 * L), g(5), 7 * s], [f(6 + 20 * L), g(7.4), 5.4 * s]], { c: o.muz, z: 15.4 }), cap(a[0], a[1], 7 * s, e[0], e[1], 3.9 * s, { c: o.muz, z: 13.4 }), ell(f(4), g(-3), 9 * s, 7.4 * s, { c: hc, z: 17 }));
  if (o.panda) p.push(ell(f(9), g(.6), 4.4 * s, 5.8 * s, { c: black, z: 27, flat: .4, rot: .5, fur: .9 }));
  comb(p, i0, PI * .93, 1.5); ear(0, 0, 17, ec); comb(p, i0, -PI * .6, 1.6);
  return { box: [-86, -112, 118, 7], fur: 2.6, n: 60000, parts: p, face: c => {
    (p.toes || []).forEach(q => [.3, .52, .72, .9].forEach((k, i) => { const x = q[0] + q[2] * k, y = q[1] - q[2] * (.24 + i * .035); Q(c, 1.15, dk(o.claw, .15), x, y, x + 1.9, y + .3, x + 2.4, q[1] - .3); })); p.toes = null;
    c.save(); c.translate(X, Y); c.scale(s, s); const N = 6 + 20 * L;
    if (P.open > .3) { const u = [[7, 11.4], [N - 8, 12.6], [N + 1, 12]], w = T(7, 12).map((v, i) => (v - (i ? Y : X)) / s), z = T(8 + 16 * L, 10.6).map((v, i) => (v - (i ? Y : X)) / s); gape(u, [w, [(w[0] + z[0]) / 2, (w[1] + z[1]) / 2], z], c, { f: 4.8, w: 2.1 }); }
    else Q(c, .85, 'rgba(30,20,17,.9)', N + 3.4, 9.4, N + 2.8, 12.4, N - 2, 12.6, N - 10, 13.2, N - 14, 14.4);
    blob(c, [[N, 2.6], [N + 3.4, 1.9], [N + 6, 3.6], [N + 5.4, 7.6], [N + 2, 8]], '#1f1716'); E(c, N + 3.4, 3.6, 1.2, .5, 'rgba(255,255,255,.4)'); E(c, N + 4.4, 6, .7, .5, '#080505');
    eye(c, 9.6, .4, 1.95, P, { col: '#5e3a20', k: .9 }); c.restore(); } };
}

/* ================================================================== OTTERS */
function otter(id, P) {
  const sea = id === 'seaotter', c = sea ? '#563d2f' : '#70503a', l = sea ? '#d3c0a6' : '#bfa382', p = [], ph = P.ph, sw = ph == null ? 0 : Math.sin(ph), s = sea ? 1.12 : 1, bob = ph == null ? 0 : Math.sin(ph * 2) * 1.4;
  p.push(...chain(tailTo([[-34, -20, 10], [-54, -16, 7.6], [-76, -9, 5], [-98, -5, 1.4]], -sw * .6), { c, z: -2 }));
  const o = { amp: 7, k: 1.1, paw: 6.4 }, d = dk(c, .32); hind(p, Object.assign({ x: -26, y: -20, r: 10, fx: ph == null ? -14 : -24 }, o), ph == null ? null : ph + PI, -15, d); fore(p, Object.assign({ x: 24, y: -20, r: 8, fx: ph == null ? 34 : 26 }, o), ph, -15, d);
  p.push(...chain([[-32, -22, 14], [-12, -28 + bob, 16], [10, -29 - bob, 15.4], [30, -34, 13]], { c }), ...chain([[-22, -15, 7], [2, -18, 7.6], [28, -26, 8]], { c: l, z: 4.6 }));
  hind(p, Object.assign({ x: -30, y: -21, r: 12.6, fx: -31 }, o), ph, 6, c); fore(p, Object.assign({ x: 20, y: -22, r: 9.6, fx: 19 }, o), ph == null ? null : ph + PI, 7, c);
  const X = 50, Y = -50 + (P.hurt ? 8 : 0) - P.open * 2, f = x => X + x * s, g = y => Y + y * s; p.push(...chain([[24, -34, 13.6], [38, -42, 11.6], [X - 3, Y + 3, 11 * s]], { c, z: 4, dir: PI * .85 }), ...chain([[30, -26, 7.6], [43, -36, 7], [X + 2, Y + 10, 6]], { c: l, z: 10 }));
  p.push(ell(f(4), g(-10), 3.4 * s, 3.2 * s, { c: d, z: 8 }), ell(f(0), g(0), 13 * s, 11.6 * s, { c: sea ? mixc(c, l, .5) : c, z: 21 }), ell(f(3), g(6), 11 * s, 7.4 * s, { c: l, z: 23 }), ell(f(12), g(3), 8.6 * s, 6.4 * s, { c: l, z: 24 }), ell(f(10 - P.open * 1.6), g(9 + P.open * 3), 6.6 * s, 3.6 * s, { c: l, z: 21.6 }), ell(f(-8.6), g(-6.6), 3.6 * s, 3.4 * s, { c, z: 25 }));
  comb(p, 0, null, 1.3); return { box: [-108, -78, 86, 7], fur: 1.3, n: 40000, parts: p, face: k => { k.save(); k.translate(X, Y); k.scale(s, s);
    if (P.open > .3) gape([[4, 6.4], [11, 8], [18, 7]], [[5, 8], [10, 13], [15, 12.4]], k, { f: 3.6, w: 1.7 }); blob(k, [[16, -3], [20.4, -3.4], [22, -.6], [19.4, 2], [16.4, 1]], INK); E(k, 19, -2, 1.1, .5, 'rgba(255,255,255,.5)'); if (P.open <= .3) Q(k, .85, INK, 19, 2, 18, 6, 13.6, 6.4, 9, 7, 5.6, 4.6);
    eye(k, 7.4, -3.4, 2.4, P, { col: '#4a2f1e' }); if (!P.hurt) brow(k, 1.4, 3, -7.8, 7.4, -8.6, 11.6, -5.6); [[14, 3.4, 27, 2], [13.6, 4.8, 27, 7], [12.6, 5.6, 23, 12]].forEach(q => Q(k, .34, 'rgba(255,250,235,.9)', q[0], q[1], (q[0] + q[2]) / 2, q[1] - 1, q[2], q[3])); k.restore(); } };
}
/* toe lines */
const toed = f => P => { const b = f(P), g = b.face; b.face = (c, st, x) => { (b.parts.toes || []).forEach(q => [.22, .5, .76].forEach(k => Q(c, .55, 'rgba(38,24,20,.6)', q[0] + q[2] * (k - .02), q[1] - q[2] * .66, q[0] + q[2] * (k + .12), q[1] - q[2] * .42, q[0] + q[2] * (k + .06), q[1] - q[2] * .16))); g(c, st, x); }; return b; };
window.BeastKit = { E, Q, poly, blob, eye, brow, tufts, hind, fore, body, gape, comb, mixc, dk, put, K, INK, DARK, tailTo, claws };
window.Beasts = window.Beasts || {};
Object.keys(CAT).forEach(id => { Beasts[id] = toed(P => cat(id, P)); }); Object.keys(DOG).forEach(id => { Beasts[id] = toed(P => dog(id, P)); }); Object.keys(BEAR).forEach(id => { Beasts[id] = toed(P => bear(id, P)); });
Beasts.otter = toed(P => otter('otter', P)); Beasts.seaotter = toed(P => otter('seaotter', P));
})();
