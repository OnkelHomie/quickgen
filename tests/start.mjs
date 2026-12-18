// Startet das gebaute Plugin gegen ein simuliertes Stream Deck: Jede Taste bekommt ein Bild, Tastendruck löst keinen Absturz aus.
import { WebSocketServer } from 'ws'; import { spawn } from 'node:child_process'
const ID = 'com.onkelhomie.quickgen', tasten = ['uuid', 'password', 'timestamp', 'dice', 'coin'], bilder = {}, alarme = new Set()
const w = new WebSocketServer({ port: 0, host: '127.0.0.1' }); await new Promise((r) => w.once('listening', r))
const ende = (n, t) => { console.log(t); k.kill(); process.exit(n) }
const aktion = (t, s = {}) => ({ action: `${ID}.${t}`, context: t, device: 'D', payload: { controller: 'Keypad', coordinates: { column: 0, row: 0 }, isInMultiAction: false, settings: s } })
w.on('connection', (c) => c.on('message', (m) => {
	const e = JSON.parse(m)
	if (e.event === 'registerPlugin') {
		tasten.forEach((t) => c.send(JSON.stringify({ event: 'willAppear', ...aktion(t, t === 'dice' ? { sides: 20, count: 2 } : t === 'password' ? { length: 32 } : {}) })))
		setTimeout(() => tasten.forEach((t) => c.send(JSON.stringify({ event: 'keyDown', ...aktion(t) }))), 800)
	}
	if (e.event === 'setImage') (bilder[e.context] ??= []).push(decodeURIComponent(e.payload.image.replace(/^data:image\/svg\+xml,/, '')).match(/>([^<>]+)<\/text>/g)?.map((x) => x.replace(/^>|<\/text>$/g, '')).join('|'))
	if (e.event === 'showAlert') alarme.add(e.context)
}))
const info = { application: { font: 'x', language: 'en', platform: process.platform === 'win32' ? 'windows' : 'mac', platformVersion: '11', version: '7.1.0.1' }, colors: {}, devicePixelRatio: 1, devices: [{ id: 'D', name: 'SD', size: { columns: 5, rows: 3 }, type: 0 }], plugin: { uuid: ID, version: '1.0.0.0' } }
const k = spawn('node', ['bin/plugin.js', '-port', String(w.address().port), '-pluginUUID', 'x', '-registerEvent', 'registerPlugin', '-info', JSON.stringify(info)], { cwd: `${ID}.sdPlugin`, stdio: 'inherit' })
k.on('exit', (c) => ende(1, `Plugin beendet, Code ${c}`))
setTimeout(() => {
	console.log(bilder, 'Alarme (Linux hat keine Zwischenablage, das ist erwartet):', [...alarme])
	const ok = tasten.every((t) => bilder[t]?.length) && bilder.dice[0] === '2d20|roll' && bilder.password[0] === 'Password|32 chars' && bilder.uuid[0] === 'UUID|v4'
	ende(ok ? 0 : 1, ok ? 'fertig' : 'Bilder stimmen nicht')
}, 3000)
