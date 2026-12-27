import { checkItem, validFields } from './items/index.ts'
import { isClassic, limit, type Answer, type Task, type Result } from '../shared/catalog.ts'
import {
  columns,
  distance,
  faces,
  invoice,
  lightState,
  meetings,
  rotations,
  sales,
  symbols,
  towerState,
} from '../shared/puzzles.ts'

// A draft is also replayed in the UI after a reload. Accept only moves and fields
// that the corresponding challenge can render, including partially filled answers.
export function validDraft(task: Task, answer: unknown): answer is Answer {
  if (
    !Array.isArray(answer) ||
    answer.length > 1024 ||
    answer.some((v) => typeof v !== 'string' || v.length > 2048)
  )
    return false
  if (!isClassic(task)) return validFields(task, answer)
  const unique = new Set(answer).size === answer.length
  switch (task) {
    case 'cube':
      return answer.length <= 9 && answer.every((v) => !v || faces.includes(v))
    case 'logic':
      return answer.length <= 12 && answer.every((v, i) => !v || columns[i % 3].options.includes(v))
    case 'route':
      return unique && answer.every((v) => /^[B-F]$/.test(v))
    case 'tower':
      return towerState(answer) !== null
    case 'pattern':
      return answer.length <= 3 && answer.every((v) => !v || symbols.includes(v))
    case 'data':
      return answer.length <= 4 && (!answer[0] || sales.some(([name]) => name === answer[0]))
    case 'lights':
      return unique && answer.every((v) => /^(\d|1\d|2[0-4])$/.test(v))
    case 'schedule':
      return answer.length <= 6 && answer.every((v) => !v || meetings.includes(v))
    case 'audit':
      return unique && answer.every((v) => invoice.some(([sku]) => sku === v))
  }
}

function cubeKey() {
  return rotations.flatMap((sequence) => {
    // top, front, right, bottom, back, left
    let [u, f, r, d, b, l] = faces
    for (const roll of sequence) {
      switch (roll) {
        case 'Forward':
          ;[u, f, d, b] = [b, u, f, d]
          break
        case 'Back':
          ;[u, f, d, b] = [f, d, b, u]
          break
        case 'Right':
          ;[u, r, d, l] = [l, u, r, d]
          break
        case 'Left':
          ;[u, r, d, l] = [r, d, l, u]
          break
      }
    }
    return [u, f, r]
  })
}

function salesKey() {
  const rows = sales.map(([name, sold, returned, price, cost]) => {
    const net = (sold - returned) * price
    return { name, net, profit: net - cost, rate: returned / sold }
  })
  const net = rows.reduce((s, r) => s + r.net, 0)
  const profit = rows.reduce((s, r) => s + r.profit, 0)
  return [
    rows.reduce((a, b) => (a.profit > b.profit ? a : b)).name,
    String(net),
    String(rows.filter((r) => r.rate >= 0.06).length),
    ((profit / net) * 100).toFixed(1),
  ]
}

function matches(answer: Answer, key: string[], noun: string) {
  const count = key.filter((value, i) => value === answer[i]).length
  return { fraction: count / key.length, feedback: `${count} of ${key.length} ${noun} correct.` }
}

function check(task: Task, answer: Answer) {
  if (!isClassic(task)) return checkItem(task, answer)
  switch (task) {
    case 'cube':
      return matches(answer, cubeKey(), 'faces')
    case 'logic':
      return matches(
        answer,
        [
          '10 am',
          'Maple',
          'Art',
          '11 am',
          'Pine',
          'Music',
          '9 am',
          'Oak',
          'Space',
          'Noon',
          'Birch',
          'History',
        ],
        'entries',
      )
    case 'schedule':
      return matches(answer, ['Budget', 'Research', 'Design', 'Sales', 'Hiring', 'Launch'], 'time slots')
    case 'pattern':
      return matches(answer, ['yT', 'rO', 'yS'], 'patterns')
    case 'data':
      return matches(
        answer.map((v, i) => {
          const value = v.trim().replace(/[$,%]/g, '')
          return i && /^\d+(\.\d+)?$/.test(value) ? String(Number(value)) : value
        }),
        salesKey(),
        'answers',
      )
    case 'route': {
      if (
        answer.length !== 5 ||
        answer.slice().sort().join('') !== 'BCDEF' ||
        answer.indexOf('B') > answer.indexOf('E') ||
        answer.indexOf('D') > answer.indexOf('F')
      ) {
        return { fraction: 0, feedback: 'The route is incomplete or breaks a delivery rule.' }
      }
      const length = distance(['A', ...answer, 'G'])
      return {
        fraction: 25 / length,
        feedback: `${length} minutes traveled. The shortest valid route takes 25 minutes.`,
      }
    }
    case 'tower': {
      const pegs = towerState(answer)
      if (!pegs || pegs[2].length !== 5)
        return { fraction: 0, feedback: 'The tower was not completed on peg C.' }
      return {
        fraction: 31 / answer.length,
        feedback: `Solved in ${answer.length} moves. The minimum is 31.`,
      }
    }
    case 'lights': {
      const correct = !lightState(answer).some(Boolean)
      return {
        fraction: Number(correct),
        feedback: correct ? 'All lights switched off.' : 'Some lights are still on.',
      }
    }
    case 'audit': {
      const flags = new Set(answer)
      const errors = invoice.filter(([_, a, b, c, d]) => a !== c || b !== d)
      const hits = errors.filter(([sku]) => flags.has(sku)).length
      const extra = flags.size - hits
      return {
        fraction: Math.max(0, hits - extra) / errors.length,
        feedback: `${hits} of ${errors.length} errors found, ${extra} false positives.`,
      }
    }
  }
}

export function evaluate(task: Task, answer: Answer, elapsedMs: number): Result {
  const elapsed = Math.min(limit(task), Math.max(0, elapsedMs))
  const outcome = check(task, answer)
  const { fraction, feedback } = outcome
  const points = fraction * (100 - (10 * elapsed) / limit(task))
  return {
    task,
    elapsed,
    feedback,
    ...('checks' in outcome ? { checks: outcome.checks as boolean[] } : {}),
    timeout: elapsed >= limit(task),
    accuracy: Math.round(fraction * 1000) / 10,
    score: Math.round(points * 10) / 10,
  }
}
