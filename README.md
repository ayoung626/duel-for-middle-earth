# Duel for Middle-earth

A two-player asymmetric digital board game set in Middle-earth. One player commands the
**Fellowship**, the other plays **Sauron**, and they fight over the fate of the realm
across three chapters. Mechanically it's a Lord of the Rings take on the draft-and-tableau
engine of *7 Wonders Duel*: you draw cards from a shared pyramid, build an economy of
skills and coins, march armies across the map, and race toward one of several victory
conditions.

Built with **Next.js 16** and **boardgame.io**.

## How it plays

The game runs over **three chapters**. At the start of each chapter, 20 cards are dealt
into a pyramid of overlapping face-up and face-down rows. On your turn you take one of the
currently **accessible** cards (those not covered by another) — once you take it, the cards
it was covering are revealed. When the pyramid is empty, the next chapter begins.

Each card has a color and pays out when you take it:

| Color | Effect |
|---|---|
| **Grey** | Skill symbols (Ruse, Courage, Strength, Knowledge, Leadership) used to pay for other cards |
| **Yellow** | Coins for your treasury |
| **Blue** | Advance on the Ring / quest track |
| **Green** | Recruit a race (Dwarf, Elf, Hobbit, Human…) and gain race-tile powers |
| **Red** | Deploy military units onto the map |
| **Purple** | Landmarks — permanent fortresses with one-off effects |

Cards cost coins plus skill symbols you've already collected; if you're short on a skill,
you pay the difference in coins. Many cards carry a **chaining symbol** — if you already
own the card it chains from, you take the new card for **free**. Instead of taking a card,
you can always **discard** it for coins.

## How to win

There are several paths to victory, checked at the end of every turn:

1. **Quest of the Ring** — reach space **14** on the Ring track.
2. **Support of the Races** — gather **6 distinct races** (Dwarf, Elf, Hobbit, Human, Ent,
   Wizard, Eagle).
3. **Conquering Middle-earth** — hold a presence (a unit or a fortress) in **all 7
   regions**.
4. **Tiebreak** — if Chapter 3 ends with no winner, the side with presence in the most
   regions wins (otherwise it's a tie).

The 7 regions — Lindon, Arnor, Enedwaith, Gondor, Rohan, Rhovanion, and Mordor — form the
map you fight over.

Advancing along the **Ring track** also unlocks rewards along the way:

| Ring space | Reward |
|---|---|
| 3 | +1 coin |
| 6 | Deploy a unit |
| 9 | An extra turn |
| 12 | Remove one enemy landmark |

## Tech stack

- **Next.js 16** (App Router)
- **boardgame.io 0.50** — all game logic and turn flow
- **React 19**
- **Tailwind CSS v4** (PostCSS plugin)
- **TypeScript**
- **framer-motion**, **lucide-react** / **react-icons**

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

```bash
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint
```

The board runs as a local two-player boardgame.io client (`numPlayers: 2`). To inspect or
drive game state manually, flip `debug: false` to `true` in
`src/components/GameClient.tsx` to show boardgame.io's debug sidebar.

## Project structure

| Path | Purpose |
|---|---|
| `src/game/Game.ts` | All boardgame.io moves, turn flow, and win conditions (`endIf`) |
| `src/game/types.ts` | Shared TypeScript types (`GameState`, `Card`, `Side`, etc.) |
| `src/game/constants.ts` | Card definitions, regions, landmarks, race tiles, initial state |
| `src/components/GameBoard.tsx` | Main board UI — receives `G`, `ctx`, `moves` from boardgame.io |
| `src/components/GameClient.tsx` | boardgame.io `Client()` configuration |
| `src/app/` | Next.js App Router entry (`page.tsx` mounts the client) |

## Contributing

Game logic lives entirely in `src/game/`. Moves mutate state Immer-style (boardgame.io
wraps state in Immer), and a move rejects an illegal action by returning `INVALID_MOVE`
from `boardgame.io/core`. Player `0` is Sauron and player `1` is the Fellowship in the
turn engine.

This project pins **Next.js 16**, which has breaking changes from earlier versions — see
[`AGENTS.md`](./AGENTS.md) for the conventions to follow before touching app code.
