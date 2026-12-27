import { DatabaseSync } from 'node:sqlite'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { getCase } from './items/index.ts'
import {
  currentTask,
  limit,
  isClassic,
  selection,
  isBenchmark,
  version,
  type Run,
} from '../shared/catalog.ts'
import { evaluate, validDraft } from './grade.ts'

class RequestError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function parseBody(request: IncomingMessage) {
  if (request.headers['content-type']?.split(';')[0] !== 'application/json')
    throw new RequestError(415, 'Expected JSON.')
  let body = ''
  request.setEncoding('utf8')
  for await (const chunk of request) {
    body += chunk
    if (body.length > 16384) throw new RequestError(413, 'Answer too large.')
  }
  try {
    const data = JSON.parse(body)
    if (data && typeof data === 'object') return data
  } catch {
    /* invalid JSON */
  }
  throw new RequestError(400, 'Invalid request.')
}

function stages(run: Run) {
  const task = currentTask(run)
  return task && !isClassic(task) ? getCase(task).briefings : undefined
}

function visibleItem(run: Run) {
  const task = currentTask(run)
  if (run.started === null || isClassic(task)) return
  const pages = stages(run)
  const prompt = getCase(task).prompt
  if (!pages) return prompt
  const index = run.stage ?? 0
  const page = pages[index] ?? prompt
  return { ...page, stageInfo: { index, total: pages.length + 1, title: page.title ?? 'Recall' } }
}

function finishTask(run: Run, now: number) {
  const result = evaluate(currentTask(run), run.draft, now - run.started!)
  run.submissions?.push(run.draft)
  run.results.push(result)
  if (run.results.length === run.tasks.length) run.finished = run.started! + result.elapsed
  delete run.stage
  run.draft = []
  // New batteries run continuously. Keep v1 and the classic set on their manual clocks.
  run.started =
    !run.finished && run.benchmark && run.benchmark !== 'classic' ? run.started! + result.elapsed : null
}

export function createApi(
  filename = process.env.SHAYBENCH_DB || resolve('data/bench.sqlite'),
  clock = Date.now,
) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true })
  const db = new DatabaseSync(filename)
  db.exec('CREATE TABLE IF NOT EXISTS runs (id TEXT PRIMARY KEY, data TEXT NOT NULL)')
  const save = db.prepare('INSERT OR REPLACE INTO runs(id, data) VALUES (?, ?)')
  const get = db.prepare('SELECT data FROM runs WHERE id = ?')
  const all = db.prepare('SELECT data FROM runs ORDER BY rowid DESC')
  const remove = db.prepare('DELETE FROM runs WHERE id = ?')
  function persist(run: Run) {
    save.run(run.id, JSON.stringify(run))
  }

  function read(row: ReturnType<typeof get.get>, now: number) {
    if (!row) throw new RequestError(404, 'This run could not be found.')
    const run: Run = JSON.parse(String(row.data))
    const count = run.results.length
    while (run.started !== null && now - run.started >= limit(currentTask(run))) finishTask(run, now)
    if (count !== run.results.length) persist(run)
    return run
  }

  return async function api(request: IncomingMessage, response: ServerResponse) {
    response.setHeader('Content-Type', 'application/json')
    response.setHeader('Cache-Control', 'no-store')
    try {
      const path = new URL(request.url!, 'http://localhost').pathname
      const match = /^\/api\/runs(?:\/([\da-f-]+)(?:\/(start|advance|save|submit|delete))?)?$/.exec(path)
      if (!match) throw new RequestError(404, 'Unknown endpoint.')
      const [, id, action] = match
      if (request.method !== 'GET' && request.method !== 'POST')
        throw new RequestError(405, 'Unsupported method.')
      const input = request.method === 'POST' ? await parseBody(request) : null
      const now = clock()
      const send = (data: unknown) => response.end(JSON.stringify({ data, now }))
      const sendRun = (run: Run) => {
        return send({
          ...run,
          review: run.finished ? run.tasks.map((t) => (isClassic(t) ? null : getCase(t).prompt)) : undefined,
          submissions: run.finished ? run.submissions : undefined,
          item: visibleItem(run),
          briefings: run.finished
            ? run.tasks.map((t) => (isClassic(t) ? null : (getCase(t).briefings ?? null)))
            : undefined,
        })
      }
      if (!input) {
        if (action) throw new RequestError(405, 'Expected POST.')
        if (id) return sendRun(read(get.get(id), now))
        return send(
          all
            .all()
            .map((row) => ({ ...read(row, now), draft: [], submissions: undefined }))
            .sort((a, b) => b.created - a.created),
        )
      }
      if (!id) {
        const product = typeof input.product === 'string' && input.product.trim().replace(/\s+/g, ' ')
        if (!product || product.length > 64)
          throw new RequestError(400, 'Enter a product name of 1 to 64 characters.')
        if (!isBenchmark(input.task)) throw new RequestError(400, 'Choose a valid benchmark.')
        const run: Run = {
          id: randomUUID(),
          created: now,
          product,
          tasks: selection(input.task),
          benchmark: input.task,
          version,
          submissions: [],
          started: null,
          draft: [],
          results: [],
          finished: null,
        }
        persist(run)
        return sendRun(run)
      }
      const run = read(get.get(id), now)
      if (action === 'delete') {
        remove.run(id)
        return send(null)
      }
      // Ignore late saves, stale tabs and duplicate submissions for an earlier challenge.
      if (run.finished || input.task !== currentTask(run)) return sendRun(run)
      if (action === 'start') {
        if (run.started === null) run.started = now
      } else if (action === 'advance') {
        if (run.started === null) throw new RequestError(409, 'Start the challenge first.')
        const stage = run.stage ?? 0
        if (input.stage !== stage || stage >= (stages(run)?.length ?? 0)) return sendRun(run)
        run.stage = stage + 1
      } else if (action === 'save' || action === 'submit') {
        if ((run.stage ?? 0) < (stages(run)?.length ?? 0))
          throw new RequestError(409, 'Complete the sequence before answering.')
        if (run.started === null) throw new RequestError(409, 'Start the challenge first.')
        const answer = input.answer
        if (!validDraft(currentTask(run), answer)) {
          throw new RequestError(400, 'Invalid answer.')
        }
        run.draft = answer
        if (action === 'submit') finishTask(run, now)
      } else throw new RequestError(400, 'Unknown action.')
      persist(run)
      sendRun(run)
    } catch (error) {
      if (error instanceof RequestError) {
        response.statusCode = error.status
        response.end(JSON.stringify({ error: error.message }))
      } else {
        console.error(error)
        response.statusCode = 500
        response.end(JSON.stringify({ error: 'Could not update this run. Please try again.' }))
      }
    }
  }
}
