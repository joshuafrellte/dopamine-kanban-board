# Architecture

The running board is the Vite app in [web/](../web/). It is a kanban whose look and motion are meant to make a stage change feel immediate, including for people with ADHD. That rationale, and what it does not claim, is [adr/0006-adhd-reward.md](adr/0006-adhd-reward.md). There is no server and no account. The save is one browser key, described in [adr/0007-browser-save.md](adr/0007-browser-save.md). Google Fonts supplies the pixel title and headings. The intended tactile sound effects are not in the app; the Web Audio beeps are a placeholder.

[mockup/index.html](../mockup/index.html) is the earlier prototype. It still has no save. Its own notes are the ADRs 0001–0005. History of what was left out, including the questions not to invent, is [IMPLEMENTATION_LOG.md](../IMPLEMENTATION_LOG.md).

## Shape

```text
Browser
  web/  (Vite, React, TypeScript)
    src/model/rules.ts     pure board rules and the save-file check
    src/model/storage.ts   localStorage key dopamine-kanban-v1
    src/state/             provider, undo side effects, sound and burst
    src/components/        header, board, cards, open card
    src/styles.css         layout, motion, the 980px stack
  mockup/icons/*.svg       fetched by the app, also used by the prototype
  fonts.googleapis.com
```

`apply()` returns the next board. React renders that state. Text fields dispatch on each change. The first focus of a field pushes one undo snapshot, so a typing session is one step.

## Components

| Piece | Responsibility |
| --- | --- |
| `BoardState` | Title, cards, filter, progress mode, date format, motion, sound, which card is open, undo stack. |
| `apply` | Every board change, including column rules. |
| `loadBoard` / `writeSaved` | Read and write the browser save. |
| `BoardProvider` | Holds state, plays the placeholder sounds, writes the save, handles undo keys. |
| Views | Header, columns, cards, the open card, filter, settings. |
| Pointer drag | Drop slot and `moveCard`. Mouse and touch. |

Column ids are `todo`, `doing`, and `done`. Visible order is array order filtered by `column` and, when set, `category`.

## Boundaries

- **View:** React components and one CSS file.
- **State:** one object. Card records hold `id`, `column`, `title`, `category`, `color`, `priority`, `due` (`YYYY-MM-DD` or null), `progressStyle` (`segments` or `percent`), `tiny`, `notes`, `repeat` (null, `{ kind: "daily" }`, `{ kind: "weekly" }`, or `{ kind: "days", n }` with `n` from 1 to 365), `showAll`, and `subtasks` (`id`, `title`, `done`). A saved `"Weekly"` string is read as weekly.
- **Persistence:** `localStorage` key `dopamine-kanban-v1`. The undo stack stays in memory.
- **Auth:** none. The page does not know who is using it.

A drag that starts on a step row or a button is ignored. The archive button has no handler.

## Data flow

1. `loadBoard` reads the save. With no key, it builds the sample (the same seven cards as the prototype) and the provider writes that sample.
2. An event calls `apply()`. Changes that should be undoable snapshot title, cards, filter, and progress mode first.
3. React draws the next state.
4. The provider writes the save when title, cards, filter, progress mode, date format, motion, or sound change.

Progress display: `styleOf()` uses the board progress mode when it is `"segments"` or `"percent"`. Otherwise a card with more than 10 subtasks is percent, and the rest use `card.progressStyle`.

Due labels: `dueInfo()` compares a local calendar date with today. `diff === 0` → “Due today”; `diff === 1` → “Due tomorrow!”; `diff < 0` → “Due” plus a short date; `diff <= 2` → “Due” plus the weekday. Those four set `badge`, drawn as a yellow chip on collapsed cards. Expanded Doing cards say “due” plus the weekday for any date in the next seven days, including tomorrow. Settings stores `dateFormat` as `"named"` (Fri, Dec 18) or `"numeric"` (mm/dd/yyyy). Numeric mode replaces the short date and the near weekday with mm/dd/yyyy. Today and tomorrow stay worded that way. The choice is saved with the board and is left out of the undo snapshot, same as motion and sound. A save with no `dateFormat` loads as `"named"`.

Pick score: numeric due date ascending, missing due last (`99999999`), then priority high, medium, low, unset. The sort runs on a copy of the visible To do list, not on the stored card order.

## Authentication and authorization

None.

## External integrations

- Google Fonts stylesheet in `web/index.html`. No API key.
- Web Audio API in the page, created only after sound is turned on.
- `localStorage` for the board file.
- No analytics and no remote API.

## Constraints

- Do not introduce a second source of truth beside the board state `apply()` returns.
- The archive button stays unwired. Repeat stores daily, weekly, or every n days and does not schedule the next card. Notes stay plain text. Those are open questions, not gaps to fill quietly.
- `body.still` disables animations and transitions. A first visit sets motion off when `prefers-reduced-motion: reduce` matches. A saved visit uses the stored switch.
- Icon pixels are authored at 16×16 and scaled with `image-rendering: pixelated`. The display sizes (48px, pencil 32px) divide evenly by 16.

## Prototype

The mockup is still one document: markup, CSS, and script in [mockup/index.html](../mockup/index.html), plus the icons beside it. It has the same columns and the same movement rules, and none of the save, export, step editing, or delete behaviour. Drag there is HTML5 mouse drag only.
