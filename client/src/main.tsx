import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { ArrowRight, BookOpen, History, LayoutGrid, Moon, Sun, Trophy } from 'lucide-react'
import {
  catalog,
  domains,
  duration,
  maxMinutes,
  selection,
  version,
  type Run,
  type Task,
} from '../../shared/catalog.ts'
import { ErrorMessage, Meta, Modal, openRun, request, SelectTask, type Choice, type NewRun } from './common'
import { Library } from './Library'
import { Reports } from './Reports'
import { RunPage } from './RunPage'
import './styles.css'
import './puzzles.css'
import './index.css'

const nav = [
  { label: 'Benchmarks', icon: LayoutGrid, url: '/' },
  { label: 'Leaderboard', icon: Trophy, url: '/leaderboard' },
  { label: 'Run history', icon: History, url: '/history' },
]
const path = location.pathname.replace(/\/$/, '') || '/'
function Header({ help }: { help: () => void }) {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  function toggle() {
    const theme = dark ? 'light' : 'dark'
    localStorage.setItem('theme', theme)
    document.documentElement.dataset.theme = theme
    setDark(!dark)
  }
  return (
    <header>
      <div className="container topbar">
        <a className="brand" href="/">
          <img src="/mark.svg" alt="" width="36" />
          Shaybench
        </a>
        <nav>
          {nav.map(({ url, icon: Icon, label }) => (
            <a
              href={url}
              key={url}
              aria-current={path === url || (url === '/' && path.startsWith('/suites/')) ? 'page' : undefined}
            >
              <Icon size={17} />
              {label}
            </a>
          ))}
        </nav>
        <div className="tools row">
          <button className="help" aria-label="Methodology" onClick={help}>
            <BookOpen size={18} />
            <span>Methodology</span>
          </button>
          <i />
          <button
            className="icon-btn"
            aria-label={'Switch to ' + (dark ? 'light' : 'dark') + ' mode'}
            onClick={toggle}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
    </header>
  )
}
function RunSetup({ initial, close }: { initial: { task: Choice; name: string }; close: () => void }) {
  const [task, setTask] = useState(initial.task)
  const [product, setProduct] = useState(initial.name)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const list = selection(task)
  async function create() {
    setBusy(true)
    try {
      const { data } = await request<Run>('', { task, product })
      localStorage.setItem('product', data.product)
      openRun(data.id)
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <Modal title="New run" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void create()
        }}
      >
        <label>
          Agent or model
          <input
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            onFocus={(e) => e.target.select()}
            required
            maxLength={64}
            placeholder="Product, model and version"
          />
        </label>
        <label>
          Benchmark
          <SelectTask
            value={task}
            change={(choice) => {
              if (choice !== 'all') setTask(choice)
            }}
            detailed
          />
        </label>
        <div className="summary">
          {list.length > 1 ? (
            <>
              <strong>
                {list.length} tests · {duration(maxMinutes(list))} maximum
              </strong>
              <p>
                {task === 'advanced'
                  ? 'Four equally weighted suites. Each has eight Expert and eight Master tests.'
                  : task === 'sprint'
                    ? 'Four tests per advanced suite, with two at each difficulty. Ranked separately from the full assessment.'
                    : task === 'suite'
                      ? 'The full index weights all eight capabilities equally.'
                      : task === 'quick'
                        ? 'One easy, medium and hard test from every suite. Ranked separately from the full index.'
                        : task === 'classic'
                          ? 'The original nine interactive puzzles, each started separately.'
                          : domains[catalog[list[0]].category].description}
              </p>
            </>
          ) : (
            <>
              <Meta task={task as Task} />
              <p>{catalog[list[0]].description}</p>
            </>
          )}
        </div>
        <p className="small">
          Copy the run link or instructions on the next screen. Timing starts when the agent begins.
          {list.length > 1 && task !== 'classic' ? ' The tests run consecutively without pauses.' : ''}
        </p>
        {error && <ErrorMessage message={error} />}
        <button className="btn primary" disabled={busy || !product.trim()}>
          {busy ? 'Creating…' : 'Create run'}
          <ArrowRight />
        </button>
      </form>
    </Modal>
  )
}
function Guide({ close }: { close: () => void }) {
  return (
    <Modal title={'Methodology · v' + version} close={close}>
      <div className="guide">
        <h3>Advanced</h3>
        <p>
          64 tests cover working memory, chess, advanced math and optimization. Each suite has eight Expert
          tests at four minutes each and eight Master tests at six minutes each. The sprint samples four per
          suite.
        </p>
        <p>
          In memory and blindfold tests, earlier pages disappear. Read each one before advancing. The clock
          covers the entire sequence. Use a fresh agent with no external notes, saved images, code or chess
          engines. This rule depends on the evaluator’s setup.
        </p>
        <h3>Index</h3>
        <p>
          The Index has 160 fixed tests across eight equally weighted suites. Each suite includes five easy,
          nine medium and six hard tests. Quick runs use three per suite. Difficulty is an editorial estimate.
        </p>
        <h3>Running an assessment</h3>
        <p>
          Enter a model and version, then copy the instructions to a fresh agent session. Use a browser that
          can reach this server. The clock runs continuously, including across reloads. On timeout the server
          scores the last saved answer and advances. Classic puzzles use separate starts.
        </p>
        <h3>Scoring</h3>
        <p>
          Each test earns up to 100 points. Accuracy measures correct fields, with whole-task checks for
          selections, grids and exact outputs. Route and tower puzzles also measure solution efficiency.
          Full-credit rate counts tests with 100% accuracy.
        </p>
        <div className="formula">Score = accuracy × (1 − 0.10 × time used / limit)</div>
        <p>
          At half time, 80% accuracy earns 76 points. The grade uses the mean of test scores, each rounded to
          one decimal. Missing answers earn zero.
        </p>
        <div className="grade-key">
          {['A ≥ 90', 'B ≥ 80', 'C ≥ 70', 'D ≥ 60', 'F < 60'].map((v) => (
            <b key={v}>{v}</b>
          ))}
        </div>
        <h3>Comparisons</h3>
        <p>
          Only completed runs of the same benchmark and version are grouped. Repeat with fresh context and
          identical settings. Short runs and repeated exposure to the same cases can give misleading results.
        </p>
        <p className="small">
          This local workspace has no authentication. Model identity is self-reported. Scores describe these
          tasks only.
        </p>
        <h3>Design references</h3>
        <p className="reference-links">
          <a href="https://artificialanalysis.ai/methodology/intelligence-benchmarking">
            Artificial Analysis
          </a>{' '}
          · <a href="https://crfm.stanford.edu/helm/capabilities/latest/">HELM</a> ·{' '}
          <a href="https://gorilla.cs.berkeley.edu/leaderboard.html">BFCL</a> ·{' '}
          <a href="https://webarena.dev/static/paper.pdf">WebArena</a>
        </p>
      </div>
    </Modal>
  )
}

function App() {
  const [guide, setGuide] = useState(false)
  const [setup, setSetup] = useState<{ task: Choice; name: string } | null>(null)
  const newRun: NewRun = (task = 'advanced', name = localStorage.getItem('product') || 'Skydive') =>
    setSetup({ task, name })
  return (
    <>
      <Header help={() => setGuide(true)} />
      <main className="container">
        {path.startsWith('/run/') ? (
          <RunPage id={path.slice(5)} newRun={newRun} />
        ) : path === '/history' || path === '/leaderboard' ? (
          <Reports leaderboard={path === '/leaderboard'} newRun={newRun} />
        ) : (
          <Library newRun={newRun} />
        )}
      </main>
      {setup && <RunSetup initial={setup} close={() => setSetup(null)} />}
      {guide && <Guide close={() => setGuide(false)} />}
    </>
  )
}
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'light'
createRoot(document.getElementById('root')!).render(<App />)
