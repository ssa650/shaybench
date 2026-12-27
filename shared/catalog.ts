export const baselineLevels = ['Easy', 'Medium', 'Hard'] as const
export const advancedLevels = ['Expert', 'Master'] as const
export const levels = [...baselineLevels, ...advancedLevels] as const
export type Difficulty = (typeof levels)[number]
const original = {
  cube: {
    title: 'Cube Rotation',
    category: 'Spatial',
    difficulty: 'Hard',
    minutes: 5,
    description: 'Track a 3D cube through a series of rotations and identify the final faces.',
  },
  logic: {
    title: 'Logic Grid',
    category: 'Logic',
    difficulty: 'Medium',
    minutes: 6,
    description: 'Use a set of clues to match each person to the right time, room, and topic.',
  },
  route: {
    title: 'Route Planner',
    category: 'Planning',
    difficulty: 'Medium',
    minutes: 4,
    description: 'Find the shortest route through a network of stops while meeting delivery rules.',
  },
  tower: {
    title: 'Tower of Hanoi',
    category: 'Spatial',
    difficulty: 'Medium',
    minutes: 5,
    description: 'Move a stack of disks between three pegs in as few moves as possible.',
  },
  pattern: {
    title: 'Pattern Match',
    category: 'Logic',
    difficulty: 'Easy',
    minutes: 3,
    description: 'Spot the rule behind each visual pattern and fill in the missing piece.',
  },
  data: {
    title: 'Data Detective',
    category: 'Data',
    difficulty: 'Hard',
    minutes: 6,
    description: 'Analyze a sales report to uncover trends and calculate key metrics.',
  },
  lights: {
    title: 'Lights Out',
    category: 'Logic',
    difficulty: 'Hard',
    minutes: 5,
    description: 'Switch off every light on a grid where each press affects its neighbors.',
  },
  schedule: {
    title: 'Schedule Shuffle',
    category: 'Planning',
    difficulty: 'Medium',
    minutes: 4,
    description: 'Fit six meetings into one afternoon without breaking any scheduling rules.',
  },
  audit: {
    title: 'Invoice Audit',
    category: 'Data',
    difficulty: 'Easy',
    minutes: 3,
    description: 'Compare an invoice with the order record and flag every incorrect line item.',
  },
} as const satisfies Record<
  string,
  { title: string; category: string; difficulty: Difficulty; minutes: number; description: string }
>

export type Classic = keyof typeof original
export const originals = Object.keys(original) as Classic[]
const baselineDomains = {
  reasoning: {
    name: 'Logical reasoning',
    color: '#8154d9',
    description: 'Deduction, conditional logic, pattern recognition and constraint puzzles.',
    cases: [
      '@pattern',
      'Set intersections',
      'Necessary conclusions',
      'Odd pattern out',
      'Family connections',
      '@logic',
      'Sorting evidence',
      'Exactly one truth',
      'Two overlapping groups',
      'Alternating operations',
      'Card implications',
      'Committee rules',
      'Letter series',
      'Contradictory reports',
      '@lights',
      'Three survey groups',
      'Locker allocation',
      'Truth tellers',
      'Nested sequences',
      'Four runners',
    ],
  },
  math: {
    name: 'Mathematics',
    color: '#256cde',
    description: 'Arithmetic, algebra, probability and multi-step word problems.',
    cases: [
      'Currency conversion',
      'Average pace',
      'Ratio split',
      'Missing measurement',
      'Simple equation',
      'Compound discounts',
      'Mixture balance',
      'Train crossing',
      'Shared workload',
      'Probability without replacement',
      'Least common schedule',
      'Arithmetic progression',
      'Weighted assessment',
      'Area after scaling',
      'Conditional probability',
      'Painted blocks',
      'Restricted paths',
      'Break-even point',
      'Quadratic roots',
      'Overlapping shifts',
    ],
  },
  coding: {
    name: 'Coding',
    color: '#0e9884',
    description: 'Code tracing, debugging, SQL and algorithm analysis.',
    cases: [
      'List slicing',
      'Range bounds',
      'String transformation',
      'Object lookup',
      'Loop counter',
      'Mutable defaults',
      'Window sum',
      'Recursion tree',
      'Stable ordering',
      'Queue operations',
      'Row filtering',
      'Boundary repair',
      'Aliased arrays',
      'Time complexity',
      'Closure capture',
      'Graph traversal',
      'Grouped totals',
      'Minimum edits',
      'Nested aggregation',
      'Interval merging',
    ],
  },
  analysis: {
    name: 'Data analysis',
    color: '#e07a19',
    description: 'Table interpretation, anomaly detection and quantitative analysis.',
    cases: [
      '@audit',
      'Peak traffic',
      'Units returned',
      'Inventory gap',
      'Largest audience',
      'Highest conversion',
      'Defect threshold',
      'Weighted rating',
      'Median delay',
      'Regional growth',
      'Budget variance',
      'Duplicate records',
      'Order reconciliation',
      'Stock coverage',
      '@data',
      'Cohort retention',
      'Blended cost',
      'Moving averages',
      'Outlier effect',
      'Capacity allocation',
    ],
  },
  spatial: {
    name: 'Spatial reasoning',
    color: '#d55277',
    description: 'Mental rotation, grid transformations and spatial navigation.',
    cases: [
      'Horizontal reflection',
      'Quarter turn',
      'Grid translation',
      'Compass walk',
      'Shape overlap',
      '@tower',
      'Vertical reflection',
      'Half turn',
      'Offset overlay',
      'Diagonal mirror',
      'Footprint count',
      'Robot bearings',
      'Cutout area',
      'Path crossing',
      '@cube',
      'Rotated reflection',
      'Folded paper',
      'Stacked blocks',
      'Double transform',
      'Shared edges',
    ],
  },
  planning: {
    name: 'Planning',
    color: '#4e61d5',
    description: 'Scheduling, resource allocation and route optimization.',
    cases: [
      'Opening hours',
      'Earliest departure',
      'Priority queue',
      'Packing boxes',
      'Crew availability',
      '@schedule',
      '@route',
      'Meeting overlap',
      'Overnight connection',
      'Delivery windows',
      'Workshop order',
      'Shared equipment',
      'Fuel stops',
      'Deadline ordering',
      'Critical path',
      'Cargo selection',
      'Staffing minimum',
      'Transfer buffer',
      'Room utilization',
      'Build dependencies',
    ],
  },
  instructions: {
    name: 'Instruction following',
    color: '#a354c2',
    description: 'Exact formatting, data extraction and multi-rule editing.',
    cases: [
      'Uppercase initials',
      'Label cleanup',
      'Date normalization',
      'Filtered list',
      'Phrase reversal',
      'JSON extraction',
      'Stable deduplication',
      'Word positions',
      'Slug formatting',
      'Column selection',
      'Identifier redaction',
      'Case-sensitive sorting',
      'Range compression',
      'Alternating case',
      'Nested records',
      'Priority overrides',
      'Conditional masking',
      'Indexed editing',
      'Ordered grouping',
      'Validation pipeline',
    ],
  },
  browser: {
    name: 'Browser tasks',
    color: '#268b57',
    description: 'Shopping, inbox triage and forms in simulated workspaces.',
    cases: [
      'Mark deliveries',
      'Catalog shortlist',
      'Contact correction',
      'Travel preferences',
      'Support intake',
      'Archive reminders',
      'Team purchase',
      'Directory changes',
      'Rail booking',
      'Escalation routing',
      'Flag urgent messages',
      'Office restock',
      'Subscription edit',
      'Accessible lodging',
      'Incident triage',
      'Expiring requests',
      'Equipment budget',
      'Account migration',
      'Conference booking',
      'Priority exceptions',
    ],
  },
} as const
const advancedDomains = {
  memory: {
    name: 'Working memory',
    color: '#8757da',
    description: 'Keep changing accounts, rosters, queues and inventories in memory.',
    cases: [
      'Transfer journal',
      'Crew exchange',
      'Queue rotation',
      'Stock transfers',
      'Branch reconciliation',
      'Shift reassignment',
      'Priority traffic',
      'Warehouse audit',
      'Clearing balances',
      'Dispatch reshuffle',
      'Queue checkpoints',
      'Parts exchange',
      'Treasury close',
      'Mission handover',
      'Routing cascade',
      'Inventory close',
    ],
  },
  chess: {
    name: 'Chess calculation',
    color: '#2471ce',
    description: 'Force checkmate, calculate replies and reconstruct positions blindfolded.',
    cases: [
      'Forcing line I',
      'Blindfold · 12 plies',
      'Forcing line II',
      'Blindfold · 16 plies',
      'Forcing line III',
      'Blindfold · 20 plies',
      'Forcing line IV',
      'Blindfold · 24 plies',
      'Forcing line V',
      'Blindfold · 28 plies',
      'Forcing line VI',
      'Blindfold · 32 plies',
      'Forcing line VII',
      'Blindfold · 36 plies',
      'Forcing line VIII',
      'Blindfold · 40 plies',
    ],
  },
  quantitative: {
    name: 'Advanced math',
    color: '#098672',
    description: 'Count constrained outcomes and solve exact probability and geometry problems.',
    cases: [
      'Obstacle lattice',
      'Bounded distributions',
      'Adjacent colors',
      'Conditional urn',
      'Nonconsecutive choices',
      'Polynomial coefficients',
      'Return walk',
      'Circular seating',
      'Correlated draws',
      'Restricted tilings',
      'Polygon census',
      'Alternating subsequences',
      'First passage',
      'Two competing patterns',
      'Overlapping committees',
      'Weighted paths',
    ],
  },
  optimization: {
    name: 'Optimization',
    color: '#dc721e',
    description: 'Optimize routes, teams, portfolios and schedules under competing constraints.',
    cases: [
      'Dispatch order',
      'Cargo manifest',
      'Specialist allocation',
      'Assembly line',
      'Cold chain',
      'Expedition loadout',
      'Night coverage',
      'Changeover costs',
      'Regional courier',
      'Field supplies',
      'Project pairing',
      'Release calendar',
      'Freight network',
      'Orbital payload',
      'Emergency assignments',
      'Factory scheduling',
    ],
  },
} as const
export const domains = { ...baselineDomains, ...advancedDomains }
export const foundation = Object.keys(baselineDomains) as (keyof typeof baselineDomains)[]
export const expertDomains = Object.keys(advancedDomains) as (keyof typeof advancedDomains)[]
export const isAdvancedDomain = (id: Domain) => Object.hasOwn(advancedDomains, id)
export type Domain = keyof typeof domains
export const categories = Object.keys(domains) as Domain[]
export type Item = `${Domain}-${number}`
export type Task = Classic | Item
export const isClassic = (t: Task): t is Classic => Object.hasOwn(original, t)
export type Benchmark = 'advanced' | 'sprint' | 'suite' | 'quick' | 'classic' | Domain | Task
type Info = {
  title: string
  category: Domain
  minutes: number
  difficulty: Difficulty
  description: string
  index: number
}
export const catalog = {} as Record<Task, Info>
export const byDomain = {} as Record<Domain, Task[]>
for (const category of categories) {
  const group = domains[category]
  byDomain[category] = group.cases.map((title, index) => {
    if (title.startsWith('@')) {
      const task = title.slice(1) as Classic
      catalog[task] = { ...original[task], category, index }
      return task
    }
    const task: Item = `${category}-${index + 1}`
    const advanced = isAdvancedDomain(category)
    const tier = advanced ? (index < 8 ? 3 : 4) : index < 5 ? 0 : index < 14 ? 1 : 2
    catalog[task] = {
      title,
      index,
      category,
      difficulty: levels[tier],
      minutes: advanced ? (index < 8 ? 4 : 6) : tier + 1,
      description: group.description,
    }
    return task
  })
}
// Interleave capabilities so even the opening section samples multiple skills.
const interleave = (indices: number[], groups: Domain[] = foundation) =>
  indices.flatMap((i) => groups.map((d) => byDomain[d][i]))
export const tasks = interleave(Array.from({ length: 20 }, (_, i) => i))
export const quick = interleave([1, 9, 16])
export const advanced = interleave(
  Array.from({ length: 16 }, (_, i) => i),
  expertDomains,
)
export const sprint = interleave([0, 5, 10, 15], expertDomains)
export const suites = { advanced, sprint, suite: tasks, quick, classic: originals, ...byDomain }
export const selection = (key: Benchmark): Task[] =>
  Object.hasOwn(suites, key) ? suites[key as keyof typeof suites] : [key as Task]
export const isBenchmark = (s: unknown): s is Benchmark =>
  typeof s === 'string' && (Object.hasOwn(suites, s) || Object.hasOwn(catalog, s))
export const benchmarkName = (key: Benchmark) =>
  key === 'advanced'
    ? 'Shaybench Advanced'
    : key === 'sprint'
      ? 'Advanced sprint'
      : key === 'suite'
        ? 'Shaybench Index'
        : key === 'quick'
          ? 'Quick assessment'
          : key === 'classic'
            ? 'Classic puzzles'
            : Object.hasOwn(domains, key)
              ? domains[key as Domain].name
              : catalog[key as Task].title
export const maxMinutes = (list: Task[]) => list.reduce((sum, id) => sum + catalog[id].minutes, 0)
export const limit = (id: Task) => catalog[id].minutes * 60000
export const duration = (min: number) =>
  min < 60 ? min + ' min' : Math.floor(min / 60) + 'h' + (min % 60 ? ' ' + (min % 60) + 'm' : '')
export const version = '2.0'
export type Answer = string[]
export type Result = {
  task: Task
  elapsed: number
  accuracy: number
  score: number
  feedback: string
  timeout: boolean
  checks?: boolean[]
}
export type Run = {
  id: string
  product: string
  tasks: Task[]
  created: number
  started: number | null
  results: Result[]
  draft: Answer
  finished: number | null
  benchmark?: Benchmark
  version?: string
  item?: Prompt
  submissions?: Answer[]
  review?: (Prompt | null)[]
  stage?: number
  briefings?: (Prompt[] | null)[]
}
export type Prompt = {
  instruction: string
  fen?: string
  stageInfo?: { index: number; total: number; title: string }
  title?: string
  source?: string
  code?: string
  table?: string[][]
  grid?: string[]
  fields: Field[]
  workspace?: 'Inbox' | 'Store' | 'Directory' | 'Booking' | 'Help desk'
}
export type Field = {
  label: string
  options?: string[]
  kind?: 'number' | 'text' | 'grid' | 'quantity' | 'toggle' | 'long'
  unit?: string
}
export const currentTask = (run: Run) => run.tasks[run.results.length]
export const benchmarkOf = (run: Run): Benchmark =>
  run.benchmark ?? (run.tasks.length === 1 ? run.tasks[0] : 'classic')
export const mean = (values: number[]) =>
  values.length ? values.reduce((s, x) => s + x, 0) / values.length : 0
export const grade = (score: number) =>
  score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F'
export function stats(results: Result[]) {
  return {
    score: mean(results.map((r) => r.score)),
    accuracy: mean(results.map((r) => r.accuracy)),
    elapsed: results.reduce((s, r) => s + r.elapsed, 0),
    solved: results.filter((r) => r.accuracy === 100).length,
    timeouts: results.filter((r) => r.timeout).length,
    count: results.length,
  }
}
export function breakdown(results: Result[]) {
  return categories
    .map((id) => ({ id, ...stats(results.filter((r) => catalog[r.task].category === id)) }))
    .filter((row) => row.count)
}
