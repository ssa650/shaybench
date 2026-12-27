import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, Lightbulb, RotateCcw, Undo2 } from 'lucide-react'
import {
  clues,
  columns,
  distance,
  distances,
  faces,
  invoice,
  lightState,
  matrices,
  meetings,
  people,
  questions,
  restrictions,
  rotations,
  sales,
  stops,
  symbols,
  times,
  towerState,
} from '../../shared/puzzles.ts'
import type { Answer, Classic as Task } from '../../shared/catalog.ts'

type Props = { answer: Answer; setAnswer: (a: Answer) => void }
type Fields = Props & { index: number; label: string; options?: string[] }
function field(props: Props, index: number, value: string) {
  const next = [...props.answer]
  while (next.length <= index) next.push('')
  next[index] = value
  props.setAnswer(next)
}
function Choice({ options, label, index, ...props }: Fields) {
  const controls = { 'aria-label': label, value: props.answer[index] ?? '' }
  if (!options)
    return (
      <input
        {...controls}
        inputMode="decimal"
        maxLength={32}
        placeholder="Enter a number"
        onChange={(e) => field(props, index, e.target.value)}
      />
    )
  return (
    <div className="select-wrap">
      <select {...controls} onChange={(e) => field(props, index, e.target.value)}>
        <option value="">Select</option>
        {options.map((value) => (
          <option value={value} key={value}>
            {value}
          </option>
        ))}
      </select>
      <ChevronDown size={15} />
    </div>
  )
}

function Cube(props: Props) {
  return (
    <>
      <p>
        Roll the cube 90° for each step, using fixed directions from your seat. Forward moves the top face to
        the front, toward you. Right moves the top face to the right. Back and Left reverse those moves.
      </p>
      <div className="cube-key">
        <svg viewBox="0 0 170 156" role="img" aria-label="Starting cube. Blue top, red front, yellow right.">
          <g stroke="#292829" strokeWidth="2.5" strokeLinejoin="round">
            <path d="M13 41 82 8l70 33-70 34Z" fill="#90bffe" />
            <path d="M13 41v73l69 34V75Z" fill="#ff8576" />
            <path d="M82 75v73l70-34V41Z" fill="#ffdf6d" />
          </g>
          <g fontSize="14" textAnchor="middle" fill="#231e1b" fontWeight="650">
            <text x="82" y="46">
              Blue
            </text>
            <text transform="matrix(1 .49 0 1 48 98)">Red</text>
            <text transform="matrix(1 -.49 0 1 117 98)">Yellow</text>
          </g>
        </svg>
        <div>
          <h3>Starting position</h3>
          <p>
            Top / bottom · Blue / Green
            <br />
            Front / back · Red / Orange
            <br />
            Right / left · Yellow / Purple
          </p>
        </div>
      </div>
      <p>
        Start each sequence from the original position. Identify the three final faces. Each correct face
        earns equal credit.
      </p>
      {rotations.map((sequence, i) => (
        <div className="question" key={i}>
          <b>
            {i + 1}. {sequence.join(' → ')}
          </b>
          <div className="answers">
            {['Top', 'Front', 'Right'].map((label, j) => (
              <label key={j}>
                {label}
                <Choice {...props} options={faces} label={`Sequence ${i + 1} ${label}`} index={i * 3 + j} />
              </label>
            ))}
          </div>
        </div>
      ))}
    </>
  )
}
function Logic(props: Props) {
  return (
    <>
      <p>
        Four people each give one talk. Each time, room, and topic is used exactly once. Fill in the grid
        using the clues. Each correct cell earns equal credit.
      </p>
      <ol className="clues">
        {clues.map((clue) => (
          <li key={clue}>{clue}</li>
        ))}
      </ol>
      <div className="logic-grid">
        {people.map((person, i) => (
          <div className="logic-row" key={person}>
            <b>{person}</b>
            {columns.map(({ options, title }, j) => (
              <label key={j}>
                <span>{title}</span>
                <Choice {...props} label={person + ' ' + title} options={options} index={i * 3 + j} />
              </label>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}

function Undo({ answer, setAnswer }: Props) {
  return (
    <div className="row undo">
      <button className="btn" disabled={!answer.length} onClick={() => setAnswer(answer.slice(0, -1))}>
        <Undo2 />
        Undo
      </button>
      <button className="btn" disabled={!answer.length} onClick={() => setAnswer([])}>
        <RotateCcw />
        Reset
      </button>
    </div>
  )
}
function Route(props: Props) {
  const { answer, setAnswer } = props
  const path = ['A', ...answer, ...(answer.length === 5 ? ['G'] : [])]
  return (
    <>
      <p>
        Start at A, visit B through F once each, then finish at G. Deliver to <strong>B before E</strong> and{' '}
        <strong>D before F</strong>. Minimize travel time using the direct travel times below, in minutes.
      </p>
      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>From / To</th>
              {stops.map((stop) => (
                <th key={stop}>{stop}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {distances.map((row, i) => (
              <tr key={i}>
                <th>{stops[i]}</th>
                {row.map((d, j) => (
                  <td key={j}>{d || '—'}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="question">
        <h3>Your route · {distance(path)} min</h3>
        <div className="path">
          {['A', ...Array.from({ length: 5 }, (_, i) => answer[i] || '·'), 'G'].map((v, i) => (
            <div key={i}>
              {i > 0 && <ArrowRight size={16} />}
              <b className={v === '·' ? 'blank' : ''}>{v}</b>
            </div>
          ))}
        </div>
        <p>Choose each stop in order. A and G are fixed.</p>
        <div className="row stops">
          {stops.slice(1, -1).map((v) => (
            <button
              key={v}
              className="btn"
              disabled={answer.includes(v)}
              onClick={() => setAnswer([...answer, v])}
            >
              {v}
            </button>
          ))}
        </div>
        <Undo {...props} />
      </div>
      <p className="small">
        Valid routes earn the shortest possible time divided by your travel time. Incomplete or invalid routes
        earn zero.
      </p>
    </>
  )
}
function Tower({ answer, setAnswer }: Props) {
  const [selected, select] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const pegs = towerState(answer)!
  function click(i: number) {
    if (selected === null || i === selected) {
      select(selected === null && pegs[i].length ? i : null)
      setMessage('')
    } else if (pegs[selected].at(-1)! > (pegs[i].at(-1) ?? 6)) {
      setMessage('A larger disk cannot go on a smaller disk.')
    } else {
      setAnswer([...answer, `${selected}${i}`])
      select(null)
      setMessage('')
    }
  }
  return (
    <>
      <p>
        Move all five disks to peg C. Move only the top disk and never place a larger disk on a smaller one.
        Select a source peg, then its destination.
      </p>
      <div className="tower">
        {pegs.map((stack, i) => (
          <button
            key={i}
            aria-pressed={selected === i}
            onClick={() => click(i)}
            aria-label={`Peg ${'ABC'[i]}, ${stack.length ? 'bottom to top ' + stack.join(', ') : 'empty'}`}
          >
            <div className="peg">
              {stack.map((disk) => (
                <span key={disk} style={{ width: 19 + disk * 16 + '%' }}>
                  {disk}
                </span>
              ))}
            </div>
            <b>{'ABC'[i]}</b>
          </button>
        ))}
      </div>
      <div className="row between">
        <b>{answer.length} moves</b>
        <button
          className="btn"
          disabled={!answer.length}
          onClick={() => {
            select(null)
            setMessage('')
            setAnswer([])
          }}
        >
          <RotateCcw />
          Reset tower
        </button>
      </div>
      <p aria-live="polite">
        {message ||
          (pegs[2].length === 5
            ? 'Tower complete. Submit your answer.'
            : selected !== null
              ? 'Choose a destination peg.'
              : 'Choose a disk by selecting its peg.')}
      </p>
      <p className="small">
        A completed tower earns 31 divided by the number of moves. An incomplete tower earns zero. Reset
        clears moves and keeps the timer running.
      </p>
    </>
  )
}
const symbolName = (value: string) =>
  ({ r: 'Red', y: 'Yellow', b: 'Blue' })[value[0]] +
  ' ' +
  { O: 'circle', S: 'square', T: 'triangle' }[value[1]]
function SymbolTile({ value }: { value: string }) {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill={{ r: '#ff7059', b: '#74acff', y: '#ffda40' }[value[0]]}
      stroke="#252332"
      strokeWidth="2"
      role="img"
      aria-label={symbolName(value)}
    >
      {value[1] === 'O' ? (
        <circle cx="20" cy="20" r="16" />
      ) : value[1] === 'S' ? (
        <rect x="5" y="5" width="30" height="30" rx="4" />
      ) : (
        <path d="M20 3 38 35H2Z" strokeLinejoin="round" />
      )}
    </svg>
  )
}
function Pattern(props: Props) {
  return (
    <>
      <p>
        Identify how shape and color change across each grid. Choose the symbol that completes the bottom row
        and right column. Each grid earns equal credit.
      </p>
      {matrices.map((matrix, i) => (
        <div key={i} className="question">
          <h3>Pattern {i + 1}</h3>
          <div className="pattern-row">
            <div className="symbols">
              {matrix.map((v, j) => (
                <div key={j}>
                  <SymbolTile value={v} />
                </div>
              ))}
              <div className="missing">{props.answer[i] ? <SymbolTile value={props.answer[i]} /> : '?'}</div>
            </div>
            <ArrowRight />
            <div className="symbols options">
              {symbols.map((value) => (
                <button
                  key={value}
                  aria-pressed={props.answer[i] === value}
                  aria-label={`Pattern ${i + 1}, ${symbolName(value)}`}
                  onClick={() => field(props, i, value)}
                >
                  <SymbolTile value={value} />
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

function Data(props: Props) {
  return (
    <>
      <p>
        Each returned unit is fully refunded. Subtract costs from net revenue to calculate profit. Return rate
        is returns divided by units sold. Profit margin is profit divided by net revenue. Each question earns
        equal credit.
      </p>
      <div className="data-table">
        <table>
          <thead>
            <tr>
              <th>Region</th>
              <th>Units sold</th>
              <th>Returns</th>
              <th>Unit price</th>
              <th>Costs</th>
            </tr>
          </thead>
          <tbody>
            {sales.map(([name, n, r, price, cost]) => (
              <tr key={name}>
                <th>{name}</th>
                <td>{n}</td>
                <td>{r}</td>
                <td>${price}</td>
                <td>${cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {questions.map((q, i) => (
        <label key={q}>
          {i + 1}. {q}
          <Choice label={q} {...props} index={i} options={i === 0 ? sales.map((row) => row[0]) : undefined} />
        </label>
      ))}
    </>
  )
}

function Lights(props: Props) {
  const { answer, setAnswer } = props
  const board = lightState(answer)
  function toggle(i: number) {
    const v = String(i)
    // Two presses on one cell cancel out. Store just the cells with odd parity.
    setAnswer(answer.includes(v) ? answer.filter((s) => s !== v) : [...answer, v])
  }
  const count = board.filter(Boolean).length
  return (
    <>
      <p>
        Switch off all 25 lights. Pressing a cell flips it and its immediate neighbors above, below, left, and
        right. Diagonal cells stay the same. All lights must be off to earn credit.
      </p>
      <div className="lights">
        {board.map((lit, i) => (
          <button
            key={i}
            aria-pressed={lit}
            aria-label={`Row ${Math.floor(i / 5) + 1}, column ${(i % 5) + 1}, ${lit ? 'on' : 'off'}`}
            onClick={() => toggle(i)}
          >
            {lit && <Lightbulb />}
          </button>
        ))}
      </div>
      <div className="row between">
        <b>{count ? count + ' lights on' : 'All lights off!'}</b>
        <button className="btn" disabled={!answer.length} onClick={() => setAnswer([])}>
          <RotateCcw />
          Reset grid
        </button>
      </div>
    </>
  )
}
function Schedule(props: Props) {
  return (
    <>
      <p>
        Schedule all six meetings once each. Each meeting lasts 30 minutes. Each correct time slot earns equal
        credit.
      </p>
      <ol className="clues">
        {restrictions.map((clue) => (
          <li key={clue}>{clue}</li>
        ))}
      </ol>
      <div className="calendar">
        {times.map((time, i) => (
          <label key={time}>
            {time} pm
            <Choice label={time + ' pm'} {...props} index={i} options={meetings} />
          </label>
        ))}
      </div>
    </>
  )
}
function Audit({ answer, setAnswer }: Props) {
  return (
    <>
      <p>
        Flag every row where the invoice quantity or unit price differs from the order. Each false positive
        cancels one correctly flagged row.
      </p>
      <div className="data-table">
        <table className="invoice">
          <thead>
            <tr>
              <th>Item</th>
              <th>Order qty</th>
              <th>Order price</th>
              <th>Invoice qty</th>
              <th>Invoice price</th>
              <th>Flag</th>
            </tr>
          </thead>
          <tbody>
            {invoice.map(([sku, a, b, c, d]) => {
              const flagged = answer.includes(sku)
              return (
                <tr key={sku} className={flagged ? 'flagged' : ''}>
                  <th>{sku}</th>
                  <td>{a}</td>
                  <td>${b.toFixed(2)}</td>
                  <td>{c}</td>
                  <td>${d.toFixed(2)}</td>
                  <td>
                    <button
                      aria-pressed={flagged}
                      aria-label={'Flag ' + sku}
                      onClick={() => setAnswer(flagged ? answer.filter((s) => s !== sku) : [...answer, sku])}
                    >
                      {flagged && <Check size={17} />}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <b>
        {answer.length} of {invoice.length} rows flagged
      </b>
    </>
  )
}

export function Puzzle({ task, ...props }: Props & { task: Task }) {
  const Component = {
    cube: Cube,
    logic: Logic,
    route: Route,
    tower: Tower,
    pattern: Pattern,
    data: Data,
    lights: Lights,
    schedule: Schedule,
    audit: Audit,
  }[task]
  return (
    <div className="puzzle">
      <Component {...props} />
    </div>
  )
}
