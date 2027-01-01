/* Real nature art, part 3: animals from the San Diego Zoo's list that needed shapes of their own. */
(function () {
"use strict";
const { cap, ell, chain, cells } = Paint, { E, Q, poly, blob, eye, brow, tufts, body, hind, fore, comb, mixc, dk, put, K, INK, tailTo, claws, bead, nails, pillar, hoofed, toes, feather, hippo } = BeastKit, PI = Math.PI;
const bobOf = (P, k) => P.ph == null ? 0 : Math.sin(P.ph * 2 + 1) * (k || 1.1);
const smile = (c, w, ...a) => Q(c, w, INK, ...a);

function redpanda(P) {
  const c = '#a9512a', l = '#2e1d19', w = '#f4ead9', p = [], sw = P.ph == null ? 0 : Math.sin(P.ph), o = P.open;
  p.push(...chain(tailTo([[-32, -38, 6], [-50, -33, 9], [-72, -24, 10], [-94, -19, 9], [-108, -22, 5]], sw), { c, z: -5, m: 6, fur: 3.6 }));
  const b = body(p, { len: .82, H: 36, c, l, legc: l, rb: 15.6, rw: 14.6, rh: 15, rs: 11, paw: 6.2, legk: 1.25, fur: 1.5, arch: 2 }, P), X = 43, Y = -56 + bobOf(P) + (P.hurt ? 6 : 0) - o * 2;
  p.push(...chain([[b.sx - 4, b.y - 2, 13.6], [(b.sx + X) / 2, (b.y + Y) / 2, 12.4], [X - 3, Y + 4, 11]], { c, z: 6, dir: PI * .84, fur: 2.6 }));
  p.push(ell(b.hx + 1, b.y - 1, 14, 12, { c, z: 13, flat: .5, fur: 3, dir: PI * .8 }), ell(b.sx - 1, b.y - 1, 10, 10, { c, z: 11, flat: .5, fur: 3, dir: PI * .7 }));
  const i0 = p.length, ear = (dx, z, k) => p.push(...chain([[X - 7 + dx, Y - 8, 6], [X - 9.6 + dx, Y - 17, 4.4], [X - 11.4 + dx, Y - 23, 1]], { c: k, z, flat: .7, m: 3 }), ell(X - 7.6 + dx, Y - 12, 3, 5, { c: '#4a2a20', z: z + 4, flat: .4, m: 3 }));
  ear(17, 5, dk(w, .2)); p.push(ell(X, Y, 15, 13, { c, z: 20, m: 3 }), ell(X - 6, Y + 5, 8, 7, { c: w, z: 22, m: 3 }), ell(X + 11.6, Y + 5, 8, 6.4, { c: w, z: 24, m: 3 }), ell(X + 10, Y + 9 + o * 4, 6.4, 3.6, { c: w, z: 22, m: 3 }), ell(X + 3, Y - 6.4, 4.4, 2.4, { c: w, z: 31, flat: .3, rot: -.3, m: 3 }), ...chain([[X + 4, Y + 3, 2.6], [X + 1.4, Y + 9, 2.4]], { c, z: 31, flat: .4, m: 3 }));
  comb(p, i0, PI * .92, 1.4); ear(-1, 21, w); comb(p, i0, -PI * .6, 1.6);
  return { box: [-118, -92, 76, 7], fur: 2, n: 46000, parts: p, mark: (x, y, k, f, m) => { if (m > 5) put(k, [224, 158, 104], K((Math.sin(x * .36 + f(x * .1, y * .1) * 1.4) - .15) * 5) * .75); }, face(k) {
    if (o > .3) { poly(k, [[X + 6, Y + 8.6], [X + 12, Y + 9.6], [X + 18, Y + 8.4], [X + 15, Y + 14], [X + 9, Y + 14]], '#4a1418'); blob(k, [[X + 9, Y + 11], [X + 13, Y + 11], [X + 14, Y + 13], [X + 10, Y + 13.4]], '#c06a68'); } else { smile(k, .8, X + 18.6, Y + 4.6, X + 18, Y + 8, X + 13, Y + 9, X + 9, Y + 9.4, X + 6.6, Y + 7.6); }
    blob(k, [[X + 15.4, Y - .6], [X + 19, Y - 1.2], [X + 20.8, Y + .8], [X + 18.6, Y + 3.2], [X + 16, Y + 2.4]], INK); E(k, X + 18, Y, 1, .45, 'rgba(255,255,255,.5)'); eye(k, X + 7, Y - 1.6, 2.6, P, { col: '#3e2417', k: .9 });
    [[X + 14, Y + 5, X + 28, Y + 3], [X + 14, Y + 6, X + 28, Y + 9]].forEach(q => Q(k, .34, 'rgba(255,250,235,.9)', q[0], q[1], (q[0] + q[2]) / 2, q[1] - 1, q[2], q[3])); } };
}

function koala(P) {
  const c = '#8f8c90', l = '#e9e5df', p = [], o = P.open;
  const b = body(p, { len: .58, H: 31, c, l, rb: 19, rw: 19.6, rh: 18.6, rs: 14, paw: 6.6, legk: 1.3, pawc: '#6d6a6e', fur: 2, arch: 5, amp: 6 }, P), X = 31, Y = -55 + bobOf(P) + (P.hurt ? 6 : 0) - o * 2;
  p.push(...chain([[b.sx - 4, b.y - 2, 15], [X - 7, Y + 11, 14]], { c, z: 5, fur: 3 }), ell(b.sx + 6, b.y + 5, 10, 11, { c: l, z: 10, flat: .6, fur: 3, dir: PI * .55 }));
  const i0 = p.length, ear = (x, y, z, k) => { p.push(ell(x, y, 11, 10.4, { c: k, z, flat: .5 }), ell(x + .6, y + 1.4, 6.8, 6.4, { c: '#d9cfc9', z: z + 5, flat: .3 })); tufts(p, x, y + 1, PI * .8, PI * 2.2, 22, 7.4, 4.6, [l, '#c9c5c4', '#b5b1b2'], z + 2, { w: 3 }); };
  ear(X + 15, Y - 13, 2, dk(c, .2)); p.push(ell(X, Y, 18, 16, { c, z: 18 }), ell(X + 5, Y + 8, 12, 8, { c: mixc(c, l, .5), z: 19 }), ell(X + 9, Y + 11 + o * 3, 7, 4.6, { c: l, z: 21 }));
  comb(p, i0, PI * .9, 1.6); ear(X - 13, Y - 11, 19, c);
  p.push(ell(X + 11.6, Y + 2.4, 5, 8, { c: '#2b2728', z: 33, flat: .6, fur: 0, rot: -.12, m: 9 }));
  return { box: [-56, -90, 66, 7], fur: 2.4, n: 50000, parts: p, face(k) { if (o > .3) { blob(k, [[X + 5, Y + 11], [X + 11, Y + 12], [X + 16, Y + 11], [X + 13, Y + 17], [X + 8, Y + 17]], '#5a1f22'); } else smile(k, .9, X + 16, Y + 11, X + 12, Y + 14, X + 6, Y + 12); E(k, X + 12.6, Y - 2, 1.5, 2.6, 'rgba(255,255,255,.22)', -.1); E(k, X + 13.6, Y + 8, .9, .6, '#0b0808'); bead(k, X + 3.4, Y - 3, 2, P, '#5a3a20'); bead(k, X + 17.4, Y - 3.4, 1.5, P, '#5a3a20'); } };
}

function gorilla(P) {
  const c = '#2f2b2e', g = '#8b8789', f = '#4a4143', p = [], ph = P.ph, q = v => ph == null ? null : ph + v, sn = v => ph == null ? 0 : Math.sin(ph + v), up = v => ph == null ? 0 : Math.max(0, Math.cos(ph + v)) * 5, o = P.open, X = 44, Y = -88 + bobOf(P) + (P.hurt ? 8 : 0) - o * 3, d = dk(c, .15);
  const arm = (x, fx, z, k, v) => { const s = sn(v) * 9, u = up(v); p.push(...chain([[x, -62, 15], [x + 2 + s * .4, -38, 10.6], [fx + s, -15 - u, 8.4], [fx + 2 + s, -6 - u, 7]], { c: k, z, fur: 3, dir: PI * .55 }), ell(fx + 6 + s, -4.6 - u, 7, 4.6, { c: f, z: z + 4, fur: 0, m: 9 })); };
  const leg = (x, fx, z, k, v) => { const s = sn(v) * 8, u = up(v); p.push(...chain([[x, -34, 16], [x + 7 + s * .5, -20, 11], [fx + s, -7 - u, 7]], { c: k, z, fur: 2.4, dir: PI * .55 }), ell(fx + 6 + s, -4 - u, 9, 4, { c: f, z: z + 4, fur: 0, m: 9 })); };
  leg(-24, -12, -18, d, PI); arm(28, 38, -18, d, 0);
  p.push(...chain([[-32, -42, 21], [-12, -50, 24], [12, -62, 26]], { c, m: 1, fur: 2.6, dir: PI * .8 }), ell(18, -66, 22, 23, { c, z: 4, m: 1, fur: 2.6, dir: PI * .7 }));
  leg(-32, -33, 7, c, 0); arm(18, 18, 10, c, PI);
  p.push(...chain([[18, -76, 21], [32, -84, 17], [X - 2, Y, 13]], { c, z: 6, fur: 2.4, dir: PI * .8 }), ell(X - 4.6, Y - 5.6, 14, 13, { c, z: 9, rot: -.5, fur: 2, dir: PI * .8 }), ell(X, Y, 14, 14, { c, z: 12, fur: 1.4, dir: PI * .8 }));
  p.push(ell(X + 6, Y + 1, 9, 10, { c: f, z: 17, fur: 0, m: 9 }), cap(X + 2, Y - 5, 3.8, X + 14, Y - 5, 3, { c: '#3b3335', z: 23, fur: 0, m: 9 }), ell(X + 10, Y + 9 + o * 2, 9.4, 7.4, { c: f, z: 18, fur: 0, m: 9 }), ell(X + 14.6, Y + 2.4, 4.4, 3.6, { c: '#3b3335', z: 25, fur: 0, m: 9 }), ell(X - 8, Y - 1, 3, 4, { c: f, z: 21, fur: 0, m: 9 }));
  return { box: [-66, -122, 76, 7], fur: 2.2, n: 56000, bump: .1, parts: p, mark: (x, y, k, n, m) => { if (m < 2) put(k, [146, 142, 144], K((-44 - y + n(x * .1, y * .1) * 14) / 10) * K((12 - x) / 14) * .85); }, face(k) { if (o > .3) { poly(k, [[X + 4, Y + 10], [X + 12, Y + 9.4], [X + 19, Y + 10], [X + 16, Y + 17], [X + 7, Y + 17]], '#5a1f22'); [[X + 7, 4], [X + 16, 4]].forEach(a => poly(k, [[a[0] - 1.4, Y + 10], [a[0] + 1.4, Y + 10], [a[0], Y + 10 + a[1]]], '#f4ecd8')); } else smile(k, 1, X + 19, Y + 10, X + 13, Y + 12.6, X + 4, Y + 10.6); [[X + 13, Y + 3], [X + 16.6, Y + 2.8]].forEach(a => E(k, a[0], a[1], 1.1, .9, '#0c0909')); eye(k, X + 7.4, Y - 1.6, 2.1, P, { col: '#6a3f22', k: .9 }); Q(k, .6, 'rgba(0,0,0,.5)', X + 3, Y + 4, X + 6, Y + 6, X + 9, Y + 4.4); } };
}

function capybara(P) {
  const c = '#8d653c', l = '#b08a5a', p = [], o = P.open;
  const b = body(p, { len: .92, H: 39, c, l, rb: 21, rw: 22, rh: 21, rs: 15, paw: 6, legk: .92, pawc: '#4a3626', fur: 2, arch: 1, amp: 8 }, P), X = 50, Y = -58 + bobOf(P) + (P.hurt ? 6 : 0) - o * 2, i0 = p.length;
  p.push(...chain([[b.sx - 4, b.y - 2, 19], [X - 10, Y + 8, 16]], { c, z: 5, fur: 2.6, dir: PI * .84 })); p.push(ell(X - 3, Y - 13, 3.6, 3.8, { c: dk(c, .3), z: 5 }));
  p.push(...chain([[X - 2, Y + 1, 14], [X + 12, Y + 3, 12.4], [X + 24, Y + 5, 11]], { c, z: 13 }), ell(X + 27, Y + 6, 8.4, 10.4, { c: mixc(c, l, .25), z: 16 }), cap(X + 4, Y + 12 + o * 3, 7, X + 22, Y + 14 + o * 6, 5.4, { c: l, z: 11 }), ell(X - 9, Y - 10, 4.2, 4.4, { c, z: 19 }), ell(X - 8.4, Y - 9.6, 2.3, 2.6, { c: '#4a3122', z: 23, flat: .4 })); comb(p, i0, PI * .95, 1.5);
  return { box: [-62, -84, 92, 7], fur: 2.4, n: 52000, parts: p, face(k) { if (o > .3) { poly(k, [[X + 10, Y + 13], [X + 24, Y + 14], [X + 33, Y + 14], [X + 27, Y + 21], [X + 14, Y + 19]], '#4a1418'); poly(k, [[X + 28, Y + 13.4], [X + 32, Y + 13.4], [X + 31.4, Y + 18], [X + 28.6, Y + 18]], '#f0dfb0'); } else smile(k, 1, X + 34, Y + 11, X + 30, Y + 16, X + 20, Y + 15, X + 14, Y + 15, X + 10, Y + 13); blob(k, [[X + 31, Y - 1], [X + 35, Y], [X + 35.6, Y + 4], [X + 32.6, Y + 5]], '#3a2a20'); E(k, X + 33, Y + 1.6, 1, 1.3, '#0c0808'); eye(k, X + 6, Y - 5.4, 2.2, P, { col: '#3a2418', k: .9 }); } };
}

function lemur(P) {
  const c = '#9b9793', l = '#efebe4', p = [], sw = P.ph == null ? 0 : Math.sin(P.ph), o = P.open;
  p.push(...chain(tailTo([[-28, -46, 4], [-42, -50, 6], [-55, -68, 7.4], [-57, -92, 7.6], [-47, -112, 7], [-34, -119, 4]], sw * .7), { c: l, z: -5, m: 6, fur: 3 }));
  const b = body(p, { len: .7, H: 43, c, l, rb: 14, rw: 12, rh: 13.4, rs: 10, paw: 5, legk: .9, fur: 1.4, arch: 2 }, P), X = 38, Y = -66 + bobOf(P) + (P.hurt ? 7 : 0) - o * 2, i0 = p.length;
  p.push(...chain([[b.sx - 4, b.y - 2, 12], [(b.sx + X) / 2, (b.y + Y) / 2, 10.4], [X - 3, Y + 4, 9]], { c, z: 6, dir: PI * .84, fur: 2.4 }));
  const ear = (dx, z, k) => p.push(...chain([[X - 5 + dx, Y - 6, 5], [X - 8 + dx, Y - 14, 4], [X - 10 + dx, Y - 19, 1]], { c: k, z, flat: .7, m: 3 })); ear(13, 5, dk(l, .2));
  p.push(ell(X, Y, 12.6, 11.6, { c: l, z: 18, m: 3 }), ell(X - 3, Y - 8, 9, 5, { c: '#7d7976', z: 22, m: 3, rot: -.2 }), ...chain([[X + 5, Y + 1, 6.6], [X + 13, Y + 4, 4.6], [X + 19, Y + 5.4, 3.2]], { c: '#4a4442', z: 21, m: 3 }), cap(X + 5, Y + 7, 4.6, X + 15, Y + 8.6 + o * 4, 2.6, { c: l, z: 19, m: 3 }), ell(X + 4.4, Y - 1.6, 5.4, 5, { c: '#2b2625', z: 27, flat: .4, m: 3 })); comb(p, i0, PI * .92, 1); ear(0, 19, l);
  return { box: [-72, -130, 68, 7], fur: 1.8, n: 42000, parts: p, mark: (x, y, k, f, m) => { if (m > 5) put(k, [34, 30, 30], K((Math.sin((y - x * .45) * .36) - .05) * 7)); }, face(k) { if (o > .3) poly(k, [[X + 7, Y + 7], [X + 13, Y + 8.4], [X + 19, Y + 7.6], [X + 15, Y + 13], [X + 9, Y + 12]], '#6a2a2c'); else smile(k, .7, X + 20, Y + 7, X + 15, Y + 9, X + 8, Y + 7.6); blob(k, [[X + 18, Y + 3], [X + 21.4, Y + 3], [X + 22, Y + 5.6], [X + 19, Y + 6.4]], '#171212');
    if (P.hurt || P.blink) Q(k, 1.2, '#d9c9b0', X + 1, Y - 2, X + 5, Y + .8, X + 9, Y - 2); else { E(k, X + 5, Y - 2, 3.5, 3.4, '#0d0808'); E(k, X + 5, Y - 2, 2.9, 2.8, '#d9822c'); E(k, X + 5.3, Y - 2, 1.2, 1.3, '#0d0808'); E(k, X + 6.2, Y - 3, .7, .7, '#fff'); } } };
}

function meerkat(P) {
  const c = '#c2a078', l = '#efe3cd', d = '#8f7152', p = [], ph = P.ph, s = ph == null ? 0 : Math.sin(ph), u = v => ph == null ? 0 : Math.max(0, Math.cos(ph + v)) * 5, bob = ph == null ? 0 : -Math.abs(s) * 3, o = P.open, X = 15, Y = -92 + bob + (P.hurt ? 8 : 0) - o * 2;
  p.push(...chain([[-10, -14, 5], [-26, -7, 4], [-46, -5, 3], [-62, -8 - s * 2, 1.4]], { c, z: -6 }), ell(-60, -8 - s * 2, 5, 2, { c: '#3a2a22', z: -4, rot: .1 }));
  const leg = (x, v, z, k) => p.push(...chain([[x, -20 + bob, 10], [x + 7, -12, 6.4], [x + s * v * 7, -4 - u(v > 0 ? 0 : PI), 4]], { c: k, z }), ell(x + 7 + s * v * 7, -3 - u(v > 0 ? 0 : PI), 7.4, 3, { c: k, z: z + 3 }));
  leg(4, -1, -12, dk(c, .25)); p.push(...chain([[17, -60 + bob, 5], [25, -48 + bob + s * 2, 3.6], [27, -38 + bob + s * 2, 2.8]], { c: dk(c, .25), z: -8 }));
  p.push(...chain([[-4, -22 + bob, 15], [-2, -40 + bob, 14], [3, -60 + bob, 11.6], [9, -76 + bob, 9]], { c, m: 1, dir: PI * .5 }), ...chain([[6, -24 + bob, 9], [8, -42 + bob, 8.6], [11, -62 + bob, 6.6]], { c: l, z: 6, m: 3, dir: PI * .5, fur: 2 })); leg(-6, 1, 7, c);
  p.push(...chain([[3, -64 + bob, 6.4], [9, -50 + bob - s * 2, 4], [18, -42 + bob - s * 2, 3]], { c, z: 15 })); const i0 = p.length;
  p.push(...chain([[9, -76 + bob, 9], [X - 2, Y + 3, 9]], { c, z: 5 }), ell(X, Y, 12, 11, { c: mixc(c, l, .35), z: 14, m: 4 }), ...chain([[X + 4, Y + 1, 7.4], [X + 12, Y + 4, 4.8], [X + 19, Y + 5.4, 3]], { c: mixc(c, l, .6), z: 17, m: 4 }), cap(X + 4, Y + 6, 4.6, X + 14, Y + 8 + o * 4, 2.4, { c: l, z: 15, m: 4 }), ell(X - 9, Y + .6, 3.4, 4.4, { c: '#2f2320', z: 20, m: 4, flat: .5 }), ell(X + 4.6, Y - 1.6, 5, 4, { c: '#3a2923', z: 24, m: 4, flat: .4, rot: .3 })); comb(p, i0, PI * .9, .9);
  return { box: [-68, -114, 48, 7], fur: 1.5, n: 38000, parts: p, mark: (x, y, k, f, m) => { if (m < 2 && y < -18) put(k, [132, 100, 72], K((Math.sin(y * .62) - .35) * 5) * K((2 - x + (y + 50) * -.2) / 6) * .7); }, face(k) { if (o > .3) poly(k, [[X + 6, Y + 7], [X + 13, Y + 8], [X + 19, Y + 7.4], [X + 14, Y + 13], [X + 8, Y + 12]], '#6a2a2c'); else smile(k, .7, X + 20, Y + 7, X + 14, Y + 9, X + 7, Y + 7.6); blob(k, [[X + 18, Y + 3], [X + 21.4, Y + 3.2], [X + 22, Y + 5.6], [X + 19, Y + 6.4]], '#1d1513'); bead(k, X + 5.4, Y - 2, 1.9, P, '#7a4a24'); } };
}

function camel(P) {
  const c = '#b58a5a', l = '#8a6238', p = [], ph = P.ph, q = v => ph == null ? null : ph + v, d = dk(c, .28), sw = ph == null ? 0 : Math.sin(ph), X = 62, Y = -116 + bobOf(P, 1.5) + (P.hurt ? 8 : 0), o = P.open;
  p.push(...chain([[-42, -74, 3.4], [-50, -62, 2.4], [-50 - sw * 3, -48, 1.8]], { c, z: -4 }), ell(-50 - sw * 4, -42, 2.6, 6, { c: l, z: -3, fur: 3 }));
  hoofed(p, -26, -62, 12, -21, 1, q(PI), 10, -15, d, 4, '#6b4c30'); hoofed(p, 22, -64, 11, 28, 0, q(0), 10, -15, d, 4, '#6b4c30');
  p.push(...chain([[-29, -70, 16], [-4, -68, 18], [20, -70, 17]], { c, dir: PI, fur: 2 }), ell(-31, -68, 15, 17, { c, z: 3 }), ell(20, -68, 13, 18, { c, z: 4, rot: .2 }), ...chain([[-20, -80, 15], [-20, -95, 9.6], [-19, -106, 4]], { c: mixc(c, l, .2), z: 1, fur: 3, dir: PI * .55 }), ...chain([[12, -80, 14], [12, -96, 9], [13, -107, 4]], { c: mixc(c, l, .2), z: 1, fur: 3, dir: PI * .55 }));
  hoofed(p, -34, -64, 13, -33, 1, q(0), 10, 6, c, 4.4, '#7a5838'); hoofed(p, 15, -66, 12, 15, 0, q(PI), 10, 7, c, 4.4, '#7a5838');
  p.push(...chain([[24, -74, 15], [41, -68, 11], [54, -80, 9], [X - 3, Y + 8, 8]], { c, z: 6, fur: 1.6 })); tufts(p, 42, -66, PI * .2, PI * .8, 8, 4, 15, [l, mixc(c, l, .5)], 8, { w: 5 }); const i0 = p.length;
  p.push(ell(X - 7, Y - 7, 4, 2.6, { c: d, z: 10, rot: .5 }), ell(X, Y, 9.6, 8.6, { c, z: 13 }), ell(X - 3, Y - 7, 7, 5, { c: l, z: 14, fur: 3 }), ...chain([[X + 3, Y + 2, 7.4], [X + 14, Y + 5, 6], [X + 23, Y + 8, 5.6]], { c: mixc(c, '#e6cfa6', .3), z: 15 }), cap(X + 5, Y + 9, 5, X + 20, Y + 14 + o * 5, 4, { c: mixc(c, '#e6cfa6', .2), z: 13 }), ell(X - 9, Y - 5, 3.6, 2.4, { c, z: 20, rot: .5 })); comb(p, i0, PI * .9, 1.1);
  return { box: [-62, -134, 96, 7], fur: 1.7, n: 50000, parts: p, face(k) { if (o > .3) poly(k, [[X + 10, Y + 11], [X + 20, Y + 12], [X + 28, Y + 11.4], [X + 24, Y + 17], [X + 13, Y + 15]], '#4a1418'); else smile(k, .9, X + 28.4, Y + 9, X + 24, Y + 14, X + 12, Y + 11.4); Q(k, 1.2, INK, X + 23.6, Y + 5, X + 26, Y + 3.8, X + 27.6, Y + 5.6); eye(k, X + 5.4, Y - 1.4, 2.3, P, { col: '#3a2418' }); Q(k, .9, INK, X + 2, Y - 4.4, X + 6.4, Y - 6.2, X + 10.4, Y - 2.6); } };
}

/* long low reptiles */
function reptile(id, P) {
  const A = id === 'alligator', c = A ? '#5d5f48' : '#6b6252', l = A ? '#b9b18a' : '#a39678', d = dk(c, .3), p = [], ph = P.ph, sw = ph == null ? 0 : Math.sin(ph), o = P.open, hy = P.hurt ? 5 : 0, y = A ? -19 : -25, F = [];
  p.push(...chain([[-28, y, 13], [-52, y + 5 + sw, A ? 10.4 : 9], [-78, y + 9 + sw * 2, A ? 7 : 5.6], [-112, y + (A ? 14 : 16) - sw * 4, 1.6]], { c, m: 1 }));
  const leg = (x, fx, z, k, v, s) => { const a = ph == null ? 0 : Math.sin(ph + v) * 7, u = ph == null ? 0 : Math.max(0, Math.cos(ph + v)) * 4; p.push(...chain([[x, y + 4, 7.4 * s], [x + (fx - x) * .7 - 3 + a * .4, y * .5 - u * .5, 5.4 * s], [fx + a, -3.4 - u, 3.8 * s]], { c: k, z, m: 1 })); toes(p, fx + a, -3.2 - u, 1.15 * s, k, z + 1); F.push([fx + a, -u, s]); };
  leg(-20, -12, -13, d, PI, 1); leg(26, 36, -13, d, 0, 1);
  p.push(...chain([[-30, y, 14], [-4, y - 2, A ? 15.4 : 16], [26, y - 1, 12.6]], { c, m: 1 }), ...chain([[-26, y + 9, 7], [0, y + 9, 8], [28, y + 7, 7]], { c: l, z: 3, m: 4 })); leg(-26, -33, 9, c, 0, 1.14); leg(20, 17, 9, c, PI, 1.14);
  let face;
  if (A) {
    for (let i = 0; i < 14; i++) { const x = 24 - i * 8.6, t = i < 7 ? 0 : (i - 7) / 7, yy = y - 14 + t * 20 + (i > 6 ? sw * t * 2 : 0); p.push(...chain([[x, yy + 3, 3.4 - t], [x - 2.4, yy - 3 + t * 1, .8]], { c: d, z: 6, m: 1 })); }
    const X = 46, Y = y - 2 + hy; p.push(...chain([[28, y - 1, 12], [X - 2, Y, 11]], { c, z: 3, m: 1 }), ell(X, Y, 12, 10, { c, z: 8, m: 1 }), ...chain([[X + 4, Y - o * 4, 9.4], [X + 20, Y + 2.4 - o * 9, 7.4], [X + 36, Y + 3 - o * 13, 6.4]], { c, z: 10, m: 1 }), ...chain([[X, Y + 7, 7], [X + 18, Y + 8 + o * 2, 5], [X + 35, Y + 8 + o * 3, 4]], { c: l, z: 7, m: 4 }), ell(X + 5, Y - 9 - o * 3, 5, 4.4, { c, z: 15, m: 1 }), ell(X + 38, Y - 2 - o * 13, 3.6, 2.6, { c, z: 15, m: 1 }));
    face = k => { const a = Y + 6.4; if (o > .3) { poly(k, [[X + 4, a], [X + 22, a - 6], [X + 42, a - 9], [X + 39, a + 3], [X + 20, a + 3]], '#a85a58'); for (let i = 0; i < 7; i++) { poly(k, [[X + 10 + i * 4.6, a - 3.6 - i * .9], [X + 12.8 + i * 4.6, a - 4.1 - i * .9], [X + 11.4 + i * 4.6, a + .6 - i * .7]], '#f6efd8'); poly(k, [[X + 12 + i * 4.2, a + 3], [X + 14.4 + i * 4.2, a + 3], [X + 13.2 + i * 4.2, a - .6]], '#f6efd8'); } } else { Q(k, 1, '#26261a', X + 42, Y + 5, X + 30, Y + 9, X + 20, Y + 7, X + 10, Y + 5, X + 2, Y + 8); for (let i = 0; i < 6; i++) poly(k, [[X + 13 + i * 4.8, Y + 7], [X + 15.4 + i * 4.8, Y + 7], [X + 14.2 + i * 4.8, Y + 10]], '#f2ead0'); } if (P.hurt || P.blink) Q(k, 1.2, INK, X + 2, Y - 10, X + 6, Y - 7.6, X + 9, Y - 10); else { E(k, X + 6, Y - 10 - o * 3, 2.9, 2.6, INK); E(k, X + 6, Y - 10 - o * 3, 2.3, 2, '#c2a044'); E(k, X + 6.2, Y - 10 - o * 3, .7, 1.9, '#0c0808'); } E(k, X + 40, Y - 3.4 - o * 13, 1, .7, '#15140c'); };
  } else {
    const X = 54, Y = y - 15 + hy; p.push(...chain([[24, y - 2, 12.6], [40, (y + Y) / 2, 10.4], [X, Y, 9]], { c, z: 3, m: 1 }), ...chain([[X - 1, Y, 9.4], [X + 13, Y + 2 - o * 3, 7.2], [X + 26, Y + 3 - o * 4, 4.6]], { c: mixc(c, l, .15), z: 8, m: 1 }), cap(X + 1, Y + 6, 6, X + 22, Y + 7.4 + o * 5, 3.2, { c: l, z: 7, m: 4 }), ...chain([[30, y + 6, 8], [44, Y + 12, 7], [X - 2, Y + 7, 6]], { c: l, z: 2, m: 4 }));
    face = k => { if (o > .3) { poly(k, [[X + 6, Y + 5], [X + 18, Y + 4], [X + 29, Y + 2], [X + 26, Y + 11], [X + 12, Y + 10]], '#7a3034'); Q(k, 1.6, '#d9c24e', X + 14, Y + 7, X + 30, Y + 8, X + 40, Y + 12); Q(k, 1.2, '#d9c24e', X + 36, Y + 10.4, X + 42, Y + 11, X + 47, Y + 9); Q(k, 1.2, '#d9c24e', X + 36, Y + 10.4, X + 41, Y + 14, X + 45, Y + 16); } else { Q(k, .9, '#231d16', X + 31, Y + 4, X + 20, Y + 8, X + 6, Y + 6); } eye(k, X + 8, Y - 3, 2, P, { col: '#8a5a28', k: .9 }); E(k, X + 27, Y + 1 - o * 4, 1.1, .7, '#15100a'); [[36, 2], [40, 5], [30, 4]].forEach(q => Q(k, .7, 'rgba(30,24,18,.5)', q[0], Y + 6 + q[1], q[0] + 3, Y + 11 + q[1], q[0] + 2, Y + 17 + q[1])); };
  }
  return { box: [-118, A ? -52 : -60, 104, 7], fur: 0, bump: .5, gloss: A ? .28 : .1, parts: p, mark: (x, yy, k, f, m) => { const a = cells(x * (A ? .22 : .42), yy * (A ? .26 : .46)); put(k, A ? [44, 46, 34] : [52, 46, 38], K((.14 - (a[1] - a[0])) * 9) * (m > 2 ? .3 : .55)); const n = f(x * .09, yy * .12); if (m < 2) put(k, A ? [126, 120, 78] : [138, 122, 92], K((n - .54) * 6) * .5); if (A && x < -34) put(k, [150, 142, 96], K((Math.sin(x * .36) - .5) * 5) * .5); }, face(k) { face(k); F.forEach((q, i) => { if (i > 1) [5, 8.4, 11].forEach((x, j) => Q(k, 1.2, '#1f1a14', q[0] + x, q[1] - 2 + j * .2, q[0] + x + 2, q[1] - 1.4, q[0] + x + 3, q[1] + .6)); }); } };
}

function tortoise(P) {
  const c = '#7b7466', l = '#a39a86', d = dk(c, .3), sh = '#5f5748', p = [], ph = P.ph, q = v => ph == null ? null : ph + v, o = P.open, F = [], X = 62, Y = -66 + bobOf(P, 1) + (P.hurt ? 12 : 0);
  p.push(...chain([[-42, -18, 4], [-52, -12, 1.4]], { c, z: -2, m: 2 })); F.push(pillar(p, -20, -28, 11, -16, 1, q(PI), 6, -16, d), pillar(p, 26, -28, 11, 33, 0, q(0), 6, -16, d));
  p.push(ell(-4, -31, 41, 11, { c: l, z: -3, m: 6 }), ell(-4, -49, 44, 29, { c: sh, z: 1, m: 1, flat: 1.1 }), ell(-4, -32, 47, 7, { c: mixc(sh, l, .2), z: 12, m: 1 })); F.push(pillar(p, -32, -27, 13, -34, 2, q(0), 6, 8, c), pillar(p, 24, -27, 12.6, 24, 0, q(PI), 6, 9, c));
  p.push(...chain([[28, -36, 11], [44, -42, 8.6], [53, -52, 7.4], [X - 3, Y + 2, 7.4]], { c, z: 2, m: 2 }), ell(X, Y, 10.4, 8.4, { c, z: 9, m: 2 }), ...chain([[X + 3, Y + .6, 7.4], [X + 10, Y + 2, 5.6], [X + 14, Y + 3, 4]], { c, z: 10, m: 2 }), cap(X, Y + 5, 5, X + 10, Y + 6.4 + o * 5, 3, { c: l, z: 9, m: 2 }));
  return { box: [-60, -82, 84, 7], fur: 0, bump: .5, gloss: .08, parts: p, mark: (x, y, k, f, m) => { if (m > 4) return; if (m > 1.5) { const a = cells(x * .3, y * .3); put(k, [54, 50, 42], K((.14 - (a[1] - a[0])) * 9) * .5); return; } const u = .062, a = cells(x * u + .2, (y + 60) * u * 1.05), e = K((a[1] - a[0]) * 12 - .4); put(k, [34, 30, 24], (1 - e) * .85); put(k, [128, 118, 94], K((Math.sin(a[0] * 42) - .2) * 3) * .35 * e); }, face(k) { F.forEach((f, i) => nails(k, f[0] + 1, f[1] - 2, i < 2 ? 6 : 7)); if (o > .3) poly(k, [[X + 4, Y + 4.6], [X + 11, Y + 5], [X + 18, Y + 4], [X + 13, Y + 9.6], [X + 6, Y + 9]], '#8a4a48'); else Q(k, .9, '#26211a', X + 18, Y + 4, X + 12, Y + 6.6, X + 4, Y + 5); bead(k, X + 5, Y - 2, 1.9, P, '#1c1410'); E(k, X + 16, Y + 1, .7, .6, '#15100c'); [[40, -44, 44, -38, 42, -32], [47, -52, 52, -46, 50, -40], [X - 6, Y - 2, X - 8, Y + 4, X - 5, Y + 8]].forEach(a => Q(k, .7, 'rgba(40,34,28,.5)', ...a)); } };
}

function penguin(P) {
  const c = '#26262b', w = '#f4f1ea', p = [], ph = P.ph, s = ph == null ? 0 : Math.sin(ph), u = v => ph == null ? 0 : Math.max(0, Math.cos(ph + v)) * 4, o = P.open, lean = s * 2, X = 7 + lean, Y = -92 + (P.hurt ? 7 : 0) - o * 3, F = [];
  [[10, PI, -10], [-3, 0, 6]].forEach(q => { const a = ph == null ? 0 : Math.sin(ph + q[1]) * 5, h = u(q[1]); p.push(cap(q[0] + 1, -14, 6, q[0] + a, -5 - h, 4, { c: q[2] < 0 ? '#3a3840' : c, z: q[2], m: 9 })); F.push([q[0] + a, h, q[2]]); });
  p.push(...chain([[-10, -14, 7], [-18, -7, 4], [-25, -3, 1]], { c, z: -3, dir: PI * .7 }));
  p.push(...chain([[-1, -22, 17], [lean * .4, -42, 20.4], [2 + lean * .8, -62, 17], [X - 1, Y + 10, 10.6]], { c, m: 1, dir: PI * .5 }), ...chain([[7, -20, 12], [9 + lean * .4, -42, 14.6], [9 + lean * .8, -62, 11.4]], { c: w, z: 6, m: 3, dir: PI * .5 }));
  p.push(ell(X, Y, 12.4, 11.6, { c, z: 10, m: 5, dir: PI * .8 }), ell(X + 5, Y + 1.6, 7.6, 7, { c, z: 12, m: 5 }));
  const fl = P.hurt ? .5 : o > .3 ? 1.1 : ph == null ? 0 : .25 + s * .15; p.push(...chain([[-9 + lean, -68, 6], [-15 - fl * 14, -50 - fl * 8, 6], [-13 - fl * 26, -30 - fl * 18, 2]], { c: mixc(c, '#5a5a66', .15), z: 17, flat: .5, m: 9, dir: PI * .55 }));
  return { box: [-52, -110, 42, 7], fur: 1, n: 30000, gloss: .12, parts: p, mark: (x, y, k, f, m) => { const q = x - lean * .8; if (m > 2.4 && m < 4) { const e = Math.hypot((q - 10) / 12.6, (y + 30) / 42); put(k, [34, 34, 40], K((1 - Math.abs(e - .93) * 9) * 3)); if (cells(x * .28, y * .28)[0] < .1) put(k, [40, 40, 46], .8); } if (m > 4 && m < 7) { const a = x - X, b = y - Y, e = Math.hypot((a - 1) / 9.5, (b + 1) / 8.6); put(k, [244, 240, 232], K((1 - Math.abs(e - 1) * 4.2) * 3) * K((4 - a) / 3)); } }, face(k) {
    F.forEach(q => { k.save(); k.translate(q[0], -q[1]); [[11, -1], [8.4, .8], [5, 1.6]].forEach(t => { Q(k, 3.2, q[2] < 0 ? '#2c2a2f' : '#1f1d22', 0, -4, t[0] * .6, -4.4, t[0], -1 + t[1] * .4); }); k.restore(); });
    const x = X + 11, y = Y + 1.6; if (o > .3) { poly(k, [[x, y + 2], [x + 15, y + 6], [x + 11, y + 8], [x - 1, y + 5.6]], '#1f1c20'); poly(k, [[x, y + 1], [x + 9, y + 3.4], [x, y + 4]], '#b0585a'); } poly(k, [[x - 1, y - 4], [x + 8, y - 3.2], [x + 15, y + 1.4], [x + 14, y + 3], [x + 7, y + 2], [x - 1, y + 3.4]], '#2b292e'); if (o <= .3) poly(k, [[x - 1, y + 2.4], [x + 8, y + 2.2], [x + 12, y + 3], [x + 6, y + 4.6], [x - 1, y + 5]], '#3c3a40'); Q(k, 1.8, '#d9d4cc', x + 9, y - 2.6, x + 9.8, y, x + 8.8, y + 2.6);
    blob(k, [[X + 1, Y - 5], [X + 6, Y - 6.6], [X + 11, Y - 3], [X + 8, Y - 1.4], [X + 4, Y - 2.4]], '#e79a9a'); bead(k, X + 5.4, Y - 1, 2, P, '#4a2c1c'); } };
}

Object.assign(window.Beasts, { redpanda, koala, gorilla, capybara, lemur, meerkat, camel, tortoise, penguin, pygmyhippo: P => hippo(P, 1), komodo: P => reptile('komodo', P), alligator: P => reptile('alligator', P) });
})();
