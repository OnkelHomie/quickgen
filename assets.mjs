// Marketplace-Bilder: Icon 288x288, Vorschaubild und Galerie je 1920x960 (PNG, statisch).
import { Resvg } from '@resvg/resvg-js'; import fs from 'node:fs'
import * as f from './dist/faces.mjs'
const OUT = 'marketplace'; const FONT = 'DejaVu Sans,Segoe UI,Helvetica,Arial,sans-serif'
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
const key = (svg, x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})">${inner(svg)}</g>`
const t = (txt, x, y, size, fill = '#fff', w = 700, anchor = 'start') => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${anchor}">${txt}</text>`
const bg = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a1f2b"/><stop offset="1" stop-color="#0b0d12"/></linearGradient></defs><rect width="1920" height="960" fill="url(#g)"/>`
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="960" viewBox="0 0 1920 960">${bg}${body}</svg>`
const deck = (tiles, x, y, size = 200, gap = 28, cols = 5) => tiles.map((s, i) => key(s, x + (i % cols) * (size + gap), y + Math.floor(i / cols) * (size + gap), size / 144)).join('')
const panel = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="#10131a" stroke="#262c3a" stroke-width="3"/>`
const idle = [f.idle('uuid', 'UUID', 'v4'), f.idle('password', 'Password', '20 chars'), f.idle('time', 'Now', 'ISO 8601'), f.idle('dice', '2d20', 'roll'), f.idle('coin', 'Coin', 'flip')]
const shots = {
  thumbnail: wrap(`${t('Quickgen', 130, 340, 150)}${t('One press.', 134, 450, 60, '#9aa4b2', 500)}${t('One fresh value', 134, 520, 60, '#9aa4b2', 500)}${t('in your clipboard.', 134, 590, 60, '#9aa4b2', 500)}${panel(960, 245, 860, 470)}${deck([idle[0], idle[1], idle[2], idle[3], idle[4], f.copied('uuid', '550e8400-e29b-41d4'), f.result('dice', '27', '14 + 13'), f.result('coin', 'Heads', 'copied')], 995, 285, 180, 30, 4)}`),
  'gallery-1-overview': wrap(`${t('Five generators, one key each', 960, 150, 76, '#fff', 700, 'middle')}${t('UUIDs, passwords, timestamps, dice and a coin flip', 960, 225, 40, '#9aa4b2', 500, 'middle')}${panel(110, 300, 1700, 480)}${deck(idle, 230, 400, 260, 40)}${t('Everything is created on your computer and copied to the clipboard', 960, 870, 38, '#9aa4b2', 500, 'middle')}`),
  'gallery-2-copied': wrap(`${t('You see it worked', 960, 150, 76, '#fff', 700, 'middle')}${t('Each key confirms the copy and shows a short preview', 960, 225, 40, '#9aa4b2', 500, 'middle')}${panel(110, 300, 1700, 480)}${deck([f.copied('uuid', '0194f3a2-7c1e'), f.copied('password', 'Xk9#mQ2vLp4TnR8w'), f.copied('time', '1766025600'), f.result('dice', '27', '14 + 13'), f.result('coin', 'Heads', 'copied')], 230, 400, 260, 40)}${t('Dice and coin keep the result on the key for a few seconds', 960, 870, 38, '#9aa4b2', 500, 'middle')}`),
  'gallery-3-formats': wrap(`${t('Choose what you need', 960, 150, 76, '#fff', 700, 'middle')}${t('UUID v4 · UUID v7 · ULID · NanoID · Unix time · ISO 8601 · d4 to d100', 960, 225, 40, '#9aa4b2', 500, 'middle')}${panel(110, 300, 1700, 480)}${deck([f.idle('uuid', 'UUID', 'v7'), f.idle('uuid', 'ULID', 'unique ID'), f.idle('uuid', 'NanoID', 'unique ID'), f.idle('time', 'Now', 'Unix (ms)'), f.idle('dice', '1d100', 'roll')], 230, 400, 260, 40)}${t('Settings sit in the key properties: length, symbols, format and dice', 960, 870, 38, '#9aa4b2', 500, 'middle')}`),
  'gallery-4-private': wrap(`${t('Offline and private', 960, 150, 76, '#fff', 700, 'middle')}${t('No account, no network access, no tracking', 960, 225, 40, '#9aa4b2', 500, 'middle')}${panel(240, 300, 1440, 480)}${key(f.idle('password', 'Password', '24 chars'), 320, 380, 2.4)}${t('Cryptographically secure', 740, 450, 50)}${t('random numbers', 740, 515, 50)}${t('from your system.', 740, 580, 50)}${t('Nothing is sent anywhere.', 740, 665, 40, '#9aa4b2', 500)}${t('Generated values are never stored.', 740, 720, 40, '#9aa4b2', 500)}`),
}
for (const [n, s] of Object.entries(shots)) fs.writeFileSync(`${OUT}/${n}.png`, new Resvg(s, { font: { loadSystemFonts: true } }).render().asPng())
const icon = fs.readFileSync('assets-icon.svg', 'utf8')
fs.writeFileSync(`${OUT}/icon-288.png`, new Resvg(icon, { fitTo: { mode: 'width', value: 288 } }).render().asPng())
console.log(fs.readdirSync(OUT).join(', '))
