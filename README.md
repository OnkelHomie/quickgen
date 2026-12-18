# Quickgen

One press, one fresh value in your clipboard. A small Stream Deck plugin for the generators you reach for every day.

![Quickgen: UUID, password, timestamp, dice and coin keys](marketplace/thumbnail.png)

| Key | What it copies |
|---|---|
| **UUID & IDs** | UUID v4, UUID v7, ULID or NanoID |
| **Password** | 8 to 64 characters, with or without symbols, no look-alike characters by default |
| **Timestamp** | Unix seconds or milliseconds, ISO 8601 (UTC), local date or time |
| **Dice** | d4 to d100, up to 10 dice. Shows every roll, copies the total |
| **Coin Flip** | Heads or Tails |

Each key confirms the copy on the key itself and shows a short preview. Dice and coin keep their result on the key for a few seconds.

## Screenshots

![Five generators, one key each](marketplace/gallery-1-overview.png)
![Each key confirms the copy and shows a short preview](marketplace/gallery-2-copied.png)
![Choose the format you need](marketplace/gallery-3-formats.png)
![Offline and private](marketplace/gallery-4-private.png)

## Privacy

Quickgen runs completely on your computer. It makes no network connections, has no account, collects no data and stores nothing except your key settings inside Stream Deck. Passwords and IDs come from the cryptographically secure random generator of Node.js (`node:crypto`).

## Requirements

Stream Deck software 7.1 or later on Windows 10 or later.

## Build

```bash
npm install
./build.sh        # type check, tests, build, validate, pack
```

The packed plugin ends up in `dist/com.onkelhomie.quickgen.streamDeckPlugin`. Double-click it to install.

Project layout: `src/generators.ts` (pure, tested), `src/clipboard.ts` (`clip` on Windows; a `pbcopy` path for macOS exists but is untested and not enabled in the manifest), `src/faces.ts` (key images), `src/plugin.ts` (Stream Deck actions), `bake.mjs` (icons), `assets.mjs` (Marketplace images).

## License

MIT, see `LICENSE`.
