/* ===========================================================================
   math.js — the brain break
   ---------------------------------------------------------------------------
   Puzzles in the spirit of AoPS / Beast Academy level 3: short to read, not
   solved by one quick fact, and always with a neat way in. All are written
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

  const L1 = [
    function backwards() {
      const x = int(4, 12), m = int(2, 5), b = int(3, 15), r = x * m + b;
      return { id: 'backwards', data: { m, b, r }, a: x,
        q: `A lynx thinks of a number. She multiplies it by ${m}, then adds ${b}. She gets ${r}. What was her number?`,
        hint: `Go backwards from ${r}. What is the opposite of adding ${b}?`,
        how: [`Undo the last step first: ${r} − ${b} = ${x * m}.`, `Then undo the multiplying: ${x * m} ÷ ${m} = ${x}.`] };
    },
    function posts() {
      const gap = int(3, 9), n = int(5, 10), len = gap * n;
      return { id: 'posts', data: { gap, len }, a: n + 1,
        q: `A straight path is ${len} feet long. Bears put a scratching post at the start, at the end, and every ${gap} feet in between. How many posts are there?`,
        hint: `Try a tiny path first. If the path were only ${gap} feet long, how many posts would it have?`,
        how: [`${len} ÷ ${gap} = ${n}, so there are ${n} gaps.`, `There is a post at both ends, so there is one more post than gaps: ${n} + 1 = ${n + 1}.`] };
    },
    function growing() {
      const s = int(1, 6), d = int(2, 4), t = [s]; for (let i = 0; i < 5; i++) t.push(t[i] + d + i);
      return { id: 'growing', data: { t }, a: t[5],
        q: `A frog writes numbers in the mud: ${t.slice(0, 5).join(', ')}, … What number comes next?`,
        hint: 'How much does it jump each time? Look at how the jumps change.',
        how: [`The jumps are +${d}, +${d + 1}, +${d + 2}, +${d + 3}. Each jump is 1 bigger.`, `The next jump is +${d + 4}: ${t[4]} + ${d + 4} = ${t[5]}.`] };
    },
    function friendly() {
      const a = int(2, 6) * 10 + int(1, 9), b = int(1, 3) * 10 + int(1, 9), x = 100 - a, y = 100 - b, n = shuffle([a, b, x, y]);
      return { id: 'friendly', data: { n }, a: 200,
        q: `Find a clever way to add these: ${n.join(' + ')}`,
        hint: 'You can add in any order. Which two numbers make 100?',
        how: [`${a} + ${x} = 100.`, `${b} + ${y} = 100.`, '100 + 100 = 200.'] };
    },
    function outfits() {
      const h = int(3, 5), s = int(3, 6), b = int(2, 3);
      return { id: 'outfits', data: { h, s, b }, a: h * s * b,
        q: `A fancy fox has ${h} hats, ${s} scarves and ${b} pairs of boots. An outfit is 1 hat, 1 scarf and 1 pair of boots. How many different outfits can the fox make?`,
        hint: 'Pick one hat. How many ways can the fox finish the outfit?',
        how: [`Each hat goes with ${s} scarves: ${h} × ${s} = ${h * s} pairs.`, `Each of those goes with ${b} pairs of boots: ${h * s} × ${b} = ${h * s * b}.`] };
    },
    function trade() {
      const a = int(2, 4), b = int(3, 5), n = int(2, 3);
      return { id: 'trade', data: { a, b, n }, a: a * b * n,
        q: `On a seesaw, 1 panda balances ${a} foxes. 1 fox balances ${b} owls. How many owls balance ${n} pandas?`,
        hint: 'How many owls balance just 1 panda?',
        how: [`1 panda = ${a} foxes, and each fox = ${b} owls, so 1 panda = ${a} × ${b} = ${a * b} owls.`, `${n} pandas = ${n} × ${a * b} = ${a * b * n} owls.`] };
    },
    function threeRow() {
      const m = int(11, 33);
      return { id: 'threeRow', data: { s: 3 * m }, a: m + 1,
        q: `Three numbers in a row (like 5, 6, 7) add up to ${3 * m}. What is the biggest of the three?`,
        hint: 'Think about the middle number. How do the other two compare to it?',
        how: ['One number is 1 less than the middle, and one is 1 more. They even out!', `So the middle is ${3 * m} ÷ 3 = ${m}, and the biggest is ${m + 1}.`] };
    },
    function nearly() {
      const n = pick([99, 98, 49, 51, 101]), m = int(6, 9), r = n > 60 ? 100 : 50, d = n - r;
      return { id: 'nearly', data: { n, m }, a: n * m,
        q: `Find a quick way to do this in your head: ${n} × ${m}`,
        hint: `${n} is very close to ${r}. What is ${r} × ${m}?`,
        how: [`${r} × ${m} = ${r * m}.`, d < 0 ? `That is ${m} groups of ${-d} too many, so take away ${-d * m}: ${r * m} − ${-d * m} = ${n * m}.` : `We still need ${m} groups of ${d}, so add ${d * m}: ${r * m} + ${d * m} = ${n * m}.`] };
    }
  ];

  const L2 = [
    function legs() {
      const f = int(3, 8), d = int(3, 9), H = f + d, G = 4 * f + 2 * d;
      return { id: 'legs', data: { H, G }, a: f,
        q: `Foxes and ravens are playing in a field. There are ${H} heads and ${G} legs. How many foxes are there?`,
        hint: `Pretend all ${H} animals are ravens. How many legs would there be?`,
        how: [`If all ${H} were ravens, there would be ${H} × 2 = ${2 * H} legs.`, `There are ${G - 2 * H} extra legs. Each fox has 2 more legs than a raven.`, `${G - 2 * H} ÷ 2 = ${f} foxes.`] };
    },
    function handshakes() {
      const n = int(5, 9);
      return { id: 'handshakes', data: { n }, a: n * (n - 1) / 2,
        q: `${n} wolf pups meet. Every pup touches noses one time with every other pup. How many nose touches are there?`,
        hint: 'Line them up. The first pup touches everyone else. How many new touches does the second pup make?',
        how: [`The first pup makes ${n - 1} touches, the next makes ${n - 2} new ones, and so on.`, `${range(1, n - 1).reverse().join(' + ')} = ${n * (n - 1) / 2}.`] };
    },
    function countRects() {
      const n = int(4, 6), W = 44;
      return { id: 'countRects', data: { n }, a: n * (n + 1) / 2,
        q: 'How many rectangles of any size are in this picture? (Squares count too!)',
        fig: svg(n * W + 6, 56, range(0, n - 1).map(i => box(3 + i * W, 6, W, W, ['#ffe2a8', '#cfe8f5', '#f9cfd9', '#d8edc4'][i % 4])).join('')),
        hint: 'Count in order: first the ones made of 1 square, then 2 squares, then 3…',
        how: [`${range(1, n).map(k => `${n + 1 - k} of size ${k}`).join(', ')}.`, `${range(1, n).reverse().join(' + ')} = ${n * (n + 1) / 2}.`] };
    },
    function lShape() {
      const w = int(8, 12), h = int(6, 10), cw = int(2, w - 4), ch = int(2, h - 3), s = 15, X = 34, Y = 26;
      const p = [[0, 0], [w - cw, 0], [w - cw, ch], [w, ch], [w, h], [0, h]].map(q => `${X + q[0] * s},${Y + q[1] * s}`).join(' ');
      const per = pick([true, false]);
      return { id: per ? 'lPerimeter' : 'lArea', data: { w, h, cw, ch, per }, a: per ? 2 * (w + h) : w * h - cw * ch,
        q: per ? 'A tiger walks all the way around the edge of this land. All corners are square corners. How many feet does it walk?' : 'All corners of this land are square corners. What is its area in square feet?',
        fig: svg(X + w * s + 40, Y + h * s + 30, `<polygon points="${p}" fill="#d8edc4" stroke="${INK}" stroke-width="2.6"/>` + txt(X - 18, Y + h * s / 2, h) + txt(X + w * s / 2, Y + h * s + 16, w) + txt(X + (w - cw / 2) * s, Y + ch * s + 15, cw) + txt(X + (w - cw) * s + 14, Y + ch * s / 2, ch)),
        hint: per ? 'Push the two notch sides out to make a big rectangle. Does the distance around change?' : 'Imagine the whole rectangle, then think about the piece that is missing.',
        how: per ? [`Slide the two notch sides outward and you get a ${w} by ${h} rectangle with the same distance around.`, `${w} + ${h} + ${w} + ${h} = ${2 * (w + h)} feet.`]
          : [`The whole rectangle would be ${w} × ${h} = ${w * h}.`, `The missing corner is ${cw} × ${ch} = ${cw * ch}.`, `${w * h} − ${cw * ch} = ${w * h - cw * ch}.`] };
    },
    function squaresBetween() {
      const a = int(1, 3), b = int(7, 12), lo = a * a + int(1, 2), hi = b * b + int(1, 9);
      return { id: 'squaresBetween', data: { lo, hi }, a: b - a,
        q: `A perfect square is a number times itself, like 3 × 3 = 9. How many perfect squares are between ${lo} and ${hi}?`,
        hint: `Which number times itself is the first one bigger than ${lo}?`,
        how: [`The smallest is ${a + 1} × ${a + 1} = ${(a + 1) ** 2}. The biggest is ${b} × ${b} = ${b * b}.`, `Counting from ${a + 1} up to ${b} gives ${b - a} squares.`] };
    },
    function magic() {
      const base = [[8, 1, 6], [3, 5, 7], [4, 9, 2]], k = int(0, 6), m = base.map(r => r.map(v => v + k)); if (rng() < .5) m.reverse(); if (rng() < .5) m.forEach(r => r.reverse());
      const S = 15 + 3 * k, r = pick([0, 2]), cc = pick([0, 2]);
      const hide = [[r, cc], [1, cc], [r, 1]];               // needs two steps
      const W = 48, cells = m.map((row, y) => row.map((v, x) => { const hid = hide.some(h => h[0] === y && h[1] === x), star = y === r && x === cc; return box(3 + x * W, 3 + y * W, W, W, star ? '#ffe2a8' : '#fff') + (star ? txt(3 + x * W + W / 2, 4 + y * W + W / 2, '?', 24) : hid ? '' : txt(3 + x * W + W / 2, 4 + y * W + W / 2, v, 20)); }).join('')).join('');
      const opp = m[2 - r][2 - cc];
      return { id: 'magic', data: { m, hide, r, cc }, a: m[r][cc],
        q: 'In this magic square, every row, column and diagonal adds up to the same number. What number goes in the yellow box?',
        fig: svg(3 * W + 6, 3 * W + 6, cells),
        hint: 'First find a full line, to learn the magic sum.',
        how: [`A full line gives the magic sum: ${m[2 - r].join(' + ')} = ${S}.`, `The yellow box is on a diagonal with ${m[1][1]} and ${opp}.`, `${S} − ${m[1][1]} − ${opp} = ${m[r][cc]}.`] };
    },
    function sumTo() {
      const n = pick([10, 12, 14, 16, 18, 20]);
      return { id: 'sumTo', data: { n }, a: n * (n + 1) / 2,
        q: `An otter stacks 1 stone on day 1, 2 stones on day 2, 3 on day 3, and so on. How many stones does it stack in ${n} days?`,
        hint: `Pair the first day with the last day: 1 + ${n}. Then 2 + ${n - 1}. What do you notice?`,
        how: [`Each pair makes ${n + 1}: 1 + ${n}, 2 + ${n - 1}, 3 + ${n - 2}…`, `There are ${n / 2} pairs: ${n / 2} × ${n + 1} = ${n * (n + 1) / 2}.`] };
    },
    function sumDiff() {
      const s = int(8, 25), d = int(3, 12), b = s + d;
      return { id: 'sumDiff', data: { T: s + b, d }, a: b,
        q: `Two eagles caught ${s + b} fish together. One caught ${d} more than the other. How many fish did the better fisher catch?`,
        hint: `Put the ${d} extra fish to the side. Now both eagles have the same amount.`,
        how: [`Take away the extra: ${s + b} − ${d} = ${2 * s}.`, `Split it evenly: ${2 * s} ÷ 2 = ${s}.`, `Give the extra back: ${s} + ${d} = ${b}.`] };
    },
    function digitSum() {
      const k = int(5, 9);
      return { id: 'digitSum', data: { k }, a: k,
        q: `How many two-digit numbers have digits that add up to ${k}? (For example, ${k - 1}1 works.)`,
        hint: 'Make a list in order. Start with 1 as the first digit.',
        how: [`The first digit can be 1, 2, 3… up to ${k}. The second digit is whatever is left.`, `The list goes 1${k - 1}, 2${k - 2}, … ${k}0. That is ${k} numbers.`] };
    },
    function pattern() {
      const seq = pick([['lion', 'bear', 'bear', 'owl'], ['fox', 'fox', 'wolf', 'fox', 'owl'], ['frog', 'otter', 'frog']]), t = seq.find(x => seq.filter(y => y === x).length > 1), per = seq.filter(x => x === t).length;
      const g = int(4, 7), extra = int(1, seq.length - 1), N = g * seq.length + extra, ex = seq.slice(0, extra).filter(x => x === t).length;
      return { id: 'pattern', data: { seq, t, N }, a: g * per + ex,
        q: `Animals march in a pattern that repeats: ${seq.join(', ')}, ${seq.join(', ')}, … How many of the first ${N} animals are a ${t}?`,
        hint: `The pattern is ${seq.length} animals long. How many whole patterns fit in ${N}?`,
        how: [`${N} ÷ ${seq.length} = ${g}, with ${extra} left over.`, `${g} whole patterns have ${g} × ${per} = ${g * per}.`, `The ${extra} left over ${extra === 1 ? 'is' : 'are'}: ${seq.slice(0, extra).join(', ')}. That adds ${ex}. The total is ${g * per + ex}.`] };
    },
    function venn() {
      const c = int(3, 6), a = c + int(4, 9), b = c + int(3, 8), z = int(2, 7), n = a + b - c + z;
      return { id: 'venn', data: { n, a, b, c }, a: z,
        q: `There are ${n} bear cubs. ${a} like fish and ${b} like berries. ${c} of those cubs like both! How many cubs don't like either one?`,
        hint: `If you add ${a} + ${b}, some cubs get counted twice. Which ones?`,
        how: [`${a} + ${b} = ${a + b}, but the ${c} cubs who like both were counted twice.`, `${a + b} − ${c} = ${a + b - c} cubs like something.`, `${n} − ${a + b - c} = ${z}.`] };
    },
    function regroup() {
      const o = pick([3, 5, 7, 9, 11, 13]), p = pick([[4, 25], [5, 20], [2, 50]]), f = [p[0], o, p[1]];
      return { id: 'regroup', data: { f }, a: 100 * o,
        q: `Find a clever way to multiply: ${f.join(' × ')}`,
        hint: 'You can multiply in any order. Which two numbers go together nicely?',
        how: [`${p[0]} × ${p[1]} = 100.`, `100 × ${o} = ${100 * o}.`] };
    }
  ];

  const L3 = [
    function leftOver() {
      const [a, b, c] = pick([[2, 3, 4], [3, 4, 6], [2, 3, 5], [2, 5, 6], [3, 4, 5]]), g = (x, y) => y ? g(y, x % y) : x, l = (x, y) => x * y / g(x, y), M = l(l(a, b), c), r = 1;
      return { id: 'leftOver', data: { a, b, c }, a: M + r,
        q: `A squirrel puts her acorns in piles of ${a}. There is 1 left over. She tries piles of ${b}, then piles of ${c}. There is always 1 left over! She has more than 1 acorn. What is the smallest number she could have?`,
        hint: `Take away the 1 extra acorn. Now the number can be split into ${a}s, ${b}s and ${c}s evenly.`,
        how: [`Without the extra acorn, the number is a multiple of ${a}, ${b} and ${c}.`, `The smallest one is ${M}.`, `Put the extra acorn back: ${M} + 1 = ${M + 1}.`] };
    },
    function paths() {
      const w = int(2, 3), h = w === 3 ? 2 : int(2, 3), S = 48, X = 28, Y = 22, C = (n, k) => k ? C(n - 1, k - 1) * n / k : 1, ans = Math.round(C(w + h, h));
      let g = ''; for (let x = 0; x <= w; x++) g += `<path d="M${X + x * S} ${Y}V${Y + h * S}" stroke="${INK}" stroke-width="4"/>`; for (let y = 0; y <= h; y++) g += `<path d="M${X} ${Y + y * S}H${X + w * S}" stroke="${INK}" stroke-width="4"/>`;
      g += `<circle cx="${X}" cy="${Y + h * S}" r="13" fill="#7db249" stroke="${INK}" stroke-width="2.4"/>${txt(X, Y + h * S + 1, 'A')}<circle cx="${X + w * S}" cy="${Y}" r="13" fill="#e8718d" stroke="${INK}" stroke-width="2.4"/>${txt(X + w * S, Y + 1, 'B')}`;
      return { id: 'paths', data: { w, h }, a: ans,
        q: 'An ant walks on the lines from A to B. It only goes right or up. How many different paths can it take?',
        fig: svg(X * 2 + w * S, Y * 2 + h * S, g),
        hint: 'At each corner, write how many ways there are to get there. It is the number from the left plus the number from below.',
        how: ['Every corner on the bottom edge and left edge can be reached 1 way.', 'Every other corner is the corner to its left plus the corner below it.', `Fill in the whole grid that way, and B gets ${ans}.`] };
    },
    function onesDigit() {
      const b = pick([2, 3, 7, 8]), n = int(6, 11); let d = 1; for (let i = 0; i < n; i++) d = d * b % 10; const cyc = []; let v = 1; for (let i = 0; i < 4; i++) { v = v * b % 10; cyc.push(v); }
      const r = n % 4 || 4;
      return { id: 'onesDigit', data: { b, n }, a: d,
        q: `A robot owl multiplies ${n} copies of ${b} together: ${b} × ${b} × ${b} × … × ${b}. What is the last digit (the ones digit) of the answer?`,
        hint: 'You only need to keep the ones digit each time. Look for a pattern!',
        how: [`The ones digits go ${cyc.join(', ')}, then repeat every 4.`, `Number ${n} in that list is ${d}.`] };
    },
    function fractions() {
      const k = int(2, 6), N = 12 * k, [a, b] = pick([[4, 3], [3, 4], [3, 2], [4, 9], [2, 3]].filter(p => (N - N / p[0]) % p[1] === 0)), r1 = N - N / a, ans = r1 - r1 / b, F = { 2: 'half', 3: 'one third', 4: 'one fourth', 9: 'one ninth' };
      return { id: 'fractions', data: { N, a, b }, a: ans,
        q: `A bear picks ${N} berries. It eats ${F[a]} of them. Then it eats ${F[b]} of the berries that are left. How many berries are left now?`,
        hint: 'Do one step at a time. How many are left after the first snack?',
        how: [`${cap(F[a])} of ${N} is ${N / a}. That leaves ${N} − ${N / a} = ${r1}.`, `${cap(F[b])} of ${r1} is ${r1 / b}. That leaves ${r1} − ${r1 / b} = ${ans}.`] };
    },
    function gridSquares() {
      const n = int(3, 4), S = n === 3 ? 40 : 32; let g = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) g += box(3 + x * S, 3 + y * S, S, S, (x + y) % 2 ? '#cfe8f5' : '#fff');
      return { id: 'gridSquares', data: { n }, a: sum(range(1, n).map(k => k * k)),
        q: 'How many squares of any size are in this picture?', fig: svg(n * S + 6, n * S + 6, g),
        hint: `There are more than ${n * n}! Look for 2 by 2 squares too, and bigger ones.`,
        how: [range(1, n).map(k => `${k} by ${k}: ${(n + 1 - k) ** 2}`).join(', ') + '.', `${range(1, n).reverse().map(k => k * k).join(' + ')} = ${sum(range(1, n).map(k => k * k))}.`] };
    },
    function catchUp() {
      const f = int(5, 9), s = f - int(2, 3), t = int(4, 9), head = (f - s) * t;
      return { id: 'catchUp', data: { f, s, head }, a: t,
        q: `A turtle starts ${head} feet ahead of a fox. Each second the fox runs ${f} feet and the turtle zooms ${s} feet on a skateboard. After how many seconds does the fox catch up?`,
        hint: 'How much closer does the fox get in just 1 second?',
        how: [`Each second the fox gets ${f} − ${s} = ${f - s} feet closer.`, `${head} ÷ ${f - s} = ${t} seconds.`] };
    },
    function bigProduct() {
      const D = shuffle(range(2, 9)).slice(0, 3).sort((x, y) => y - x), [A, B, C] = D, ans = A * (10 * B + C);
      return { id: 'bigProduct', data: { D }, a: ans,
        q: `Use the digits ${shuffle(D).join(', ')} one time each to fill the boxes: ▢▢ × ▢. What is the biggest answer you can get?`,
        hint: 'Big digits should go in strong places. Try a few and compare!',
        how: [`The biggest digit, ${A}, should do the multiplying, because it multiplies the tens and the ones.`, `${10 * B + C} × ${A} = ${ans}. (Check: ${10 * A + C} × ${B} = ${B * (10 * A + C)}, which is smaller.)`] };
    },
    function threeDigit() {
      const D = shuffle(range(1, 9)).slice(0, 2).sort(), k = [0, ...D];
      return { id: 'threeDigit', data: { k }, a: 4,
        q: `How many three-digit numbers can you make with the digits ${shuffle(k).join(', ')}, using each digit once? (A three-digit number can't start with 0.)`,
        hint: 'Which digits can go first? For each one, list what can come next.',
        how: [`Start with ${D[0]}: ${D[0]}0${D[1]} and ${D[0]}${D[1]}0.`, `Start with ${D[1]}: ${D[1]}0${D[0]} and ${D[1]}${D[0]}0.`, 'That makes 4 numbers.'] };
    },
    function twoCoins() {
      const N = pick([24, 25, 28, 30, 31, 33, 36, 40]), w = []; for (let y = 0; y * 5 <= N; y++) if ((N - 5 * y) % 3 === 0) w.push([(N - 5 * y) / 3, y]);
      return { id: 'twoCoins', data: { N }, a: w.length,
        q: `Ravens trade with 3-point shells and 5-point shells. How many different ways can a raven pay exactly ${N} points? (It may use only one kind, too.)`,
        hint: 'Try 0 five-point shells, then 1, then 2… Can 3s make up the rest?',
        how: [`Check each number of 5s. What is left has to be a multiple of 3.`, `These work: ${w.map(q => `${q[1]} five${q[1] === 1 ? '' : 's'} and ${q[0]} three${q[0] === 1 ? '' : 's'}`).join('; ')}.`, `That is ${w.length} ways.`] };
    },
    function stripes() {
      const w = int(5, 9), n = int(3, 5), h = w * n; // big square cut into n equal strips
      const S = 150, st = S / n;
      return { id: 'stripes', data: { h, n }, a: 2 * (h + h / n),
        q: `A square garden is ${h} feet on each side. It is cut into ${n} equal strips. How many feet is it around the edge of just one strip?`,
        fig: svg(S + 50, S + 34, range(0, n - 1).map(i => box(6, 6 + i * st, S, st, i ? '#d8edc4' : '#ffe2a8')).join('') + txt(S + 28, 6 + S / 2, h) + txt(6 + S / 2, S + 22, h)),
        hint: `One side of the strip is ${h} feet. How long is the short side?`,
        how: [`The short side is ${h} ÷ ${n} = ${h / n} feet.`, `${h} + ${h / n} + ${h} + ${h / n} = ${2 * (h + h / n)} feet.`] };
    }
  ];

  const LEVELS = [L1, L2, L3];
  /* skill runs from 0 to 10. Low: level 1. Middle: level 2. High: level 3. */
  function make(skill, recent) {
    const s = Math.max(0, Math.min(10, skill == null ? 2 : skill)), r = rng();
    const lv = s < 2 ? 0 : s < 4 ? (r < .55 ? 0 : 1) : s < 6.5 ? (r < .2 ? 0 : r < .9 ? 1 : 2) : (r < .4 ? 1 : 2);
    const names = LEVELS[lv].filter(f => !(recent || []).includes(f.name)), f = pick(names.length ? names : LEVELS[lv]), p = f();
    p.maker = f.name; p.level = lv + 1; return p;
  }

  const api = { make, LEVELS, setRng: f => { rng = f; } };
  if (typeof module !== 'undefined') module.exports = api; else window.Puzzles = api;
})();
