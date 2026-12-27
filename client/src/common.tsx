import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AlertCircle, Check, ChevronDown, Clock3, Copy, Search, X } from 'lucide-react'
import {
  catalog,
  levels,
  domains,
  categories,
  byDomain,
  selection,
  benchmarkName,
  type Benchmark,
  type Difficulty,
  type Task,
} from '../../shared/catalog.ts'

export async function request<T>(path = '', body?: object) {
  const response = await fetch(
    '/api/runs' + path,
    body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  )
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.error || 'Request failed. Try again.')
  return payload as { data: T; now: number }
}
export const openRun = (id: string) => location.assign('/run/' + id)
export const formatTime = (ms: number) => {
  const sec = Math.ceil(ms / 1000)
  return [Math.floor(sec / 60), sec % 60].map((v) => String(v).padStart(2, '0')).join(':')
}
export const dateTime = (ms: number) =>
  new Date(ms).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
export type Choice = Benchmark
export type NewRun = (task?: Choice, name?: string) => void

export function Modal({ children, title, close }: { children: ReactNode; title: string; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialog-body">
        <div className="row between">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function DifficultyLabel({ level }: { level: Difficulty }) {
  const bars = levels.indexOf(level) > 2 ? 5 : 3
  return (
    <span className={'level ' + level}>
      <svg width={bars * 5} height="16" viewBox={`0 0 ${bars * 5} 16`} aria-hidden="true">
        {Array.from({ length: bars }, (_, i) => i).map((i) => (
          <rect
            key={i}
            x={1 + i * 5}
            y={10 - i * (bars === 5 ? 2 : 4)}
            width="3.5"
            height={5 + i * (bars === 5 ? 2 : 4)}
            rx="1"
            fill={i <= levels.indexOf(level) ? 'var(--level)' : 'var(--line)'}
          />
        ))}
      </svg>
      {level}
    </span>
  )
}
export function Meta({ task }: { task: Task }) {
  const { category, minutes, difficulty } = catalog[task]

  return (
    <div className="meta">
      <span>
        <i className="swatch" style={{ background: domains[category].color }} />
        {domains[category].name}
      </span>
      <i />
      <span>
        <Clock3 />
        {minutes} min
      </span>
      <DifficultyLabel level={difficulty} />
    </div>
  )
}
export function SearchBox({
  value,
  change,
  placeholder,
}: {
  value: string
  change: (s: string) => void
  placeholder: string
}) {
  return (
    <div className="search">
      <Search size={17} />
      <input
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => change(e.target.value)}
      />
      {value && (
        <button className="icon-btn" aria-label="Clear search" onClick={() => change('')}>
          <X size={15} />
        </button>
      )}
    </div>
  )
}
export function SelectTask({
  value,
  change,
  all,
  detailed,
}: {
  value: string
  change: (s: Choice | 'all') => void
  all?: boolean
  detailed?: boolean
}) {
  return (
    <div className="select-wrap">
      <select aria-label="Benchmark" value={value} onChange={(e) => change(e.target.value as Choice | 'all')}>
        {all && <option value="all">All benchmarks</option>}
        <optgroup label="Assessments">
          {(['advanced', 'sprint', 'suite', 'quick', 'classic'] as const).map((key) => (
            <option key={key} value={key}>
              {benchmarkName(key)}
              {detailed ? ' · ' + selection(key).length + ' tests' : ''}
            </option>
          ))}
        </optgroup>
        <optgroup label="Individual suites">
          {categories.map((id) => (
            <option key={id} value={id}>
              {domains[id].name}
            </option>
          ))}
        </optgroup>
        {categories.map((id) => (
          <optgroup key={id} label={domains[id].name + ' tests'}>
            {byDomain[id].map((t) => (
              <option key={t} value={t}>
                {catalog[t].title}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <ChevronDown size={16} />
    </div>
  )
}
export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setFallback(true)
    }
  }
  return (
    <>
      <button className="btn" onClick={copy}>
        {copied ? <Check /> : <Copy />}
        {copied ? 'Copied!' : label}
      </button>
      {fallback && (
        <Modal title={label} close={() => setFallback(false)}>
          <p>Select and copy this text.</p>
          <textarea readOnly value={text} onFocus={(e) => e.target.select()} />
        </Modal>
      )}
    </>
  )
}
export function ErrorMessage({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="error" role="alert">
      <AlertCircle size={18} />
      {message}
      {retry && <button onClick={retry}>Retry</button>}
    </div>
  )
}
