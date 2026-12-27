import { Chessboard } from './Chessboard'
import { Check, ChevronDown, Minus, Plus } from 'lucide-react'
import type { Answer, Prompt } from '../../shared/catalog.ts'

export function Board({
  rows,
  value,
  change,
}: {
  rows: string[]
  value?: string
  change?: (v: string) => void
}) {
  const selected = value ? value.split(',').map(Number) : []
  const cells = rows.join('').split('')
  return (
    <div className="tile-board" style={{ gridTemplateColumns: 'repeat(' + rows.length + ',1fr)' }}>
      {cells.map((cell, i) => {
        const name = 'Row ' + (Math.floor(i / rows.length) + 1) + ', column ' + ((i % rows.length) + 1)
        if (!change) {
          const lit = value === undefined ? cell === '#' : selected.includes(i)
          return (
            <span
              key={i}
              className={lit ? 'on' : ''}
              role="img"
              aria-label={name + (lit ? ', filled' : ', empty')}
            />
          )
        }
        const marked = selected.includes(i)
        return (
          <button
            key={i}
            aria-pressed={marked}
            aria-label={name}
            className={marked ? 'on' : ''}
            onClick={() =>
              change(
                (marked ? selected.filter((x) => x !== i) : [...selected, i]).sort((a, b) => a - b).join(','),
              )
            }
          />
        )
      })}
    </div>
  )
}

export function Material({ item }: { item: Prompt }) {
  return (
    <>
      <p className="instruction">{item.instruction}</p>
      {item.fen && <Chessboard fen={item.fen} />}
      {item.source && <div className="source">{item.source}</div>}
      {item.code && <pre className="code">{item.code}</pre>}
      {item.table && (
        <div className="data-table">
          <table>
            {item.workspace === 'Booking' ? (
              <thead>
                <tr>
                  {(item.table[0].length === 3
                    ? ['Service', 'Time', 'Price']
                    : item.table[0].length === 4
                      ? ['Room', 'Capacity', 'Step-free', 'Price']
                      : item.table[0][0].startsWith('N')
                        ? ['Room', 'Hours', 'Capacity', 'Projector', 'Price']
                        : ['Train', 'Time', 'Changes', 'Seats', 'Price']
                  ).map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
            ) : (
              <thead>
                <tr>
                  {item.table[0].map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {item.table.slice(item.workspace === 'Booking' ? 0 : 1).map((row, i) => (
                <tr key={i}>
                  {row.map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}

export function Item({
  item,
  answer,
  setAnswer,
}: {
  item: Prompt
  answer: Answer
  setAnswer: (a: Answer) => void
}) {
  if (!item.fields.length)
    return (
      <div className="puzzle timed-item">
        <Material item={item} />
      </div>
    )
  const cart = item.workspace === 'Store'
  const inbox = item.workspace === 'Inbox'
  function change(i: number, v: string) {
    const next = [...answer]
    while (next.length <= i) next.push(cart || inbox ? '0' : '')
    next[i] = v
    setAnswer(next)
  }
  const count = item.fields.reduce((sum, _, i) => sum + (Number(answer[i]) || 0), 0)
  return (
    <div className="puzzle timed-item">
      <Material item={item} />
      {item.grid && (
        <div className="grids">
          <div>
            <b>Source</b>
            <Board rows={item.grid} />
          </div>
          {item.fields[0].kind === 'grid' && (
            <div>
              <b>Your grid</b>
              <Board rows={item.grid} value={answer[0]} change={(s) => change(0, s)} />
            </div>
          )}
        </div>
      )}
      <div className={item.workspace ? 'workspace' : 'response-fields'}>
        {item.workspace && (
          <div className="row between work-header">
            <b>{item.workspace}</b>
            {cart ? (
              <span>
                {count} in cart · $
                {item.fields.reduce(
                  (sum, f, i) => sum + Number(f.label.split('|')[1]) * Number(answer[i] || 0),
                  0,
                )}
              </span>
            ) : inbox ? (
              <span>{count} selected</span>
            ) : (
              <span>New record</span>
            )}
          </div>
        )}
        {item.fields.map((f, i) => {
          const value = answer[i] || ''
          const write = (v: string) => change(i, v)
          if (f.kind === 'grid') return null
          if (f.kind === 'toggle') {
            const [sender, subject, time] = f.label.split('|')
            return (
              <button
                key={i}
                className="mail-row"
                aria-pressed={value === '1'}
                onClick={() => write(value === '1' ? '0' : '1')}
              >
                <span className="tick">{value === '1' && <Check size={15} />}</span>
                <strong>{sender}</strong>
                <span>{subject}</span>
                <span>{time}</span>
              </button>
            )
          }
          if (f.kind === 'quantity') {
            const [product, price] = f.label.split('|')
            const qty = Number(value)
            return (
              <div key={i} className="cart-row row between">
                <b>{product}</b>
                <span>${price}</span>
                <div className="stepper row">
                  <button
                    aria-label={'Remove ' + product}
                    disabled={!qty}
                    onClick={() => write(String(qty - 1))}
                  >
                    <Minus size={15} />
                  </button>
                  <output>{qty}</output>
                  <button
                    disabled={qty === 20}
                    aria-label={'Add ' + product}
                    onClick={() => write(String(qty + 1))}
                  >
                    <Plus size={15} />
                  </button>
                </div>
              </div>
            )
          }
          return (
            <label key={i}>
              {f.label}
              {f.unit ? ' (' + f.unit + ')' : ''}
              {f.options ? (
                <div className="select-wrap">
                  <select value={value} onChange={(e) => write(e.target.value)}>
                    <option value="">Choose an option</option>
                    {f.options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} />
                </div>
              ) : f.kind === 'long' ? (
                <textarea
                  value={value}
                  maxLength={2048}
                  spellCheck={false}
                  autoCapitalize="off"
                  onChange={(e) => write(e.target.value)}
                  placeholder="Type your response"
                />
              ) : (
                <input
                  value={value}
                  spellCheck={false}
                  autoComplete="off"
                  maxLength={2048}
                  inputMode={f.kind === 'number' ? 'decimal' : 'text'}
                  autoCapitalize="off"
                  onChange={(e) => write(e.target.value)}
                  placeholder={f.kind === 'number' ? 'Enter a number' : 'Type your response'}
                />
              )}
            </label>
          )
        })}
      </div>
      <p className="small">
        {cart || inbox
          ? 'The entire selection must be correct for credit.'
          : item.fields.length > 1
            ? 'Each field earns equal credit.'
            : item.fields[0].kind === 'number'
              ? 'Enter the number only, without units.'
              : item.fields[0].kind === 'text'
                ? 'Match the requested format, including punctuation and spacing.'
                : 'Submit the completed response for grading.'}
      </p>
    </div>
  )
}
