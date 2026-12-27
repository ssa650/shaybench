import { memory } from './memory.ts'
import { chess } from './chess.ts'
import { optimization } from './optimization.ts'
import { quantitative } from './quantitative.ts'
import { catalog, type Item, type Answer, type Domain } from '../../shared/catalog.ts'
import { reasoning, math } from './reasoning.ts'
import { data, coding } from './technical.ts'
import { planning, spatial } from './planning.ts'
import { browser } from './workspaces.ts'
import { instructions } from './instructions.ts'
import type { Bank } from './spec.ts'

const banks: Record<Domain, Bank> = {
  reasoning,
  math,
  coding,
  analysis: data,
  spatial,
  planning,
  instructions,
  browser,
  memory,
  chess,
  optimization,
  quantitative,
}
export function getCase(id: Item) {
  const { category, index } = catalog[id]
  return banks[category][index + 1]
}
export function validFields(task: Item, answer: Answer) {
  const { fields } = getCase(task).prompt
  return (
    answer.length <= fields.length &&
    answer.every((v, i) => {
      const f = fields[i]
      if (!v) return true
      if (f.options) return f.options.includes(v)
      if (f.kind === 'toggle') return v === '1' || v === '0'
      if (f.kind === 'quantity') return /^(\d|1\d|20)$/.test(v)
      if (f.kind === 'grid') return /^(\d+,)*\d+$/.test(v)
      return v.length <= 2048
    })
  )
}
export function checkItem(task: Item, answer: Answer) {
  const { prompt, criteria } = getCase(task)
  const whole = prompt.workspace === 'Inbox' || prompt.workspace === 'Store'
  const checks = criteria.map((rule, i) => rule.check(answer[i] || (whole ? '0' : '')))
  const hits = checks.filter(Boolean).length
  const fraction = whole ? Number(hits === checks.length) : hits / checks.length
  const feedback = whole
    ? fraction
      ? 'All selections matched.'
      : 'The final selection did not match the request.'
    : checks.length === 1
      ? fraction
        ? 'Correct response.'
        : 'Incorrect or blank response.'
      : `${hits} of ${checks.length} fields correct.`
  return { fraction, feedback, checks }
}
