import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Clock3,
  Files,
  Layers,
  LayoutGrid,
  List,
  Play,
  SearchX,
  SlidersHorizontal,
  Zap,
} from 'lucide-react'
import {
  byDomain,
  catalog,
  categories,
  domains,
  duration,
  baselineLevels,
  advancedLevels,
  expertDomains,
  foundation,
  advanced,
  sprint,
  isAdvancedDomain,
  maxMinutes,
  quick,
  tasks,
  version,
  type Domain,
} from '../../shared/catalog.ts'
import { DifficultyLabel, SearchBox, type NewRun } from './common'
import { Glyph, Landscape } from './Visuals'

export function Library({ newRun }: { newRun: NewRun }) {
  const slug = location.pathname.split('/')[2] as Domain
  const domain = categories.includes(slug) ? slug : null
  const hard = domain
    ? isAdvancedDomain(domain)
    : new URLSearchParams(location.search).get('track') !== 'index'
  const groups: Domain[] = hard ? expertDomains : foundation
  const levels = hard ? advancedLevels : baselineLevels
  const [search, setSearch] = useState('')
  const [list, setList] = useState(false)
  const [level, setLevel] = useState('')
  const query = search.trim().toLowerCase()
  const table = domain || list || query
  const tests = (domain ? byDomain[domain] : groups.flatMap((id) => byDomain[id])).filter((t) => {
    const test = catalog[t]
    return (
      (!level || test.difficulty === level) &&
      (!query || (test.title + ' ' + domains[test.category].name).toLowerCase().includes(query))
    )
  })
  return (
    <div className="library">
      {!domain && (
        <div className="track-select row between">
          <div className="track-links row" role="group" aria-label="Benchmark collection">
            <a href="/" aria-current={hard ? 'page' : undefined}>
              Advanced <span>{advanced.length}</span>
            </a>
            <a href="/?track=index" aria-current={hard ? undefined : 'page'}>
              Index <span>{tasks.length}</span>
            </a>
          </div>
          <span>
            {advanced.length + tasks.length} tests across {categories.length} suites
          </span>
        </div>
      )}
      {domain ? (
        <section className="domain-head">
          <a className="back row" href={hard ? '/' : '/?track=index'}>
            <ArrowLeft size={16} />
            Back to {hard ? 'Advanced' : 'Index'}
          </a>
          <div className="row between">
            <div className="row">
              <Glyph domain={domain} size={62} />
              <div>
                <h1>{domains[domain].name}</h1>
                <p>{domains[domain].description}</p>
              </div>
            </div>
            <button className="btn primary" onClick={() => newRun(domain)}>
              <Play fill="currentColor" />
              Run suite
            </button>
          </div>
        </section>
      ) : (
        <section className="index-banner">
          <Landscape />
          <div className="index-front">
            <div className="row">
              <h1>Shaybench {hard ? 'Advanced' : 'Index'}</h1>
              <span className="version">v{version}</span>
            </div>
            <p>
              {hard
                ? 'Test working memory, chess, math and optimization.'
                : 'Evaluate AI agents across eight core capabilities.'}
            </p>
            <div className="metrics row">
              <span>
                <Files />
                {hard ? advanced.length : tasks.length} tests
              </span>
              <i />
              <span>
                <Layers />
                {groups.length} suites
              </span>
              <i />
              <span>
                <Clock3 />
                Timed scoring
              </span>
            </div>
            <div className="row actions">
              <button className="btn primary" onClick={() => newRun(hard ? 'advanced' : 'suite')}>
                <Play size={16} fill="currentColor" />
                Run full benchmark
              </button>
              <button className="btn quick" onClick={() => newRun(hard ? 'sprint' : 'quick')}>
                <Zap size={16} />
                {hard ? 'Sprint' : 'Quick run'} <span>· {hard ? sprint.length : quick.length} tests</span>
              </button>
            </div>
          </div>
        </section>
      )}
      <div className="suite-toolbar row between">
        <div className="row">
          <h2>
            {table ? (query ? 'Search results' : domain ? 'Suite tests' : 'All tests') : 'Benchmark suites'}
          </h2>
          <span className="count">{table ? tests.length : groups.length}</span>
        </div>
        <div className="row suite-controls">
          <SearchBox value={search} change={setSearch} placeholder="Search tests" />
          {table && (
            <div className="select-wrap difficulty">
              <SlidersHorizontal size={16} />
              {level || 'Difficulty'}
              <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)}>
                <option value="">All levels</option>
                {levels.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          )}
          {!domain && !query && (
            <div className="view-switch row">
              <button
                title="Suite grid"
                aria-label="Suite grid"
                aria-pressed={!list}
                onClick={() => {
                  setLevel('')
                  setList(false)
                }}
              >
                <LayoutGrid />
              </button>
              <button
                title="All tests"
                aria-label="All tests"
                aria-pressed={list}
                onClick={() => setList(true)}
              >
                <List />
              </button>
            </div>
          )}
        </div>
      </div>
      {!table ? (
        <div className="suites">
          {groups.map((id) => {
            const group = domains[id]
            return (
              <a className="suite-card" key={id} href={'/suites/' + id}>
                <div className="row between">
                  <Glyph domain={id} />
                  <ArrowUpRight className="corner" size={19} />
                </div>
                <h3>{group.name}</h3>
                <p>{group.description}</p>
                <div className="row suite-footer">
                  <span>
                    <Files />
                    {byDomain[id].length} tests
                  </span>
                  <i />
                  <span>
                    <Clock3 />
                    {duration(maxMinutes(byDomain[id]))} max
                  </span>
                </div>
              </a>
            )
          })}
        </div>
      ) : (
        <div className="test-list panel">
          {tests.length > 0 ? (
            <>
              <div className="test-row label-row">
                <span>Test</span>
                <span>Capability</span>
                <span>Difficulty</span>
                <span>Time limit</span>
              </div>
              {tests.map((t) => {
                const item = catalog[t]
                return (
                  <button className="test-row" key={t} onClick={() => newRun(t)}>
                    <b>{item.title}</b>
                    <span>
                      <i className="swatch" style={{ background: domains[item.category].color }} />
                      {domains[item.category].name}
                    </span>
                    <DifficultyLabel level={item.difficulty} />
                    <span>{item.minutes} min</span>
                    <ChevronRight size={16} />
                  </button>
                )
              })}
            </>
          ) : (
            <div className="empty">
              <SearchX />
              <h3>No matching tests</h3>
              <button
                className="btn"
                onClick={() => {
                  setLevel('')
                  setSearch('')
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
