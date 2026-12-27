import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Clock3,
  Play,
  RotateCcw,
  Timer,
  Trophy,
} from 'lucide-react'
import {
  benchmarkName,
  benchmarkOf,
  catalog,
  currentTask,
  grade,
  limit,
  stats,
  breakdown,
  domains,
  duration,
  maxMinutes,
  isClassic,
  isAdvancedDomain,
  levels,
  type Answer,
  type Run,
  type Classic,
} from '../../shared/catalog.ts'
import { CopyButton, ErrorMessage, formatTime, Meta, request, type NewRun } from './common'
import { Art } from './Art'
import { Board, Item, Material } from './Item'
import { Glyph, Landscape } from './Visuals'
import { Puzzle } from './Puzzles'

type Payload = { data: Run; now: number }
type OnUpdate = (next: Payload) => void

function Ready({ run, update }: { run: Run; update: OnUpdate }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const task = currentTask(run)
  const last = run.results.at(-1)
  const multiple = run.tasks.length > 1
  const watching = run.started !== null
  const benchmark = benchmarkOf(run)
  const manual = benchmark === 'classic'
  const advanced = isAdvancedDomain(catalog[task].category)
  const rules = advanced
    ? 'Read and remember each page before advancing. Earlier pages disappear. Do not use notes, saved screenshots, code, external tools or chess engines. '
    : ''
  const prompt = `Open ${location.href} in a fresh browser session. Complete ${multiple ? 'all ' + run.tasks.length + ' tests in this run' : 'this test'} without help, using only the visible interface. Click Start and submit each response before time runs out. ${multiple ? (manual ? 'Start the next puzzle after each submission.' : 'The next test starts automatically. Continue until the scorecard appears. ') : ''}${rules}Do not inspect source code, network requests, storage or other runs. Report the final grade, capability scores, accuracy, number of timeouts and elapsed time.`
  async function start() {
    setBusy(true)
    try {
      update(await request<Run>('/' + run.id + '/start', { task }))
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <div className="ready panel">
      {(!multiple || manual) && isClassic(task) ? (
        <Art task={task} />
      ) : (
        <div className="run-banner">
          {['advanced', 'sprint', 'quick', 'suite'].includes(benchmark) ? (
            <Landscape />
          ) : (
            <Glyph domain={catalog[task].category} size={84} />
          )}
        </div>
      )}
      <div className="ready-content">
        <div className="kicker">
          {run.product} · v{run.version || '1.0'}
        </div>
        <h1>{manual || !multiple ? catalog[task].title : benchmarkName(benchmark)}</h1>
        {multiple && !manual ? (
          <>
            <p>
              {run.tasks.length} timed tests · {duration(maxMinutes(run.tasks))} maximum
            </p>
            <div className="scope">
              {[...new Set(run.tasks.map((t) => catalog[t].category))].map((d) => (
                <span key={d}>
                  <i className="swatch" style={{ background: domains[d].color }} />
                  {domains[d].name}
                </span>
              ))}
            </div>
          </>
        ) : (
          <>
            <p>
              {manual
                ? 'Classic puzzles · ' + (run.results.length + 1) + ' of ' + run.tasks.length + ' · '
                : ''}
              {catalog[task].description}
            </p>
            <Meta task={task} />
          </>
        )}
        {advanced && !watching && (
          <p className="small advanced-rules">
            Use only the assessment screens. No external notes, saved images, code or chess engines.
          </p>
        )}
        {watching ? (
          <div className="summary">
            <strong>
              In progress · Test {run.results.length + 1} of {run.tasks.length}
            </strong>
            <p>{catalog[task].title}</p>
            <p>This page will update when the answer is submitted. To continue here, refresh this page.</p>
          </div>
        ) : (
          <>
            {last && (
              <div className="summary">
                <strong>
                  {catalog[last.task].title} · {last.score}/100
                </strong>
                <p>
                  {last.timeout && 'Time expired. '}
                  {last.feedback}
                </p>
              </div>
            )}
            <button className="btn primary" disabled={busy} onClick={start}>
              <Play size={17} fill="currentColor" />
              {busy ? 'Starting…' : multiple && !manual ? 'Start assessment' : 'Start test'}
            </button>
            <p className="small note">
              {multiple && !manual
                ? 'Tests advance automatically. Timers continue if you leave.'
                : 'The timer starts immediately and cannot be paused.'}
            </p>
            {error && <ErrorMessage message={error} />}
            {!last && (
              <div className="handoff">
                <h3>Hand off to an agent</h3>
                <p className="small">
                  Send the link or copy instructions that include it. The agent needs browser access to this
                  server.
                </p>
                <div className="row">
                  <CopyButton label="Copy link" text={location.href} />
                  <CopyButton label="Copy instructions" text={prompt} />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function Live({ run, update, offset }: { run: Run; update: OnUpdate; offset: number }) {
  const task = currentTask(run)
  const stage = run.item?.stageInfo
  const learning = stage && stage.index < stage.total - 1
  const total = limit(task)
  const [due, setDue] = useState(run.started! + total - offset)
  const [remaining, setRemaining] = useState(Math.min(total, Math.max(0, due - Date.now())))
  const [answer, setAnswer] = useState(run.draft)
  const [saving, setSaving] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => {
      active.current = false
    }
  }, [])
  const queue = useRef<Promise<void>>(Promise.resolve())
  const savingId = useRef(0)
  const endpoint = '/' + run.id
  useEffect(() => {
    async function refresh() {
      try {
        const next = await request<Run>(endpoint)
        if (!active.current) return
        if (currentTask(next.data) === task && next.data.started !== null) {
          setDue(Date.now() + Math.max(200, next.data.started + total - next.now))
        }
        update(next)
        setError('')
      } catch (e) {
        setError((e as Error).message)
      }
    }
    const interval = window.setInterval(() => {
      const time = Math.min(total, Math.max(0, due - Date.now()))
      setRemaining(time)
      if (!time) {
        window.clearInterval(interval)
        void refresh()
      }
    }, 200)
    return () => window.clearInterval(interval)
  }, [due, endpoint, update, task, total])

  function save(next: Answer) {
    if (busy || !remaining) return
    setAnswer(next)
    setSaving(true)
    const id = ++savingId.current
    queue.current = queue.current.then(async () => {
      if (id !== savingId.current) return
      try {
        const response = await request<Run>(endpoint + '/save', { task, answer: next })
        if (active.current && currentTask(response.data) !== task) update(response)
        if (id === savingId.current) setError('')
      } catch (e) {
        setError('Save failed. ' + (e as Error).message)
      } finally {
        if (id === savingId.current) setSaving(false)
      }
    })
  }
  async function submit() {
    setBusy(true)
    try {
      const result = learning
        ? await request<Run>(endpoint + '/advance', { task, stage: stage.index })
        : await request<Run>(endpoint + '/submit', { task, answer })
      if (active.current) update(result)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <section className="live">
      <div className="live-heading panel">
        <div>
          <div className="kicker">
            {domains[catalog[task].category].name} · {run.results.length + 1} of {run.tasks.length}
          </div>
          <h1>{catalog[task].title}</h1>
        </div>
        <div className={'timer' + (remaining < 30000 ? ' urgent' : '')} role="timer">
          <Timer />
          {formatTime(remaining)}
        </div>
        <div className="track">
          <div style={{ width: (remaining / total) * 100 + '%' }} />
        </div>
      </div>
      <div className="panel play-body">
        {stage && (
          <div className="stage-bar row between">
            <b>{stage.title}</b>
            <span>
              Page {stage.index + 1} of {stage.total}
            </span>
          </div>
        )}
        <fieldset disabled={!remaining || busy}>
          {isClassic(task) ? (
            <Puzzle task={task} answer={answer} setAnswer={save} />
          ) : (
            run.item && <Item item={run.item} answer={answer} setAnswer={save} />
          )}
        </fieldset>
        {error && (
          <ErrorMessage
            message={error}
            retry={() => (remaining && !learning ? save(answer) : location.reload())}
          />
        )}
        <div className="row between submit-row">
          <span className="row">
            {!remaining ? (
              'Time is up'
            ) : error ? (
              'Check your connection'
            ) : learning ? (
              'You can’t return to this page.'
            ) : saving ? (
              'Saving…'
            ) : (
              <>
                <Check size={16} />
                Autosaved
              </>
            )}
          </span>
          <button className="btn primary" disabled={busy || !remaining} onClick={submit}>
            {busy
              ? learning
                ? 'Advancing…'
                : 'Submitting…'
              : learning
                ? stage.index === stage.total - 2
                  ? 'Start recall'
                  : 'Next page'
                : run.started &&
                    run.benchmark &&
                    run.benchmark !== 'classic' &&
                    run.results.length + 1 < run.tasks.length
                  ? 'Submit & next'
                  : 'Submit answer'}
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  )
}

export function RunPage({ id, newRun }: { id: string; newRun: NewRun }) {
  const [payload, update] = useState<Payload>()
  const [error, setError] = useState('')
  const [watching, setWatching] = useState(false)
  const run = payload?.data
  const offset = useRef(0)
  useEffect(() => {
    request<Run>('/' + id)
      .then((next) => {
        offset.current = next.now - Date.now()
        update(next)
      })
      .catch((e) => setError(e.message))
  }, [id])
  // An evaluator can leave the handoff tab open to watch another browser start and finish.
  const observe = run && !run.finished && (!run.started || watching)
  useEffect(() => {
    if (!observe) return
    let active = true
    const timer = setInterval(async () => {
      try {
        const next = await request<Run>('/' + id)
        if (active) {
          setWatching(!!next.data.started)
          update(next)
          setError('')
        }
      } catch (e) {
        if (active) setError((e as Error).message)
      }
    }, 3000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [id, observe])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [run?.results.length, run?.started, run?.stage])
  return (
    <div className="run-page">
      <a className="back row" href="/history">
        <ArrowLeft size={16} />
        Run history
      </a>
      {error && <ErrorMessage message={error} retry={() => location.reload()} />}
      {!run ? (
        !error && <p>Loading run…</p>
      ) : run.finished ? (
        <Scorecard run={run} newRun={newRun} />
      ) : run.started && !watching ? (
        <Live
          key={currentTask(run) + '-' + (run.stage ?? 0)}
          run={run}
          offset={offset.current}
          update={update}
        />
      ) : (
        <Ready
          run={run}
          key={run.results.length}
          update={(next) => {
            offset.current = next.now - Date.now()
            setWatching(false)
            update(next)
          }}
        />
      )}
    </div>
  )
}

function Scorecard({ run, newRun }: { run: Run; newRun: NewRun }) {
  const { results } = run
  const total = stats(results)
  const groups = breakdown(results)
  const [filter, setFilter] = useState('')
  const [outcome, setOutcome] = useState('All outcomes')
  const [open, setOpen] = useState(-1)
  const key = benchmarkOf(run)
  const rows = results
    .map((r, i) => ({ ...r, i }))
    .filter(
      (r) =>
        (!filter || catalog[r.task].category === filter) &&
        (outcome === 'All outcomes' ||
          (outcome === 'Full credit' && r.accuracy === 100) ||
          (outcome === 'Partial credit' && r.accuracy > 0 && r.accuracy < 100) ||
          (outcome === 'No credit' && r.accuracy === 0) ||
          (outcome === 'Timed out' && r.timeout)),
    )
  return (
    <section className="scorecard panel">
      <div className="score-head">
        <div className="kicker row">
          <CircleCheck size={16} />
          Run complete · v{run.version || '1.0'}
        </div>
        <h1>{run.product}</h1>
        <p>
          {benchmarkName(key)} · {results.length} {results.length === 1 ? 'test' : 'tests'}
        </p>
        <div className="stats">
          <div>
            Grade<b className="accent">{grade(total.score)}</b>
          </div>
          <div>
            Score
            <b>
              {total.score.toFixed(1)}
              <small> / 100</small>
            </b>
          </div>
          <div>
            Accuracy<b>{total.accuracy.toFixed(1)}%</b>
          </div>
          <div>
            Time<b>{formatTime(total.elapsed)}</b>
          </div>
        </div>
        <p className="summary-line">
          {total.solved} of {results.length} earned full credit · {total.timeouts} timed out
        </p>
        <div className="row result-actions">
          <button className="btn" onClick={() => newRun(key, run.product)}>
            <RotateCcw />
            Run again
          </button>
          <a className="btn primary" href={'/leaderboard?task=' + key + '&version=' + (run.version || '1.0')}>
            <Trophy />
            Leaderboard
          </a>
        </div>
      </div>
      {results.length > 1 && (
        <div className="breakdown">
          <h2>Capability grades</h2>
          <p className="small">
            Select a capability to filter the test results. Speed can reduce a test’s accuracy score by up to
            10%.
          </p>
          <div className="cap-list">
            {groups.map((g) => (
              <button
                key={g.id}
                aria-pressed={filter === g.id}
                onClick={() => setFilter(filter === g.id ? '' : g.id)}
              >
                <div>
                  <b>{domains[g.id].name}</b>
                  <p>
                    {g.solved}/{g.count} full credit · {g.accuracy.toFixed(1)}% accuracy ·{' '}
                    {formatTime(g.elapsed)}
                  </p>
                </div>
                <div className="meter">
                  <i style={{ background: domains[g.id].color, width: g.score + '%' }} />
                </div>
                <strong>{g.score.toFixed(1)}</strong>
                <span className="grade">{grade(g.score)}</span>
              </button>
            ))}
          </div>
          <div className="difficulty-results">
            {levels.map((level) => {
              const group = stats(results.filter((r) => catalog[r.task].difficulty === level))
              return group.count ? (
                <div key={level}>
                  {level}
                  <strong>
                    {group.score.toFixed(1)} · {grade(group.score)}
                  </strong>
                  <p>{group.count} tests</p>
                </div>
              ) : null
            })}
          </div>
        </div>
      )}
      <div className="breakdown">
        <h2>Test results</h2>
        <div className="review-controls row">
          <select aria-label="Capability" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All capabilities</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {domains[g.id].name}
              </option>
            ))}
          </select>
          <select aria-label="Outcome" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
            {['All outcomes', 'Full credit', 'Partial credit', 'No credit', 'Timed out'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        {!rows.length && <p>No tests match the selected filters.</p>}
        {rows.map((r) => {
          const prompt = run.review?.[r.i]
          const submitted = run.submissions?.[r.i]
          return (
            <div key={r.task} className="review">
              <button
                className="result-row"
                aria-expanded={open === r.i}
                onClick={() => setOpen(open === r.i ? -1 : r.i)}
              >
                <div>
                  <h3>
                    {r.i + 1}. {catalog[r.task].title}
                  </h3>
                  <p>
                    {r.timeout && 'Time expired. '}
                    {r.feedback}
                  </p>
                </div>
                <span>{r.accuracy}% accuracy</span>
                <span className="row">
                  <Clock3 size={15} />
                  {formatTime(r.elapsed)}
                </span>
                <strong>{r.score.toFixed(1)}</strong>
              </button>
              {open === r.i && (
                <div className="evidence">
                  {prompt ? (
                    <>
                      {run.briefings?.[r.i] && (
                        <details className="sequence-review">
                          <summary>Review sequence · {run.briefings[r.i]!.length} pages</summary>
                          {run.briefings[r.i]!.map((page, i) => (
                            <section key={i}>
                              <h3>{page.title}</h3>
                              <Material item={page} />
                            </section>
                          ))}
                        </details>
                      )}
                      <Material item={prompt} />
                      {prompt.grid && (
                        <div className="grids">
                          <div>
                            <b>Source</b>
                            <Board rows={prompt.grid} />
                          </div>
                          {prompt.fields[0].kind === 'grid' && (
                            <div>
                              <b>Submitted</b>
                              <Board rows={prompt.grid} value={submitted?.[0] || ''} />
                            </div>
                          )}
                        </div>
                      )}
                      {prompt.fields.map((field, j) => (
                        <div className="field-check" key={j}>
                          <span>
                            {r.checks?.[j] ? '✓' : '×'} {field.label.replaceAll('|', ' · ')}
                          </span>
                          <code>
                            {field.kind === 'grid'
                              ? submitted?.[j]
                                ? 'Grid above'
                                : 'Blank'
                              : field.kind === 'toggle'
                                ? submitted?.[j] === '1'
                                  ? 'Selected'
                                  : 'Unselected'
                                : submitted?.[j] || (field.kind === 'quantity' ? '0' : 'Blank')}
                          </code>
                        </div>
                      ))}
                    </>
                  ) : (
                    <>
                      <p>{catalog[r.task].description}</p>
                      {submitted && (
                        <fieldset disabled>
                          <Puzzle task={r.task as Classic} answer={submitted} setAnswer={() => {}} />
                        </fieldset>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )
        })}
        <p className="small">Select any test to review the submitted response.</p>
      </div>
    </section>
  )
}
