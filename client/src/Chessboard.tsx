const pieces = {
  k: [
    'King',
    'M22 3v9M18 7h8 M20 24C11 14 22 8 22 8S33 14 24 24 M12 31C-1 21 7 11 17 19L22 25 27 19C37 11 45 21 32 31L34 37Q22 41 10 37Z M12 31Q22 28 32 31 M11 34Q22 31 33 34',
  ],
  q: [
    'Queen',
    'M12 31L5 13 15 22 13 9 20 21 22 6 24 21 31 9 29 22 39 13 32 31 34 37Q22 41 10 37Z M12 31Q22 28 32 31 M11 34Q22 31 33 34 M12 27Q22 24 32 27',
  ],
  r: [
    'Rook',
    'M9 6H15V11H19V6H25V11H29V6H35V15L31 19V30L35 34V38H9V34L13 30V19L9 15Z M9 15H35M13 19H31M13 30H31M9 34H35',
  ],
  b: [
    'Bishop',
    'M11 28C3 20 19 11 22 7 25 11 41 20 33 28L30 31 36 35V38H8V35L14 31Z M14 31H30 M10 27H34 M22 15V23M18 19H26',
  ],
  n: [
    'Knight',
    'M10 34C11 26 23 23 22 16L12 25 5 22 6 18 14 9 14 4 21 8Q36 9 34 34L37 38H7Z M10 34H34 M17 13H18 M22 9Q33 16 29 34 M7 19H9',
  ],
  p: ['Pawn', 'M7 38Q7 31 16 27C10 23 14 17 17 16A7 7 0 1 1 27 16C30 17 34 23 28 27Q37 31 37 38Z'],
}
export function Chessboard({ fen }: { fen: string }) {
  const [layout, turn, castling, target] = fen.split(' ')
  const cells = [...layout.replaceAll('/', '').replace(/[1-8]/g, (n) => '.'.repeat(+n))]
  return (
    <div className="chess-diagram">
      <div className="chess-grid" role="group" aria-label="Chess position viewed from White">
        {cells.map((v, i) => {
          const file = 'abcdefgh'[i % 8],
            rank = 8 - Math.floor(i / 8)
          const type = v.toLowerCase() as keyof typeof pieces
          const white = v !== type
          const sq = file + rank
          const label = sq + ' ' + (v === '.' ? 'empty' : (white ? 'white ' : 'black ') + pieces[type][0])
          return (
            <div
              role="img"
              aria-label={label}
              title={label}
              key={sq}
              className={((i % 8) + rank) % 2 ? 'dark-square' : ''}
            >
              {i % 8 === 0 && <small>{rank}</small>}
              {rank === 1 && <small className="file">{file}</small>}
              {v !== '.' && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 44 44"
                  stroke="#182334"
                  fill={white ? '#fffdf7' : '#20293b'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={pieces[type][1]} />
                  {type === 'q' &&
                    [
                      [5, 13],
                      [13, 9],
                      [22, 6],
                      [31, 9],
                      [39, 13],
                    ].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" />)}
                  {type === 'b' && <circle cx={22} cy={6} r="3" />}
                  {!white && (
                    <path
                      stroke="#a8b6cb"
                      strokeWidth="1.5"
                      d={
                        {
                          k: 'M13 31Q22 28 31 31',
                          q: 'M13 31Q22 28 31 31',
                          r: 'M13 16H31 M14 31H30',
                          b: 'M22 16V23 M19 19H25 M13 28H31',
                          n: 'M16 13H17 M23 11Q32 18 29 32',
                          p: '',
                        }[type]
                      }
                    />
                  )}
                </svg>
              )}
            </div>
          )
        })}
      </div>
      <div className="position-note">
        <b>{turn === 'w' ? 'White' : 'Black'} to move</b>
        <span>
          Castling rights {castling === '-' ? 'none' : castling}
          {target !== '-' ? ' · En passant ' + target : ''}
        </span>
      </div>
      <details>
        <summary>Position in FEN</summary>
        <code>{fen}</code>
      </details>
    </div>
  )
}
