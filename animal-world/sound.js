/* ===========================================================================
   sound.js — music, nature sounds, animal voices and little game sounds
   ---------------------------------------------------------------------------
   Nothing is downloaded: every sound is made here with the Web Audio API.
   The tunes are original. Explore music changes with the section and the
   place; battle music is faster; the brain break is quiet, for thinking.

   Snd.play('mark')          a game sound
   Snd.call('lion')          that animal's voice
   Snd.music('explore', sec, level)  or 'battle', 'leader', or null
   Snd.hush(true)            quiet for the brain break
   =========================================================================== */
(function () {
  "use strict";
  const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const midi = n => 440 * Math.pow(2, (n - 69) / 12);

  /* ------------------------------------------------------------ the engine (works live, or offline for testing) */
  function engine(ctx, dest) {
    const G = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const out = G(1), comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; out.connect(comp); comp.connect(dest || ctx.destination);
    const bus = { music: G(.5), sfx: G(.8), amb: G(.32) };
    const len = ctx.sampleRate * 2.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rev = ctx.createConvolver(); rev.buffer = ir; const wet = G(.22); rev.connect(wet); wet.connect(out);
    Object.values(bus).forEach(b => b.connect(out)); bus.music.connect(rev); const sfxWet = G(.35); bus.sfx.connect(sfxWet); sfxWet.connect(rev);
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

    let cur = bus.sfx;   // where a sound goes if it does not say
    /* env = [[time, level], …] with times from the start of the note */
    const shape = (p, t, pts, exp) => { p.setValueAtTime(Math.max(1e-4, pts[0][1]), t + pts[0][0]); pts.slice(1).forEach(q => exp ? p.exponentialRampToValueAtTime(Math.max(1e-4, q[1]), t + q[0]) : p.linearRampToValueAtTime(q[1], t + q[0])); };
    const filt = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q || .7; return n; };
    function osc(o) {   /* {t, type, f:[[time,hz]…], v:[[time,gain]…], filter, vib:[rate,depth], rough:[rate,depth], to} */
      const s = ctx.createOscillator(), g = G(0), end = o.v[o.v.length - 1][0]; s.type = o.type || 'sine'; shape(s.frequency, o.t, o.f, true); shape(g.gain, o.t, o.v);
      if (o.vib) { const l = ctx.createOscillator(), lg = G(o.vib[1]); l.frequency.value = o.vib[0]; l.connect(lg); lg.connect(s.frequency); l.start(o.t); l.stop(o.t + end); }
      let n = s; if (o.filter) { const f = filt(o.filter[0], 1000, o.filter[2]); if (Array.isArray(o.filter[1])) shape(f.frequency, o.t, o.filter[1], true); else f.frequency.value = o.filter[1]; n.connect(f); n = f; }
      if (o.rough) { const r = G(1 - o.rough[1] / 2), l = ctx.createOscillator(), lg = G(o.rough[1] / 2); l.type = 'triangle'; l.frequency.value = o.rough[0]; l.connect(lg); lg.connect(r.gain); l.start(o.t); l.stop(o.t + end); n.connect(r); n = r; }
      n.connect(g); g.connect(o.to || cur); s.start(o.t); s.stop(o.t + end + .02);
    }
    function noise(o) {  /* {t, v, filter, rough, to} */
      const s = ctx.createBufferSource(), g = G(0), end = o.v[o.v.length - 1][0]; s.buffer = nb; s.loop = true; shape(g.gain, o.t, o.v);
      const f = filt(o.filter[0], 1000, o.filter[2]); if (Array.isArray(o.filter[1])) shape(f.frequency, o.t, o.filter[1], true); else f.frequency.value = o.filter[1]; s.connect(f); let n = f;
      if (o.rough) { const r = G(1 - o.rough[1] / 2), l = ctx.createOscillator(), lg = G(o.rough[1] / 2); l.frequency.value = o.rough[0]; l.connect(lg); lg.connect(r.gain); l.start(o.t); l.stop(o.t + end); n.connect(r); n = r; }
      n.connect(g); g.connect(o.to || cur); s.start(o.t, Math.random()); s.stop(o.t + end + .02);
    }

    /* ---------------------------------------------------------- instruments */
    const I = {
      pluck: (t, f, v, d) => { osc({ t, f: [[0, f], [.01, f]], v: [[0, 0], [.004, v], [.12, v * .45], [d * 1.7 + .3, 0]], to: bus.music }); osc({ t, f: [[0, f * 3.01], [.01, f * 3]], v: [[0, 0], [.003, v * .3], [.13, 0]], to: bus.music }); },
      marimba: (t, f, v, d) => { osc({ t, f: [[0, f], [.01, f]], v: [[0, 0], [.004, v * 1.1], [.1, v * .4], [.5, 0]], to: bus.music }); osc({ t, f: [[0, f * 4], [.01, f * 4]], v: [[0, 0], [.002, v * .35], [.07, 0]], to: bus.music }); noise({ t, v: [[0, v * .3], [.018, 0]], filter: ['bandpass', 1800, 1], to: bus.music }); },
      flute: (t, f, v, d) => { osc({ t, type: 'triangle', f: [[0, f * .985], [.06, f]], v: [[0, 0], [.06, v * .75], [Math.max(.1, d * .7), v * .6], [d + .16, 0]], vib: [5.2, f * .006], to: bus.music }); noise({ t, v: [[0, 0], [.03, v * .07], [d, 0]], filter: ['bandpass', f * 2, 3], to: bus.music }); },
      bell: (t, f, v, d) => { [[1, 1], [2.01, .4], [3.02, .16]].forEach(q => osc({ t, f: [[0, f * q[0]], [.01, f * q[0]]], v: [[0, 0], [.008, v * q[1] * .8], [1.9 / q[0] + .3, 0]], to: bus.music })); },
      drop: (t, f, v, d) => { osc({ t, f: [[0, f * .82], [.05, f]], v: [[0, 0], [.012, v], [.1, v * .4], [.55, 0]], to: bus.music }); osc({ t, f: [[0, f * 2], [.01, f * 2]], v: [[0, 0], [.004, v * .2], [.09, 0]], to: bus.music }); },
      horn: (t, f, v, d) => osc({ t, type: 'sawtooth', f: [[0, f * .99], [.04, f]], v: [[0, 0], [.03, v * .34], [d * .8, v * .26], [d + .08, 0]], filter: ['lowpass', [[0, 700], [.05, 1900], [d + .08, 800]], 1], to: bus.music }),
      bass: (t, f, v, d) => osc({ t, type: 'triangle', f: [[0, f], [.01, f]], v: [[0, 0], [.012, v], [d * .7, v * .5], [d, 0]], filter: ['lowpass', 620, .7], to: bus.music }),
      pad: (t, f, v, d) => [-1, 1].forEach(k => osc({ t, type: 'triangle', f: [[0, f * (1 + k * .0025)], [.01, f * (1 + k * .0025)]], v: [[0, 0], [d * .35, v], [d * .8, v * .8], [d + .4, 0]], filter: ['lowpass', 900, .5], to: bus.music })),
      tom: (t, v, f) => { osc({ t, f: [[0, (f || 120) * 1.5], [.16, (f || 120) * .62]], v: [[0, 0], [.004, v], [.28, 0]], to: bus.music }); noise({ t, v: [[0, v * .3], [.03, 0]], filter: ['lowpass', 900, 1], to: bus.music }); },
      shaker: (t, v) => noise({ t, v: [[0, 0], [.012, v], [.06, 0]], filter: ['highpass', 5200, .7], to: bus.music }),
      clap: (t, v) => noise({ t, v: [[0, v], [.09, 0]], filter: ['bandpass', 1500, 1.4], to: bus.music })
    };

    /* ---------------------------------------------------------- the tunes: one digit is a step of the scale, a dot is a rest */
    const EXPLORE = {
      ch: [0, 5, 3, 4, 0, 2, 3, 4, 5, 3, 0, 4, 5, 3, 4, 0],
      mel: ['2.4.7.4.', '5...4.2.', '3.5.7.5.', '4.......', '2.4.7.8.', '9...8.7.', '5.7.5.3.', '1...4...',
        '9.9.8.7.', '5...7...', '7.7.4.2.', '4.......', '5.7.9.7.', '8.7.5...', '4.5.6.8.', '7.......']
    };
    const BATTLE = { ch: [0, 0, 5, 6, 0, 0, 3, 6], mel: ['0.2.4.4.', '4.5.4.2.', '5.7.5.4.', '6.4.1...', '7.7.6.7.', '9...7.4.', '5.3.5.7.', '6.8.6.4.'] };
    const STYLE = {
      cats:   { key: 62, bpm: 94, scale: MAJOR, lead: 'pluck', arp: 'pluck', drum: 'soft' },
      safari: { key: 67, bpm: 108, scale: MAJOR, lead: 'marimba', arp: 'marimba', drum: 'full' },
      dogs:   { key: 57, bpm: 84, scale: DORIAN, lead: 'flute', arp: 'pluck', drum: 'none' },
      bears:  { key: 60, bpm: 78, scale: MAJOR, lead: 'marimba', arp: 'pluck', drum: 'soft' },
      ocean:  { key: 63, bpm: 72, scale: MAJOR, lead: 'bell', arp: 'pluck', drum: 'none' },
      birds:  { key: 65, bpm: 98, scale: MAJOR, lead: 'flute', arp: 'pluck', drum: 'soft' },
      pond:   { key: 60, bpm: 90, scale: MAJOR, lead: 'drop', arp: 'drop', drum: 'soft' },
      zoo:    { key: 64, bpm: 100, scale: MAJOR, lead: 'marimba', arp: 'pluck', drum: 'full' }
    };
    const NIGHT = { key: 57, bpm: 60, scale: DORIAN, lead: 'bell', arp: 'pluck', drum: 'none' };
    const SHIFT = [0, 2, -2, 3, -3, 5];

    /* writes one bar of music starting at time t; returns how long the bar is */
    function bar(kind, sec, lv, n, t) {
      const st = kind === 'moon' ? NIGHT : STYLE[sec] || STYLE.cats, fight = kind === 'battle' || kind === 'leader', song = fight ? BATTLE : EXPLORE, sc = fight ? MINOR : st.scale;
      const key = (fight ? 57 + (kind === 'leader' ? 3 : 0) : st.key) + SHIFT[lv || 0] * (fight ? .5 | 0 : 1), bpm = fight ? (kind === 'leader' ? 148 : 136) : st.bpm, e = 30 / bpm;
      const note = (deg, oct) => midi(key + sc[((deg % 7) + 7) % 7] + 12 * (Math.floor(deg / 7) + (oct || 0)));
      const b = n % song.ch.length, ch = song.ch[b], pass = Math.floor(n / song.ch.length), mel = song.mel[b];
      const hum = () => (Math.random() - .5) * .012;
      if (fight) {
        for (let i = 0; i < 8; i++) { I.bass(t + i * e, note(ch, i % 4 === 3 ? -1 : -2), .34, e * .9); I.shaker(t + i * e, i % 2 ? .05 : .1); }
        [0, 3, 4, 6].forEach(i => I.tom(t + i * e, i === 0 ? .55 : .36, i === 6 ? 160 : 115)); [2, 6].forEach(i => I.clap(t + i * e, .12));
        I.pad(t, note(ch, -1), .035, e * 8); I.pad(t, note(ch + 2, -1), .03, e * 8);
        if (pass % 2 === 0 || kind === 'leader') for (let i = 0; i < 8; i++) if (mel[i] !== '.') I.horn(t + i * e, note(+mel[i], 0), .3, e * 1.7);
        if (pass % 2 === 1) for (let i = 0; i < 8; i++) I.pluck(t + i * e, note(ch + [0, 2, 4, 7][i % 4], 0), .1, e);
      } else {
        const arp = [0, 4, 2, 4, 7, 4, 2, 4];
        I.bass(t, note(ch, -2), .26, e * 3.4); I.bass(t + 4 * e, note(ch + (b % 2 ? 4 : 0), -2), .2, e * 3);
        I.pad(t, note(ch, -1), .03, e * 8); I.pad(t, note(ch + 2, -1), .024, e * 8); I.pad(t, note(ch + 4, -1), .02, e * 8);
        for (let i = 0; i < 8; i++) I[st.arp](t + i * e + hum(), note(ch + arp[i], -1), i % 4 ? .05 : .075, e);
        if (pass % 3 !== 2) for (let i = 0; i < 8; i++) if (mel[i] !== '.') { let d = 1; while (i + d < 8 && mel[i + d] === '.') d++; I[st.lead](t + i * e + hum(), note(+mel[i], 0), .19, e * d); }
        if (st.drum !== 'none') { for (let i = 0; i < 8; i++) if (st.drum === 'full' || i % 2) I.shaker(t + i * e, i % 2 ? .055 : .03); if (st.drum === 'full') { I.tom(t, .3, 100); I.tom(t + 3 * e, .2, 140); I.tom(t + 5 * e, .22, 120); } else I.tom(t, .14, 90); }
      }
      return e * 8;
    }

    /* ---------------------------------------------------------- nature: a soft bed, and now and then a bird, cricket or bubble */
    function chirp(t) { const f = 2300 + Math.random() * 1700, n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) osc({ t: t + i * .13, f: [[0, f], [.05, f * 1.25], [.09, f * .95]], v: [[0, 0], [.015, .07], [.09, 0]], to: bus.amb }); }
    function cricket(t) { for (let i = 0; i < 7; i++) osc({ t: t + i * .055, f: [[0, 4300], [.03, 4350]], v: [[0, 0], [.008, .035], [.035, 0]], to: bus.amb }); }
    function bubble(t, to) { const f = 300 + Math.random() * 500; osc({ t, f: [[0, f], [.09, f * 2.1]], v: [[0, 0], [.015, .12], [.1, 0]], to: to || bus.amb }); }
    function bed(kind, t, dur) {
      if (kind === 'water') noise({ t, v: [[0, 0], [dur * .45, .3], [dur, 0]], filter: ['lowpass', [[0, 260], [dur * .45, 620], [dur, 240]], .6], to: bus.amb });
      else noise({ t, v: [[0, 0], [dur * .5, .13], [dur, 0]], filter: ['bandpass', [[0, 340], [dur * .5, 720], [dur, 320]], .8], to: bus.amb });
    }

    /* ---------------------------------------------------------- animal voices */
    const roar = (t, f, d, v, rate) => { osc({ t, type: 'sawtooth', f: [[0, f * .8], [d * .3, f * 1.35], [d, f * .6]], v: [[0, 0], [d * .18, v], [d * .55, v * .85], [d, 0]], filter: ['lowpass', [[0, 300], [d * .3, 1100], [d, 260]], 1.6], rough: [rate || 32, .75] }); noise({ t, v: [[0, 0], [d * .22, v * .6], [d, 0]], filter: ['bandpass', [[0, 260], [d * .3, 720], [d, 220]], .9], rough: [rate || 32, .7] }); };
    const howl = (t, f, d) => { osc({ t, type: 'triangle', f: [[0, f * .62], [d * .22, f], [d * .7, f * 1.03], [d, f * .7]], v: [[0, 0], [d * .15, .26], [d * .75, .2], [d, 0]], vib: [5, f * .012] }); osc({ t, f: [[0, f * 1.24], [d * .22, f * 2], [d * .7, f * 2.06], [d, f * 1.4]], v: [[0, 0], [d * .2, .06], [d, 0]] }); };
    const bark = (t, f, v) => { osc({ t, type: 'sawtooth', f: [[0, f * 1.4], [.04, f * 1.7], [.13, f * .8]], v: [[0, 0], [.012, v], [.13, 0]], filter: ['bandpass', f * 2.4, 1.2] }); noise({ t, v: [[0, v * .5], [.08, 0]], filter: ['bandpass', f * 3, 1] }); };
    const meow = (t, f, d, v) => osc({ t, type: 'sawtooth', f: [[0, f * .85], [d * .3, f * 1.3], [d, f * .8]], v: [[0, 0], [d * .15, v], [d * .6, v * .8], [d, 0]], filter: ['bandpass', [[0, f * 1.6], [d * .4, f * 3.6], [d, f * 1.5]], 2.2], vib: [7, f * .012] });
    const squeak = (t, f, d, v) => osc({ t, f: [[0, f], [d * .4, f * 1.4], [d, f * .9]], v: [[0, 0], [d * .2, v || .12], [d, 0]] });
    const hoot = (t, f, d, v) => osc({ t, f: [[0, f * .92], [d * .25, f], [d, f * .9]], v: [[0, 0], [d * .2, v || .3], [d * .7, (v || .3) * .8], [d, 0]] });
    const caw = (t, f, d) => osc({ t, type: 'sawtooth', f: [[0, f * 1.1], [d * .3, f * 1.2], [d, f * .8]], v: [[0, 0], [.03, .24], [d * .7, .18], [d, 0]], filter: ['bandpass', f * 3, 1.3], rough: [70, .8] });
    const snort = (t, v) => noise({ t, v: [[0, 0], [.03, v || .4], [.28, 0]], filter: ['bandpass', [[0, 900], [.28, 380]], .9] });
    const growl = (t, f, d, v) => roar(t, f, d, v || .3, 24);
    const CALLS = {
      housecat: t => meow(t, 560, .62, .3), lynx: t => { growl(t, 130, .5, .2); meow(t + .4, 420, .6, .26); }, cheetah: t => [0, .2, .4].forEach(d => squeak(t + d, 1500, .13, .16)), snowleopard: t => [0, .22, .44].forEach(d => noise({ t: t + d, v: [[0, 0], [.02, .22], [.15, 0]], filter: ['bandpass', 900, 1], rough: [38, .7] })),
      lion: t => { roar(t, 98, 1.5, .55); roar(t + 1.35, 88, .6, .32); }, tiger: t => roar(t, 116, 1.2, .52, 38),
      elephant: t => { osc({ t, type: 'sawtooth', f: [[0, 320], [.12, 620], [.55, 700], [.95, 420]], v: [[0, 0], [.06, .3], [.6, .26], [.95, 0]], filter: ['bandpass', 1300, .9], rough: [60, .35] }); osc({ t, type: 'square', f: [[0, 640], [.12, 1240], [.55, 1400], [.95, 840]], v: [[0, 0], [.08, .06], [.9, 0]], filter: ['bandpass', 2200, 1] }); },
      giraffe: t => { hoot(t, 92, 1.1, .4); snort(t + 1, .2); }, rhino: t => { snort(t, .5); snort(t + .34, .45); osc({ t: t + .7, type: 'triangle', f: [[0, 500], [.3, 720], [.55, 440]], v: [[0, 0], [.08, .16], [.55, 0]] }); },
      hippo: t => [0, .42, .66, .9].forEach((d, i) => osc({ t: t + d, type: 'sawtooth', f: [[0, 74], [.06, 98], [i ? .16 : .34, 70]], v: [[0, 0], [.03, .5], [i ? .18 : .36, 0]], filter: ['lowpass', 520, 2], rough: [28, .6] })),
      zebra: t => [0, .2, .4, .6].forEach((d, i) => { osc({ t: t + d, type: 'sawtooth', f: [[0, 880 - i * 60], [.05, 980 - i * 60], [.15, 520]], v: [[0, 0], [.02, .2], [.16, 0]], filter: ['bandpass', 1500, 1.2], rough: [46, .5] }); }),
      wolf: t => howl(t, 430, 2.1), husky: t => { howl(t, 540, 1.3); bark(t + 1.35, 330, .28); }, redfox: t => [0, .2, .42].forEach(d => bark(t + d, 480, .28)), fennec: t => [0, .14, .3].forEach(d => squeak(t + d, 1300, .12, .17)), arcticfox: t => [0, .17, .34, .51].forEach(d => bark(t + d, 560, .22)),
      brownbear: t => growl(t, 82, 1.2, .55), polarbear: t => { growl(t, 74, 1, .5); snort(t + .9, .3); }, blackbear: t => { snort(t, .35); growl(t + .3, 96, .8, .42); }, panda: t => [0, .3].forEach(d => osc({ t: t + d, type: 'triangle', f: [[0, 460], [.24, 420]], v: [[0, 0], [.03, .26], [.26, 0]], vib: [17, 38] })),
      whiteshark: t => { noise({ t, v: [[0, 0], [.35, .5], [.9, 0]], filter: ['lowpass', [[0, 200], [.35, 1100], [.9, 180]], 1] }); noise({ t: t + .72, v: [[0, .5], [.05, 0]], filter: ['bandpass', 1100, 1] }); }, hammerhead: t => { noise({ t, v: [[0, 0], [.25, .45], [.8, 0]], filter: ['lowpass', [[0, 240], [.25, 900], [.8, 160]], 1] }); osc({ t: t + .4, f: [[0, 150], [.16, 60]], v: [[0, 0], [.01, .5], [.22, 0]] }); },
      orca: t => { osc({ t, f: [[0, 760], [.3, 1450], [.55, 1250], [.95, 1900]], v: [[0, 0], [.06, .18], [.8, .15], [.95, 0]], vib: [9, 22] }); osc({ t: t + .02, type: 'triangle', f: [[0, 380], [.3, 725], [.95, 950]], v: [[0, 0], [.06, .08], [.95, 0]] }); }, dolphin: t => { for (let i = 0; i < 9; i++) noise({ t: t + i * .035, v: [[0, .22], [.012, 0]], filter: ['bandpass', 3400, 3] }); squeak(t + .36, 2100, .36, .14); squeak(t + .74, 2600, .24, .12); },
      octopus: t => [0, .1, .22, .3, .45].forEach(d => bubble(t + d, cur)), seaturtle: t => { noise({ t, v: [[0, 0], [.2, .22], [.7, 0]], filter: ['bandpass', 620, .8] }); [.6, .74].forEach(d => bubble(t + d, cur)); }, seaotter: t => [0, .26].forEach(d => squeak(t + d, 1700, .22, .17)),
      baldeagle: t => [0, .2, .36, .5, .63, .75].forEach((d, i) => squeak(t + d, 2500 - i * 130, .13, .15)), hornedowl: t => [[0, .16], [.24, .1], [.4, .3], [.95, .3], [1.45, .34]].forEach(q => hoot(t + q[0], 325, q[1] + .1, .34)), snowyowl: t => [0, .55].forEach(d => hoot(t + d, 262, .4, .36)), falcon: t => { for (let i = 0; i < 7; i++) osc({ t: t + i * .12, type: 'sawtooth', f: [[0, 1500], [.03, 1900], [.09, 1400]], v: [[0, 0], [.01, .16], [.09, 0]], filter: ['bandpass', 2700, 1.4] }); }, raven: t => { caw(t, 420, .34); caw(t + .45, 400, .36); },
      axolotl: t => { bubble(t, cur); bubble(t + .1, cur); squeak(t + .22, 1050, .16, .16); squeak(t + .4, 1300, .18, .16); }, firesalamander: t => { squeak(t, 1600, .09, .12); squeak(t + .14, 1500, .09, .12); noise({ t: t + .28, v: [[0, 0], [.05, .14], [.3, 0]], filter: ['highpass', 2400, .7], rough: [24, .8] }); }, bullfrog: t => [0, .52].forEach(d => osc({ t: t + d, type: 'sawtooth', f: [[0, 96], [.1, 122], [.42, 104]], v: [[0, 0], [.06, .5], [.42, 0]], filter: ['lowpass', 640, 2.4], rough: [30, .8] })), snappingturtle: t => { noise({ t, v: [[0, 0], [.1, .26], [.5, 0]], filter: ['highpass', 2100, .7] }); noise({ t: t + .52, v: [[0, .7], [.04, 0]], filter: ['bandpass', 1300, 1.2] }); }, otter: t => [0, .13, .26, .42].forEach(d => squeak(t + d, 1250, .11, .16)),
      jaguar: t => [0, .3, .6, .9].forEach((d, i) => roar(t + d, 104 - i * 4, .24, .42, 30)), leopard: t => [0, .26, .5, .76].forEach(d => growl(t + d, 126, .2, .3)), mountainlion: t => { meow(t, 620, .9, .26); growl(t + .8, 120, .5, .18); }, serval: t => { meow(t, 700, .34, .24); meow(t + .42, 760, .3, .22); },
      sunbear: t => { bark(t, 190, .3); growl(t + .2, 118, .6, .36); }, camel: t => { osc({ t, type: 'sawtooth', f: [[0, 150], [.3, 190], [.9, 120]], v: [[0, 0], [.1, .34], [.9, 0]], filter: ['bandpass', [[0, 420], [.3, 760], [.9, 380]], 1.6], rough: [22, .5], vib: [6, 9] }); snort(t + .95, .3); }, pygmyhippo: t => [0, .26, .46].forEach(d => osc({ t: t + d, type: 'sawtooth', f: [[0, 120], [.05, 150], [.16, 110]], v: [[0, 0], [.03, .4], [.18, 0]], filter: ['lowpass', 700, 2], rough: [34, .6] })),
      harpyeagle: t => { squeak(t, 1900, .5, .17); squeak(t + .56, 1750, .6, .16); }, condor: t => { noise({ t, v: [[0, 0], [.1, .3], [.7, 0]], filter: ['bandpass', 1100, 1.1], rough: [36, .7] }); snort(t + .7, .26); }, kookaburra: t => { for (let i = 0; i < 9; i++) osc({ t: t + i * .12, type: 'sawtooth', f: [[0, 480 + i % 3 * 90 + i * 18], [.05, 640 + i * 20], [.1, 430]], v: [[0, 0], [.015, .2], [.1, 0]], filter: ['bandpass', 1500, 1.3], rough: [50, .5] }); }, penguin: t => { [0, .62].forEach(d => { osc({ t: t + d, type: 'sawtooth', f: [[0, 520], [.16, 640], [.2, 600]], v: [[0, 0], [.04, .18], [.2, 0]], filter: ['bandpass', 1500, 1.4] }); osc({ t: t + d + .22, type: 'sawtooth', f: [[0, 330], [.1, 380], [.34, 290]], v: [[0, 0], [.05, .3], [.34, 0]], filter: ['bandpass', 900, 1.1], rough: [40, .5] }); }); },
      alligator: t => { osc({ t, type: 'sawtooth', f: [[0, 52], [.3, 66], [1.1, 48]], v: [[0, 0], [.2, .6], [1.1, 0]], filter: ['lowpass', 420, 2], rough: [20, .8] }); noise({ t: t + 1.1, v: [[0, .6], [.05, 0]], filter: ['bandpass', 900, 1.1] }); },
      redpanda: t => [0, .12, .24, .36].forEach((d, i) => squeak(t + d, 900 + i * 60, .1, .15)), koala: t => [0, .5, 1].forEach(d => { osc({ t: t + d, type: 'sawtooth', f: [[0, 90], [.3, 70]], v: [[0, 0], [.06, .44], [.3, 0]], filter: ['lowpass', 620, 2.2], rough: [26, .8] }); noise({ t: t + d + .3, v: [[0, 0], [.06, .14], [.18, 0]], filter: ['bandpass', 1300, 1] }); }), gorilla: t => { for (let i = 0; i < 9; i++) osc({ t: t + i * .085, f: [[0, 230], [.06, 150]], v: [[0, 0], [.004, .5], [.09, 0]] }); growl(t + .8, 92, .6, .4); }, capybara: t => { squeak(t, 1150, .2, .15); [.28, .36, .44, .52].forEach(d => squeak(t + d, 880, .06, .13)); },
      lemur: t => { [0, .2].forEach(d => osc({ t: t + d, type: 'triangle', f: [[0, 340], [.14, 380]], v: [[0, 0], [.03, .26], [.15, 0]] })); osc({ t: t + .42, type: 'triangle', f: [[0, 420], [.4, 780], [.9, 560]], v: [[0, 0], [.1, .24], [.9, 0]], vib: [7, 14] }); }, meerkat: t => [0, .12, .24, .42, .54].forEach(d => bark(t + d, 760, .2)), komodo: t => { noise({ t, v: [[0, 0], [.25, .34], [1, 0]], filter: ['bandpass', [[0, 1400], [.3, 2600], [1, 1200]], .8] }); growl(t + .2, 70, .8, .22); }, tortoise: t => { noise({ t, v: [[0, 0], [.2, .24], [.8, 0]], filter: ['bandpass', 480, .8] }); osc({ t: t + .7, type: 'sawtooth', f: [[0, 84], [.4, 64]], v: [[0, 0], [.08, .36], [.5, 0]], filter: ['lowpass', 420, 2] }); }
    };

    /* how loud each voice is by itself (measured), so that quiet animals can be turned up */
    const LOUD = { housecat: .13, lynx: .18, cheetah: .14, snowleopard: .08, lion: .52, tiger: .48, elephant: .2, giraffe: .34, rhino: .17, hippo: .43, zebra: .12, wolf: .27, redfox: .2, fennec: .15, arcticfox: .16, husky: .27, brownbear: .57, polarbear: .49, blackbear: .42, panda: .22, whiteshark: .28, hammerhead: .45, orca: .21, dolphin: .12, octopus: .11, seaturtle: .11, seaotter: .15, baldeagle: .13, hornedowl: .3, snowyowl: .31, falcon: .09, raven: .14, axolotl: .14, firesalamander: .18, bullfrog: .42, snappingturtle: .38, otter: .14 };
    function voice(id, t, v) { const g = G(clamp(.36 / (LOUD[id] || .2), .6, 3.2) * (v || 1)); g.connect(bus.sfx); cur = g; CALLS[id](t); cur = bus.sfx; }

    /* ---------------------------------------------------------- little game sounds */
    const run = (t, fs, gap, d, v, type) => fs.forEach((f, i) => osc({ t: t + i * gap, type: type || 'triangle', f: [[0, f], [.01, f]], v: [[0, 0], [.008, v], [d, 0]] }));
    const FX = {
      tap: t => run(t, [620], 0, .05, .08, 'sine'), get: t => run(t, [660, 990], .07, .14, .2), drop: t => run(t, [523, 659, 784], .06, .16, .2), mark: t => { noise({ t, v: [[0, .22], [.05, 0]], filter: ['bandpass', 2300, 1] }); noise({ t: t + .09, v: [[0, .22], [.06, 0]], filter: ['bandpass', 1900, 1] }); run(t + .16, [392, 523, 659], .08, .2, .2); },
      renew: t => run(t, [523, 659], .08, .18, .18), find: t => run(t, [587, 740, 880, 1175], .1, .42, .17, 'sine'), alert: t => run(t, [740, 554, 740], .11, .13, .13, 'square'),
      hit: t => { osc({ t, f: [[0, 190], [.16, 60]], v: [[0, 0], [.005, .6], [.2, 0]] }); noise({ t, v: [[0, .4], [.07, 0]], filter: ['lowpass', 1400, 1] }); }, scratch: t => { [0, .05, .1].forEach(d => noise({ t: t + d, v: [[0, 0], [.01, .34], [.08, 0]], filter: ['bandpass', [[0, 3400], [.08, 1500]], 1.2] })); osc({ t, f: [[0, 170], [.12, 70]], v: [[0, 0], [.005, .4], [.15, 0]] }); },
      bite: t => { [0, .1].forEach(d => noise({ t: t + d, v: [[0, .5], [.045, 0]], filter: ['bandpass', 1000, 1] })); osc({ t: t + .1, f: [[0, 150], [.12, 60]], v: [[0, 0], [.005, .5], [.16, 0]] }); }, big: t => { osc({ t, f: [[0, 150], [.35, 38]], v: [[0, 0], [.006, .8], [.42, 0]] }); noise({ t, v: [[0, .5], [.22, 0]], filter: ['lowpass', 800, 1] }); },
      miss: t => noise({ t, v: [[0, 0], [.08, .3], [.24, 0]], filter: ['bandpass', [[0, 700], [.12, 2200], [.24, 600]], 1.4] }), dodge: t => { FX.miss(t); run(t + .1, [660, 990], .06, .12, .15, 'sine'); }, scare: t => [0, 1, 2].forEach(i => osc({ t: t + i * .1, type: 'triangle', f: [[0, 260 - i * 40], [.12, 200 - i * 40]], v: [[0, 0], [.01, .24], [.16, 0]] })),
      pounce: t => { FX.miss(t); osc({ t: t + .22, f: [[0, 170], [.12, 70]], v: [[0, 0], [.005, .35], [.14, 0]] }); }, rustle: t => [0, .07, .15].forEach(d => noise({ t: t + d, v: [[0, 0], [.015, .16], [.07, 0]], filter: ['highpass', 2600, .7] })), herb: t => run(t, [784, 1175], .09, .3, .13, 'sine'), moon: t => run(t, [440, 554, 659, 880, 1109], .22, 1.3, .12, 'sine'),
      heal: t => run(t, [523, 659, 784, 1047], .08, .3, .15, 'sine'), win: t => run(t, [523, 659, 784, 1047, 1319], .12, .34, .22), lose: t => run(t, [392, 330, 262], .17, .34, .2), rank: t => { run(t, [523, 523, 659, 784], .13, .3, .2); run(t + .56, [1047, 1319, 1568], .02, 1, .13, 'sine'); },
      right: t => run(t, [659, 880, 1175], .09, .24, .2), wrong: t => run(t, [220, 196], .12, .2, .2, 'sine'), brain: t => run(t, [523, 659, 784], .16, .5, .16, 'sine'), step: t => noise({ t, v: [[0, 0], [.008, .05], [.05, 0]], filter: ['lowpass', 700, 1] })
    };
    return { bus, bar, bed, chirp, cricket, bubble, CALLS, voice, FX, out };
  }

  /* ------------------------------------------------------------ playing it live */
  let ctx = null, E = null, now = null, nextBar = 0, barN = 0, nextBed = 0, nextBit = 0, hushed = false;
  const on = { music: true, sfx: true };
  const WATER = { ocean: 1, pond: 1 };
  function unlock() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); E = engine(ctx); level(); nextBar = ctx.currentTime + .15; nextBed = nextBit = 0; setInterval(tick, 180); } catch (e) { ctx = null; return; } }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
  }
  function level() { if (!E) return; const t = ctx.currentTime, m = on.music && !hushed ? 1 : 0; E.bus.music.gain.setTargetAtTime(.5 * m, t, .25); E.bus.amb.gain.setTargetAtTime(.32 * m, t, .4); E.bus.sfx.gain.setTargetAtTime(on.sfx ? .8 : 0, t, .02); }
  function tick() {
    if (!ctx || ctx.state !== 'running' || !now || !on.music || hushed) { if (ctx) nextBar = Math.max(nextBar, ctx.currentTime + .1); return; }
    const t = ctx.currentTime; if (nextBar < t) nextBar = t + .06;
    while (nextBar < t + .5) nextBar += E.bar(now.kind, now.sec, now.lv, barN++, nextBar);
    if (now.kind === 'explore' || now.kind === 'moon') {
      if (t > nextBed - .3) { const d = 5 + Math.random() * 4; E.bed(WATER[now.sec] ? 'water' : 'wind', Math.max(t, nextBed - .3) + .05, d); nextBed = t + d - 1.4; }
      if (t > nextBit) { (WATER[now.sec] ? x => { E.bubble(x); E.bubble(x + .12); } : now.sec === 'safari' || now.lv % 2 ? E.cricket : E.chirp)(t + .05); if (now.kind === 'moon') E.cricket(t + .6); nextBit = t + 2.5 + Math.random() * 6; }
    }
  }
  const Snd = {
    unlock, engine,
    set(m, s) { on.music = m; on.sfx = s; level(); },
    music(kind, sec, lv) { const same = now && kind === now.kind && sec === now.sec && (lv || 0) % 6 === now.lv; if (same) return; now = kind ? { kind, sec, lv: (lv || 0) % 6 } : null; barN = 0; if (ctx) nextBar = Math.min(nextBar, ctx.currentTime + .25); },
    hush(v) { hushed = v; level(); if (!v && ctx) { barN = 0; nextBar = ctx.currentTime + .4; } },
    play(n) { if (E && on.sfx && ctx.state === 'running') E.FX[n](ctx.currentTime + .005); },
    call(id, v) { if (E && on.sfx && ctx.state === 'running' && E.CALLS[id]) E.voice(id, ctx.currentTime + .01, v); }
  };
  ['pointerdown', 'keydown', 'touchend'].forEach(n => addEventListener(n, unlock, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });
  window.Snd = Snd;
})();
