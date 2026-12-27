import { benchmarkOf, catalog, mean, stats, type Run, type Domain } from './catalog.ts'

export function rankings(runs: Run[], focus: Domain | '') {
  const groups = new Map<string, Run[]>()
  for (const run of runs) {
    if (!run.finished) continue
    const key = JSON.stringify([run.product.toLowerCase(), run.version ?? '1.0', benchmarkOf(run)])
    const group = groups.get(key) ?? []
    group.push(run)
    groups.set(key, group)
  }
  return [...groups.values()]
    .map((group) => {
      const slices = group.map((run) =>
        stats(run.results.filter((r) => !focus || catalog[r.task].category === focus)),
      )
      const scores = slices.map((s) => s.score)
      return {
        product: group[0].product,
        count: group.length,
        points: mean(scores),
        acc: mean(slices.map((s) => s.accuracy)),
        elapsed: mean(slices.map((s) => s.elapsed)),
        min: Math.min(...scores),
        max: Math.max(...scores),
        full: mean(slices.map((s) => (100 * s.solved) / s.count)),
        timeouts: slices.reduce((s, r) => s + r.timeouts, 0),
      }
    })
    .sort((a, b) => b.points - a.points || b.acc - a.acc || a.elapsed - b.elapsed)
}
