@AGENTS.md

# Duel for Middle-earth

A 2-player asymmetric board game built with Next.js and boardgame.io. One player controls the Fellowship, the other Sauron.

## Stack

- **Next.js 16** with App Router (`src/app/`)
- **boardgame.io 0.50** — game logic lives entirely in `src/game/`, UI in `src/components/`
- **Tailwind CSS v4** (PostCSS plugin, not the v3 CLI)
- **TypeScript**, **framer-motion**, **lucide-react / react-icons**

## Key files

| Path | Purpose |
|---|---|
| `src/game/Game.ts` | All boardgame.io moves and game phases |
| `src/game/types.ts` | Shared TypeScript types (`GameState`, `Card`, `Side`, etc.) |
| `src/game/constants.ts` | Card definitions, initial state, landmarks |
| `src/components/GameBoard.tsx` | Main board UI — receives `G`, `ctx`, `moves` from boardgame.io |
| `src/components/GameClient.tsx` | boardgame.io `Client()` config — `debug: false` keeps the sidebar hidden |

## Dev workflow

```bash
npm run dev    # localhost:3000
npm run build  # production build
npm run lint   # ESLint
```

The `.claude/launch.json` is configured for `preview_start` — use it to open an in-editor preview instead of a browser tab.

## boardgame.io notes

- Game state is immutable inside moves; use Immer-style mutations (boardgame.io wraps with Immer under the hood).
- `INVALID_MOVE` (imported from `boardgame.io/core`) is the correct way to reject a move.
- Setting `debug: false` in `GameClient.tsx` hides the built-in debug sidebar. Set it to `true` temporarily to inspect live game state / trigger moves manually.
- Player `0` = Sauron (red, moves first, starts with 2 coins); Player `1` = Fellowship (gold, starts with 3 coins).
- Extra turns never stack: multiple extra-turn triggers in the same turn grant a single extra turn (`G.extraTurn` is intentionally a boolean).
