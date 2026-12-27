import { Chess, type Color, type PieceSymbol } from 'chess.js'
import { numeric, letters, test, type Bank } from './spec.ts'
import type { Prompt } from '../../shared/catalog.ts'

// Composed positions. Exhaustive search checked uniqueness of the key and
// continuation against all defenses. Keep the expensive search out of live runs.
const mates: [string, number, string, number, string, string][] = [
  ['4qb2/8/8/4P3/2P3K1/2P5/6k1/8 b - - 0 1', 2, 'e8g6', 2, 'g4f4', 'f8h6'],
  ['4r1k1/8/R7/8/4p2Q/1K6/8/8 w - - 0 1', 2, 'a6g6', 2, 'g8f7', 'h4f6'],
  ['5B2/8/k7/2r5/8/1q6/P3K3/8 b - - 0 1', 2, 'c5c2', 3, 'e2d1', 'b3b1'],
  ['5Q2/1p6/p2K4/1r6/1R6/8/7k/8 w - - 0 1', 2, 'f8f2', 2, 'h2h1', 'b4h4'],
  ['1K6/4p3/b4Q2/1B6/8/p7/8/N3k3 w - - 0 1', 3, 'f6f1', 1, 'e1d2', 'f1d3'],
  ['8/4k3/7n/1R1q4/8/7K/8/7R b - - 0 1', 3, 'd5f3', 2, 'h3h2', 'h6g4'],
  ['1RK5/8/5n2/4q2k/8/8/1R3b2/8 b - - 0 1', 3, 'e5c5', 2, 'c8b7', 'c5a7'],
  ['7k/8/1r6/P4P2/5P2/8/5r2/4K3 b - - 0 1', 3, 'b6b2', 3, 'a5a6', 'f2h2'],
]
const games: [string, string][] = [
  [
    'rnbq1b1r/4pkpp/1ppp3n/p5P1/1P3p2/B7/P1PPPP1P/RN1QKBNR w KQ - 2 9',
    'a3c1 d6d5 e2e4 c8e6 e1e2 e6c8 f1g2 c8d7 f2f3 d8e8 d2d3 e8c8',
  ],
  [
    'rnbqkbrn/ppppp3/5p1p/6p1/4P3/1PNPB1P1/P1P2P1P/RN1QKB1R w KQq - 2 9',
    'f2f3 e7e5 g3g4 c7c5 e3g1 e8e7 h2h3 b7b5 c3b5 f6f5 b1c3 f5e4 c3e2 e7e6 e1d2 d7d6',
  ],
  [
    'rnq1k1nr/p1pp1pb1/b3p1p1/7p/1p2P1Q1/P2B3P/1PPP1PPR/RNB1K1N1 w kq - 2 9',
    'b2b3 e6e5 b1c3 g8e7 c3d5 e7f5 d5b4 d7d6 g1e2 b8c6 g2g3 c8b8 e2f4 a6c4 c1b2 f7f6 g4f5 h8h6 b2c3 c6d4',
  ],
  [
    'r1bq1b1r/p1pk2pp/2n2p1n/1p1pp1N1/2BP4/1PN1P3/P1P2PPP/R1BQ1K1R w - - 0 9',
    'c3b1 e5d4 d1g4 h6f5 h1g1 f8e7 b1c3 c6b8 g4d1 h8g8 h2h4 d7e8 d1g4 c7c5 c1b2 b8c6 a2a4 d4c3 a1b1 h7h6 b1e1 e7f8 e1a1 f5d6',
  ],
  [
    'r1bqkbnr/p1p1pp1p/3p2p1/1pn5/1P1P2P1/P1P4N/R2QPP1P/1NB1KB1R w Kkq - 1 9',
    'f1g2 h7h5 h3g5 c5b7 g4h5 d8d7 d2c2 f7f6 b1d2 e7e6 g5f3 c7c6 g2h3 a8b8 h3e6 b7a5 f3g1 f8e7 b4a5 d7b7 e6g8 b7b6 d2e4 b8a8 e1d2 c8h3 g1h3 b6d8',
  ],
  [
    'r1bqkbnr/p1ppp3/7p/n4pp1/1p3P1P/PQPP4/1P2P1P1/RNB1KBNR w KQkq - 0 9',
    'b3b4 a5b3 b1d2 f8g7 f4g5 h6g5 b4c5 g7h6 c5c6 b3a1 g2g4 a7a5 b2b4 f5g4 g1h3 g8f6 h4h5 h8g8 h1h2 a8a6 d2c4 e8f7 c4d2 g8f8 c1b2 f6g8 b2c1 d8e8 b4a5 a6a8 c6c7 a1b3',
  ],
  [
    'r2qkb1r/p1p1pppp/3p3n/1p6/1nB1P1P1/N1P4N/PP1P1P1P/R1BQK2b w Qkq - 0 9',
    'c4f7 e8f7 d1c2 h1f3 c2b3 b4d5 e1f1 a7a5 f1g1 h8g8 b3d5 f7g6 d5e5 f3h1 e5c5 d8e8 a3c4 h1f3 g4g5 f3h1 b2b4 b5c4 a2a4 h6f7 d2d4 a8c8 c5b5 h1e4 b5f5 g6h5 f5f4 d6d5 g1f1 h7h6 c1d2 e8d8',
  ],
  [
    'rnbqkb1r/3pp2p/2p2p1n/p5p1/Qp1N2P1/2PP3P/PP2PP2/R1B1KBNR w KQkq - 0 9',
    'e2e3 a8a7 d4c6 h6g4 g1e2 b4c3 a4e4 a7b7 c6d4 a5a4 h1h2 e8f7 e4b7 d8e8 h2g2 e7e6 f2f4 f7g8 b7f3 f8g7 b2c3 d7d5 h3h4 e8e7 g2f2 g5f4 a1b1 h7h6 c3c4 d5c4 e3e4 b8c6 f3g4 e7e8 b1a1 h6h5 e2c3 e8f8 d4b5 c6d8',
  ],
]
export const chess: Bank = {}
const notation =
  'Use coordinate notation (UCI), origin followed by destination, for example e2e4 or e7e8q for a promotion.'
for (const [i, [fen, depth, key, count, reply, next]] of mates.entries()) {
  const side = fen.split(' ')[1] === 'w' ? 'White' : 'Black'
  chess[2 * i + 1] = test(
    side +
      ' to move. Find the unique first move forcing checkmate in ' +
      depth +
      ' moves against best play. Count all legal replies after that move. Sort them alphabetically by lowercase UCI string, then give the first reply and your winning continuation against that reply. ' +
      notation,
    [
      letters(key.toUpperCase(), 'Winning first move'),
      numeric(count, 'Number of legal replies'),
      letters(reply.toUpperCase(), 'First reply in alphabetical order'),
      letters(next.toUpperCase(), 'Winning move after that reply'),
    ],
    { fen },
  )
}
for (const [i, [fen, line]] of games.entries()) {
  const game = new Chess(fen)
  const moves = line.split(' ')
  const squares = (color: Color, type: PieceSymbol) =>
    game
      .board()
      .flat()
      .filter((p) => p?.type === type && p.color === color)
      .map((p) => p!.square)
      .sort()
      .join(' ')
      .toUpperCase()
  const briefings: Prompt[] = [
    {
      fen,
      title: 'Starting position',
      fields: [],
      instruction:
        'Memorize this board. White moves first. The board will disappear and each page will show four half-moves. Track every piece and remember both kings at the marked checkpoint. ' +
        notation,
    },
  ]
  let kings = ''
  const checkpoint = Math.ceil(moves.length / 8) * 4
  for (let j = 0; j < moves.length; j += 4) {
    const block = moves.slice(j, j + 4)
    for (const move of block) game.move(move)
    if (j + 4 === checkpoint) kings = squares('w', 'k') + ' ' + squares('b', 'k')
    briefings.push({
      title: 'Half-moves ' + (j + 1) + '–' + (j + 4),
      fields: [],
      instruction:
        'Apply these moves in order.' +
        (j + 4 === checkpoint ? ' Checkpoint — remember both king positions after these moves.' : ''),
      table: [
        ['Ply', 'Side', 'Move'],
        ...block.map((m, k) => [String(j + k + 1), k % 2 ? 'Black' : 'White', m]),
      ],
    })
  }
  const legal = game.moves({ verbose: true })
  const captures = legal
    .filter((m) => m.captured)
    .map((m) => m.lan)
    .sort()
  const checks = legal
    .filter((m) => /[+#]/.test(m.san))
    .map((m) => m.lan)
    .sort()
  chess[2 * i + 2] = {
    briefings,
    ...test(
      'Reconstruct the final position. For the checkpoint only, give the white king square followed by the black king square. For every other field, list all matching squares or legal UCI moves in alphabetical order, separated by single spaces. It is White’s turn.',
      [
        letters(kings, 'Checkpoint kings, White then Black'),
        letters(squares('w', 'n'), 'Final white knight squares'),
        letters(squares('b', 'b'), 'Final black bishop squares'),
        letters(captures.join(' ').toUpperCase(), 'All legal White captures'),
        letters(checks.join(' ').toUpperCase(), 'All White moves that give check'),
        numeric(legal.length, 'Total legal White moves'),
      ],
    ),
  }
}
