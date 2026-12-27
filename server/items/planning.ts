import { test, exact, choose, numeric, num, order, pick, letters, type Bank } from './spec.ts'

export const planning: Bank = {
  1: pick(
    'A workshop opens at 09:00 and closes at 13:00. A job takes 95 minutes and cleanup needs 25 more. What is the latest start time?',
    '10:30|10:45|11:00|11:15',
    '11:00',
  ),
  2: pick(
    'Arrive at the station at 08:12. You need at least 18 minutes to collect a ticket and board. Which is the earliest train you can take?',
    '08:22|08:29|08:30|08:50',
    '08:30',
  ),
  3: order(
    'Process tickets by descending urgency, then by arrival time (earliest first). A arrived 09:14 with urgency 1, B at 09:18 with urgency 3, C at 09:12 with urgency 3, D at 09:05 with urgency 2.',
    'CBDA',
  ),
  4: num(
    'Pack items weighing 6, 5, 4, 3 and 2 kg into boxes holding at most 10 kg each. No splitting items. Find the minimum number of boxes.',
    2,
  ),
  5: pick(
    'Jo works Mon, Tue, Thu. Sal works Tue, Wed, Thu. Mei works Mon, Tue, Fri. The full team must attend. Which day works?',
    'Monday|Tuesday|Wednesday|Thursday|Friday',
    'Tuesday',
  ),
  8: test(
    'Find the longest shared free slot. Use 24-hour HH:MM for the start. Ana is free 09:10–12:10, Bo 09:45–11:55 and Cam 09:20–10:50 or 11:15–12:00.',
    [exact('09:45', 'Start'), numeric(65, 'Length', 'minutes')],
  ),
  9: test(
    'A train leaves at 22:48, travels 165 minutes and stops for a connection lasting 47 minutes. The final leg is 73 minutes. Use the same time zone throughout.',
    [exact('03:33', 'Arrival time (24-hour HH:MM)'), numeric(285, 'Total minutes')],
  ),
  10: order(
    'Start at 09:00. Each delivery takes 20 minutes, including travel. Each time below is the latest completion time. A by 10:00, B by 09:40, C by 10:20, D by 09:20.',
    'DBAC',
  ),
  11: order(
    'Five talks A–E. C is first. B immediately follows D. A follows B. E is after C but before D.',
    'CEDBA',
  ),
  12: num(
    'Jobs A and B need the same scanner for 25 and 40 minutes respectively, then immediately start independent processing for 60 and 10 minutes respectively. The scanner can handle one job at a time. What is the minimum elapsed time for both jobs to finish?',
    85,
    'minutes',
  ),
  13: test(
    'A vehicle starts at 0 km with a full tank, travels 240 km per tank and needs to reach 690 km. Stations A, B, C and D are at 150, 225, 395 and 465 km. Find the shortest list of full refuel stops. Enter codes without separators.',
    [letters('BD', 'Stations'), numeric(15, 'Range left on arrival', 'km')],
  ),
  14: order(
    'Each job takes 30 minutes. Start at 13:00 and schedule jobs in ascending order of deadline. For equal deadlines do the job with higher priority first. A due 16:00 priority 4, B due 15:30 priority 1, C due 16:00 priority 6, D due 15:30 priority 2, E due 17:00 priority 9.',
    'DBCAE',
  ),
  15: test(
    'Each job starts as early as possible after all its prerequisites finish. There is no worker limit. Give the total time and critical path as consecutive letters.',
    [numeric(23, 'Total hours'), letters('ACDF', 'Critical path')],
    {
      table: [
        ['Job', 'Requires', 'Hours'],
        ['A', '—', '5'],
        ['B', '—', '6'],
        ['C', 'A', '7'],
        ['D', 'B, C', '8'],
        ['E', 'B', '10'],
        ['F', 'D, E', '3'],
      ],
    },
  ),
  16: test(
    'Select a subset of distinct cargo items. Capacity is 14 kg. Maximize total value. Give letters alphabetically without separators.',
    [letters('BDE', 'Cargo'), numeric(31, 'Total value')],
    {
      table: [
        ['Item', 'kg', 'Value'],
        ['A', '8', '15'],
        ['B', '7', '16'],
        ['C', '6', '11'],
        ['D', '4', '9'],
        ['E', '3', '6'],
      ],
    },
  ),
  17: test(
    'Each call needs one operator throughout. An operator can immediately take another call when one ends. What is the minimum staff count, and when is this count first needed?',
    [numeric(4, 'Operators'), exact('10:25', 'First peak (HH:MM)')],
    {
      table: [
        ['Call', 'Start', 'End'],
        ['A', '09:00', '10:20'],
        ['B', '09:40', '10:40'],
        ['C', '10:00', '10:30'],
        ['D', '10:20', '10:50'],
        ['E', '10:25', '10:45'],
        ['F', '10:40', '11:15'],
      ],
    },
  ),
  18: test(
    'A flight from UTC−5 leaves at 18:40 and lasts 7h 35m. Arrival is in UTC+2. You need 1h 40m to transfer. Give the local arrival time, earliest listed onward departure and spare minutes beyond the required transfer.',
    [
      exact('09:15', 'Arrival (HH:MM)'),
      choose('Departure', '11:05', ['10:30', '10:50', '11:05', '11:25']),
      numeric(10, 'Extra minutes'),
    ],
  ),
  19: test(
    'A single studio is available from 09:00. Each booking requires 10 minutes of cleanup before the next one. Maximize total paid minutes, excluding cleanup. Give the selected bookings in time order as consecutive letters.',
    [letters('ACE', 'Bookings'), numeric(205, 'Paid minutes')],
    {
      table: [
        ['ID', 'Start', 'End'],
        ['A', '09:00', '10:00'],
        ['B', '09:00', '10:40'],
        ['C', '10:10', '11:20'],
        ['D', '10:50', '12:15'],
        ['E', '11:30', '12:45'],
      ],
    },
  ),
  20: test(
    'Use two identical workers. Each task runs without interruption on one worker after its prerequisites finish. Find the minimum completion time for all jobs. Then recalculate with unlimited workers.',
    [numeric(15, 'Two workers', 'minutes'), numeric(13, 'Unlimited workers', 'minutes')],
    {
      table: [
        ['Job', 'After', 'Minutes'],
        ['A', '—', '6'],
        ['B', '—', '5'],
        ['C', '—', '4'],
        ['D', 'A, B', '4'],
        ['E', 'C', '3'],
        ['F', 'D, E', '3'],
      ],
    },
  ),
}

type Point = [number, number]
const grid = (rows: string[], steps: string[], instruction: string) => {
  const size = rows.length
  let occupied: Point[] = rows.flatMap((line, y) =>
    Array.from(line).flatMap<Point>((v, x) => (v === '#' ? [[x, y]] : [])),
  )
  for (const step of steps) {
    occupied = occupied.map(([x, y]): Point => {
      const n = size - 1
      switch (step) {
        case 'flipX':
          return [n - x, y]
        case 'flipY':
          return [x, n - y]
        case 'cw':
          return [n - y, x]
        case 'downRight':
          return [x + 1, y + 2]
        case 'transpose':
          return [y, x]
        default:
          throw Error('Unknown transform')
      }
    })
  }
  const key = occupied
    .map(([x, y]) => y * size + x)
    .sort((a, b) => a - b)
    .join(',')
  return test(
    instruction + ' Recreate the final pattern on the blank grid.',
    [exact(key, 'Your grid', 'grid')],
    { grid: rows },
  )
}
const small = ['#...', '###.', '..#.', '....']
const large = ['#..#.', '.##..', '..#..', '#..##', '..#..']
export const spatial: Bank = {
  1: grid(small, ['flipX'], 'Reflect the pattern left to right across the vertical center line.'),
  2: grid(['..#.', '.##.', '.#..', '.#..'], ['cw'], 'Rotate the entire square 90° clockwise.'),
  3: grid(
    ['.#...', '###..', '#....', '.....', '.....'],
    ['downRight'],
    'Move every filled cell one column right and two rows down.',
  ),
  4: test(
    'Start at (0,0). Walk east 5, north 4, west 8 and south 2. East increases x and north increases y.',
    [numeric(-3, 'Final x'), numeric(2, 'Final y')],
  ),
  5: num(
    'Two 4 × 4 squares on a grid are aligned to the axes. The second is shifted two cells right and one cell down from the first. How many unit cells are inside both?',
    6,
  ),
  7: grid(large, ['flipY'], 'Reflect the pattern top to bottom across the horizontal center line.'),
  8: grid(
    ['#...#', '..#..', '.###.', '.##..', '.#..#'],
    ['cw', 'cw'],
    'Rotate the pattern 180° about its center.',
  ),
  9: test(
    'Overlay a copy shifted one column right without clipping. How many cells are in both patterns, and how many distinct cells are occupied in the combined pattern?',
    [numeric(2, 'Intersection'), numeric(16, 'Union')],
    { grid: large },
  ),
  10: grid(
    ['..#..', '###..', '...##', '.##..', '.#...'],
    ['transpose'],
    'Reflect across the main diagonal from the top left to the bottom right.',
  ),
  11: test(
    'Each number is the height of a vertical stack of unit blocks. A zero represents an empty square. View the structure directly from above.',
    [numeric(10, 'Occupied squares'), numeric(24, 'Total blocks')],
    {
      table: [
        ['Row', 'A', 'B', 'C', 'D'],
        ['1', '2', '0', '3', '1'],
        ['2', '1', '4', '0', '2'],
        ['3', '3', '2', '1', '5'],
      ],
    },
  ),
  12: test(
    'Face north from (0,0). Advance 4, turn right, advance 3, turn right, advance 8, turn left, reverse direction, advance 6. East increases x and north increases y.',
    [
      numeric(-3, 'Final x'),
      numeric(-4, 'Final y'),
      choose('Heading', 'West', ['South', 'West', 'North', 'East']),
    ],
  ),
  13: num(
    'Remove a centered 4 × 3 rectangular hole from a 10 × 7 rectangle. Find the total perimeter of the remaining shape, including the edge of the hole.',
    48,
    'units',
  ),
  14: test(
    'From (0,0), move east 6, north 4, west 3 and south 7. East and north are positive. Where does the last segment cross the first?',
    [numeric(3, 'Intersection x'), numeric(0, 'Intersection y')],
  ),
  16: grid(
    ['...#.', '#.#..', '##..#', '...#.', '##.##'],
    ['cw', 'flipX'],
    'First rotate 90° clockwise. Then mirror the result left to right.',
  ),
  17: test(
    'Number rows from the top and columns from the left, starting at 1. Fold an 8 × 8 sheet left onto right, then top onto bottom. Punch the remaining stack at the original position (row 6, column 7). After unfolding, list each distinct row and column containing holes in ascending order, separated by a single comma with no spaces.',
    [exact('3,6', 'Rows'), exact('2,7', 'Columns'), numeric(4, 'Holes')],
  ),
  18: test(
    'These are heights of unit-cube stacks. The front silhouette shows the tallest stack in each column. The right silhouette shows the tallest in each row. Count visible unit squares for each orthographic view.',
    [numeric(16, 'Front'), numeric(13, 'Right'), numeric(11, 'Top')],
    {
      table: [
        ['Row', 'A', 'B', 'C', 'D'],
        ['1', '3', '1', '5', '2'],
        ['2', '2', '4', '0', '1'],
        ['3', '1', '2', '1', '4'],
      ],
    },
  ),
  19: grid(
    ['.##...', '..#.#.', '#...#.', '##..##', '..#...', '#.##..'],
    ['flipY', 'cw', 'cw', 'cw', 'flipX'],
    'Flip top to bottom. Rotate that result 90° counterclockwise. Finally mirror left to right.',
  ),
  20: test(
    'The highlighted unit squares form one figure. Count shared edges once per neighboring pair, then compute the full perimeter including the inner opening.',
    [numeric(8, 'Shared edges'), numeric(16, 'Perimeter', 'units')],
    { grid: ['.....', '.###.', '.#.#.', '.###.', '.....'] },
  ),
}
