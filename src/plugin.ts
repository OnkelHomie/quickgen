import streamDeck, { SingletonAction, type Action, type KeyDownEvent, type WillAppearEvent, type WillDisappearEvent, type DidReceiveSettingsEvent } from '@elgato/streamdeck'
import { copy } from './clipboard.ts'
import * as faces from './faces.ts'
import * as g from './generators.ts'

const ID = 'com.onkelhomie.quickgen'
const img = (svg: string) => 'data:image/svg+xml,' + encodeURIComponent(svg)

/** Gemeinsame Logik: Taste zeichnen, bei Druck erzeugen + kopieren, kurz bestätigen, dann zurück. */
abstract class Gen<S extends Record<string, any>> extends SingletonAction<S> {
	abstract kind: faces.Kind
	protected abstract title(s: S): string
	protected abstract sub(s: S): string
	/** Wert zum Kopieren und was die Taste danach zeigt (null = nur „Copied“). */
	protected abstract make(s: S): { value: string; show?: { big: string; small: string } }
	#back = new Map<string, NodeJS.Timeout>()
	#busy = new Set<string>()

	protected async idle(action: Action<S>, s: S) {
		if (action.isKey()) await action.setImage(img(faces.idle(this.kind, this.title(s), this.sub(s))))
	}
	override async onWillAppear(ev: WillAppearEvent<S>) { await this.idle(ev.action, ev.payload.settings) }
	override async onDidReceiveSettings(ev: DidReceiveSettingsEvent<S>) {
		clearTimeout(this.#back.get(ev.action.id)); this.#back.delete(ev.action.id)
		await this.idle(ev.action, ev.payload.settings)
	}
	override onWillDisappear(ev: WillDisappearEvent<S>) { clearTimeout(this.#back.get(ev.action.id)); this.#back.delete(ev.action.id); this.#busy.delete(ev.action.id) }

	override async onKeyDown(ev: KeyDownEvent<S>) {
		const id = ev.action.id
		if (this.#busy.has(id)) return
		this.#busy.add(id)
		try {
			const s = ev.payload.settings
			const { value, show } = this.make(s)
			await copy(value)
			if (ev.action.isKey()) await ev.action.setImage(img(show ? faces.result(this.kind, show.big, show.small) : faces.copied(this.kind, value)))
			clearTimeout(this.#back.get(id))
			this.#back.set(id, setTimeout(() => { void this.idle(ev.action, s) }, show ? 4000 : 1600))
		} catch (e) {
			streamDeck.logger.warn(e instanceof Error ? e.message : 'copy failed')
			await ev.action.showAlert()
		} finally { this.#busy.delete(id) }
	}
}

type UuidS = { kind?: g.UuidKind }
const UUID_NAMES: Record<g.UuidKind, string> = { v4: 'UUID v4', v7: 'UUID v7', ulid: 'ULID', nanoid: 'NanoID' }
class UuidKey extends Gen<UuidS> {
	override readonly manifestId = `${ID}.uuid`
	kind = 'uuid' as const
	title(s: UuidS) { return (UUID_NAMES[s.kind ?? 'v4'] ?? 'UUID v4').split(' ')[0] }
	sub(s: UuidS) { return (UUID_NAMES[s.kind ?? 'v4'] ?? 'UUID v4').split(' ')[1] ?? 'unique ID' }
	make(s: UuidS) { return { value: g.uuid(UUID_NAMES[s.kind ?? 'v4'] ? (s.kind ?? 'v4') : 'v4') } }
}

type PwS = { length?: number | string; symbols?: boolean; ambiguous?: boolean }
class PasswordKey extends Gen<PwS> {
	override readonly manifestId = `${ID}.password`
	kind = 'password' as const
	title() { return 'Password' }
	sub(s: PwS) { return `${g.clampLength(s.length, 8, 64, 20)} chars` }
	make(s: PwS) { return { value: g.password({ length: g.clampLength(s.length, 8, 64, 20), symbols: s.symbols !== false, ambiguous: s.ambiguous === true }) } }
}

type TimeS = { kind?: g.TimeKind }
const TIME_SUB: Record<g.TimeKind, string> = { unix: 'Unix (s)', 'unix-ms': 'Unix (ms)', iso: 'ISO 8601', date: 'Date', time: 'Time' }
class TimeKey extends Gen<TimeS> {
	override readonly manifestId = `${ID}.timestamp`
	kind = 'time' as const
	title() { return 'Now' }
	sub(s: TimeS) { return TIME_SUB[s.kind ?? 'unix'] ?? 'Unix (s)' }
	make(s: TimeS) { return { value: g.timestamp(TIME_SUB[s.kind ?? 'unix'] ? (s.kind ?? 'unix') : 'unix') } }
}

type DiceS = { sides?: number | string; count?: number | string }
class DiceKey extends Gen<DiceS> {
	override readonly manifestId = `${ID}.dice`
	kind = 'dice' as const
	title(s: DiceS) { return `${g.clampLength(s.count, 1, 10, 1)}d${g.clampLength(s.sides, 2, 1000, 6)}` }
	sub() { return 'roll' }
	make(s: DiceS) {
		const sides = g.clampLength(s.sides, 2, 1000, 6), count = g.clampLength(s.count, 1, 10, 1)
		const r = g.roll(sides, count)
		return { value: String(r.total), show: { big: String(r.total), small: count > 1 ? r.rolls.join(' + ') : `d${sides}` } }
	}
}

class CoinKey extends Gen<Record<string, never>> {
	override readonly manifestId = `${ID}.coin`
	kind = 'coin' as const
	title() { return 'Coin' }
	sub() { return 'flip' }
	make() { const c = g.coin(); return { value: c, show: { big: c, small: 'copied' } } }
}

for (const a of [new UuidKey(), new PasswordKey(), new TimeKey(), new DiceKey(), new CoinKey()]) streamDeck.actions.registerAction(a as SingletonAction<any>)
void streamDeck.connect()
