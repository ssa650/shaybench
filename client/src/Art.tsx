import type { Classic as Task } from '../../shared/catalog.ts'

const ink = '#292520'
const white = '#fffdf5'

function Spark({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r / 8})`}
      stroke="none"
      fill={ink}
      d="M0-10Q.9-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z"
    />
  )
}
function Cube() {
  const colors = [
    ['#ffae60', '#fff6dd', '#ffb566', '#ffdec0', '#ffb467', '#ffb15c', '#ffb465', '#ffb561', '#fff2d7'],
    ['#ff793d', '#ff8039', '#ffdfae', '#fff2d8', '#ff7b35', '#ff8039', '#ff7a36', '#fff6dd', '#ff7834'],
    ['#ed4f1c', '#ffb057', '#eb4c18', '#ee4f1c', '#ef511d', '#ffdea5', '#ffae56', '#ed4e1a', '#ed4d18'],
  ]
  return (
    <>
      <ellipse cx="184" cy="150" rx="71" ry="8" fill="#e99970" opacity=".38" stroke="none" />
      {['matrix(1 .48 -1 .48 180 17)', 'matrix(1 .48 0 1.13 118.5 46.5)', 'matrix(1 -.48 0 1.13 180 76)'].map(
        (t, i) => (
          <g key={i} transform={t}>
            <rect width="61.5" height="61.5" fill={ink} rx="2.4" />
            {colors[i].map((color, n) => (
              <rect
                key={n}
                x={(n % 3) * 20.5}
                y={Math.floor(n / 3) * 20.5}
                width="20.5"
                height="20.5"
                rx="2.8"
                fill={color}
                strokeWidth="2.1"
              />
            ))}
          </g>
        ),
      )}
      <g strokeWidth="2.6" fill="none">
        <path d="M96 81Q84 41 134 26m-13-5 13 5-6 13M265 88Q273 127 222 143m13 5-13-5 6-13" />
      </g>
      <Spark x={259} y={45} r={8} />
      <Spark x={104} y={125} />
      <Spark x={271} y={32} r={3.5} />
    </>
  )
}

function Logic() {
  return (
    <>
      <ellipse cx="180" cy="149" rx="78" ry="8" fill="#8a6ada" opacity=".22" stroke="none" />
      <g transform="rotate(-10 178 86)">
        <rect x="119" y="29" width="112" height="116" fill="#9776eb" rx="8" />
        <rect x="119" y="23" width="112" height="116" fill={white} rx="8" />
        <path d="M129 41h92v92h-92z" transform="translate(0 -5)" strokeWidth="1.7" fill="#fffcf6" />
        <path d="M152 36v92m23-92v92m23-92v92m-69-69h92m-92 23h92m-92 23h92" strokeWidth="1.45" fill="none" />
        {[0, 6, 9, 15].map((i) => (
          <circle
            key={i}
            cx={140.5 + (i % 4) * 23}
            cy={47.5 + Math.floor(i / 4) * 23}
            r="6.7"
            stroke="#6545b2"
            fill="#c6acff"
            strokeWidth="2.4"
          />
        ))}
        {[1, 3, 4, 10, 12].map((i) => (
          <path
            key={i}
            transform={`translate(${140.5 + (i % 4) * 23} ${47.5 + Math.floor(i / 4) * 23})`}
            d="M-5-5 5 5M5-5-5 5"
            strokeWidth="2.7"
          />
        ))}
      </g>
      <g transform="translate(255 39) rotate(31)">
        <path d="M-9 9V1a4 4 0 0 1 4-4H5a4 4 0 0 1 4 4v8z" fill="#ff977a" />
        <path d="M-9 9h18v78L0 106l-9-19z" fill="#ab84fb" />
        <path d="M3 17v71h6V17" fill="#8153dc" strokeWidth="1.6" />
        <path d="M-9 9H9v8H-9z" fill="#f3ecff" />
        <path d="m-9 86 5 2 4-2 5 2 4-2-9 20z" fill="#ffdfb0" />
        <path d="M-3 100h6l-3 6Z" fill={ink} />
        <path d="M-5 22v57" stroke="#e3cfff" strokeWidth="2" />
      </g>
      <Spark x={92} y={105} r={8} />
      <Spark x={271} y={93} r={4} />
      <path d="m88 54 10 5m-2-17 8 10m6-15 1 11" strokeWidth="2.4" />
    </>
  )
}

function Pin({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="2" rx="11" ry="4.2" fill="#306653" opacity=".35" stroke="none" />
      <path d="M0 0C-3-4-19-23-19-34a19 19 0 1 1 38 0C19-23 3-4 0 0Z" fill={color} strokeWidth="2.4" />
      <circle cy="-34" r="7.7" fill={white} strokeWidth="2.2" />
    </g>
  )
}
function Route() {
  return (
    <>
      <path d="m83 130 66 12 57-9 54 13 20-8-66-37Z" stroke="none" fill="#83bb9b" opacity=".5" />
      <path d="m103 61 54-16 48 16 43-11 27 81-60 11-59-17-72 7Z" fill="#fffcdf" />
      <path d="m103 61 54-16-1 80-72 7Z" fill="#9be2b8" />
      <path d="m205 61 43-11 27 81-60 11Z" fill="#8edaaa" />
      <path
        d="m100 100 16-3 26 6 14-5 16-10-16-9-11 4-21-5-19 4M156 113l20-9 36 14 30-13 18 6M112 129l13-20 31 2M219 68l11 19 28-7"
        stroke="#51ac89"
        strokeWidth="1.4"
        fill="none"
      />
      <path
        d="m95 110 33 8 28-8 55-36 39-9m-67-10 1 65 30 11 34-10-6-20 17-6"
        fill="none"
        stroke={white}
        strokeWidth="5"
      />
      <path d="m157 45-1 80m49-64 10 81" fill="none" />
      <path
        d="M126 105C130 82 169 74 182 86S156 119 195 119Q239 113 225 80"
        strokeWidth="2.7"
        strokeDasharray="5 6"
        fill="none"
      />
      <Pin x={126} y={104} color="#2aba82" />
      <Pin x={225} y={78} color="#ff7041" />
      <Spark x={87} y={43} r={7.5} />
      <Spark x={266} y={63} r={5} />
      <path d="m248 30 8-10m0 17 11-5m-26-6 2-9" fill="none" strokeWidth="2.4" />
    </>
  )
}

function Tower() {
  return (
    <>
      <ellipse cx="185" cy="144" rx="103" ry="9" fill="#efbe4f" opacity=".38" stroke="none" />
      <path d="m69 126 13-15h192l16 15v10a4 4 0 0 1-4 4H73a4 4 0 0 1-4-4z" fill="#e99e47" />
      <path d="m69 126 13-15h192l16 15Z" fill="#ffefb1" />
      {[117, 180, 243].map((x) => (
        <g key={x}>
          <path d={`M${x - 5} 117V53a5 3 0 0 1 10 0v64a5 3 0 1 1-10 0Z`} fill="#fff6dc" />
          <ellipse cx={x} cy="53" rx="5" ry="2.5" fill="#f4c37b" />
        </g>
      ))}
      {(
        [
          [117, 103, 39, '#ff8850'],
          [117, 84, 32, '#ffb72e'],
          [243, 103, 32, '#ffb72e'],
          [117, 65, 25, '#ffda56'],
          [180, 27, 21, '#ff8252'],
        ] as const
      ).map(([x, y, r, c], i) => (
        <g key={i}>
          <path d={`M${x - r} ${y}v13a${r} 7 0 0 0 ${2 * r} 0V${y}z`} fill={c} />
          <ellipse cx={x} cy={y} rx={r} ry="7" fill={i % 4 === 0 ? '#ffb673' : '#ffe885'} />
          {i === 4 ? (
            <ellipse cx={x} cy={y} rx="5" ry="2" fill={ink} />
          ) : (
            <path d={`M${x - 5} ${y - 10}v10a5 3 0 0 0 10 0v-10`} strokeWidth="2" fill="#fff6dc" />
          )}
        </g>
      ))}
      <path d="M107 42q11-24 41-17m-5-6 5 6-7 5m70-3q23 2 26 12m-8-3 8 3 1-8" fill="none" />
      <Spark x={81} y={66} r={8} />
      <Spark x={265} y={84} r={6} />
    </>
  )
}

function Pattern() {
  return (
    <>
      <g transform="translate(182 86) rotate(-8)">
        {['#76baff', '#ffb052', '#fffdf4', '#fffbef', '#6db3ff', '#fffdf4'].map((color, i) => (
          <g key={i} transform={`translate(${((i % 3) - 1) * 62} ${i < 3 ? -31 : 29})`}>
            <rect x="-26" y="-22" width="51" height="51" rx="7" fill="#77a8e8" />
            <rect x="-26" y="-26" width="51" height="51" rx="7" fill="#fffdf5" />
            {i === 5 ? (
              <path d="M-8-7a8.5 8.5 0 1 1 13 7Q0 2 0 7m0 7v.2" fill="none" strokeWidth="4.5" />
            ) : i === 0 || i === 4 ? (
              <circle r="13.5" fill={color} />
            ) : i === 1 ? (
              <path d="M0-15 15 12h-30Z" fill={color} />
            ) : (
              <rect x="-11.5" y="-11.5" width="23" height="23" rx="3" fill="#94e0ce" />
            )}
          </g>
        ))}
      </g>
      <Spark x={70} y={76} r={7} />
      <Spark x={294} y={116} r={8} />
      <Spark x={82} y={56} r={4} />
    </>
  )
}
function Data() {
  return (
    <>
      <ellipse cx="176" cy="148" rx="89" ry="8" stroke="none" fill="#e198ae" opacity=".35" />
      <g transform="rotate(-10 160 86)">
        <rect x="106" y="28" width="114" height="113" rx="6" fill="#efa1ba" />
        <rect x="106" y="23" width="114" height="114" rx="6" fill={white} />
        <path d="M119 38h46m-46 8h22m29-8h4m-55 79h85m-85 9h61" fill="none" />
        {[20, 34, 48, 63].map((h, i) => (
          <rect
            key={i}
            x={123 + i * 20}
            y={108 - h}
            width="13"
            height={h}
            rx="1"
            fill={['#ffca5d', '#ff9189', '#f382ae', '#f382ae'][i]}
          />
        ))}
      </g>
      <g transform="translate(206 73) rotate(-39)">
        <path d="M-6 37H6v26H-6Z" fill="#ffa745" />
        <rect x="-10" width="20" y="52" height="49" rx="6" fill="#f1719b" />
        <path d="M-4 62v27" stroke="#ffcbda" />
        <circle r="43" fill="#fb9bb8" strokeWidth="2.6" />
        <circle r="35" fill="#fffcf4" fillOpacity=".52" />
        <path d="M-26 1q0-17 15-24m7-3 4-.5" strokeWidth="5" fill="none" stroke="white" />
      </g>
      <Spark x={272} y={57} r={8} />
      <Spark x={88} y={109} r={6} />
      <path d="M89 62 77 57m18-3-6-11" />
    </>
  )
}
function Lights() {
  return (
    <g transform="rotate(-9 180 85)">
      <rect x="121" y="27" width="119" height="122" rx="12" fill="#42a486" />
      <rect x="121" y="21" width="119" height="120" rx="12" fill="#86d6b3" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={131 + (i % 4) * 26}
          y={32 + Math.floor(i / 4) * 26}
          width="21"
          height="21"
          rx="5"
          fill={'1011010010101101'[i] === '1' ? '#ffe581' : '#fcffec'}
        />
      ))}
      <Spark x={95} y={80} r={8} />
      <Spark x={263} y={108} r={7} />
      <path d="M257 52l12-8m-17 0 6-14m3 32h14" />
    </g>
  )
}
function Schedule() {
  return (
    <g transform="rotate(-8 180 84)">
      <rect x="106" y="36" width="140" height="104" fill="#f6995f" rx="8" />
      <rect x="106" y="30" width="140" height="104" fill={white} rx="8" />
      <path d="M106 60V38q0-8 8-8h124q8 0 8 8v22Z" fill="#ff8e54" />
      {[126, 159, 192, 225].map((x) => (
        <rect key={x} x={x} y="21" width="7" height="22" rx="3.5" fill={white} />
      ))}
      {Array.from({ length: 15 }, (_, i) => (
        <rect
          key={i}
          x={120 + (i % 5) * 24}
          y={71 + Math.floor(i / 5) * 20}
          width="15"
          height="11"
          rx="2"
          fill={i % 4 ? '#ffe5cc' : '#ff9555'}
        />
      ))}
      <circle cx="231" cy="110" r="36" fill="#ffb448" />
      <circle cx="231" cy="110" r="29" fill={white} />
      <path d="M231 91v19l13 6" fill="none" strokeWidth="3.2" />
      <Spark x={88} y={83} r={7} />
      <Spark x={268} y={69} r={6} />
    </g>
  )
}
function Audit() {
  return (
    <>
      <g transform="rotate(10 183 80)">
        <path d="M128 22h110v118l-11-6-11 6-11-6-11 6-11-6-11 6-11-6-11 6-11-6-11 6Z" fill="#a48aea" />
      </g>
      <g transform="rotate(-9 180 80)">
        <path d="M114 22h110v118l-11-6-11 6-11-6-11 6-11-6-11 6-11-6-11 6-11-6-11 6Z" fill={white} />
        <path d="M127 40h37m-37 7h21m-21 61h82" strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} transform={`translate(127 ${62 + i * 11})`} d="M0 0h44m14 0h24" />
        ))}
        <circle cx="218" cy="107" r="34" fill="#bfabff" />
        <path d="m202 107 11 11 22-23" strokeWidth="5" fill="none" />
      </g>
      <Spark x={90} y={89} r={8} />
      <Spark x={266} y={68} r={6} />
    </>
  )
}
const drawings = {
  cube: Cube,
  logic: Logic,
  route: Route,
  tower: Tower,
  pattern: Pattern,
  data: Data,
  lights: Lights,
  schedule: Schedule,
  audit: Audit,
}
export function Art({ task }: { task: Task }) {
  const Drawing = drawings[task]
  return (
    <div className={`art art-${task}`} aria-hidden="true">
      <svg viewBox="0 0 360 168" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <Drawing />
      </svg>
    </div>
  )
}
