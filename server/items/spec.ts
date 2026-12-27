import type { Field, Prompt } from '../../shared/catalog.ts'
import { isDeepStrictEqual } from 'node:util'

type Criterion = { field: Field; expected: string; check: (value: string) => boolean }
export type TestCase = { prompt: Prompt; criteria: Criterion[]; briefings?: Prompt[] }
export type Bank = Record<number, TestCase>

export function test(
  instruction: string,
  criteria: Criterion[],
  extra: Partial<Omit<Prompt, 'instruction' | 'fields'>> = {},
): TestCase {
  return { prompt: { instruction, fields: criteria.map((c) => c.field), ...extra }, criteria }
}
export function numeric(value: number, label = 'Answer', unit?: string): Criterion {
  return {
    field: { label, kind: 'number', unit },
    expected: String(value),
    check: (raw) => {
      const text = raw.trim()
      return (
        /^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(text) &&
        Math.abs(Number(text.replaceAll(',', '')) - value) < 1e-8
      )
    },
  }
}
export function exact(expected: string, label = 'Answer', kind: Field['kind'] = 'text'): Criterion {
  return { field: { label, kind }, expected, check: (raw) => raw === expected }
}
export function choose(label: string, expected: string, options: string[]): Criterion {
  return { ...exact(expected, label), field: { label, options } }
}
export function json(value: object): Criterion {
  return {
    field: { label: 'JSON response', kind: 'long' },
    expected: JSON.stringify(value),
    check: (raw) => {
      try {
        return isDeepStrictEqual(JSON.parse(raw), value)
      } catch {
        return false
      }
    },
  }
}
export function letters(expected: string, label = 'Answer'): Criterion {
  return { field: { label }, expected, check: (raw) => raw.toUpperCase().trim() === expected }
}
export const num = (question: string, value: number, unit?: string) =>
  test(question, [numeric(value, 'Answer', unit)])
export const pick = (question: string, options: string, answer: string) =>
  test(question, [choose('Answer', answer, options.split('|'))])
export const order = (question: string, answer: string) =>
  test(question + ' Enter the letter codes in order, with no separators.', [letters(answer, 'Order')])
