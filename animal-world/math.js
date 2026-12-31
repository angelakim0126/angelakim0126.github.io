/* ===========================================================================
   math.js — the brain break
   ---------------------------------------------------------------------------
   Puzzles in the spirit of AoPS / Beast Academy level 3: short stories with easy
   numbers, where you have to think about what is happening. All are written
   for this game, with new numbers every time.

   Each puzzle maker returns
     { id, q: question, a: whole-number answer, hint, how: [steps], fig: svg }
   Three levels. A right first try moves Iris up a little; needing help moves
   her down a little. Every maker was checked against a brute-force solver.
   =========================================================================== */
(function () {
  "use strict";
  let rng = Math.random;
  const int = (a, b) => Math.floor(rng() * (b - a + 1)) + a;
  const pick = a => a[int(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sum = a => a.reduce((x, y) => x + y, 0);
  const range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const INK = '#3a3842';
  const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="Picture for the puzzle">${body}</svg>`;
  const txt = (x, y, s, z) => `<text x="${x}" y="${y}" font-size="${z || 17}" text-anchor="middle" dominant-baseline="middle" fill="${INK}" font-weight="700">${s}</text>`;
  const box = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f || '#fff'}" stroke="${INK}" stroke-width="2.4"/>`;

  /* No "how many ways" counting puzzles (Iris found those too hard). These are little stories:
     easy numbers, but she has to think about what is happening. */
  const WHO = ['fox', 'otter', 'bear', 'wolf', 'lion', 'owl', 'lynx', 'panda', 'raven', 'tiger'];
  const two = () => shuffle(WHO).slice(0, 2), A = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w, Cap = w => cap(A(w)), many = w => ({ fox: 'foxes', wolf: 'wolves', lynx: 'lynxes' }[w] || w + 's');

  const L1 = [
    function eatSome() {
      const n = int(3, 6), e = int(3, 6), x = int(3, 9), w = pick(['otter', 'bear', 'tiger']);
      return { id: 'eatSome', data: { n, e, x }, a: n * e - x,
        q: `${n} ${many(w)} go fishing. Each one catches ${e} fish. Then they eat ${x} of the fish. How many fish are left?`,
        hint: 'First find out how many fish they caught all together.', how: [`${n} × ${e} = ${n * e} fish.`, `${n * e} − ${x} = ${n * e - x} fish are left.`] };
    },
    function twiceAsMany() {
      const a = int(4, 12), [p, r] = two();
      return { id: 'twiceAsMany', data: { a }, a: 3 * a,
        q: `${Cap(p)} has ${a} shiny stones. ${Cap(r)} has twice as many. How many stones do they have together?`,
        hint: `Twice as many means 2 times as many. How many does the ${r} have?`, how: [`The ${r} has 2 × ${a} = ${2 * a}.`, `Together they have ${a} + ${2 * a} = ${3 * a}.`] };
    },
    function hopBack() {
      const f = int(4, 8), b = int(1, 3), n = int(3, 6);
      return { id: 'hopBack', data: { f, b, n }, a: (f - b) * n,
        q: `A silly frog hops forward ${f} steps, then hops back ${b} steps. It does this ${n} times. How many steps away from the start is it?`,
        hint: 'How far does the frog really get after hopping forward and back one time?', how: [`Each time it really moves ${f} − ${b} = ${f - b} steps.`, `${n} times: ${n} × ${f - b} = ${n * (f - b)} steps.`] };
    },
    function densNeeded() {
      const c = int(3, 6), k = int(3, 6), r = int(1, c - 1), n = c * k + r;
      return { id: 'densNeeded', data: { c, n }, a: k + 1,
        q: `${n} wolf pups need a place to sleep. Each den has room for ${c} pups. How many dens do they need so that every pup has a place?`,
        hint: 'Fill up the dens one by one. What happens to the last few pups?', how: [`${k} dens hold ${k} × ${c} = ${k * c} pups.`, `${r} ${r === 1 ? 'pup is' : 'pups are'} left over, and they need a den too.`, `${k} + 1 = ${k + 1} dens.`] };
    },
    function backwards() {
      const x = int(3, 9), m = int(2, 3), b = int(2, 9), r = x * m + b;
      return { id: 'backwards', data: { m, b, r }, a: x,
        q: `A lynx thinks of a secret number. She ${m === 2 ? 'doubles' : 'triples'} it, then adds ${b}. Now she has ${r}. What was her secret number?`,
        hint: `Go backwards! She added ${b} last, so take it away first.`, how: [`Take away the ${b}: ${r} − ${b} = ${x * m}.`, `Then split it into ${m} equal parts: ${x * m} ÷ ${m} = ${x}.`] };
    },
    function growing() {
      const a = int(1, 5), d = int(2, 3), t = [a]; for (let i = 0; i < 4; i++) t.push(t[i] + d + i);
      return { id: 'growing', data: { t }, a: t[4],
        q: `A squirrel hides ${t[0]} ${t[0] === 1 ? 'acorn' : 'acorns'} on Monday, ${t[1]} on Tuesday, ${t[2]} on Wednesday and ${t[3]} on Thursday. If the pattern keeps going, how many acorns will it hide on Friday?`,
        hint: 'How many more acorns is it each day? Look at how that number changes.', how: [`It goes up by ${d}, then ${d + 1}, then ${d + 2}.`, `Next it goes up by ${d + 3}: ${t[3]} + ${d + 3} = ${t[4]}.`] };
    },
    function longerThan() {
      const a = int(20, 45), d1 = int(4, 12), d2 = int(3, 9);
      return { id: 'longerThan', data: { a, d1, d2 }, a: a + d1 - d2,
        q: `A wolf weighs ${a} pounds. A cheetah weighs ${d1} pounds more than the wolf. A lynx weighs ${d2} pounds less than the cheetah. How much does the lynx weigh?`,
        hint: 'Find out how much the cheetah weighs first.', how: [`Cheetah: ${a} + ${d1} = ${a + d1} pounds.`, `Lynx: ${a + d1} − ${d2} = ${a + d1 - d2} pounds.`] };
    },
    function minutes() {
      const s = int(5, 11), m1 = pick([35, 40, 45, 50]), m2 = pick([5, 10, 15, 20, 25]);
      return { id: 'minutes', data: { m1, m2 }, a: 60 - m1 + m2,
        q: `An owl starts hunting at ${s}:${m1}. It flies home at ${s + 1}:${String(m2).padStart(2, '0')}. How many minutes was it out hunting?`,
        hint: `How many minutes is it from ${s}:${m1} to ${s + 1}:00?`, how: [`From ${s}:${m1} to ${s + 1}:00 is ${60 - m1} minutes.`, `Then ${m2} more minutes: ${60 - m1} + ${m2} = ${60 - m1 + m2}.`] };
    }
  ];

  const L2 = [
    function posts() {
      const gap = int(2, 6), n = int(4, 8), len = gap * n;
      return { id: 'posts', data: { gap, len }, a: n + 1,
        q: `A border is ${len} feet long. A clan leaves a scent mark at the start, at the end, and every ${gap} feet in between. How many scent marks are there?`,
        hint: `Draw a tiny border first. If it were only ${gap} feet long, how many marks would it have?`, how: [`${len} ÷ ${gap} = ${n}, so there are ${n} spaces.`, `There is a mark at both ends, so there is 1 more mark than spaces: ${n + 1}.`] };
    },
    function sumDiff() {
      const s = int(4, 14), d = pick([2, 4, 6, 3, 5]), b = s + d, [p, r] = two();
      return { id: 'sumDiff', data: { T: s + b, d }, a: b,
        q: `${Cap(p)} and ${A(r)} caught ${s + b} fish together. The ${p} caught ${d} more than the ${r}. How many fish did the ${p} catch?`,
        hint: `Put the ${d} extra fish to the side. Now they both have the same amount.`, how: [`Take away the extra: ${s + b} − ${d} = ${2 * s}.`, `Split it evenly: ${2 * s} ÷ 2 = ${s} each.`, `Give the ${p} the extra back: ${s} + ${d} = ${b}.`] };
    },
    function threeRow() {
      const m = int(5, 15);
      return { id: 'threeRow', data: { s: 3 * m }, a: m + 1,
        q: `Three bear cubs are 3 numbers in a row, like 5, 6 and 7. All their numbers add up to ${3 * m}. What is the biggest cub's number?`,
        hint: 'What if all three cubs had the same number? What would it be?', how: [`If they were all the same, each would be ${3 * m} ÷ 3 = ${m}. That is the middle number.`, `The biggest is 1 more: ${m + 1}.`] };
    },
    function trade() {
      const a = int(2, 4), b = int(2, 5), n = int(2, 3);
      return { id: 'trade', data: { a, b, n }, a: a * b * n,
        q: `At the trading rock, 1 fish is worth ${a} berries. 1 berry is worth ${b} seeds. How many seeds are ${n} fish worth?`,
        hint: 'How many seeds is just 1 fish worth?', how: [`1 fish = ${a} berries = ${a} × ${b} = ${a * b} seeds.`, `${n} fish = ${n} × ${a * b} = ${a * b * n} seeds.`] };
    },
    function friendly() {
      const a = int(2, 6) * 10 + int(1, 9), b = int(1, 3) * 10 + int(1, 9), n = shuffle([a, b, 100 - a, 100 - b]);
      return { id: 'friendly', data: { n }, a: 200,
        q: `Four squirrels hid acorns. They hid ${n[0]}, ${n[1]}, ${n[2]} and ${n[3]}. How many acorns is that all together? There is a sneaky, easy way to add them!`,
        hint: 'You can add in any order. Which two numbers make 100?', how: [`${a} + ${100 - a} = 100.`, `${b} + ${100 - b} = 100.`, '100 + 100 = 200.'] };
    },
    function pattern() {
      const seq = pick([['lion', 'bear', 'bear'], ['fox', 'wolf', 'fox', 'owl'], ['frog', 'otter', 'frog', 'frog']]), t = seq.find(x => seq.filter(y => y === x).length > 1), per = seq.filter(x => x === t).length, g = int(3, 6), N = g * seq.length;
      return { id: 'pattern', data: { seq, t, N }, a: g * per,
        q: `Animals march in a line: ${seq.join(', ')}, ${seq.join(', ')}, and so on. The pattern keeps repeating. There are ${N} animals in the line. How many of them are ${many(t)}?`,
        hint: `The pattern is ${seq.length} animals long. How many times does it fit into ${N}?`, how: [`${N} ÷ ${seq.length} = ${g}, so the pattern happens ${g} times.`, `Each time there are ${per} ${many(t)}: ${g} × ${per} = ${g * per}.`] };
    },
    function halfThenEat() {
      const k = int(4, 12), x = int(2, Math.min(6, k - 1)), N = 2 * k, w = pick(['bear', 'panda', 'raven']);
      return { id: 'halfThenEat', data: { N, x }, a: k - x,
        q: `${Cap(w)} picks ${N} berries. It gives half of them to a friend. Then it eats ${x}. How many berries does the ${w} have left?`,
        hint: `What is half of ${N}?`, how: [`Half of ${N} is ${k}, so it keeps ${k}.`, `${k} − ${x} = ${k - x}.`] };
    },
    function walkAround() {
      const w = int(5, 12), h = int(3, w - 1), per = 2 * (w + h);
      return { id: 'walkAround', data: { w, per }, a: h,
        q: `A tiger's land is a rectangle. One long side is ${w} feet. When the tiger walks all the way around the edge, it walks ${per} feet. How long is a short side?`,
        fig: svg(230, 130, box(34, 14, 170, 78, '#d8edc4') + txt(119, 112, w) + txt(18, 53, '?')),
        hint: `There are 2 long sides. How many feet is that?`, how: [`The 2 long sides are ${w} + ${w} = ${2 * w} feet.`, `That leaves ${per} − ${2 * w} = ${2 * h} feet for the 2 short sides.`, `${2 * h} ÷ 2 = ${h} feet.`] };
    },
    function shareLeft() {
      const n = int(3, 5), e = int(3, 7), l = int(1, n - 1);
      return { id: 'shareLeft', data: { n, e, l }, a: n * e + l,
        q: `${n} foxes share some eggs. Each fox gets ${e} eggs, and there ${l === 1 ? 'is 1 egg' : `are ${l} eggs`} left over. How many eggs were there at the start?`,
        hint: 'Put all the eggs back together again.', how: [`The foxes got ${n} × ${e} = ${n * e} eggs.`, `Add the left over ${l === 1 ? 'one' : 'ones'}: ${n * e} + ${l} = ${n * e + l}.`] };
    }
  ];

  const L3 = [
    function legs() {
      const f = int(2, 5), d = int(2, 5), H = f + d, G = 4 * f + 2 * d;
      return { id: 'legs', data: { H, G }, a: f,
        q: `Some foxes and ravens are playing. You count ${H} heads and ${G} legs. A fox has 4 legs and a raven has 2. How many foxes are there?`,
        hint: `Pretend all ${H} animals are ravens. How many legs would you see?`, how: [`If all ${H} were ravens, there would be ${H} × 2 = ${2 * H} legs.`, `But there are ${G}. That is ${G - 2 * H} extra legs.`, `Each fox has 2 extra legs: ${G - 2 * H} ÷ 2 = ${f} foxes.`] };
    },
    function fractions() {
      const k = int(1, 4), [a, b, N] = pick([[2, 3, 12 * k], [3, 2, 12 * k], [4, 3, 12 * k], [2, 2, 8 * k]]), r1 = N - N / a, F = { 2: 'half', 3: 'one third', 4: 'one fourth' };
      return { id: 'fractions', data: { N, a, b }, a: r1 - r1 / b,
        q: `A bear finds ${N} berries. It eats ${F[a]} of them for lunch. Then it eats ${F[b]} of what is left for dinner. How many berries are left now?`,
        hint: 'Do one step at a time. How many are left after lunch?', how: [`Lunch: ${F[a]} of ${N} is ${N / a}. Now there are ${r1}.`, `Dinner: ${F[b]} of ${r1} is ${r1 / b}.`, `${r1} − ${r1 / b} = ${r1 - r1 / b}.`] };
    },
    function catchUp() {
      const c = int(2, 3), s = int(2, 4), f = s + c, t = int(3, 7), head = c * t;
      return { id: 'catchUp', data: { f, s, head }, a: t,
        q: `A turtle on a skateboard is ${head} feet ahead of a fox. Every second the turtle rolls ${s} feet and the fox runs ${f} feet. After how many seconds does the fox catch up?`,
        hint: 'How much closer does the fox get in just 1 second?', how: [`Each second the fox gets ${f} − ${s} = ${c} feet closer.`, `${head} ÷ ${c} = ${t} seconds.`] };
    },
    function venn() {
      const c = int(2, 4), a = c + int(2, 5), b = c + int(2, 5), z = int(1, 4), n = a + b - c + z;
      return { id: 'venn', data: { n, a, b, c }, a: z,
        q: `There are ${n} bear cubs. ${a} cubs like fish. ${b} cubs like berries. ${c} of those cubs like both! How many cubs don't like either one?`,
        hint: `If you add ${a} + ${b}, some cubs get counted twice. Which ones?`, how: [`${a} + ${b} = ${a + b}, but ${c} cubs were counted twice.`, `${a + b} − ${c} = ${a + b - c} cubs like something.`, `${n} − ${a + b - c} = ${z}.`] };
    },
    function secretPals() {
      const x = int(3, 9), y = x + int(1, 6), [p, r] = two();
      return { id: 'secretPals', data: { S: x + 2 * y, T: x + y }, a: y,
        q: `1 ${p} and 2 ${many(r)} ate ${x + 2 * y} snacks. 1 ${p} and 1 ${r} ate only ${x + y} snacks. Every ${r} eats the same number. How many snacks does one ${r} eat?`,
        hint: 'What is different about the two groups?', how: [`The only difference is 1 more ${r}.`, `So one ${r} eats ${x + 2 * y} − ${x + y} = ${y} snacks.`] };
    },
    function lArea() {
      const w = int(6, 9), h = int(5, 7), cw = int(2, w - 3), ch = int(2, h - 2), s = 18, X = 34, Y = 20;
      const p = [[0, 0], [w - cw, 0], [w - cw, ch], [w, ch], [w, h], [0, h]].map(q => `${X + q[0] * s},${Y + q[1] * s}`).join(' ');
      return { id: 'lArea', data: { w, h, cw, ch }, a: w * h - cw * ch,
        q: `A wolf clan had a rectangle of land, ${w} feet by ${h} feet. Another clan took a corner piece that is ${cw} feet by ${ch} feet. How many square feet does the wolf clan still have?`,
        fig: svg(X + w * s + 30, Y + h * s + 32, `<polygon points="${p}" fill="#d8edc4" stroke="${INK}" stroke-width="2.6"/><path d="M${X + (w - cw) * s} ${Y}H${X + w * s}V${Y + ch * s}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="6 6"/>` + txt(X - 16, Y + h * s / 2, h) + txt(X + w * s / 2, Y + h * s + 17, w)),
        hint: 'How big was all the land before? How big is the piece they lost?', how: [`All the land: ${w} × ${h} = ${w * h}.`, `The lost piece: ${cw} × ${ch} = ${cw * ch}.`, `${w * h} − ${cw * ch} = ${w * h - cw * ch}.`] };
    }
  ];

  const LEVELS = [L1, L2, L3];
  /* skill runs from 0 to 10. Low: level 1. Middle: level 2. High: level 3. */
  function make(skill, recent) {
    const s = Math.max(0, Math.min(10, skill == null ? 2 : skill)), r = rng();
    const lv = s < 2.5 ? 0 : s < 5 ? (r < .5 ? 0 : 1) : s < 8 ? (r < .15 ? 0 : r < .9 ? 1 : 2) : (r < .5 ? 1 : 2);
    const names = LEVELS[lv].filter(f => !(recent || []).includes(f.name)), f = pick(names.length ? names : LEVELS[lv]), p = f();
    p.maker = f.name; p.level = lv + 1; return p;
  }

  const api = { make, LEVELS, setRng: f => { rng = f; } };
  if (typeof module !== 'undefined') module.exports = api; else window.Puzzles = api;
})();
