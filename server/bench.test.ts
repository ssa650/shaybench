import { test, type TestContext } from 'node:test'
import { strict as assert } from 'node:assert'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createApi } from './api.ts'
import { evaluate, validDraft } from './grade.ts'
import {
  originals as tasks,
  limit,
  grade,
  type Classic as Task,
  type Answer,
  type Run,
} from '../shared/catalog.ts'
import { distance, towerState, meetings, columns, people, invoice } from '../shared/puzzles.ts'

function move(n: number, from: string, via: string, to: string): string[] {
  if (n === 0) return []
  return [...move(n - 1, from, to, via), from + to, ...move(n - 1, via, from, to)]
}

const solutions: Record<Task, Answer> = {
  cube: ['Blue', 'Orange', 'Purple', 'Purple', 'Green', 'Red', 'Orange', 'Green', 'Purple'],
  logic: [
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
  route: ['C', 'B', 'D', 'F', 'E'],
  tower: move(5, '0', '1', '2'),
  pattern: ['yT', 'rO', 'yS'],
  data: ['West', '$24,384', '2', '46.8%'],
  lights: [0, 2, 3, 6, 8, 10, 11, 13, 16, 17, 19, 21, 24].map(String),
  schedule: ['Budget', 'Research', 'Design', 'Sales', 'Hiring', 'Launch'],
  audit: ['G-772', 'G-727', 'D-331'],
}
for (const task of tasks) {
  test(task + ' accepts a correct solution, rewards speed, and gives no points for blanks', () => {
    const answer = solutions[task]
    assert.ok(validDraft(task, answer))
    assert.equal(evaluate(task, answer, 0).score, 100)
    assert.equal(evaluate(task, answer, limit(task) / 2).score, 95)
    assert.equal(evaluate(task, answer, limit(task)).score, 90)
    assert.equal(evaluate(task, [], 0).score, 0)
  })
}
test('partial credit, false positives, and invalid moves', () => {
  assert.equal(evaluate('data', ['West', '24384', '0', 'no'], limit('data') / 2).score, 47.5)
  assert.equal(evaluate('pattern', ['', 'rO'], 30000).accuracy, 33.3)
  assert.equal(
    evaluate(
      'audit',
      invoice.map(([id]) => id),
      0,
    ).score,
    0,
  )
  assert.equal(evaluate('route', ['B', 'A', 'C', 'F', 'D'], 0).score, 0)
  assert.equal(distance(['A', 'B', 'C', 'D', 'F', 'E', 'G']), 31)
  assert.equal(evaluate('route', ['B', 'C', 'D', 'F', 'E'], 0).accuracy, 80.6)
  assert.equal(towerState(['01', '01']), null)
  assert.equal(validDraft('tower', ['01', '02', '21']), false)
  assert.equal(validDraft('route', ['A']), false)
  assert.equal(validDraft('lights', ['26']), false)
  assert.equal(validDraft('cube', ['', 'Red']), true)
  assert.deepEqual([100, 90, 89, 80, 70, 60, 59, 0].map(grade), ['A', 'A', 'B', 'B', 'C', 'D', 'F', 'F'])
})

function permutations(items: string[]): string[][] {
  return items.length
    ? items.flatMap((s) => permutations(items.filter((x) => x !== s)).map((p) => [s, ...p]))
    : [[]]
}
test('exhaustive search gives a unique shortest legal route', () => {
  const routes = permutations(['B', 'C', 'D', 'E', 'F']).filter(
    (p) => p.indexOf('B') < p.indexOf('E') && p.indexOf('D') < p.indexOf('F'),
  )
  assert.equal(routes.length, 30)
  const lengths = routes.map((path) => distance(['A', ...path, 'G']))
  assert.equal(Math.min(...lengths), 25)
  assert.deepEqual(
    routes.filter((_, i) => lengths[i] === 25),
    [solutions.route],
  )
})
test('the meeting constraints have exactly one solution', () => {
  const options = permutations(meetings).filter((slots) => {
    const [budget, design, hiring, launch, research, sales] = meetings.map((m) => slots.indexOf(m))
    return (
      design === research + 1 &&
      sales === budget + 3 &&
      hiring > design &&
      hiring <= 4 &&
      launch > sales &&
      research > 0
    )
  })
  assert.deepEqual(options, [solutions.schedule])
})
test('the talk clues uniquely determine the logic grid', () => {
  const possible: Answer[] = []
  for (const names of permutations(people)) {
    for (const rooms of permutations(columns[1].options)) {
      for (const topics of permutations(columns[2].options)) {
        const drew = names.indexOf('Drew')
        if (
          topics[0] !== 'Space' ||
          rooms[0] !== 'Oak' ||
          names.indexOf('Ben') !== topics.indexOf('Art') + 1 ||
          rooms[topics.indexOf('Music')] !== 'Pine' ||
          topics.indexOf('Music') + 1 !== topics.indexOf('History') ||
          rooms[drew] !== 'Birch' ||
          drew !== names.indexOf('Ada') + 2 ||
          rooms[names.indexOf('Cleo')] !== 'Oak'
        )
          continue
        possible.push(
          people.flatMap((name) => {
            const i = names.indexOf(name)
            return [columns[0].options[i], rooms[i], topics[i]]
          }),
        )
      }
    }
  }
  assert.deepEqual(possible, [solutions.logic])
})

async function fixture(t: TestContext) {
  let now = 100000
  const server = createServer(createApi(':memory:', () => now))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => {
    server.close()
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Missing test server')
  const url = 'http://127.0.0.1:' + address.port + '/api/runs'
  async function call<T = Run>(path: string, body?: unknown, status = 200) {
    const res = await fetch(
      url + path,
      body && typeof body === 'object'
        ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }
        : undefined,
    )
    const payload = await res.json()
    assert.equal(res.status, status, payload.error)
    return payload.data as T
  }
  return {
    call,
    advance: (ms: number) => {
      now += ms
    },
  }
}

test('the server enforces the deadline, restores drafts, and ignores a late answer', async (t) => {
  const { call, advance } = await fixture(t)
  const task = 'pattern'
  const run = await call('', { task, product: ' Test   run ' })
  assert.equal(run.product, 'Test run')
  const path = '/' + run.id
  await call(path + '/submit', { task, answer: [] }, 409)
  const started = (await call(path + '/start', { task })).started!
  advance(28000)
  assert.equal((await call(path + '/start', { task })).started, started)
  const draft = ['yT']
  await call(path + '/save', { task, answer: draft })
  assert.deepEqual((await call(path)).draft, draft)
  advance(limit(task))
  const late = await call(path + '/submit', { task, answer: solutions[task], elapsed: 0, score: 100 })
  assert.equal(late.finished, started + limit(task))
  assert.equal(late.results[0].timeout, true)
  assert.equal(late.results[0].score, 30)
  const summary = (await call<Run[]>(''))[0]
  assert.deepEqual(summary.results, late.results)
  assert.equal(summary.submissions, undefined)
  assert.deepEqual(late.submissions, [draft])
  await call(path + '/delete', {})
  await call(path, undefined, 404)
})
test('invalid names, unknown tasks, and unplayable saved states are rejected', async (t) => {
  const { call } = await fixture(t)
  await call('', { task: 'audit', product: '   ' }, 400)
  await call('', { task: 'inexistent', product: 'A' }, 400)
  const task = 'tower'
  const { id } = await call('', { task, product: 'Example' })
  await call('/' + id + '/start', { task })
  await call('/' + id + '/save', { task, answer: ['01', '01'] }, 400)
  assert.deepEqual((await call('/' + id)).draft, [])
})
test('suite starts a separate clock per task and resists stale writes and repeated submits', async (t) => {
  const { call, advance } = await fixture(t)
  const { id } = await call('', { product: 'QA', task: 'classic' })
  const path = '/' + id
  for (const task of tasks) {
    advance(300000)
    const started = await call(path + '/start', { task })
    assert.ok(started.started)
    advance(limit(task) / 2)
    const complete = await call(path + '/submit', { task, answer: solutions[task] })
    assert.equal(complete.started, null)
    assert.equal(complete.results.at(-1)?.score, 95)
    assert.deepEqual(await call(path + '/submit', { task, answer: [] }), complete)
    assert.deepEqual(await call(path + '/save', { task, answer: [] }), complete)
  }
  const run = await call(path)
  assert.ok(run.finished)
  assert.equal(run.results.length, 9)
})

import {
  byDomain,
  quick,
  tasks as indexTasks,
  advanced,
  sprint,
  advancedLevels,
  expertDomains,
  catalog,
  isClassic,
  currentTask,
  isBenchmark,
  selection,
  baselineLevels as levels,
  foundation,
  maxMinutes,
  breakdown,
} from '../shared/catalog.ts'
import { getCase } from './items/index.ts'
import { rankings } from '../shared/ranking.ts'

test('160 distinct tests in balanced domains, with separate IDs for every benchmark', () => {
  assert.equal(indexTasks.length, 160)
  assert.equal(new Set(indexTasks).size, 160)
  assert.equal(new Set(indexTasks.map((t) => catalog[t].title)).size, 160)
  assert.equal(quick.length, 24)
  assert.equal(maxMinutes(indexTasks), 350)
  assert.equal(maxMinutes(quick), 48)
  for (const domain of foundation) {
    const set = byDomain[domain]
    assert.equal(set.length, 20)
    assert.deepEqual(
      levels.map((l) => set.filter((id) => catalog[id].difficulty === l).length),
      [5, 9, 6],
    )
    assert.deepEqual(
      quick.filter((id) => catalog[id].category === domain).map((id) => catalog[id].difficulty),
      levels,
    )
    assert.ok(isBenchmark(domain))
    assert.deepEqual(selection(domain), set)
  }
  for (const t of indexTasks) assert.deepEqual(selection(t), [t])
})

for (const task of [...indexTasks, ...advanced]) {
  if (isClassic(task)) continue
  test(task + ' · ' + catalog[task].title, () => {
    const { criteria, prompt } = getCase(task)
    assert.ok(prompt.instruction.length > 20)
    assert.ok(criteria.length > 0)
    assert.equal(criteria.length, prompt.fields.length)
    assert.ok(!JSON.stringify(prompt).includes('"expected":'))
    const correct = criteria.map((c) => c.expected)
    assert.ok(validDraft(task, correct))
    assert.equal(evaluate(task, correct, 0).accuracy, 100)
    assert.equal(evaluate(task, [], 10).score, 0)
    assert.equal(evaluate(task, correct, limit(task) / 2).score, 95)
    assert.ok(!validDraft(task, [...correct, 'extra']))
    for (let i = 0; i < correct.length; i++) {
      const changed = correct.slice()
      changed[i] = 'invalid'
      assert.ok(evaluate(task, changed, 0).accuracy < 100)
    }
  })
}

test('automatic index advances all 160 tests, protects active drafts and records a detailed scorecard', async (t) => {
  const { call, advance } = await fixture(t)
  let run = await call('', { task: 'suite', product: 'An agent' })
  assert.equal(run.item, undefined)
  const url = '/' + run.id
  run = await call(url + '/start', { task: currentTask(run) })
  for (const task of indexTasks) {
    assert.equal(currentTask(run), task)
    assert.equal(run.review, undefined)
    assert.equal(run.submissions, undefined)
    if (!isClassic(task)) assert.deepEqual(run.item?.instruction, getCase(task).prompt.instruction)
    advance(limit(task) / 2)
    const answer = isClassic(task) ? solutions[task] : getCase(task).criteria.map((c) => c.expected)
    run = await call(url + '/submit', { task, answer })
    assert.equal(run.results.at(-1)?.score, 95)
    if (!run.finished)
      assert.equal((await call(url + '/save', { task, answer: [] })).results.length, run.results.length)
  }
  assert.ok(run.finished)
  assert.equal(run.results.length, 160)
  assert.equal(run.review?.length, 160)
  assert.equal(run.submissions?.length, 160)
  assert.deepEqual(
    breakdown(run.results).map((g) => g.score),
    Array(8).fill(95),
  )
})

test('timeouts cross multiple test boundaries and charge the exact total even with the tab closed', async (t) => {
  const { call, advance } = await fixture(t)
  const { id } = await call('', { task: 'quick', product: 'Late' })
  const path = '/' + id
  const start = (await call(path + '/start', { task: quick[0] })).started!
  await call(path + '/save', { task: quick[0], answer: ['6'] })
  advance(120030)
  const moved = await call(path + '/submit', { task: quick[0], answer: ['3'] })
  assert.equal(moved.results.length, 2)
  assert.equal(moved.results[0].score, 90)
  assert.equal(moved.results[1].score, 0)
  assert.equal(moved.started, start + 120000)
  assert.deepEqual(moved.draft, [])
  advance(3600000)
  const done = await call(path)
  assert.equal(done.finished, start + 48 * 60000)
  assert.equal(done.results.length, 24)
  assert.equal(done.results.filter((r) => r.timeout).length, 24)
})

test('comparison keeps versions, assessments, unfinished runs and skill results separate', async (t) => {
  const { call } = await fixture(t)
  const example = await call('', { task: 'quick', product: 'Example' })
  const run = {
    ...example,
    finished: 123,
    results: [evaluate('math-1', ['135'], 0), evaluate('reasoning-2', [], 0)],
  }
  const other = {
    ...run,
    product: 'Other',
    results: [evaluate('math-1', [], 0), evaluate('reasoning-2', ['6'], 0)],
  }
  const repeat = {
    ...run,
    product: 'EXAMPLE',
    results: [evaluate('math-1', ['135'], 0), evaluate('reasoning-2', ['6'], 0)],
  }
  const group = [run, other, repeat, example]
  const scores = rankings(group, '')
  assert.equal(scores.length, 2)
  assert.equal(scores[0].count, 2)
  assert.equal(scores[0].points, 75)
  assert.equal(scores[0].min, 50)
  assert.equal(scores[0].max, 100)
  assert.equal(rankings(group, 'reasoning')[0].product, 'Other')
  assert.equal(rankings(group, 'math')[0].product, 'Example')
  assert.equal(rankings([...group, { ...run, version: '1.0' }, { ...run, benchmark: 'suite' }], '').length, 4)
})
test('exact text, structured JSON, numbers and workspace outcomes use different validators', () => {
  assert.equal(
    evaluate('instructions-6', ['{"count":12,"shipped":false,"ticket":"MX-091"}'], 0).accuracy,
    100,
  )
  assert.equal(evaluate('instructions-6', ['{"count":"12","shipped":false,"ticket":"MX-091"}'], 0).score, 0)
  assert.equal(evaluate('instructions-1', ['rtims'], 0).score, 0)
  assert.equal(evaluate('math-12', ['2.0', '990.00'], 0).accuracy, 100)
  assert.equal(evaluate('math-12', ['2', '990%'], 0).accuracy, 50)
  assert.equal(evaluate('browser-1', ['1', '0', '1'], 0).accuracy, 100)
  assert.equal(evaluate('browser-1', ['1', '0', '1', '1'], 0).accuracy, 0)
  assert.equal(evaluate('browser-2', ['0', '2', '0', '3'], 0).accuracy, 100)
  assert.equal(evaluate('browser-2', ['0', '2', '0', '4'], 0).accuracy, 0)
})

test('Advanced is balanced by domain and difficulty, with its own sprint and ranking', () => {
  assert.equal(new Set([...indexTasks, ...advanced]).size, 224)
  assert.equal(advanced.length, 64)
  assert.equal(sprint.length, 16)
  assert.equal(maxMinutes(advanced), 320)
  assert.equal(maxMinutes(sprint), 80)
  assert.equal(advanced.filter((t) => !isClassic(t) && getCase(t).briefings).length, 24)
  for (const d of expertDomains) {
    for (const level of advancedLevels) {
      const matches = (id: (typeof advanced)[number]) =>
        catalog[id].category === d && catalog[id].difficulty === level
      assert.equal(advanced.filter(matches).length, 8)
      assert.equal(sprint.filter(matches).length, 2)
    }
  }
})

test('one-way pages survive reloads, reject premature answers and never reset the clock', async (t) => {
  const { call, advance } = await fixture(t)
  const task = 'memory-16'
  const run = await call('', { product: 'Example', task })
  const path = '/' + run.id
  await call(path + '/advance', { task, stage: 0 }, 409)
  const opening = await call(path + '/start', { task })
  assert.equal(opening.item?.stageInfo?.total, 11)
  assert.equal(opening.item?.table?.length, 9)
  assert.equal(opening.item?.table?.[0].length, 8)
  assert.deepEqual(opening.item?.fields, [])
  assert.equal(opening.briefings, undefined)
  await call(path + '/submit', { task, answer: [] }, 409)
  await call(path + '/save', { task, answer: ['1'] }, 409)
  advance(limit(task) - 100)
  assert.deepEqual(await call(path + '/advance', { task, stage: 2 }), opening)
  const batch = await call(path + '/advance', { task, stage: 0 })
  assert.equal(batch.stage, 1)
  assert.equal(batch.item?.table, undefined)
  assert.equal(batch.item?.source?.split('\n').length, 7)
  assert.equal(batch.started, opening.started)
  assert.deepEqual(await call(path + '/advance', { task, stage: 0 }), batch)
  assert.deepEqual(await call(path + '/start', { task }), batch)
  assert.deepEqual(await call(path), batch)
  advance(120)
  const expired = await call(path + '/advance', { task, stage: 1 })
  assert.ok(expired.results[0].timeout)
  assert.equal(expired.results[0].score, 0)
  assert.equal(expired.stage, undefined)
  assert.equal(expired.finished, opening.started! + limit(task))
  assert.equal(expired.briefings?.[0]?.length, 10)
})

test('full Advanced run keeps every briefing isolated until review and grades each domain', async (t) => {
  const { call, advance } = await fixture(t)
  let run = await call('', { task: 'advanced', product: 'Example' })
  assert.equal(run.item, undefined)
  const path = '/' + run.id
  run = await call(path + '/start', { task: advanced[0] })
  for (const task of advanced) {
    assert.ok(!isClassic(task))
    const { briefings = [], prompt, criteria } = getCase(task)
    assert.equal(run.stage, undefined)
    assert.equal(currentTask(run), task)
    const start = run.started
    for (const [stage, page] of briefings.entries()) {
      assert.equal(run.started, start)
      assert.equal(run.briefings, undefined)
      assert.equal(run.review, undefined)
      assert.deepEqual(run.item, {
        ...page,
        stageInfo: { title: page.title, index: stage, total: briefings.length + 1 },
      })
      advance(1000)
      run = await call(path + '/advance', { task, stage })
    }
    const visible = JSON.parse(JSON.stringify(prompt))
    assert.deepEqual(
      run.item,
      briefings.length
        ? { ...visible, stageInfo: { title: 'Recall', index: briefings.length, total: briefings.length + 1 } }
        : visible,
    )
    advance(limit(task) / 2 - briefings.length * 1000)
    run = await call(path + '/submit', { task, answer: criteria.map((c) => c.expected.toLowerCase()) })
    assert.equal(run.results.at(-1)?.score, 95)
  }
  assert.ok(run.finished)
  assert.equal(run.briefings?.filter(Boolean).length, 24)
  assert.deepEqual(
    breakdown(run.results).map((g) => [g.count, g.score]),
    Array(4).fill([16, 95]),
  )
  assert.equal(rankings([run, { ...run, benchmark: 'suite' }, { ...run, benchmark: 'sprint' }], '').length, 3)
})

import { Chess } from 'chess.js'
test('chess keys have the specified defense count, sorted reply and forced finish', () => {
  for (const task of byDomain.chess) {
    if (isClassic(task)) continue
    const { prompt, criteria, briefings } = getCase(task)
    if (briefings) {
      assert.equal((briefings.length - 1) * 4, Number(catalog[task].title.match(/\d+/)![0]))
      assert.ok(briefings[0].fen)
      assert.ok(briefings.slice(1).every((p) => p.fen === undefined && p.table?.length === 5))
      assert.ok(!prompt.fen)
      continue
    }
    const board = new Chess(prompt.fen)
    const [key, replies, first, continuation] = criteria.map((c) => c.expected.toLowerCase())
    board.move(key)
    const legal = board
      .moves({ verbose: true })
      .map((m) => m.lan)
      .sort()
    assert.equal(legal.length, Number(replies))
    assert.equal(legal[0], first)
    board.move(first)
    board.move(continuation)
    if (catalog[task].difficulty === 'Expert') assert.ok(board.isCheckmate())
    else {
      assert.ok(!board.isGameOver())
      for (const move of board.moves()) {
        board.move(move)
        assert.ok(board.moves().some((m) => m.endsWith('#')))
        board.undo()
      }
    }
  }
})

test('all stock ledgers reconcile against opening records, receipts and dispatches', () => {
  for (const task of byDomain.memory) {
    if (isClassic(task) || catalog[task].index % 4 !== 3) continue
    const { criteria, briefings } = getCase(task)
    const [opening, ...batches] = briefings!
    const [head, ...stock] = opening.table!
    const sums = head.slice(1).map((_, i) => stock.reduce((acc, row) => acc + Number(row[i + 1]), 0))
    for (const batch of batches) {
      for (const line of batch.source!.split('\n')) {
        const [, op, count, part] = line.split(' ')
        const col = head.indexOf(part) - 1
        assert.ok(col >= 0)
        if (op === 'Receive') sums[col] += Number(count)
        else if (op === 'Dispatch') sums[col] -= Number(count)
        else assert.equal(op, 'Move')
      }
    }
    assert.deepEqual(
      criteria.slice(3, -2).map((c) => Number(c.expected)),
      sums,
    )
    assert.equal(
      Number(criteria.at(-1)!.expected),
      sums.reduce((a, b) => a + b, 0),
    )
  }
})
