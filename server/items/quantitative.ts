import { numeric, test, type Bank } from './spec.ts'

const probability = (total: number, num: number, den: number) => [
  numeric(total, 'Selections meeting the condition'),
  numeric(num, 'Reduced numerator'),
  numeric(den, 'Reduced denominator'),
]
export const quantitative: Bank = {
  1: test(
    'Travel from (0,0) to (16,14) by unit steps right or up. Avoid the blocked vertices. A turn occurs whenever two consecutive steps differ. Count paths in each group.',
    [
      numeric(33984885, 'All valid paths'),
      numeric(13171564, 'Exactly one gate visited'),
      numeric(1192254, 'Exactly one gate and exactly 12 turns'),
    ],
    { source: 'Blocked  (1,4) (5,3) (6,8) (9,6) (11,12) (13,9)\nGates    (3,2) (8,8) (12,11)' },
  ),
  2: test(
    'Seven nonnegative integers a through g have respective upper bounds 3, 4, 5, 6, 7, 8, 9 inclusive. Their sum is 23, a + c > e and f ≠ g. Count ordered solutions.',
    [
      numeric(17777, 'All solutions'),
      numeric(10210, 'Solutions with exactly three odd entries'),
      numeric(93449, 'Sum of g across all solutions'),
    ],
  ),
  3: test(
    'Arrange six red, five green, four blue and three yellow tiles in a row. Tiles of the same color are identical. Equal neighbors are forbidden. Different strings are distinct even if related by rotation or reversal.',
    [numeric(6350554, 'Valid strings'), numeric(4858758, 'Valid strings with different end colors')],
  ),
  4: test(
    'An urn contains 8 amber, 7 blue, 6 cyan and 5 dark marbles, all individually marked. Select 9 uniformly without replacement. Count unordered selections containing every color and at least 5 amber and blue combined. Given these conditions, find the probability of more amber than blue and equal numbers of cyan and dark.',
    probability(1770790, 5208, 25297),
  ),
  5: test(
    'Choose a set of eight distinct integers from 1 through 36, excluding 6, 17 and 29. Their sum must be 149. No two chosen numbers may differ by one.',
    [
      numeric(38321, 'All valid sets'),
      numeric(17237, 'Exactly three odd numbers'),
      numeric(14330, 'Exactly five odd numbers'),
    ],
  ),
  6: test(
    'Find the exact coefficients in the expanded polynomial.',
    [
      numeric(24660393, 'Coefficient of x³²'),
      numeric(50217465, 'Coefficient of x⁴¹'),
      numeric(24712334, 'Coefficient of x⁵⁴'),
    ],
    { source: '(1 + x + x³)⁸ (1 + x² + x⁵)⁶ (1 + x⁴ + x⁷)⁵' },
  ),
  7: test(
    'Count walks starting at A and ending at A after exactly 14 directed edges. No step may immediately reverse the previous step, even at an intermediate visit to A. There is no wraparound restriction between the last and first steps. Other repetitions are allowed.',
    [
      numeric(29509, 'All valid walks'),
      numeric(11370, 'Exactly one visit to F'),
      numeric(12247, 'Exactly two visits to F'),
    ],
    {
      table: [
        ['From', 'Allowed destinations'],
        ...['BCD', 'ACEF', 'ADE', 'ACFG', 'BCG', 'BDG', 'DEF'].map((s, i) => [
          'ABCDEFG'[i],
          s.split('').join(', '),
        ]),
      ],
    },
  ),
  8: test(
    'Seat people A through J around a circular table. Rotations are equivalent and reflections are distinct. Distance is the smaller number of edges between seats. A and F are opposite. B cannot sit next to C. G cannot sit next to H or I. J is strictly closer to E than to D.',
    [numeric(8704, 'Valid arrangements'), numeric(2608, 'Valid arrangements with A and D at distance 3')],
  ),
  9: test(
    'A pool has 7, 8, 9, 10 and 11 distinct objects of types A, B, C, D and E respectively. Uniformly choose 14 without replacement. Write a through e for the respective selected counts. Count unordered selections where every count is positive, a + b = c + d and a × d > b × c. Under those conditions, what is the probability that no type contributes more than four objects?',
    probability(6870956400, 19591, 24787),
  ),
  10: test(
    'A board has 4 rows and 12 columns, numbered from 1. Remove cells (1,2), (2,6), (3,8) and (4,10) in (row,column) order. Cover the remaining cells exactly with identical dominoes, each covering two orthogonally adjacent cells. Count rotated or reflected placements separately if they differ.',
    [
      numeric(1941, 'All tilings'),
      numeric(612, 'Exactly 12 horizontal dominoes'),
      numeric(258, 'Exactly 16 horizontal dominoes'),
    ],
  ),
  11: test(
    'Connect the listed vertices in order, then close the polygon. Count distinct points with integer coordinates. Include vertices in the boundary count.',
    [
      numeric(232, 'Area in square units'),
      numeric(18, 'Boundary points'),
      numeric(224, 'Strictly interior points'),
    ],
    { source: '(−7,2) (−2,−6) (6,−4) (12,2) (8,10) (3,6) (−1,13) (−9,8)' },
  ),
  12: test(
    'Choose nine entries in their original order, with gaps allowed. The values must strictly alternate up and down, starting with an increase. The sum is over the nine chosen entries.',
    [
      numeric(8158, 'Valid subsequences'),
      numeric(151, 'Maximum sum'),
      numeric(1, 'Subsequences attaining the maximum'),
      numeric(1181, 'Valid subsequences with sum divisible by 7'),
    ],
    { source: '11  7  18  3  14  9  21  8  17  5  12  20  2  15  6  19  10  16  4  13' },
  ),
  13: test(
    'Start at zero. Each step is +1 or −1. The first time the running total reaches +7 or −4 counts as the first exit. For 24-step strings, include every possible suffix after an exit.',
    [
      numeric(7142976, '24-step strings with no exit'),
      numeric(2517350, '24-step strings with first exit at +7'),
      numeric(37810, '21-step strings with first exit at +7 on step 21'),
    ],
  ),
  14: test(
    'Among all strings of 26 coin tosses, pattern A is HHTH and pattern B is THHT. The winner is the first of these contiguous patterns to finish. Overlap is allowed. Count entire strings, including all remaining tosses after the winner is known.',
    [numeric(25955630, 'A wins'), numeric(36337492, 'B wins'), numeric(4815742, 'Neither appears')],
  ),
  15: test(
    'Choose committees A of size 5 and B of size 6 from people 0 through 11. Exactly two people must serve on both. People 0 through 4 are seniors. A includes 0, excludes 1 and has at least two seniors. B includes 1, has exactly three seniors and may not include both 2 and 3. Count pairs of committees by seniority of their shared members. Order within a committee is irrelevant.',
    [
      numeric(840, 'No shared senior'),
      numeric(9240, 'One shared senior'),
      numeric(2800, 'Two shared seniors'),
    ],
  ),
  16: test(
    'Move from (0,0) to (8,8) by steps (0,1), (1,0) or (1,1), using exactly three diagonal steps. Avoid the four blocked cells. Each arrival at (r,c) costs the listed tariff. Add 2 each time the step type differs from the preceding step. There is no initial charge or first-step surcharge.',
    [
      numeric(18961, 'Valid paths'),
      numeric(67, 'Minimum cost'),
      numeric(1, 'Paths of minimum cost'),
      numeric(27, 'Paths costing at most minimum + 5'),
    ],
    { source: 'Blocked  (2,4) (3,3) (5,6) (7,4)\nTariff   1 + ((7r + 3c + 2rc) mod 11)' },
  ),
}
