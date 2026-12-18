import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { copy } from '../dist/clipboard.mjs'

// Stellvertreter für `clip` bzw. `pbcopy`: schreibt, was auf stdin ankommt, in eine Datei.
function stub(name) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qg-'))
  const out = path.join(dir, 'out.txt')
  fs.writeFileSync(path.join(dir, name), `#!/bin/sh\ncat > "${out}"\n`, { mode: 0o755 })
  return { dir, out }
}

test('Windows: schreibt den Wert unverändert an clip', async () => {
  const s = stub('clip'); const old = process.env.PATH; process.env.PATH = s.dir + path.delimiter + old
  try { await copy('Abc-123_!@#$%^&*=+?', 'win32'); assert.equal(fs.readFileSync(s.out, 'utf8'), 'Abc-123_!@#$%^&*=+?') } finally { process.env.PATH = old }
})
test('macOS: schreibt den Wert unverändert an pbcopy', async () => {
  const s = stub('pbcopy'); const old = process.env.PATH; process.env.PATH = s.dir + path.delimiter + old
  try { await copy('550e8400-e29b-41d4-a716-446655440000', 'darwin'); assert.equal(fs.readFileSync(s.out, 'utf8'), '550e8400-e29b-41d4-a716-446655440000') } finally { process.env.PATH = old }
})
test('Kein Zeilenumbruch am Ende', async () => {
  const s = stub('clip'); const old = process.env.PATH; process.env.PATH = s.dir + path.delimiter + old
  try { await copy('x', 'win32'); assert.equal(fs.readFileSync(s.out).length, 1) } finally { process.env.PATH = old }
})
test('Nicht unterstützte Plattform und fehlendes Programm lehnen ab', async () => {
  await assert.rejects(copy('x', 'linux'), /not supported/)
  const old = process.env.PATH; process.env.PATH = '/nonexistent'
  try { await assert.rejects(copy('x', 'win32')) } finally { process.env.PATH = old }
})
