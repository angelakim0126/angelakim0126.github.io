/* ===========================================================================
   battle.js — the rules of a battle (no drawing in here)
   ---------------------------------------------------------------------------
   Iris's page 4: two animals, a row of move buttons, and Dodge.
   Turns: you do something, then the rival does the thing it was getting ready
   to do. You can SEE what it is getting ready for, so Dodge is a real choice.

   Kinds of move:
     quick   always lands, small hit
     strong  medium hit, sometimes misses
     leap    big hit, misses more often (never misses a wobbly rival)
     scare   tiny hit, but the rival's next move is weak and shaky
     grab    small hit, and the other animal can't use a big move next
     guard   blocks most of the next hit and bumps back
     heal    get some health back (2 times per battle)
     team    your pride joins in! Has to charge up first
     dodge   get out of the way. Dodge a BIG move and the rival is wobbly
   =========================================================================== */
(function () {
  "use strict";
  const KINDS = {
    quick:  { hit: 10, acc: 1,   tip: 'Never misses' },
    strong: { hit: 15, acc: .85, tip: 'Strong hit' },
    leap:   { hit: 21, acc: .65, big: true, tip: 'Huge, but can miss' },
    scare:  { hit: 5,  acc: 1,   tip: 'Rival gets shaky' },
    grab:   { hit: 8,  acc: .95, tip: 'Stops big moves' },
    guard:  { hit: 5,  acc: 1,   tip: 'Blocks the next hit' },
    heal:   { hit: 0,  acc: 1,   tip: 'Get health back' },
    team:   { hit: 24, acc: 1,   tip: 'Everyone helps!' }
  };
  const TEAM_CHARGE = 3;

  function fighter(animal, o) {
    const [power, speed, tough] = animal.stats;
    const max = Math.round((62 + tough * 6) * (o.hp || 1));
    return { an: animal, max, hp: max, atk: (.88 + power * .05) * (o.atk || 1), speed, shaky: 0, held: 0, wobbly: false, guard: false, heals: 2 };
  }

  /* level 1..6; chief = the boss of the place */
  function create(me, foe, level, chief, rng, health) {   // health: 0..1, how hurt you already are
    const b = {
      rng: rng || Math.random, level, chief, turn: 0, team: 0, dodgeRest: 0, over: null,
      me: fighter(me, { hp: 1.1 + .05 * (level - 1), atk: 1 + .045 * (level - 1) }),
      foe: fighter(foe, { hp: (.74 + .055 * level) * (chief ? 1.22 : 1), atk: .92 + .085 * level + (chief ? .05 : 0) })
    };
    if (health != null) b.me.hp = Math.max(1, Math.round(b.me.max * Math.max(.4, Math.min(1, health))));
    plan(b); return b;
  }

  /* the rival picks its next move ahead of time, so the player can read it */
  function plan(b) {
    const f = b.foe; let ms = f.an.moves.filter(m => !(m.kind === 'heal' && (f.heals < 1 || f.hp > f.max * .6)));
    if (f.held) ms = ms.filter(m => !KINDS[m.kind].big && m.kind !== 'strong');
    if (!ms.length) ms = [{ name: 'Wiggle', kind: 'quick' }];
    if (b.next && ms.length > 1 && b.rng() < .55) ms = ms.filter(m => m !== b.next.move);
    const move = ms[Math.floor(b.rng() * ms.length)];
    b.next = { move, big: move.kind === 'leap' || move.kind === 'strong' };
  }

  function strike(b, A, D, move, ev, side) {
    const k = KINDS[move.kind];
    if (move.kind === 'heal') {
      const h = Math.min(A.max - A.hp, Math.round(A.max * .26)); A.hp += h; A.heals--; ev.push({ type: 'heal', side, move, amount: h }); return;
    }
    let acc = k.acc + (A.speed - D.speed) * .02; if (k.acc === 1) acc = 1;
    if (A.shaky) acc -= .3; if (D.wobbly) acc = 1;
    if (b.rng() > acc) { ev.push({ type: 'miss', side, move }); A.shaky = 0; return; }
    let d = k.hit * A.atk * (.9 + b.rng() * .2);
    if (D.wobbly) d *= 1.5; if (A.shaky) d *= .55; if (move.kind === 'team' && b.allies) d *= 1 + .2 * b.allies;      // other clans help too
    let blocked = false; if (D.guard) { d *= .25; blocked = true; }
    d = Math.max(1, Math.round(d)); D.hp = Math.max(0, D.hp - d);
    ev.push({ type: 'hit', side, move, amount: d, crit: D.wobbly, blocked });
    A.shaky = 0; D.wobbly = false;
    if (blocked) { D.guard = false; const r = 4; A.hp = Math.max(1, A.hp - r); }
    if (move.kind === 'scare') D.shaky = 1;
    if (move.kind === 'grab') D.held = 1;
    if (move.kind === 'guard') A.guard = true;
  }

  const tooBig = m => m.kind === 'leap' || m.kind === 'strong';   // moves a grabbed animal can't use
  const canDodge = b => b.dodgeRest === 0;
  const canTeam = b => b.team >= TEAM_CHARGE;

  /* action: 0, 1, 2 = the animal's three moves, 'team', 'dodge'. Returns what happened, in order. */
  function act(b, action) {
    if (b.over) return [];
    const ev = [], me = b.me, foe = b.foe; let dodging = false;
    if (me.held && typeof action === 'number' && tooBig(me.an.moves[action])) return [];
    b.turn++; me.guard = false;
    if (action === 'dodge') { if (!canDodge(b)) return []; dodging = true; b.dodgeRest = 2; ev.push({ type: 'ready', side: 'me' }); }
    else if (action === 'team') { if (!canTeam(b)) return []; b.team = -1; strike(b, me, foe, { name: 'Team up', kind: 'team' }, ev, 'me'); }
    else { const m = me.an.moves[action]; if (m.kind === 'heal' && me.heals < 1) return []; strike(b, me, foe, m, ev, 'me'); }
    me.held = 0;
    if (foe.hp <= 0) { b.over = 'win'; ev.push({ type: 'end', win: true }); return ev; }

    /* a grab interrupts the big move the rival was planning */
    if (foe.held && b.next.big) { ev.push({ type: 'stopped', side: 'foe', move: b.next.move }); foe.held = 0; }
    else {
      foe.held = 0; foe.guard = false;
      const harmless = b.next.move.kind === 'heal' || b.next.move.kind === 'guard';
      if (dodging && !harmless && b.rng() < (b.next.big ? .97 : .7)) {
        ev.push({ type: 'dodged', side: 'me', move: b.next.move, big: b.next.big }); foe.shaky = 0; if (b.next.big) foe.wobbly = true;
      } else strike(b, foe, me, b.next.move, ev, 'foe');
    }
    if (me.hp <= 0) { b.over = 'lose'; ev.push({ type: 'end', win: false }); return ev; }
    b.team = Math.min(TEAM_CHARGE, b.team + 1); if (b.dodgeRest) b.dodgeRest--;
    plan(b); return ev;
  }

  const api = { KINDS, TEAM_CHARGE, create, act, canDodge, canTeam, tooBig };
  if (typeof module !== 'undefined') module.exports = api; else window.Battle = api;
})();
