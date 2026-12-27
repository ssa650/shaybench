import { memo } from 'react'
import { domains, type Domain } from '../../shared/catalog.ts'

const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const round = (x: number) => Math.round(x * 10) / 10
function curve(pts: number[][]) {
  return 'M' + pts.map((p) => p.map(round).join(',')).join(' ')
}

// A projected wire surface, clipped to the index banner. Draw back to front
// to hide the mesh behind each ridge.
export const Landscape = memo(function Landscape() {
  const point = (i: number, j: number) => {
    const u = i / 85,
      v = j / 44
    const bump = (x: number, y: number, w: number, h: number) =>
      Math.exp(-(((u - x) / w) ** 2 + ((v - y) / h) ** 2))
    const height =
      138 * bump(0.63, 0.44, 0.132, 0.32) +
      84 * bump(0.35, 0.68, 0.15, 0.34) +
      100 * bump(0.92, 0.75, 0.16, 0.29) +
      43 * bump(0.88, 0.12, 0.17, 0.45) +
      12 * Math.sin(12 * u + v * 6) +
      9 * Math.sin(20 * u - v * 4)
    return [u * 810 - v * 174 - 14, 150 + v * 164 - height + u * 5]
  }
  return (
    <svg className="landscape" preserveAspectRatio="xMidYMid slice" viewBox="0 0 660 264" aria-hidden="true">
      <defs>
        <linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ffd59e" />
          <stop offset=".26" stopColor="#ff883f" />
          <stop offset=".7" stopColor="#fa5322" />
          <stop offset="1" stopColor="#742811" />
        </linearGradient>
        <radialGradient id="fire">
          <stop stopColor="#fc6728" stopOpacity=".36" />
          <stop offset="1" stopColor="#f96428" stopOpacity="0" />
        </radialGradient>
        <pattern id="chartPaper" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M0 44V0H44" stroke="#d1d9ef" opacity=".13" fill="none" />
          <circle r="1.2" fill="#ececec" opacity=".33" />
        </pattern>
      </defs>
      <path d="M0 0H660V264H0Z" fill="url(#chartPaper)" />
      <ellipse cx="408" cy="124" rx="198" ry="114" fill="url(#fire)" opacity=".42" />
      {range(44).map((j) => {
        const a = range(86).map((i) => point(i, j))
        const b = range(86).map((i) => point(i, j + 1))
        const wires = a.map((p, i) => curve([p, b[i]])).join('')
        return (
          <g key={j}>
            <path fill="#151618" d={curve([...a, ...[...b].reverse()]) + 'Z'} />
            <path
              d={curve(a) + wires}
              stroke="url(#ribbon)"
              strokeWidth=".83"
              opacity={0.36 + 0.55 * Math.sin(((j + 3) / 50) * Math.PI)}
              fill="none"
            />
          </g>
        )
      })}
      <ellipse cx="421" cy="101" rx="145" ry="72" fill="url(#fire)" opacity=".85" />
      <ellipse cx="166" cy="180" rx="132" ry="69" fill="url(#fire)" opacity=".55" />
      {[
        [30, 26, 0],
        [52, 17, 0],
        [73, 30, 0],
        [44, 28, 0],
      ].map(([i, j]) => {
        const [x, y] = point(i, j)
        return (
          <g key={i}>
            <path d={`M${x} ${y}V0`} stroke="#ff995d" opacity=".55" strokeDasharray="2 4" />
            <circle cx={x} cy={y} r="9" fill="#ff7733" opacity=".22" />
            <circle cx={x} cy={y} r="3.6" stroke="#ff913c" strokeWidth="1.5" fill="#fff9de" />
          </g>
        )
      })}
    </svg>
  )
})

function Figure({ domain }: { domain: Domain }) {
  switch (domain) {
    case 'memory':
      return (
        <>
          {range(10).map((i) => (
            <ellipse
              key={i}
              cx={17 + i * 2.9}
              cy={24 + i * 1.4}
              rx="12"
              ry="20"
              transform={`rotate(24 ${17 + i * 2.9} ${24 + i * 1.4})`}
            />
          ))}
        </>
      )
    case 'chess':
      return (
        <>
          <path
            d="M10 54h41v-5l-4-3H14l-4 3ZM16 46C15 35 34 30 30 20L17 31 8 28 9 23 20 9 20 3 29 8Q51 10 46 46Z"
            strokeWidth="1.9"
          />
          <circle cx="21" cy="16" r="1.4" fill="currentColor" />
          {range(5).map((i) => (
            <path key={i} d={`M${26 + i} 10 Q${45 + i * 2} 21 ${21 + i * 5} 46`} />
          ))}
          <path d="M11 50h39M11 25h2" />
        </>
      )
    case 'quantitative':
      return (
        <>
          {range(11).map((i) => (
            <path
              key={i}
              d={`M5 ${7 + i * 2.2} C24 ${7 + i * 2.2} 36 ${53 - i * 2.2} 55 ${53 - i * 2.2} M5 ${53 - i * 2.2} C24 ${53 - i * 2.2} 36 ${7 + i * 2.2} 55 ${7 + i * 2.2}`}
            />
          ))}
        </>
      )
    case 'optimization':
      return (
        <>
          {range(8).map((i) => (
            <path
              key={i}
              d={`M8 45 Q${3 + i * 5} ${10 + i * 6} 24 20 T52 12 M8 45 Q${35 + i * 4} ${57 - i * 4} 41 38 T52 12`}
            />
          ))}
          {[
            [8, 45],
            [24, 20],
            [41, 38],
            [52, 12],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" fill="var(--surface)" strokeWidth="2" />
          ))}
        </>
      )
    case 'reasoning':
      return (
        <>
          {range(14).map((i) => (
            <ellipse key={i} cx="30" cy="30" rx="27" ry="12" transform={`rotate(${(i * 180) / 14} 30 30)`} />
          ))}
        </>
      )
    case 'math':
      return (
        <>
          {range(12).map((i) => (
            <ellipse
              key={i}
              cx="30"
              cy={9 + i * 3.8}
              rx={8 + (i - 5.5) ** 2 * 0.5}
              ry={3 + (i - 5.5) ** 2 * 0.12}
            />
          ))}
          <path d="M7 9Q38 30 7 51M53 9Q22 30 53 51" />
        </>
      )
    case 'coding':
      return (
        <>
          {range(5).map((i) => (
            <path
              key={i}
              transform={`translate(${i * 2.3} 0)`}
              d="M16 14 2 30l14 16M35 14 49 30 35 46M21 50 31 10"
            />
          ))}
        </>
      )
    case 'analysis':
      return (
        <>
          {[20, 34, 47].map((h, i) => (
            <g key={i} transform={`translate(${4 + i * 18} ${54 - h})`}>
              <path d={`M0 4 7 0l8 4v${h - 4}l-7 4-8-4ZM0 4l8 4 7-4M8 8v${h - 4}`} />
              {range(Math.floor((h - 5) / 3)).map((j) => (
                <path key={j} d={`M8 ${11 + j * 3}l7-4`} />
              ))}
            </g>
          ))}
        </>
      )
    case 'planning':
      return (
        <>
          {range(10).map((i) => (
            <path
              key={i}
              d={`M6 47C${8 + i * 4} ${4 + i * 3},${13 + i * 4} ${4 + i * 4},51 12M6 47C${i * 4 + 5} ${58 - i * 3} ${41 + i} ${54 - i * 2} 51 12`}
            />
          ))}
          {[
            [6, 47],
            [51, 12],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" fill="var(--surface)" strokeWidth="2.5" />
          ))}
        </>
      )
    case 'spatial':
      return (
        <>
          {range(6).map((i) => (
            <path
              key={i}
              d={`M${5 + i * 5} ${16 - i * 2.5}l25 12.5v27.5M${30 - i * 5} ${3.5 + i * 2.5}l25 12.5v27.5M${5 + i * 5} ${16 + i * 2.5}v27.5M${30 + i * 5} ${3.5 + i * 2.5}l-25 12.5M5 ${16 + i * 5.5}l25 12.5L55 ${16 + i * 5.5}`}
            />
          ))}
        </>
      )
    case 'instructions':
      return (
        <>
          {range(5).map((i) => (
            <path key={i} d={`M4 ${16 + i * 7}l25-12 26 12-25 12Z`} fill="var(--surface)" />
          ))}
          {range(5).map((i) => (
            <path key={i} d={`M${8 + i * 4} ${14 + i * 2}l21-10`} />
          ))}
        </>
      )
    case 'browser':
      return (
        <>
          {range(6).map((i) => (
            <rect
              key={i}
              x={3 + i * 2.5}
              y={6 + i * 2.6}
              width="40"
              height="34"
              rx="3"
              fill="var(--surface)"
            />
          ))}
          <path d="M16 28h39m-35-4h1m3 0h1m3 0h1M34 36l4 15 3-6 7-2Z" strokeWidth="1.8" />
        </>
      )
  }
}

export function Glyph({ domain, size = 54 }: { domain: Domain; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      aria-hidden="true"
      fill="none"
      stroke={domains[domain].color}
      strokeWidth="1.35"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <Figure domain={domain} />
    </svg>
  )
}
