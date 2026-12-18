// Tastenbilder als SVG (144x144). Reines Zeichnen, keine Abhängigkeit vom Stream Deck.
export type Kind = 'uuid' | 'password' | 'time' | 'dice' | 'coin'

export const ACCENT: Record<Kind, string> = { uuid: '#4da3ff', password: '#3ddc84', time: '#ffc247', dice: '#e0805c', coin: '#b48cff' }

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const frame = (inner: string, accent: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 144"><rect width="144" height="144" rx="20" fill="#161a22"/><rect x="0" y="0" width="144" height="8" rx="4" fill="${accent}"/>${inner}</svg>`
/** Schrift schrumpft, bis der Text in die Tastenbreite (128 von 144 px) passt – bewusst großzügig geschätzt. */
const fit = (t: string, size: number, mono: boolean) => Math.max(10, Math.min(size, Math.floor(128 / ((mono ? 0.62 : 0.72) * Math.max(1, t.length)))))
const label = (t: string, y: number, size: number, fill = '#fff', mono = false) =>
  `<text x="72" y="${y}" text-anchor="middle" font-family="${mono ? 'Consolas,Menlo,monospace' : 'Segoe UI,Helvetica,Arial,sans-serif'}" font-size="${fit(t, size, mono)}" font-weight="600" fill="${fill}">${esc(t)}</text>`

/** Kleine Symbole in der Mitte der Taste (um 72,60 zentriert). */
function glyph(kind: Kind, c: string): string {
  const s = `fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`
  switch (kind) {
    case 'uuid': return `<g ${s}><path d="M58 34 L52 82 M82 34 L76 82 M44 52 H92 M40 68 H88"/></g>`
    case 'password': return `<g transform="translate(0,-9)" ${s}><circle cx="52" cy="58" r="14"/><path d="M64 66 L100 90 M88 82 L82 92 M98 88 L92 98"/></g>`
    case 'time': return `<g ${s}><circle cx="72" cy="58" r="28"/><path d="M72 40 V58 L86 66"/></g>`
    case 'dice': return `<g ${s}><rect x="44" y="30" width="56" height="56" rx="12"/></g><g fill="${c}"><circle cx="58" cy="44" r="4.5"/><circle cx="86" cy="44" r="4.5"/><circle cx="72" cy="58" r="4.5"/><circle cx="58" cy="72" r="4.5"/><circle cx="86" cy="72" r="4.5"/></g>`
    case 'coin': return `<g ${s}><circle cx="72" cy="58" r="28"/><circle cx="72" cy="58" r="18" stroke-width="3" opacity=".6"/></g>`
  }
}

/** Ruhezustand: Symbol, Name und eine kurze Einstellung. */
export function idle(kind: Kind, title: string, sub: string): string {
  return frame(`${glyph(kind, ACCENT[kind])}${label(title, 112, 24)}${label(sub, 132, 15, '#9aa4b2')}`, ACCENT[kind])
}

/** Ergebnis: groß, bei Würfeln und Münze der eigentliche Zweck der Taste. */
export function result(kind: Kind, big: string, small: string): string {
  return frame(`${label(big, 86, 64, ACCENT[kind])}${label(small, 118, 16, '#9aa4b2')}`, ACCENT[kind])
}

/** Kurze Bestätigung nach dem Kopieren, mit Vorschau der ersten Zeichen. */
export function copied(kind: Kind, preview: string): string {
  const p = preview.length > 10 ? preview.slice(0, 9) + '…' : preview
  return frame(`<g fill="none" stroke="#3ddc84" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M46 62 L65 82 L100 42"/></g>${label('Copied', 108, 22)}${label(p, 130, 15, '#9aa4b2', true)}`, '#3ddc84')
}

export const failed = (kind: Kind) => frame(`${label('Could not', 70, 20, '#ff6b6b')}${label('copy', 96, 20, '#ff6b6b')}`, '#ff6b6b')
