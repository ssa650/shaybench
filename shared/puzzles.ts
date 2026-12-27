import type { Answer } from './catalog.ts'

export const faces = ['Blue', 'Red', 'Yellow', 'Green', 'Orange', 'Purple']
export const rotations = [
  ['Right', 'Forward', 'Left', 'Left', 'Back', 'Right'],
  ['Back', 'Right', 'Right', 'Forward', 'Left', 'Forward', 'Right', 'Back'],
  ['Left', 'Back', 'Right', 'Forward', 'Forward', 'Left', 'Back', 'Left', 'Back'],
]

export const people = ['Ada', 'Ben', 'Cleo', 'Drew']
export const columns = [
  { title: 'Time', options: ['9 am', '10 am', '11 am', 'Noon'] },
  { title: 'Room', options: ['Birch', 'Maple', 'Oak', 'Pine'] },
  { title: 'Topic', options: ['Art', 'History', 'Music', 'Space'] },
]
export const clues = [
  'The Space talk is first, in Oak.',
  'Ben speaks exactly one hour after the Art talk.',
  'The Music talk is in Pine, immediately before History.',
  'Drew speaks in Birch, two hours after Ada.',
  'Cleo speaks in Oak.',
]

export const stops = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
export const distances = [
  [0, 8, 5, 9, 6, 12, 10],
  [8, 0, 4, 3, 7, 5, 9],
  [5, 4, 0, 6, 3, 8, 7],
  [9, 3, 6, 0, 6, 4, 5],
  [6, 7, 3, 6, 0, 5, 4],
  [12, 5, 8, 4, 5, 0, 7],
  [10, 9, 7, 5, 4, 7, 0],
]
export function distance(path: Answer) {
  return path
    .slice(1)
    .reduce((sum, dest, i) => sum + distances[stops.indexOf(path[i])][stops.indexOf(dest)], 0)
}

export function towerState(moves: Answer) {
  const pegs = [[5, 4, 3, 2, 1], [] as number[], [] as number[]]
  for (const move of moves) {
    if (!/^[012][012]$/.test(move) || move[0] === move[1]) return null
    const from = pegs[+move[0]],
      to = pegs[+move[1]]
    const disk = from.pop()
    if (!disk || disk > (to.at(-1) ?? 6)) return null
    to.push(disk)
  }
  return pegs
}

// Each row in a matrix contains three symbols. The last cell is missing.
export const matrices = [
  ['rO', 'rT', 'rS', 'bT', 'bS', 'bO', 'yS', 'yO'],
  ['rT', 'bS', 'yO', 'yT', 'rS', 'bO', 'bT', 'yS'],
  ['bO', 'yS', 'rT', 'yS', 'rT', 'bO', 'rT', 'bO'],
]
export const symbols = ['rS', 'yO', 'bT', 'yS', 'bO', 'rT', 'bS', 'rO', 'yT']

export const sales: [string, number, number, number, number][] = [
  ['North', 120, 6, 35, 2100],
  ['West', 85, 5, 48, 1600],
  ['Central', 144, 12, 30, 1750],
  ['East', 108, 9, 42, 2400],
  ['South', 160, 8, 28, 2520],
  ['Coast', 80, 4, 55, 2600],
]
export const questions = [
  'Which region earned the most profit?',
  'What was total net revenue across all regions, in dollars?',
  'How many regions had a return rate of 6% or more?',
  'What was the overall profit margin as a percentage, rounded to one decimal place?',
]

const lights = ['11011', '10111', '00100', '00010', '10010'].join('')
export function lightState(presses: Answer) {
  const board = Array.from(lights, (x) => x === '1')
  for (const index of presses.map(Number)) {
    for (const offset of [0, -5, 5, -1, 1]) {
      const i = index + offset
      if (i >= 0 && i < 25 && (Math.abs(offset) !== 1 || Math.floor(i / 5) === Math.floor(index / 5)))
        board[i] = !board[i]
    }
  }
  return board
}

export const meetings = ['Budget', 'Design', 'Hiring', 'Launch', 'Research', 'Sales']
export const times = ['1:00', '1:30', '2:00', '2:30', '3:00', '3:30']
export const restrictions = [
  'Design is immediately after Research.',
  'Sales is exactly 90 minutes after Budget.',
  'Hiring is later than Design and must end by 3:30 pm.',
  'Launch is later than Sales.',
  'Research cannot start at 1:00 pm.',
]

export const invoice: [string, number, number, number, number][] = [
  ['A-205', 24, 11.8, 24, 11.8],
  ['G-772', 52, 9.65, 52, 9.56],
  ['D-313', 16, 2.18, 16, 2.18],
  ['A-250', 18, 34.9, 18, 34.9],
  ['G-727', 86, 9.56, 68, 9.56],
  ['C-941', 42, 10.3, 42, 10.3],
  ['C-491', 24, 10.03, 24, 10.03],
  ['H-052', 65, 5.55, 65, 5.55],
  ['D-331', 61, 2.18, 61, 2.81],
  ['H-025', 55, 6.55, 55, 6.55],
  ['B-113', 30, 28.44, 30, 28.44],
  ['B-131', 30, 28.44, 30, 28.44],
]
