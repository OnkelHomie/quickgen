// Erzeugt alle Symbole: Plugin-Icon (PNG), Kategorie-Icon, Aktions-Icons (weiß, 20x20) und Standard-Tastenbilder.
import { Resvg } from '@resvg/resvg-js'; import fs from 'node:fs'
import { idle, ACCENT } from './dist/faces.mjs'
const P = 'com.onkelhomie.quickgen.sdPlugin/imgs'; fs.mkdirSync(P, { recursive: true })
const line = (inner, w = 20) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`
const icons = {
  uuid: line('<path d="M8 3 L6.5 17 M13.5 3 L12 17 M3 7.5 H17 M3 12.5 H16"/>'),
  password: line('<circle cx="6.5" cy="10" r="3.5"/><path d="M10 10 H17 M14.5 10 V13 M17 10 V12.5"/>'),
  time: line('<circle cx="10" cy="10" r="7"/><path d="M10 6 V10 L13 12"/>'),
  dice: line('<rect x="3" y="3" width="14" height="14" rx="3"/><circle cx="7" cy="7" r=".6"/><circle cx="13" cy="7" r=".6"/><circle cx="10" cy="10" r=".6"/><circle cx="7" cy="13" r=".6"/><circle cx="13" cy="13" r=".6"/>'),
  coin: line('<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="4" opacity=".6"/>'),
  category: line('<path d="M10 2 L11.8 7 L17 7.5 L13 11 L14.3 16.5 L10 13.6 L5.7 16.5 L7 11 L3 7.5 L8.2 7 Z"/>'),
}
for (const [n, s] of Object.entries(icons)) fs.writeFileSync(`${P}/${n}.svg`, s)
const titles = { uuid: ['UUID', 'v4'], password: ['Password', '20 chars'], time: ['Now', 'Unix (s)'], dice: ['1d6', 'roll'], coin: ['Coin', 'flip'] }
for (const [k, [t, s]] of Object.entries(titles)) fs.writeFileSync(`${P}/key-${k}.svg`, idle(k, t, s))
const plugin = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="48" fill="#161a22"/><rect x="40" y="40" width="80" height="80" rx="18" fill="${ACCENT.uuid}"/><rect x="136" y="40" width="80" height="80" rx="18" fill="${ACCENT.password}"/><rect x="40" y="136" width="80" height="80" rx="18" fill="${ACCENT.time}"/><rect x="136" y="136" width="80" height="80" rx="18" fill="${ACCENT.dice}"/><circle cx="176" cy="176" r="9" fill="#161a22"/></svg>`
fs.writeFileSync('assets-icon.svg', plugin)
for (const [n, w] of [['plugin', 256], ['plugin@2x', 512]]) fs.writeFileSync(`${P}/${n}.png`, new Resvg(plugin, { fitTo: { mode: 'width', value: w } }).render().asPng())
console.log('Symbole fertig:', fs.readdirSync(P).length, 'Dateien')
