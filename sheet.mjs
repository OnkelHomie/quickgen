import { Resvg } from '@resvg/resvg-js'; import fs from 'node:fs'
import * as f from './dist/faces.mjs'
const tiles = [
  f.idle('uuid', 'UUID', 'v4'), f.idle('password', 'Password', '20 chars'), f.idle('time', 'Now', 'ISO 8601'), f.idle('dice', '2d20', 'roll'), f.idle('coin', 'Coin', 'flip'),
  f.copied('uuid', '550e8400-e29b-41d4'), f.copied('password', 'Xk9#mQ2vLp4TnR8w'), f.copied('time', '1766025600'), f.result('dice', '27', '14 + 13'), f.result('coin', 'Heads', 'copied'),
  f.result('dice', '100', 'd100'), f.idle('uuid', 'ULID', 'unique ID'), f.idle('uuid', 'NanoID', 'unique ID'), f.idle('time', 'Now', 'Unix (ms)'), f.failed('uuid'),
]
const S = 144, G = 16, cols = 5, rows = 3
const inner = tiles.map((t, i) => `<g transform="translate(${G + (i % cols) * (S + G)},${G + Math.floor(i / cols) * (S + G)})">${t.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`).join('')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${G + cols * (S + G)}" height="${G + rows * (S + G)}"><rect width="100%" height="100%" fill="#0b0d12"/>${inner}</svg>`
fs.writeFileSync('/tmp/claude-1000/s/722562167818/scratchpad/qg-sheet.png', new Resvg(svg, { font: { loadSystemFonts: true } }).render().asPng())
