import type { Prompt } from '../../shared/catalog.ts'
import { test, numeric, letters, type Bank, type TestCase } from './spec.ts'

// These seeds describe fixed assessment forms. No per-run entropy or external state.
export function generator(seed: number) {
  return (range: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor((seed / 4294967296) * range)
  }
}
const list = <T>(length: number, make: (i: number) => T) => Array.from({ length }, (_, i) => make(i))
const label = (i: number) => String.fromCharCode(65 + i)
const total = (v: number[]) => v.reduce((a, b) => a + b, 0)
const page = (title: string, instruction: string, details: Partial<Prompt>): Prompt => ({
  title,
  instruction,
  fields: [],
  ...details,
})
const remember =
  'Remember this information. After you advance, earlier screens are no longer available. You will be asked about the opening state, a checkpoint and the final state.'
const queries = 'Use only your memory. Each answer is scored separately.'
function sequence(index: number): TestCase {
  const tier = Math.floor(index / 4)
  const random = generator(941 + index * 997)
  const choose = (n: number, k: number) => {
    const pool = list(n, (i) => i)
    return list(k, () => pool.splice(random(pool.length), 1)[0])
  }
  const rounds = [4, 5, 7, 9][tier]
  const checkpoint = Math.floor(rounds / 2)
  const briefings: Prompt[] = []
  function batches(change: (i: number) => string, snapshot: () => void) {
    for (let i = 1; i <= rounds; i++) {
      const entries = list(4 + tier, (j) => change((i - 1) * (4 + tier) + j))
      briefings.push(
        page(
          'Batch ' + i + ' of ' + rounds,
          'Apply the updates from top to bottom.' +
            (i === checkpoint ? ' Keep this checkpoint in memory as well as the current state.' : ''),
          { source: entries.map((v, j) => j + 1 + '. ' + v).join('\n') },
        ),
      )
      if (i === checkpoint) snapshot()
    }
  }

  if (index % 4 === 0) {
    const n = 10 + tier * 4
    const opening = list(n, () => 250 + random(650))
    let mid: number[] = []
    const work = [...opening]
    briefings.push(
      page(
        'Opening balances',
        remember +
          ' Transfers move credits from the sender to the recipient. Negative balances are allowed. A swap exchanges the two current balances.',
        { table: [['Account', 'Credits'], ...opening.map((v, i) => [label(i), String(v)])] },
      ),
    )
    batches(
      (k) => {
        const [a, b] = choose(n, 2)
        const value = 15 + random(77)
        if (k % 5 === 3) {
          ;[work[a], work[b]] = [work[b], work[a]]
          return 'Swap ' + label(a) + ' and ' + label(b) + '.'
        }
        if (k % 6 === 4) {
          work[b] -= value
          return 'Charge ' + label(b) + ' a fee of ' + value + '.'
        }
        work[a] -= value
        work[b] += value
        return label(a) + ' sends ' + value + ' to ' + label(b) + '.'
      },
      () => {
        mid = work.slice()
      },
    )
    const selected = choose(n, 6 + tier)
    const highest = Math.max(...work)
    return {
      ...test(queries + ' Use account letters for names. Break ties alphabetically.', [
        numeric(opening[selected[1]], 'Opening balance of ' + label(selected[1])),
        ...selected
          .slice(0, 2)
          .map((i) => numeric(mid[i], 'Balance of ' + label(i) + ' after batch ' + checkpoint)),
        ...selected.slice(2).map((i) => numeric(work[i], 'Final balance of ' + label(i))),
        letters(label(work.indexOf(highest)), 'Account with the largest final balance'),
        numeric(total([...work].sort((a, b) => b - a).slice(0, 3)), 'Sum of the top three final balances'),
      ]),
      briefings,
    }
  }

  if (index % 4 === 1) {
    const n = 9 + 3 * tier
    const names = [
      'Arlo',
      'Bo',
      'Cleo',
      'Devi',
      'Emil',
      'Fran',
      'Gus',
      'Hana',
      'Ivo',
      'Jo',
      'Kira',
      'Luca',
      'Mara',
      'Nico',
      'Ola',
      'Pia',
      'Quin',
      'Rui',
    ]
    const place = [
      'Bay',
      'Mill',
      'Yard',
      'Depot',
      'Pier',
      'Lab',
      'Park',
      'Port',
      'Mine',
      'Lake',
      'Gate',
      'Dock',
      'Fort',
      'Farm',
      'Base',
      'Inn',
      'Hub',
      'Camp',
    ]
    const sites = choose(n, n).map((i) => place[i])
    const kits = choose(90, n).map((i) => String(i + 10))
    const shifts = choose(n, n).map((i) => String(i + 1))
    const values = [sites, kits, shifts]
    const fields = ['site', 'kit', 'shift']
    const opening = values.map((v) => v.slice())
    let mid: string[][] = []
    briefings.push(
      page(
        'Crew assignments',
        remember +
          ' People stay fixed. Each instruction moves only the named attribute. For A → B → C → A, the old value at A goes to B, B to C and C to A.',
        {
          table: [
            ['Crew', 'Site', 'Kit', 'Shift'],
            ...list(n, (i) => [names[i], sites[i], kits[i], shifts[i]]),
          ],
        },
      ),
    )
    batches(
      (k) => {
        const attr = (k + random(2)) % 3
        const row = values[attr]
        const chain = choose(n, k % 3 === 1 ? 3 + (tier % 2) : 2)
        const old = chain.map((i) => row[i])
        chain.forEach((i, j) => (row[i] = old[(j + chain.length - 1) % chain.length]))
        return 'Move ' + fields[attr] + ': ' + [...chain, chain[0]].map((i) => names[i]).join(' → ')
      },
      () => {
        mid = values.map((v) => v.slice())
      },
    )
    const ids = choose(n, 8 + tier)
    return {
      ...test(queries + ' Enter one site, number or name per field.', [
        letters(opening[0][ids[0]].toUpperCase(), names[ids[0]] + ' · original site'),
        ...ids
          .slice(1, 4)
          .map((i, j) =>
            letters(mid[j][i].toUpperCase(), names[i] + ' · ' + fields[j] + ' after batch ' + checkpoint),
          ),
        ...ids
          .slice(4)
          .map((i, j) => letters(values[j % 3][i].toUpperCase(), names[i] + ' · final ' + fields[j % 3])),
        letters(names[sites.indexOf(place[0])].toUpperCase(), 'Who ends at ' + place[0] + '?'),
        letters(names[shifts.indexOf('1')].toUpperCase(), 'Who ends on shift 1?'),
      ]),
      briefings,
    }
  }

  if (index % 4 === 2) {
    const n = 3 + tier,
      width = 6 + tier
    const ids = choose(90, n * width).map((i) => String(i + 10))
    const queues = list(n, (i) => ids.slice(i * width, (i + 1) * width))
    let mid: string[][] = []
    briefings.push(
      page(
        'Queue manifest',
        remember +
          ' In every lane the front is on the left. Each two-digit parcel ID appears exactly once. When moving multiple parcels, preserve their relative order.',
        { table: [['Lane', 'Front → back'], ...queues.map((q, i) => [label(i), q.join(' · ')])] },
      ),
    )
    batches(
      (k) => {
        let [a, b] = choose(n, 2)
        if (queues[a].length <= 3) a = queues.findIndex((q) => q.length >= width)
        if (a === b) b = (b + 1) % n
        const left = queues[a],
          right = queues[b]
        if (k % 4 === 0) {
          left.reverse()
          return 'Reverse lane ' + label(a) + '.'
        }
        if (k % 4 === 2) {
          ;[left[0], right[right.length - 1]] = [right.at(-1)!, left[0]]
          return 'Swap the front of ' + label(a) + ' with the back of ' + label(b) + '.'
        }
        const count = 1 + random(2)
        const moved = left.splice(0, count)
        if (k % 4 === 1) right.push(...moved)
        else right.unshift(...moved)
        return (
          'Move the first ' +
          count +
          ' from ' +
          label(a) +
          ' to the ' +
          (k % 4 === 1 ? 'back' : 'front') +
          ' of ' +
          label(b) +
          '.'
        )
      },
      () => {
        mid = queues.map((q) => q.slice())
      },
    )
    return {
      ...test(queries + ' Enter parcel IDs as two-digit numbers and lane names as letters.', [
        numeric(+ids[width - 2], 'Second from the back of A originally'),
        ...mid
          .slice(0, 3)
          .map((q, i) => numeric(+q[0], 'Front of ' + label(i) + ' after batch ' + checkpoint)),
        ...queues.map((q, i) =>
          numeric(
            +(i % 2 ? q.at(-1)! : q[0]),
            (i % 2 ? 'Back' : 'Front') + ' of ' + label(i) + ' at the end',
          ),
        ),
        letters(label(queues.findIndex((q) => q.includes(ids[1]))), 'Final lane for parcel ' + ids[1]),
        numeric(queues[0].length, 'Final number of parcels in A'),
      ]),
      briefings,
    }
  }

  const n = 5 + tier,
    cols = 4 + tier
  const parts = ['Bolts', 'Valves', 'Pipes', 'Panels', 'Hinges', 'Rods', 'Gears'].slice(0, cols)
  const stock = list(n, () => list(cols, () => 100 + random(100)))
  const opening = stock.map((r) => r.slice())
  let mid: number[][] = []
  briefings.push(
    page(
      'Stock records',
      remember +
        ' Each site holds separate counts for each part. Transfer stock between sites, add deliveries and remove dispatched units. Back orders may be negative.',
      { table: [['Site', ...parts], ...stock.map((row, i) => [label(i), ...row.map(String)])] },
    ),
  )
  batches(
    (k) => {
      const [a, b] = choose(n, 2)
      const p = random(cols),
        count = 7 + random(35)
      if (k % 5 === 1) {
        stock[b][p] += count
        return 'Receive ' + count + ' ' + parts[p] + ' at ' + label(b) + '.'
      }
      if (k % 5 === 2) {
        stock[a][p] -= count
        return 'Dispatch ' + count + ' ' + parts[p] + ' from ' + label(a) + '.'
      }
      stock[a][p] -= count
      stock[b][p] += count
      return 'Move ' + count + ' ' + parts[p] + ' from ' + label(a) + ' to ' + label(b) + '.'
    },
    () => {
      mid = stock.map((r) => r.slice())
    },
  )
  const focus = choose(n, 3)
  return {
    ...test(queries + ' Where a total is requested, include every part or site in that total.', [
      numeric(opening[focus[0]][2], 'Opening Pipes at ' + label(focus[0])),
      numeric(total(mid[focus[1]]), 'Total stock at ' + label(focus[1]) + ' after batch ' + checkpoint),
      numeric(mid[focus[2]][1], 'Valves at ' + label(focus[2]) + ' after batch ' + checkpoint),
      ...parts.map((part, p) => numeric(total(stock.map((r) => r[p])), part + ' · final network total')),
      numeric(total(stock[focus[0]]), 'Final stock total at ' + label(focus[0])),
      numeric(total(stock.flat()), 'Final stock across all sites'),
    ]),
    briefings,
  }
}
export const memory: Bank = Object.fromEntries(list(16, (i) => [i + 1, sequence(i)]))
