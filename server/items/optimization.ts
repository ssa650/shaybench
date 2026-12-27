import { generator } from './memory.ts'
import { test, numeric, letters, type Bank } from './spec.ts'

const list = <T>(length: number, make: (i: number) => T) => Array.from({ length }, (_, i) => make(i))
const code = (i: number) => String.fromCharCode(65 + i)
const rule =
  ' Enter the alphabetically first optimal answer as a continuous string of letters, without separators.'
const precedence = ' A must precede D, B must precede F and C must precede G. E and H cannot be consecutive.'

// Enumerate admissible strings in lexical order. Record the optimum and
// its secondary metrics together so ties cannot mix different witnesses.
function instance(index: number) {
  const tier = Math.floor(index / 4)
  const random = generator(17394 + index * 3041)
  let best = Infinity,
    word = '',
    detail = 0
  function accept(cost: number, order: string, value: number) {
    if (cost < best || (cost === best && order < word)) {
      best = cost
      word = order
      detail = value
    }
  }

  if (index % 4 === 1) {
    const n = 12 + 2 * tier,
      capacity = 39 + 6 * tier,
      volume = 34 + 5 * tier
    const items = list(n, (i) => ({
      id: code(i),
      mass: 3 + random(12),
      size: 2 + random(10),
      points: 18 + random(55),
    }))
    for (let mask = 0; mask < 1 << n; mask++) {
      const has = (i: number) => (mask & (1 << i)) !== 0
      if (has(0) === has(1) || (has(3) && !has(2)) || (has(4) && has(5)) || (has(6) && !has(7))) continue
      let mass = 0,
        size = 0,
        points = has(8) && has(9) ? 31 : 0,
        order = ''
      for (let i = 0; i < n; i++)
        if (has(i)) {
          const item = items[i]
          mass += item.mass
          size += item.size
          points += item.points
          order += item.id
        }
      if (mass <= capacity && size <= volume) accept(-points, order, mass)
    }
    return test(
      'Maximize points within mass ' +
        capacity +
        ' and volume ' +
        volume +
        ' inclusive. Each item is available once. Take exactly one of A and B. D requires C. E and F cannot travel together. G requires H. Taking I and J together earns 31 extra points. Sort the chosen letters alphabetically before breaking ties.' +
        rule,
      [
        letters(word, 'Items in alphabetical order'),
        numeric(-best, 'Maximum points including bonus'),
        numeric(detail, 'Total mass of that selection'),
      ],
      { table: [['Item', 'Mass', 'Volume', 'Points'], ...items.map((v) => Object.values(v).map(String))] },
    )
  }
  const assignment = index % 4 === 2
  const n = assignment ? 6 + tier : 8 + tier
  function orders(
    visit: (i: number, prior: number, position: number, cost: number, value: number) => [number, number],
    finish: (i: number) => number,
  ) {
    function extend(mask: number, prior: number, order: string, cost: number, value: number) {
      if (cost > best) return
      const pos = order.length
      if (pos === n) {
        accept(cost + finish(prior), order, value)
        return
      }
      for (let i = 0; i < n; i++) {
        if (mask & (1 << i)) continue
        if (assignment) {
          if (i === pos || (prior === 0 && i === 1) || (prior === 1 && i === 0)) continue
        } else if (
          (i === 3 && !(mask & 1)) ||
          (i === 5 && !(mask & 2)) ||
          (i === 6 && !(mask & 4)) ||
          (prior === 4 && i === 7) ||
          (prior === 7 && i === 4)
        )
          continue
        const [added, next] = visit(i, prior, pos, cost, value)
        extend(mask | (1 << i), i, order + code(i), cost + added, next)
      }
    }
    extend(0, -1, '', 0, 0)
  }
  if (assignment) {
    const costs = list(n, () => list(n, () => 12 + random(70)))
    orders(
      (i, prior, p, _, base) => [
        costs[p][i] + (prior >= 0 && i % 2 === prior % 2 ? 17 : 0),
        base + costs[p][i],
      ],
      () => 0,
    )
    return test(
      'Assign one different specialist (column) to each job (row) at minimum total cost. A specialist cannot work on the job with the same letter. Specialists A and B cannot work consecutive jobs. For each adjacent pair of jobs in row order, add 17 if both specialists belong to the same group. The two groups are alternating letters (A, C, E, …) and (B, D, F, …). There is no wraparound. List the specialists in job order.' +
        rule,
      [
        letters(word, 'Specialists in job order'),
        numeric(best, 'Minimum total cost'),
        numeric(detail, 'Base cost before surcharges'),
      ],
      { table: [['Job', ...list(n, code)], ...costs.map((row, i) => [code(i), ...row.map(String)])] },
    )
  }
  if (index % 4 === 0) {
    const points = list(n, (i) => ({
      id: code(i),
      x: 1 + random(25),
      y: 1 + random(25),
      deadline: 25 + random(100),
      fee: 1 + random(5),
    }))
    const point = (i: number) => points[i] ?? { x: 0, y: 0 }
    const distance = (i: number, j: number) =>
      Math.abs(point(i).x - point(j).x) + Math.abs(point(i).y - point(j).y)
    orders(
      (i, prior, _pos, _cost, t) => {
        const leg = distance(i, prior)
        const stop = points[i]
        return [leg + stop.fee * Math.max(0, t + leg - stop.deadline), t + leg]
      },
      (i) => distance(i, -1),
    )
    return test(
      'Start at (0,0) at time 0. Visit each stop once and return to the origin. Travel time is Manhattan distance, with no service time. Minimize total travel time plus each stop’s fee multiplied by the number of time units late there. Fees do not affect arrival times.' +
        precedence +
        ' Omit the origin from your answer.' +
        rule,
      [
        letters(word, 'Stop order'),
        numeric(best, 'Minimum cost including return'),
        numeric(detail, 'Arrival time at the last stop before returning'),
      ],
      { table: [['Stop', 'X', 'Y', 'Due', 'Fee'], ...points.map((v) => Object.values(v).map(String))] },
    )
  }
  const jobs = list(n, (i) => ({
    id: code(i),
    group: 1 + random(3),
    ready: random(17),
    duration: 2 + random(9),
    due: 12 + random(45),
    weight: 2 + random(7),
  }))
  orders(
    (i, prior, _pos, _cost, t) => {
      const job = jobs[i]
      const setup = prior >= 0 && job.group !== jobs[prior].group ? 4 : 0
      const end = Math.max(t, job.ready) + setup + job.duration
      return [job.weight * Math.max(0, end - job.due), end]
    },
    () => 0,
  )
  return test(
    'Schedule all jobs once on one machine starting at time 0. Each job starts as soon as the machine is free and its ready time is reached. Then add 4 setup units if its group differs from the previous job, followed by its duration. The first job has no setup. Minimize the sum of weight × max(0, finish − due) across jobs.' +
      precedence +
      rule,
    [
      letters(word, 'Job order'),
      numeric(best, 'Minimum weighted lateness penalty'),
      numeric(detail, 'Finish time of the last job'),
    ],
    {
      table: [
        ['Job', 'Group', 'Ready', 'Duration', 'Due', 'Weight'],
        ...jobs.map((v) => Object.values(v).map(String)),
      ],
    },
  )
}
export const optimization: Bank = Object.fromEntries(list(16, (i) => [i + 1, instance(i)]))
