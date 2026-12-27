import { test, exact, numeric, choose, letters, json, type Bank } from './spec.ts'

const trace = (code: string, value: number) =>
  test('Trace this Python 3 snippet. What integer does it print?', [numeric(value, 'Output')], { code })
const array = (code: string, value: number[]) =>
  test('Trace this Python 3 snippet. Return the printed list as a JSON array of integers.', [json(value)], {
    code,
  })
export const coding: Bank = {
  1: array('values = [7, 3, 9, 2, 5, 8, 4]\nprint(values[1:7:2])', [3, 2, 8]),
  2: trace('result = sum(range(3, 18, 4))\nprint(result)', 36),
  3: test('What single line does Python 3 print? Preserve case and punctuation.', [exact('NO-LE-M')], {
    code: 's = "melon"[::-1].upper()\nprint("-".join([s[:2], s[2:4], s[4:]]))',
  }),
  4: trace('counts = {"a": 3, "b": 8}\nprint(counts.get("c", 2) + counts["b"])', 10),
  5: trace('n = 81\ni = 0\nwhile n > 1:\n    n //= 3\n    i += 1\nprint(i)', 4),
  6: array(
    'def add(x, log=[]):\n    log.append(x)\n    return log\n\nadd(1)\nadd(8, [])\nprint(add(4))',
    [1, 4],
  ),
  7: test(
    'Complete the Python expression at each gap to compute sums for all contiguous windows of length k, including the final window. Assume 1 ≤ k ≤ len(a).',
    [
      choose('A', 'len(a) - k + 1', ['len(a) - k', 'len(a) - k + 1', 'len(a) + k', 'k']),
      choose('B', 'i + k', ['k', 'i + k - 1', 'i + k', 'i + k + 1']),
    ],
    { code: 'def windows(a, k):\n    return [sum(a[i: B ]) for i in range( A )]' },
  ),
  8: test(
    'Trace the Python 3 call. Count every invocation including the first one and base cases.',
    [numeric(8, 'Printed value'), numeric(15, 'Total calls to f')],
    { code: 'def f(n):\n    if n < 2: return 1\n    return f(n-1) + f(n-2)\nprint(f(5))' },
  ),
  9: test('Return the string printed by this Python 3 program.', [exact('BDAC')], {
    code: 'r = [("A", 2), ("B", 1), ("C", 2), ("D", 1)]\nr.sort(key=lambda v: v[1])\nprint("".join(k for k, _ in r))',
  }),
  10: array(
    'from collections import deque\nq = deque([1, 2, 3])\nq.appendleft(q.pop())\nq.append(q.popleft() + 4)\nq.rotate(-1)\nprint(list(q))',
    [2, 7, 1],
  ),
  11: test(
    'Complete the SQL to return open orders worth at least 50, most expensive first. Break ties by smaller ID first.',
    [
      choose('Predicate', "status = 'open' AND amount >= 50", [
        "status = 'open' OR amount >= 50",
        "status = 'open' AND amount >= 50",
        "status = 'open' AND amount > 50",
      ]),
      choose('Sort', 'amount DESC, id ASC', [
        'amount ASC, id DESC',
        'id ASC, amount DESC',
        'amount DESC, id ASC',
      ]),
    ],
    { code: 'SELECT id FROM orders WHERE […] ORDER BY […];' },
  ),
  12: test(
    'Fix the Python binary search. The search interval is [lo, hi). Return the first index where the element is at least x, or len(a) if none qualifies.',
    [
      choose('A', '<', ['<=', '<', '>', '==']),
      choose('B', 'mid + 1', ['mid', 'mid + 1', 'mid - 1']),
      choose('C', 'mid', ['mid + 1', 'mid', 'mid - 1']),
    ],
    {
      code: 'lo, hi = 0, len(a)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if a[mid] A x: lo = B\n    else: hi = C\nreturn lo',
    },
  ),
  13: array(
    'a = [[0] * 2] * 3\na[0][1] = 4\na[1] = a[1][:]\na[2][0] = 7\nprint([sum(row) for row in a])',
    [11, 4, 11],
  ),
  14: test(
    'Assume constant-time integer arithmetic. Identify the tight running time in n, and count inner increments for n = 16.',
    [choose('Time', 'Θ(n log n)', ['Θ(log n)', 'Θ(n)', 'Θ(n log n)', 'Θ(n²)']), numeric(54, 'Increments')],
    {
      code: 'count = 0\nfor i in range(1, n+1):\n    j = i\n    while j > 0:\n        count += 1\n        j //= 2',
    },
  ),
  15: array(
    'a = [lambda: i for i in range(4)]\nb = [lambda i=i: i for i in range(4)]\nprint([x() * 10 + y() for x, y in zip(a, b)])',
    [30, 31, 32, 33],
  ),
  16: test(
    'Run breadth-first search starting at A, marking nodes when enqueued. Follow outgoing edges from left to right. Enter the visit order and the shortest path to G as letter strings.',
    [letters('ACBFDEG', 'Order'), letters('ACFG', 'Path')],
    { code: 'A → C B\nB → E D\nC → F D\nD → G\nE → F G\nF → B G\nG → ∅' },
  ),
  17: test(
    'Execute the SQL mentally. Return rows as a JSON array of [team, total] pairs in output order.',
    [
      json([
        ['B', 19],
        ['C', 18],
      ]),
    ],
    {
      code: 'SELECT team, SUM(qty) FROM events\nWHERE ok = 1 GROUP BY team\nHAVING COUNT(qty) >= 2\nORDER BY SUM(qty) DESC, team ASC;',
      table: [
        ['team', 'qty', 'ok'],
        ['A', '21', '1'],
        ['B', '12', '1'],
        ['C', '9', '1'],
        ['A', 'NULL', '1'],
        ['B', '7', '1'],
        ['C', '50', '0'],
        ['C', '9', '1'],
      ],
    },
  ),
  18: test(
    'Transform “kitten” into “sitting” with unit-cost insertions, deletions and substitutions. Report the minimum cost and the number of entries in a full dynamic programming table including both empty prefixes.',
    [numeric(3, 'Minimum edits'), numeric(56, 'Table entries')],
  ),
  19: trace(
    'def walk(a, depth=1):\n    return sum(walk(x, depth + 1) if isinstance(x, list)\n               else depth * x for x in a)\nprint(walk([3, [4, [-1, 7]], 2, [[1], 5]]))',
    44,
  ),
  20: test(
    'Merge all overlapping or touching closed intervals. Return a JSON array of [start, end] pairs sorted by start.',
    [
      json([
        [1, 11],
        [12, 14],
        [16, 23],
      ]),
    ],
    { code: '[[8,11],[3,5],[16,18],[12,14],[1,4],\n [20,23],[5,8],[17,20],[9,10],[12,13]]' },
  ),
}

function sheet(question: string, rows: string, criteria: Parameters<typeof test>[1]) {
  return test(question, criteria, { table: rows.split(';').map((r) => r.split('|')) })
}
export const data: Bank = {
  2: sheet(
    'Which hour received the most requests, and how many more than the next busiest hour?',
    'Hour|Requests;08|230;09|528;10|475;11|688;12|642',
    [numeric(11, 'Hour'), numeric(46, 'Difference')],
  ),
  3: sheet('Calculate total units kept after returns.', 'SKU|Sold|Returns;A1|204|13;B2|109|8;C3|76|7', [
    numeric(361),
  ]),
  4: sheet(
    'Enter the SKU with the greatest shortfall against its target and the number of units short.',
    'SKU|Target|In stock;AX|140|119;BZ|200|175;CX|90|67;KF|230|240',
    [letters('BZ', 'SKU'), numeric(25, 'Shortfall')],
  ),
  5: sheet(
    'Which channel had the largest increase in subscribers?',
    'Channel|Before|After;A|535|610;B|102|194;C|850|926;D|67|123',
    [letters('B', 'Channel')],
  ),
  6: sheet(
    'Which campaign had the best sales per visit? Enter its code and percentage.',
    'Campaign|Visits|Sales;K|1500|120;L|800|76;M|2400|216;N|1200|108',
    [letters('L', 'Campaign'), numeric(9.5, 'Conversion', '%')],
  ),
  7: sheet(
    'List the batch letters with a defect rate strictly over 2% in table order without separators. Count all defects in those batches.',
    'Batch|Produced|Defects;A|450|9;B|700|15;C|125|3;D|400|8;E|600|11',
    [letters('BC', 'Batches'), numeric(18, 'Defects')],
  ),
  8: sheet(
    'What is the average individual review score across all stores? Round to two decimals.',
    'Store|Reviews|Mean;East|40|4.5;West|90|3.8;South|70|4.2',
    [numeric(4.08, 'Rating')],
  ),
  9: sheet(
    'Find the median and range of delays in minutes.',
    'Trip|Delay;13|44;15|12;18|17;20|9;23|23;25|15;30|2;32|38',
    [numeric(16, 'Median'), numeric(42, 'Range')],
  ),
  10: sheet(
    'Which region grew fastest relative to Q1? Give the total absolute change across all regions.',
    'Region|Q1|Q2;N|250|300;S|140|182;E|110|121;W|900|980',
    [letters('S', 'Region'), numeric(183, 'Total change')],
  ),
  11: sheet(
    'For the whole project, find actual spend minus budget and count the teams that overspent.',
    'Team|Budget|Actual;A|780|859;B|910|900;C|320|431;D|120|94;E|650|647',
    [numeric(151, 'Net variance'), numeric(2, 'Teams over budget')],
  ),
  12: sheet(
    'Rows with matching account and reference represent one transaction. Keep the first occurrence only.',
    'Account|Reference|Amount;A|01|84;B|01|52;A|01|84;A|02|11;B|02|38;B|01|52;A|03|75',
    [numeric(5, 'Distinct transactions'), numeric(260, 'Deduplicated total')],
  ),
  13: sheet(
    'Reconcile the statement against the listed orders. Find the letter of the order with the largest absolute discrepancy and total signed overbilling (billed minus expected).',
    'Order|Qty|Unit|Billed;A|13|9|117;B|8|17|126;C|15|5|88;D|24|3|76;E|6|16|90',
    [letters('C', 'Order'), numeric(1, 'Net overbilling')],
  ),
  14: sheet(
    'Find the warehouse with the fewest complete days of coverage and the minimum units it needs for a full week.',
    'Site|On hand|Daily use;A|301|42;B|251|41;C|201|33;D|251|49',
    [letters('D', 'Site'), numeric(92, 'Extra units')],
  ),
  16: sheet(
    'Exclude cohorts with fewer than 100 initial users. Calculate pooled day 7 retention as a percentage rounded to two decimals. Which eligible cohort lost the largest share of its day 1 users by day 7?',
    'Cohort|Initial|Day 1|Day 7;A|300|240|156;B|250|180|135;C|80|72|64;D|450|300|192;E|200|180|126',
    [numeric(50.75, 'Retention', '%'), letters('D', 'Cohort')],
  ),
  17: sheet(
    'Each supplier charges a flat fee per row. Returned units are refunded in full but the fee is kept. Find total retained units and cost per retained unit including fees, rounded to two decimals.',
    'Site|Units|Returned|Price|Fee;A|85|5|11|20;B|125|5|9|15;C|65|15|12|30;D|55|5|13|25',
    [numeric(300, 'Retained units'), numeric(11, 'Blended cost')],
  ),
  18: sheet(
    'Compute all 3-day trailing averages, starting on day 3. Find the first day above 20, the day with the highest average and the highest average rounded to two decimals.',
    'Day|Orders;1|8;2|23;3|17;4|25;5|21;6|28;7|10;8|31',
    [numeric(4, 'First day'), numeric(6, 'Peak day'), numeric(24.67, 'Peak average')],
  ),
  19: sheet(
    'Remove exactly one highest and one lowest reading per station. Identify the station with the highest remaining mean and the difference between its original and trimmed mean (original minus trimmed), rounded to two decimals.',
    'Station|R1|R2|R3|R4|R5;A|4|11|12|13|90;B|9|17|20|13|25;C|10|15|18|16|55;D|3|12|19|13|17',
    [letters('B', 'Station'), numeric(0.13, 'Difference')],
  ),
  20: sheet(
    'Allocate 100 indivisible units to maximize revenue. Fill every minimum, respect maximums, then allocate the rest in descending order of unit revenue.',
    'Client|Minimum|Maximum|Revenue per unit;A|10|45|13;B|15|35|19;C|5|30|15;D|20|40|12',
    [numeric(15, 'A'), numeric(35, 'B'), numeric(30, 'C'), numeric(20, 'D'), numeric(1550, 'Total revenue')],
  ),
}
