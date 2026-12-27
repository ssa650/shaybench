import { useEffect, useState } from 'react'
import { ArrowUpRight, Download, History, Plus, Trash2, Trophy } from 'lucide-react'
import {
  domains,
  categories,
  version,
  type Domain,
  benchmarkName,
  benchmarkOf,
  isBenchmark,
  catalog,
  grade,
  mean,
  type Run,
} from '../../shared/catalog.ts'
import {
  dateTime,
  ErrorMessage,
  formatTime,
  Modal,
  request,
  SearchBox,
  SelectTask,
  type Choice,
  type NewRun,
} from './common'

import { rankings } from '../../shared/ranking.ts'
const type = benchmarkOf
const status = (run: Run) =>
  run.finished ? 'Completed' : run.started ? 'In progress' : run.results.length ? 'Between tasks' : 'Ready'
const score = (run: Run) => mean(run.results.map((r) => r.score))
const time = (run: Run) => run.results.reduce((s, r) => s + r.elapsed, 0)

function download(runs: Run[]) {
  const rows = [
    [
      'Run ID',
      'Product',
      'Benchmark',
      'Version',
      'Created UTC',
      'Status',
      'Suite or single score',
      'Grade',
      'Capability',
      'Difficulty',
      'Test',
      'Limit (ms)',
      'Accuracy (%)',
      'Time (ms)',
      'Score',
      'Timed out',
      'Feedback',
    ],
    ...runs.flatMap((run) =>
      run.tasks.map((task, i) => {
        const r = run.results[i]
        return [
          run.id,
          run.product,
          benchmarkName(type(run)),
          run.version || '1.0',
          new Date(run.created).toISOString(),
          status(run),
          run.finished ? score(run).toFixed(1) : '',
          run.finished ? grade(score(run)) : '',
          domains[catalog[task].category].name,
          catalog[task].difficulty,
          catalog[task].title,
          catalog[task].minutes * 60000,
          r?.accuracy,
          r?.elapsed,
          r?.score,
          r?.timeout,
          r?.feedback,
        ]
      }),
    ),
  ]
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const cell = String(value ?? '').replace(/"/g, '""')
          return '"' + (/^[=+@-]/.test(cell) ? "'" : '') + cell + '"'
        })
        .join(','),
    )
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.download = 'shaybench-runs.csv'
  link.href = url
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Ranking({ runs }: { runs: Run[] }) {
  const [focus, setFocus] = useState<Domain | ''>('')
  const options = categories.filter((d) => runs[0].tasks.some((t) => catalog[t].category === d))
  const ranking = rankings(runs, focus)
  return (
    <>
      {options.length > 1 && (
        <div className="rank-tabs">
          <button aria-pressed={focus === ''} onClick={() => setFocus('')}>
            Overall
          </button>
          {options.map((d) => (
            <button key={d} aria-pressed={focus === d} onClick={() => setFocus(d)}>
              {domains[d].name}
            </button>
          ))}
        </div>
      )}
      <div className="panel report-table ranks">
        <table>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Agent or model</th>
              <th>Runs</th>
              <th>Avg. accuracy</th>
              <th>Full credit</th>
              <th>Timeouts</th>
              <th>Avg. time</th>
              <th>Avg. score</th>
              <th>Grade</th>
            </tr>
          </thead>
          <tbody>
            {ranking.map(({ product, count, points, acc, elapsed, full, timeouts, min, max }, i) => (
              <tr key={product}>
                <td>{i === 0 ? <Trophy aria-label="1st place" className="accent" size={20} /> : i + 1}</td>
                <th>
                  <a
                    href={
                      '/history?product=' +
                      encodeURIComponent(product) +
                      '&task=' +
                      type(runs[0]) +
                      '&version=' +
                      (runs[0].version || '1.0')
                    }
                  >
                    {product}
                  </a>
                </th>
                <td data-label="Runs">{count}</td>
                <td data-label="Accuracy">{acc.toFixed(1)}%</td>
                <td className="extra-stat" data-label="Full credit">
                  {full.toFixed(1)}%
                </td>
                <td className="extra-stat" data-label="Timeouts">
                  {timeouts}
                </td>
                <td data-label="Avg. time">{formatTime(elapsed)}</td>
                <td data-label="Avg. score">
                  <b>{points.toFixed(1)}</b>
                  {count > 1 && (
                    <small className="run-range">
                      {min.toFixed(1)}–{max.toFixed(1)}
                    </small>
                  )}
                </td>
                <td>
                  <span className="grade">{grade(points)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small report-note">
        {focus ? domains[focus].name : 'Overall'} results for {benchmarkName(type(runs[0]))} v
        {runs[0].version || '1.0'}. Full credit is the share of tests at 100% accuracy. Timeouts are totals.
        Score ranges show the lowest and highest completed runs.
      </p>
    </>
  )
}
function HistoryTable({ runs, remove }: { runs: Run[]; remove: (run: Run) => void }) {
  return (
    <div className="panel report-table history-table">
      <table>
        <thead>
          <tr>
            <th>Agent or model</th>
            <th>Benchmark</th>
            <th>Created</th>
            <th>Status</th>
            <th>Time</th>
            <th>Score</th>
            <th>Grade</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id}>
              <th>
                <a href={'/run/' + run.id}>
                  {run.product}
                  <ArrowUpRight size={14} />
                </a>
              </th>
              <td>
                {benchmarkName(type(run))} <small>v{run.version || '1.0'}</small>
              </td>
              <td>{dateTime(run.created)}</td>
              <td>
                <a className={'status' + (run.finished ? ' done' : '')} href={'/run/' + run.id}>
                  {status(run)}
                  {!run.finished && run.tasks.length > 1
                    ? ' · ' + run.results.length + '/' + run.tasks.length
                    : ''}
                </a>
              </td>
              <td data-label="Time">{run.finished ? formatTime(time(run)) : '—'}</td>
              <td data-label="Score">{run.finished ? score(run).toFixed(1) : '—'}</td>
              <td data-label="Grade">
                {run.finished ? <span className="grade">{grade(score(run))}</span> : '—'}
              </td>
              <td>
                <button
                  aria-label={'Delete run for ' + run.product}
                  className="icon-btn"
                  onClick={() => remove(run)}
                >
                  <Trash2 />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Reports({ leaderboard, newRun }: { leaderboard: boolean; newRun: NewRun }) {
  const query = new URLSearchParams(location.search)
  const [runs, setRuns] = useState<Run[]>()
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<Choice | 'all' | ''>(() => {
    const param = query.get('task') as Choice | null
    return isBenchmark(param) ? param : leaderboard ? '' : 'all'
  })
  const [release, setRelease] = useState(
    query.get('version') === '1.0'
      ? '1.0'
      : leaderboard || query.get('version') === version
        ? version
        : 'all',
  )
  const [search, setSearch] = useState(leaderboard ? '' : query.get('product') || '')
  const [deleting, setDeleting] = useState<Run | null>(null)
  useEffect(() => {
    const refresh = () =>
      request<Run[]>()
        .then((res) => {
          setRuns(res.data)
          setError('')
        })
        .catch((e) => setError(e.message))
    void refresh()
    const timer = setInterval(refresh, 10000)
    return () => clearInterval(timer)
  }, [])
  async function remove() {
    if (!deleting) return
    try {
      await request('/' + deleting.id + '/delete', {})
      setRuns((prev) => prev?.filter((r) => r.id !== deleting.id))
    } catch (e) {
      setError((e as Error).message)
    }
    setDeleting(null)
  }
  // Prefer a completed full assessment when opening the leaderboard.
  const complete = runs?.filter((run) => run.finished && (run.version || '1.0') === release) ?? []
  const selected =
    filter ||
    (!complete.length || complete.some((r) => type(r) === 'advanced')
      ? 'advanced'
      : complete.some((r) => type(r) === 'suite')
        ? 'suite'
        : type(complete[0]))
  const filtered = (leaderboard ? complete : runs || []).filter(
    (run) =>
      (release === 'all' || (run.version || '1.0') === release) &&
      (selected === 'all' || type(run) === selected) &&
      run.product.toLowerCase().includes(search.trim().toLowerCase()),
  )
  const Icon = leaderboard ? Trophy : History
  return (
    <>
      <div className="page-title">
        <div>
          <h1>{leaderboard ? 'Leaderboard' : 'Run history'}</h1>
          <p>
            {leaderboard
              ? 'Compare agents by overall score or individual capability.'
              : 'Open a run to continue an assessment or review the results.'}
          </p>
        </div>
        <button
          className="btn primary new-run"
          onClick={() => newRun(selected === 'all' ? 'advanced' : selected)}
        >
          <Plus />
          New run
        </button>
      </div>
      <div className="toolbar report-tools">
        <div className="row controls history-controls">
          <SearchBox value={search} change={setSearch} placeholder="Search agents" />
          {(runs?.some((r) => !r.version) || release === '1.0') && (
            <select
              className="version-select"
              aria-label="Version"
              value={release}
              onChange={(e) => setRelease(e.target.value)}
            >
              {!leaderboard && <option value="all">All versions</option>}
              <option value={version}>v{version}</option>
              <option value="1.0">v1.0</option>
            </select>
          )}
          <SelectTask value={selected} change={setFilter} all={!leaderboard} />
        </div>
        <button className="btn" disabled={!filtered.length} onClick={() => download(filtered)}>
          <Download />
          Export CSV
        </button>
      </div>
      {error && <ErrorMessage message={error} retry={() => location.reload()} />}
      {!runs ? (
        !error && <p>Loading runs…</p>
      ) : !filtered.length ? (
        <div className="panel empty">
          <Icon />
          <h2>
            {search
              ? 'No matching runs'
              : leaderboard
                ? 'No completed runs yet'
                : runs.length
                  ? 'No matching runs'
                  : 'No runs yet'}
          </h2>
          <p>
            {search
              ? 'Try another name.'
              : leaderboard
                ? 'Finish a run for this benchmark to see the product’s rank here.'
                : runs.length
                  ? 'Try another product or challenge.'
                  : 'Choose a suite or run a full benchmark to start comparing products.'}
          </p>
          {(!leaderboard && runs.length > 0) || search ? (
            <button
              className="btn"
              onClick={() => {
                setSearch('')
                setRelease(leaderboard ? version : 'all')
                setFilter(leaderboard ? '' : 'all')
              }}
            >
              Clear filters
            </button>
          ) : (
            <a className="btn" href="/">
              Browse benchmarks
            </a>
          )}
        </div>
      ) : leaderboard ? (
        <>
          <Ranking key={selected + release} runs={filtered} />
          <p className="small report-note">
            All completed {benchmarkName(selected as Choice) + ' runs'} count equally, including timeouts.
            Higher accuracy and then faster time break ties.
          </p>
        </>
      ) : (
        <HistoryTable runs={filtered} remove={setDeleting} />
      )}
      {deleting && (
        <Modal title="Delete this run?" close={() => setDeleting(null)}>
          <p>
            This permanently removes the {benchmarkName(type(deleting))} run for {deleting.product} from
            history and the leaderboard.
          </p>
          <div className="row result-actions">
            <button className="btn" onClick={() => setDeleting(null)}>
              Cancel
            </button>
            <button className="btn primary" onClick={remove}>
              Delete run
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
