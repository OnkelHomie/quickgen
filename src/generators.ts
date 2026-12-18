// Reine Funktionen, kryptografisch sicher (node:crypto), ohne Netzwerk. Alle Ausgaben sind reines ASCII.
import { randomBytes, randomInt, randomUUID } from 'node:crypto'

export type UuidKind = 'v4' | 'v7' | 'ulid' | 'nanoid'
export type TimeKind = 'unix' | 'unix-ms' | 'iso' | 'date' | 'time'

export function uuid(kind: UuidKind = 'v4', now = Date.now()): string {
  if (kind === 'v7') return uuidV7(now)
  if (kind === 'ulid') return ulid(now)
  if (kind === 'nanoid') return nanoid()
  return randomUUID()
}

/** UUID v7 (RFC 9562): 48 Bit Millisekunden, danach Zufall. */
export function uuidV7(now = Date.now()): string {
  const b = randomBytes(16)
  let t = BigInt(now)
  for (let i = 5; i >= 0; i--) { b[i] = Number(t & 0xffn); t >>= 8n }
  b[6] = (b[6] & 0x0f) | 0x70
  b[8] = (b[8] & 0x3f) | 0x80
  const h = b.toString('hex')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
/** ULID: 10 Zeichen Zeit + 16 Zeichen Zufall (Crockford Base32). */
export function ulid(now = Date.now()): string {
  let t = now, time = ''
  for (let i = 0; i < 10; i++) { time = CROCKFORD[t % 32] + time; t = Math.floor(t / 32) }
  let rnd = ''
  for (let i = 0; i < 16; i++) rnd += CROCKFORD[randomInt(32)]
  return time + rnd
}

const URL_SAFE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-'
/** 21 Zeichen, 64er-Alphabet: 256 teilt durch 64, also ohne Verzerrung. */
export function nanoid(size = 21): string {
  const b = randomBytes(size)
  let s = ''
  for (let i = 0; i < size; i++) s += URL_SAFE[b[i] & 63]
  return s
}

export interface PasswordOptions { length?: number; symbols?: boolean; ambiguous?: boolean }
const LOWER = 'abcdefghijkmnopqrstuvwxyz', UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ', DIGIT = '23456789', SYMBOL = '!@#$%^&*-_=+?'
const AMBIG = { lower: 'l', upper: 'IO', digit: '01' }

export function clampLength(n: unknown, min: number, max: number, fallback: number): number {
  const v = Math.trunc(Number(n))
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback
}

/** Enthält aus jeder gewählten Klasse mindestens ein Zeichen; Reihenfolge per Fisher-Yates gemischt. */
export function password({ length = 20, symbols = true, ambiguous = false }: PasswordOptions = {}): string {
  const n = clampLength(length, 8, 64, 20)
  const extra = [AMBIG.lower, AMBIG.upper, AMBIG.digit, '']
  const pools = [LOWER, UPPER, DIGIT, ...(symbols ? [SYMBOL] : [])].map((p, i) => (ambiguous ? p + extra[i] : p))
  const all = pools.join('')
  const out: string[] = pools.map(p => p[randomInt(p.length)])
  while (out.length < n) out.push(all[randomInt(all.length)])
  for (let i = out.length - 1; i > 0; i--) { const j = randomInt(i + 1); [out[i], out[j]] = [out[j], out[i]] }
  return out.join('')
}

const p2 = (n: number) => String(n).padStart(2, '0')
export function timestamp(kind: TimeKind = 'unix', d = new Date()): string {
  if (kind === 'unix-ms') return String(d.getTime())
  if (kind === 'iso') return d.toISOString()
  if (kind === 'date') return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
  if (kind === 'time') return `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`
  return String(Math.floor(d.getTime() / 1000))
}

export const DICE = [4, 6, 8, 10, 12, 20, 100] as const
export function roll(sides = 6, count = 1): { rolls: number[]; total: number } {
  const s = clampLength(sides, 2, 1000, 6), c = clampLength(count, 1, 10, 1)
  const rolls = Array.from({ length: c }, () => randomInt(1, s + 1))
  return { rolls, total: rolls.reduce((a, b) => a + b, 0) }
}

export function coin(): 'Heads' | 'Tails' { return randomInt(2) === 0 ? 'Heads' : 'Tails' }
