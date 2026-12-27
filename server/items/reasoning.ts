import { numeric, num, order, pick, letters, test, type Bank } from './spec.ts'

export const reasoning: Bank = {
  2: num(
    'In a class of 32, 21 play chess and 17 play tennis. Everyone plays at least one. How many play both?',
    6,
  ),
  3: pick(
    'Every ceramic tile is marked. No marked item is blue. Which statement must be true?',
    'Some tiles are blue|No ceramic tile is blue|All marked items are tiles|No tile is marked',
    'No ceramic tile is blue',
  ),
  4: pick(
    'Three pairs of integers follow the same multiplier. Which pair breaks the rule?',
    '7 → 21|11 → 33|14 → 44|17 → 51',
    '14 → 44',
  ),
  5: pick(
    'Kai is the brother of Uma. Uma is the mother of Tess. What is Kai to Tess?',
    'Father|Cousin|Uncle|Grandfather',
    'Uncle',
  ),
  7: order(
    'Four files A, B, C and D have different sizes. A is larger than C but smaller than B. D is smaller than C. Sort largest first.',
    'BACD',
  ),
  8: pick(
    'One box holds a key. Exactly one sign is true. A says “The key is in B.” B says “The key is not here.” C says “The key is not in A.” Which box holds it?',
    'A|B|C',
    'A',
  ),
  9: test('In a group of 60 people, 38 drink tea, 27 drink coffee and 9 drink neither.', [
    numeric(14, 'How many drink both?'),
    numeric(24, 'How many drink only tea?'),
  ]),
  10: test(
    'The sequence repeats two operations in alternation. One operation multiplies by a positive integer, the other adds a positive integer. Continue 4, 12, 17, 51, 56, 168, …',
    [numeric(173, 'Next number'), numeric(519, 'Number after that')],
  ),
  11: test(
    'Cards have a letter on one side and a number on the other. The visible faces are A, K, 4 and 7. Test the rule “If a card has a vowel, its number is even.” Enter the minimum set of visible faces to flip in display order, without spaces.',
    [letters('A7', 'Faces')],
  ),
  12: pick(
    'Pick exactly two of A, B, C and D. If A is picked, B must be picked. C and B cannot work together. D is picked only if C is picked. C is required. Which pair works?',
    'AC|BC|CD|AB',
    'CD',
  ),
  13: test(
    'Continue the sequence B, E, I, N, T. Each forward step is one letter longer than the last. Wrap around after Z.',
    [letters('A', 'Next letter'), letters('I', 'Following letter')],
  ),
  14: pick(
    'A shipment was sent on exactly one of Monday, Tuesday or Wednesday. Exactly two reports are true. “It left before Wednesday.” “It left after Monday.” “It did not leave Tuesday.” Which conclusion follows?',
    'Monday only|Tuesday only|Wednesday only|Any of the three days',
    'Any of the three days',
  ),
  16: test(
    'Of 120 attendees, 60 chose A, 55 chose B and 40 chose C. Pair intersections including those in all three are AB 25, AC 20 and BC 15. Ten chose all three.',
    [
      numeric(15, 'How many chose none?'),
      numeric(65, 'How many chose exactly one?'),
      numeric(30, 'How many chose exactly two?'),
    ],
  ),
  17: order(
    'Five lockers numbered 1–5 hold A, B, C, D and E once each. C is two lockers to the right of A. D is directly left of B. E is directly right of A. B is not locker 5. List the contents from 1 to 5.',
    'DBAEC',
  ),
  18: test(
    'Each resident always tells the truth or always lies. A says “B lies.” B says “C lies.” C says “A and B are different types.” D says “Exactly two of A, B and C tell the truth.” Enter T or L for each in order A through D.',
    [letters('TLTT', 'Four types')],
  ),
  19: test(
    'Odd positions form a geometric sequence. Even positions follow a quadratic sequence with constant second difference. Continue 2, 3, 6, 8, 18, 15, 54, 24, …',
    [numeric(162, 'Position 9'), numeric(35, 'Position 10'), numeric(486, 'Position 11')],
  ),
  20: order(
    'Four runners finish without ties. A finishes ahead of B. Exactly one person finishes between D and A. C finishes behind D but ahead of A. List first to last.',
    'DCAB',
  ),
}

export const math: Bank = {
  1: num(
    'One voucher costs 18 credits. At 1.25 points per credit, what do six vouchers cost?',
    135,
    'points',
  ),
  2: num('A cyclist covers 42 km in 1 hour 45 minutes. Find the average speed.', 24, 'km/h'),
  3: num('Divide 450 tokens among A, B and C in ratio 2 to 3 to 5. How many go to B?', 135),
  4: num('A rectangle has perimeter 86 cm and width 16 cm. What is its length?', 27, 'cm'),
  5: num('Solve for x. 7(x − 3) + 5 = 61.', 11),
  6: num(
    'A 240-credit item gets a 15% discount, then a 20% discount on the reduced price. Find the final price.',
    163.2,
    'credits',
  ),
  7: num(
    'How many liters of water must be added to 12 liters of 35% juice to obtain 20% juice? Volumes add.',
    9,
    'L',
  ),
  8: num(
    'Two trains of length 120 m and 180 m move in opposite directions at 54 and 36 km/h. From first contact of their fronts, how long until they completely pass?',
    12,
    'seconds',
  ),
  9: num(
    'One pump fills a tank in 6 hours, a second in 10. Working together at constant rates, how many minutes do they take?',
    225,
    'min',
  ),
  10: num(
    'A bag contains 5 red, 3 blue and 2 gold tokens. Draw two without replacement. What is the probability both are red? Give the percentage rounded to two decimal places.',
    22.22,
    '%',
  ),
  11: num(
    'Three buses leave together at noon. Their departure intervals are 18, 24 and 30 minutes. How long until they next depart together?',
    360,
    'min',
  ),
  12: test('The fourth term of an arithmetic progression is 17 and the ninth is 42.', [
    numeric(2, 'First term'),
    numeric(990, 'Sum of the first 20 terms'),
  ]),
  13: num(
    'A course uses weights 25%, 35% and 40%. The first two scores were 78 and 86. What score on the final component gives an overall 84?',
    86,
  ),
  14: num(
    'A rectangle’s length increases 30% and its width decreases 15%. By what percentage does area increase?',
    10.5,
    '%',
  ),
  15: num(
    'Box A has 3 blue and 1 white tile. Box B has 2 blue and 4 white. Select a box uniformly and draw one blue tile from it. Given that the tile is blue, what is the probability the box was A? Give a percent rounded to two decimals.',
    69.23,
    '%',
  ),
  16: test('Paint the outside of a 7 × 7 × 7 cube before cutting it into unit cubes.', [
    numeric(60, 'Exactly two painted faces'),
    numeric(150, 'Exactly one painted face'),
    numeric(125, 'No painted faces'),
  ]),
  17: num(
    'Walk from (0,0) to (6,4) on a grid, moving only one step right or up. How many paths avoid the point (3,2)?',
    110,
  ),
  18: num(
    'Plan A costs 860 credits plus 3.40 per unit. Plan B costs 150 plus 7.20 per unit. Each started group of 50 units on Plan A adds 20 credits. What is the smallest integer volume where A is strictly cheaper?',
    214,
  ),
  19: test('The roots of x² − 11x + 24 = 0 are a and b with a < b.', [
    numeric(3, 'a'),
    numeric(8, 'b'),
    numeric(539, 'a³ + b³'),
  ]),
  20: num(
    'A team produces 15 units per hour for 8 hours. A second team produces 12 per hour from hour 3 to hour 7 (4 hours). While both work, each team loses 1/6 of its hourly output. What is the total production?',
    150,
    'units',
  ),
}
