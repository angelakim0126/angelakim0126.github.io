/* Past MATHCOUNTS tests.
   Problems are NOT stored here: the page links to the booklets on mathcounts.org.
   Each line below is  answer | topic | skill in our own words.
   Topics: A algebra, N number theory, C counting, P probability, G geometry,
           S statistics, R arithmetic & rates, L sequences & logic
   Keys were read from the official answer-key PDFs. */
(function (root) {
const TOPICS = { A: 'Algebra', N: 'Number theory', C: 'Counting', P: 'Probability', G: 'Geometry', S: 'Statistics', R: 'Arithmetic & rates', L: 'Sequences & logic' };
const F = 'https://www.mathcounts.org/sites/default/files/';
const ROUNDS = {
  sprint: { name: 'Sprint', n: 30, sec: 40 * 60, note: '30 problems, 40 minutes' },
  target: { name: 'Target', n: 8, sec: 6 * 60, note: '4 pairs, 6 minutes a pair' },
  team: { name: 'Team', n: 10, sec: 20 * 60, note: '10 problems, 20 minutes' }
};
const TESTS = [
{ id: '2026c', year: 2026, level: 'Chapter',
  links: { sprint: '2026%20COMPLETE%20Chapter%20Sprint%20-%20for%20website.pdf', target: '2026%20COMPLETE%20Chapter%20Target%201-8%20-%20for%20website.pdf', team: '2026%20COMPLETE%20Chapter%20Team%20-%20for%20website.pdf', countdown: '2026%20COMPLETE%20Chapter%20Countdown%20-%20for%20website.pdf', key: '2026%20COMPLETE%20Chapter%20Competition%20Answer%20Key-%20for%20website.pdf', solutions: '2026%20Chapter%20solutions%20FINAL%20HWL%20-%20for%20website.pdf' },
  sprint: `0|R|order of operations with nested parentheses
10|A|combining groups measured in a common unit
25|N|two-digit perfect squares with prime digits
150|G|angle chasing around a right triangle
4|G|lines of symmetry of a regular polygon
13|A|evaluating a made-up operation
72|G|equal areas, then a rectangle's perimeter
108|L|adding the terms of a filtered arithmetic list
35/6|G|area of a right triangle from its sides
16π|G|area between two concentric circles
19|A|age ratios that change over time
120|R|writing a change as a percent of the original
280|R|comparing two pay plans with a threshold
1/9|G|area ratio of similar squares
24|R|turning angle turns into a distance walked
200|A|equal revenue from two products
30|G|rectangle area from perimeter clues
15|C|digit arrangements with a given product
18|L|how many terms of a decreasing sequence stay positive
√109|G|rhombus side from its diagonals and area
15/16|P|coin flips that avoid a pattern (complement)
3/5|R|speed from two elevator trips
30|C|counting subsets, leaving out the trivial ones
21|A|integer pairs that solve a reciprocal equation
102|C|overlapping groups, inclusion-exclusion
-1/6|A|sum and product of roots (Vieta)
252|C|counting grid paths with paired steps
200|G|unshaded area in a square with equilateral triangles
867|N|counting integers by a repeated-digit property
1+√65|A|nested radical equation, rejecting false roots`,
  target: `15|A|original price before a percent discount
3|C|Venn diagram regions
2/15|G|shaded fraction of a rectangle
54|C|colorings counted by subtraction
15|C|ordered triples with a fixed sum
4/5|G|rhombus area from perimeter and diagonal ratio
22.2|R|average speed over a whole trip
288|C|circular seating with two people together`,
  team: `90|R|range of values after converting money
170|A|unknown angles of a pentagon
4/3|G|volume ratio of two cylinders
126|C|counting ways with combinations
8|A|price from revenue and ratio clues
41.4|G|percent growth of a side when area scales
8.75|R|selling price from cost and markup
128/625|P|exactly two successes in repeated trials
2051325|C|counting sequences with bars and gaps
0.32|G|shaded area from a hexagon and circle sectors` },
{ id: '2026s', year: 2026, level: 'State',
  links: { sprint: '2026%20COMPLETE%20State%20Sprint%20%20-%20for%20website.pdf', target: '2026%20COMPLETE%20State%20Target%201-8%20%20-%20for%20website.pdf', team: '2026%20COMPLETE%20State%20Team%20-%20for%20website.pdf', countdown: '2026%20COMPLETE%20State%20Countdown%20%20-%20for%20website.pdf', key: '2026%20COMPLETE%20State%20Answer%20Key%20-%20for%20website.pdf', solutions: '2026%20State%20Solutions%20FINAL%20HWL%20-%20for%20website.pdf' },
  sprint: `500|G|tiling a large rectangle with small ones
14|C|adding choices across different days
28|N|factoring a difference of squares, then primes
50|A|working backward through halving and sharing
4|A|difference of squares with a linear system
9|A|smallest sum when values must differ
2.75|R|distance from speed and a short time
25.6|R|scaling by the square of a diameter
21.8|S|mean, median and mode of Fibonacci numbers
10|A|two-digit numbers and their digit differences
2|N|remainders of powers using cycles
16|A|linear equation with a chain of fractions
9|G|triangle area from intercepts
8|N|counting integers inside a scaled interval
290|G|greatest area after changing dimensions
807|G|altitudes of isosceles triangles
287/400|P|a tie-and-play-again game
3|A|exponents rewritten with a common base
38|G|area percent using midlines and equilateral triangles
90720|C|arranging letters with repeats
2/45|P|random order that clears from the ends
114|C|counting numbers by digit sum
48|A|counting crossings of periodic graphs
30|L|closed form of a recursive sequence
504|C|combinations from two separate groups
8√2|G|products of chord lengths in a circle
27|A|simplifying nested exponents
284|N|prime factors of a large difference
142/289|P|geometric probability with a cut stick
2/9|L|infinite series that telescopes`,
  target: `95.4|G|Pythagorean theorem with rounding
48|G|rhombus perimeter from area and an inscribed circle
65|N|evaluating an expression with powers of 2
11/1890|P|cards and a die together
37|L|running total of floored square roots
42|G|most sides a polygon can have around a shared vertex
2646|G|equal volume and surface area
483/160|P|expected number of coin flips using states`,
  team: `455|N|smallest number with a given digit product
6|R|angle between clock hands
8604|N|largest value of a digit puzzle
4.7|S|how the median and mean change
4/7|P|probability along a segment
-32|G|trapezoid area written as a quadratic
75|N|most divisors for the square of a number
44.2|G|area of a circular segment
1817/16|P|expected total from weighted cases
542|N|counting relatively prime pairs` },
{ id: '2025c', year: 2025, level: 'Chapter',
  links: { sprint: '2025%20COMPLETE%20Chapter%20Sprint%20-%20FINAL.pdf', target: '2025%20COMPLETE%20Chapter%20Target%20-%20FINAL%20(8%20problems).pdf', team: '2025%20COMPLETE%20Chapter%20Team%20-%20FINAL.pdf', countdown: '2025%20COMPLETE%20Chapter%20Countdown%20-%20FINAL.pdf', key: '2025%20COMPLETE%20Chapter%20Competition%20Answer%20Key-%20FINAL.pdf', solutions: '2025%20Chapter%20solutions%20FINAL%20PDF_0.pdf' },
  sprint: `14|L|adding terms that keep doubling
59|C|letter values added by category
3|A|one-step linear equation
2/5|P|favorable outcomes in a short list
7|A|age difference by substitution
9|A|solving a rational equation
600|G|area after scaling a rectangle
14|C|largest and smallest products from a set
4|A|extending a straight-line graph
36π|G|sphere inside a cube
11|S|missing value from a mean
315|G|prism volume from face areas
5|C|coin combinations with conditions
9|G|shaded area by subtraction
3/88|P|draws without replacement
6|R|projecting a constant rate of change
14|N|prime factorization and factor sums
80|C|listing paths and adding the squares covered
15|S|how new values move an average
90|N|exponents in factorizations and divisor pairs
19|L|triangle inequality with smallest lengths
8|A|exponential equation by factoring
6|A|simplifying a nested square root
15|N|integer pairs with a ratio between bounds
2√3|G|coordinates and the height of an intersection
44|C|ordered triples with a fixed sum
3|N|powers of two inside a sum of factorials
6|A|estimating digits of a square root
8|A|factoring a symmetric equation, counting divisors
3∛450|G|tetrahedron volume with 30-60-90 triangles`,
  target: `6|N|removing one number to leave a perfect square
46|G|perimeter of an isosceles trapezoid
3|A|y-intercept of a perpendicular line
264|N|products of different primes with a condition
13|A|integers in an absolute value inequality
150|N|numbers meeting two remainder conditions
15|L|difference of triangular numbers
275.35|G|equilateral triangle found by rotating coordinates`,
  team: `20|A|part-to-whole ratio
2/7|P|conditional count from overlapping categories
12|R|profit from buying in bulk
72|R|working backward through fractions
2/21|P|three points in a grid that line up
48|A|system of age equations
10|C|writing a number as a sum of squares
18050|L|sum of an arithmetic sequence
12|A|average coin value written two ways
37|G|point with the least total distance to four others` },
{ id: '2025s', year: 2025, level: 'State',
  links: { sprint: '2025%20COMPLETE%20State%20Sprint%20-%20FINAL.pdf', target: '2025%20COMPLETE%20State%20Target%20(all)%20FINAL.pdf', team: '2025%20COMPLETE%20State%20Team%20-%20FINAL.pdf', countdown: '2025%20COMPLETE%20State%20Countdown%20(FINAL).pdf', key: '2025%20COMPLETE%20State%20Answer%20Key%20FORMATTED%20(FINAL).pdf', solutions: '2025%20COMPLETE%20State%20Solutions.pdf' },
  sprint: `6|R|price per slice and unit conversion
120|N|making a quotient as large as possible
3/11|L|fraction from adding values along a path
2|N|cycles of units digits
1|N|canceling factors of repeated-digit numbers
6/5|A|continued fraction
16√3|G|largest triangle for a fixed perimeter
1/4|P|sums of two dice
93|S|score needed to reach an average
6|R|one distance from overlapping totals
5|N|divisors with a condition
15|A|exponent rules with nested powers
111|G|sphere inside a cube, solved for a total
11|N|divisibility of sums of consecutive integers
3/2|G|area ratio of a trapezoid and a triangle
7|N|largest prime factor of a sum of powers
27|N|integer solutions to a difference of squares
7|A|factoring a nonlinear system
2.3|A|other root of a parabola from its vertex
9/5|G|distance from a point to a line
4√3|G|side length from diagonals
1200|N|swapping digits of scaled integers
216|C|sharing marbles of different colors into boxes
2225|C|digit strings with even/odd conditions
57/64|P|coin flips by complement
2|A|unwrapping nested square roots
5|G|angle bisectors in a parallelogram
2/3|P|letters drawn with repeats (complement)
19|N|largest prime factor of a sum of divisors
9999/64|A|symmetric expressions from a system`,
  target: `7654|R|two numbers from their sum and difference
32.5|R|unit rate times a number of days
96|L|what is left after a chain of halvings
19|G|right triangle from area and perimeter
8|R|nested unit conversion, rounding down
2024|C|average of the greatest element over subsets
352|N|system of remainder conditions
27/2|P|expected flips until a pattern appears`,
  team: `10|R|fractions of a total
1/3|P|first success at different times
60|R|time scaled by distance and speed
26|N|counting integers by remainder conditions
6/5|P|expected number of painted faces
66|G|least surface area for a fixed volume
84|S|weighted averages across groups
1/5|P|counting grid points under an inequality
√11|G|tetrahedron volume from coordinates
10|S|building a data set with given statistics` },
{ id: '2024c', year: 2024, level: 'Chapter',
  links: { sprint: '2024%20COMPLETE%20Chapter%20Sprint%20(FINAL).pdf', target: '2024%20COMPLETE%20Chapter%20Target%20(FINAL).pdf', team: '2024%20COMPLETE%20Chapter%20Team%20(FINAL).pdf', countdown: '2024%20COMPLETE%20Chapter%20Countdown%20(FINAL).pdf', key: '2024%20COMPLETE%20Chapter%20Answer%20Key%20FORMATTED%20(FINAL).pdf' },
  sprint: `529.14|S|median of a list of decimals
(2,3)|A|where two graphed lines cross
18|R|exponents and signed differences
21|A|evaluating a linear function
12|G|side of a square from its area
4|A|solving a linear equation
18|G|side of a regular polygon from its perimeter
15|C|multiplying independent choices
50|N|a number from its squared radical
210|R|unit rate with time conversion
600|R|undoing a percent increase
9|R|chain of made-up unit conversions
110|G|angle sum in a triangle
5 1/4|R|unit rate turned into hours
20|G|rectangle dimensions from area and ratio
35|N|factor pairs of a product
97|N|largest number with a given number of divisors
40|G|triangle area after changing dimensions
15|A|linear equation from a story
37/63|R|adding unit fractions
30|N|product of consecutive multiples
121|L|sum of an arithmetic sequence and a remainder
3/4|G|area ratio of similar polygons
40|L|extreme totals from score pairings
8|G|angles with parallel lines
9|A|factoring a polynomial, sum of roots
3/4|P|geometric probability with arrival times
123475869|N|divisibility by 9 and 11 with all the digits
2/3|P|dice outcomes by complement
54|G|tangent lengths and a quadrilateral's area`,
  target: `17|R|dividing into groups and rounding up
36|G|square tiles that form a bigger square
300|R|rest time from two average speeds
182|G|Pythagorean theorem inside a rectangle
21|A|quadratic from a function equation
10004|N|coins that are powers of nine
15|R|diluting a mixture
15|L|longest path with shrinking hops on a grid`,
  team: `5|N|fewest darts for a score
26.6|S|averaging ages after a shift
37.3|G|surface area of a rectangular solid
270|R|scaling a sample up to a population
15|A|two groups with a linear relationship
12139|L|a term from a formula for partial sums
29|C|ordered triples with a product condition
49|G|triangles that share a height
2 1/7|P|expected count over random pairs
6600|N|multiples with overlaps and changed values` },
{ id: '2024s', year: 2024, level: 'State',
  links: { sprint: '2024%20State%20Competition%20Sprint%20Round.pdf', target: '2024%20State%20Competition%20Target%20Round.pdf', team: '2024%20State%20Competition%20Team%20Round.pdf', countdown: '2024%20State%20Competition%20Countdown%20Round.pdf', key: '2024%20State%20Competition%20Answer%20Key.pdf', solutions: '2024%20State%20Solution%20file%20for%20posting.pdf' },
  sprint: `19|A|linear equation in one unknown
2.40|R|fractions times a unit price
3|S|missing value from a mean
36|N|divisibility with a digit condition
4|R|mistakes counted from a point score
4.35|R|value of coins from their mass
39π|G|area of a ring
512|R|dividing by a fractional rate, then scaling
24|S|largest value given the mean and median
80|P|independent events by complement
64|A|distance proportional to time squared
6|S|smallest range given the mean and median
8/11|R|clock hands and relative speed
144|C|independent choices across stages
15|G|angle chasing with isosceles triangles
-1|A|a made-up operation done symbolically
11/15|P|dealing cards without replacement, by cases
5/3|A|quadratic from its roots and a point
40|N|factoring a sum of products
100π|G|cone volume from surface area
73|N|primes from a difference of powers
11/16|P|coin flips by complement
7π/3|G|circumscribed circle of a triangle
35/6|P|expected value over dice outcomes
2√13|G|shortest bouncing path by reflection
94/3|A|symmetric system by factoring
325π|G|circle found from two chords
72|N|number of divisors
4√10|A|rectangle from two crossing curves
3469|N|factoring a sum of fourth powers`,
  target: `12|A|two-variable linear system
65|G|belt around touching circles
56|R|counting people across two trips
3.1|S|mean and median of grouped data
5465|L|finite geometric series
6.21|G|folded paper strip
14|G|triangle inequality at its limit
6.96|P|best-of-series chances through a bracket`,
  team: `2.24|R|speed conversion and averaging
23|R|unit price with a discount
6|N|most primes from unused digits
29|N|largest total that can't be made
√29|G|distance after circles intersect
-30|L|exponents in a geometric sequence
181|N|prime average with an even/odd argument
1024/1033|P|conditional probability with a trick coin
52|C|subset sums under a limit
570|G|hexagon area from similar shapes` },
{ id: '2023c', year: 2023, level: 'Chapter', links: { sprint: '2023%20Chapter%20Competition%20Sprint%20Round.pdf', target: '2023%20Chapter%20Competition%20Target%20Round.pdf', team: '2023%20Chapter%20Competition%20Team%20Round.pdf', key: '2023%20Chapter%20Competition%20Answer%20Key.pdf' } },
{ id: '2023s', year: 2023, level: 'State', links: { sprint: '2023%20State%20Competition%20Sprint%20Round.pdf', target: '2023%20State%20Competition%20Target%20Round.pdf', team: '2023%20State%20Competition%20Team%20Round.pdf', key: '2023%20State%20Competition%20Answer%20Key.pdf' } },
{ id: '2022c', year: 2022, level: 'Chapter', links: { sprint: '2022%20Chapter%20Competition%20Sprint%20Round.pdf', team: '2022%20Chapter%20Competition%20Team%20Round.pdf', key: '2022%20Chapter%20Competition%20Answer%20Key.pdf' }, missing: ['target'] },
{ id: '2022s', year: 2022, level: 'State', links: { sprint: '2022%20State%20Competition%20Sprint%20Round.pdf', target: '2022%20State%20Competition%20Target%20Round.pdf', team: '2022%20State%20Competition%20Team%20Round.pdf', key: '2022%20State%20Competition%20Answer%20Key.pdf' } },
{ id: 'own', year: '', level: 'My own copy', links: {}, own: true }
];
for (const t of TESTS) {
  for (const k in t.links) t.links[k] = F + t.links[k];
  t.name = t.own ? 'My own copy' : t.year + ' ' + t.level;
  t.keyed = !!t.sprint;
  if (t.keyed) for (const r in ROUNDS) t[r] = t[r].trim().split('\n').map(l => { const [a, k, s] = l.split('|'); return { a, k, s }; });
}
const out = { TOPICS, ROUNDS, TESTS };
if (typeof module !== 'undefined') module.exports = out; else Object.assign(root, out);
})(this);
