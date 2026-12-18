import test from 'node:test'
import assert from 'node:assert/strict'
import * as g from '../dist/generators.mjs'

test('UUID v4 und v7 haben das richtige Format', () => {
  assert.match(g.uuid('v4'), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.match(g.uuid('v7'), /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
})
test('UUID v7 trägt die Zeit und sortiert nach Zeit', () => {
  const a = g.uuidV7(1_700_000_000_000), b = g.uuidV7(1_700_000_001_000)
  assert.equal(a.replace(/-/g, '').slice(0, 12), (1_700_000_000_000).toString(16).padStart(12, '0'))
  assert.ok(a < b)
})
test('ULID: 26 Zeichen, Zeit vorn, sortierbar', () => {
  const a = g.ulid(1_700_000_000_000), b = g.ulid(1_700_000_000_001)
  assert.match(a, /^[0-9A-HJKMNP-TV-Z]{26}$/)
  assert.ok(a.slice(0, 10) < b.slice(0, 10))
  assert.equal(g.ulid(0).slice(0, 10), '0000000000')
})
test('NanoID: 21 Zeichen, URL-sicher', () => {
  for (let i = 0; i < 50; i++) assert.match(g.nanoid(), /^[A-Za-z0-9_-]{21}$/)
})
test('Passwort: Länge, Klassen, Grenzen', () => {
  for (let i = 0; i < 200; i++) {
    const p = g.password({ length: 20, symbols: true })
    assert.equal(p.length, 20)
    assert.match(p, /[a-z]/); assert.match(p, /[A-Z]/); assert.match(p, /[0-9]/); assert.match(p, /[!@#$%^&*\-_=+?]/)
  }
  assert.doesNotMatch(g.password({ length: 64, symbols: false }), /[^A-Za-z0-9]/)
  assert.equal(g.password({ length: 3 }).length, 8)
  assert.equal(g.password({ length: 999 }).length, 64)
  assert.equal(g.password({ length: NaN }).length, 20)
})
test('Passwort ohne Verwechslungszeichen, wenn gewünscht', () => {
  for (let i = 0; i < 300; i++) assert.doesNotMatch(g.password({ length: 40, symbols: false }), /[lIO01]/)
})
test('Passwort ist nicht konstant', () => {
  assert.notEqual(g.password(), g.password())
})
test('Zeitstempel', () => {
  const d = new Date('2026-01-02T03:04:05.678Z')
  assert.equal(g.timestamp('unix', d), String(Math.floor(d.getTime() / 1000)))
  assert.equal(g.timestamp('unix-ms', d), String(d.getTime()))
  assert.equal(g.timestamp('iso', d), '2026-01-02T03:04:05.678Z')
  assert.match(g.timestamp('date', d), /^\d{4}-\d{2}-\d{2}$/)
  assert.match(g.timestamp('time', d), /^\d{2}:\d{2}:\d{2}$/)
})
test('Würfel: Bereich, Anzahl, Summe', () => {
  for (let i = 0; i < 500; i++) {
    const r = g.roll(20, 3)
    assert.equal(r.rolls.length, 3)
    assert.ok(r.rolls.every(x => x >= 1 && x <= 20))
    assert.equal(r.total, r.rolls.reduce((a, b) => a + b, 0))
  }
  assert.deepEqual(g.roll(1, 0).rolls.length, 1)
  assert.equal(g.roll(6, 99).rolls.length, 10)
})
test('Würfel: alle Seiten kommen vor', () => {
  const seen = new Set(); for (let i = 0; i < 400; i++) seen.add(g.roll(6).total)
  assert.equal(seen.size, 6)
})
test('Münze: beide Seiten', () => {
  const s = new Set(); for (let i = 0; i < 100; i++) s.add(g.coin())
  assert.deepEqual([...s].sort(), ['Heads', 'Tails'])
})
test('Passwort mit Verwechslungszeichen und Sonderzeichen enthält nur erlaubte Zeichen', () => {
  for (let i = 0; i < 300; i++) assert.match(g.password({ length: 64, symbols: true, ambiguous: true }), /^[A-Za-z0-9!@#$%^&*\-_=+?]{64}$/)
  const seen = new Set(); for (let i = 0; i < 200; i++) for (const c of g.password({ length: 64, symbols: false, ambiguous: true })) seen.add(c)
  for (const c of 'lIO01') assert.ok(seen.has(c), c)
})
