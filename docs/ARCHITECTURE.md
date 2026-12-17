# Architecture

The running system is one browser document, [mockup/index.html](../mockup/index.html). It is a mockup of a kanban whose look and motion are meant to make a stage change feel immediate, including for people with ADHD. That rationale, and what it does not claim, is [adr/0006-adhd-reward.md](adr/0006-adhd-reward.md). There is no server, database, authentication, or build. Opening the file is the whole deployment. Google Fonts is the only network dependency, and it supplies the pixel title and headings. The intended tactile sound effects are not in this file; the Web Audio beeps are a placeholder.

Decisions and trade-offs: [adr/](adr/). History of what was left out: [IMPLEMENTATION_LOG.md](../IMPLEMENTATION_LOG.md).

## Shape

```text
Browser
  mockup/index.html
    CSS (layout, motion, reduced-motion kill switch)
    state object (title, cards, filter, ui flags, undo stack)
    render() → #board, #sheet, #popover, filter chip, logo, document title
    DOM events (click, change, input, drag, keydown)
  mockup/icons/*.svg   (fetched as <img>, not inlined)
  fonts.googleapis.com (Press Start 2P, Pixelify Sans, Silkscreen, Bricolage Grotesque)
```

`render()` replaces the HTML of the board, the open card, and the popover. It does not patch individual cards, except while a title is being typed: the input handler writes the matching heading in place so the board stays in sync without closing the sheet.

## Components

| Piece | Responsibility |
| --- | --- |
| `state` | All mutable data. |
| `card()` | Builds one card record, including new ids. |
| `boardHTML` / `cardHTML` / `sheetHTML` / `popoverHTML` | Turn state into markup. |
| `render` | Paints state and applies `motion` / `still` on `<body>`. |
| `pushHistory` / `undo` | Snapshot and restore title, cards, filter, and progress mode. Cap 40. |
| `toggleSub` | Flips a subtask. Moves To do → Doing when the completed count becomes 1. |
| `finish` | Moves a card to the front of Done, closes the sheet, plays sound, bursts pixels if motion is on. |
| `moveCard` / `slotAt` | Drag reorder. `sameSlot` skips a drop that would not change order. |
| `pickOne` | Chooses a visible To do card and sets `pickedId` for one paint. |
| `setLogo` | Writes the board name into the three SVG text nodes and widens the viewBox to the measured text. |
| `audio` / `playTick` / `playDone` | Web Audio beeps. No-ops while sound is off. |

Column ids are `todo`, `doing`, and `done` (`COLS`). Visible order is array order filtered by `column` and, when set, `category`.

## Boundaries

- **View:** HTML strings and CSS. No virtual DOM.
- **State:** one object in the page script. Card records hold `id`, `column`, `title`, `category`, `color`, `priority`, `due` (`YYYY-MM-DD` or null), `progressStyle` (`segments` or `percent`), `tiny`, `notes`, `repeat` (null or `"Weekly"`), `showAll`, and `subtasks` (`id`, `title`, `done`).
- **Persistence boundary:** none. The undo stack is in memory too.
- **Auth boundary:** none. The page does not know who is using it.

`#dropLine` sits outside `#board` so `render()` does not destroy it mid-drag. A drag that starts on a subtask row or a button is cancelled.

## Data flow

1. Sample cards are created once as the script loads. `uid()` is `Math.random()`, so ids change every refresh.
2. An event mutates `state`. Mutations that should be undoable call `pushHistory()` first.
3. `render()` reads `state` and writes the DOM.
4. The open sheet’s text fields update the card on `input` and snapshot history on the first focus of that field (`data-marked`), so a typing session is one undo step.

Progress display: `styleOf()` uses `state.progressMode` when it is `"segments"` or `"percent"`. Otherwise a card with more than 10 subtasks is percent, and the rest use `card.progressStyle`.

Due labels: `dueInfo()` compares a local calendar date (not `toISOString()`) with today. `diff === 0` → “Due today”; `diff === 1` → “Due tomorrow!”; `diff < 0` → “Due” plus a short date; `diff <= 2` → “Due” plus the weekday. Those four set `badge`, drawn as a yellow chip on collapsed cards. Expanded Doing cards use `expandedMeta()`, which says “due” plus the weekday for any date in the next seven days, including tomorrow.

Pick score: numeric due date ascending, missing due last (`99999999`), then priority high, medium, low, unset. The sort runs on the filtered array `visible()` returns, not on `state.cards`.

## Authentication and authorization

None.

## External integrations

- Google Fonts stylesheet in the document head. No API key.
- Web Audio API in the same page, created only after sound is turned on (`audio()`).
- No analytics, no storage APIs, no remote API.

## Constraints

- Do not introduce a second source of truth beside `state`.
- Escaping goes through `esc()` for text placed in HTML attributes and body.
- The archive button is intentionally un-wired. A click on it hits the board click listener and returns because the target is a `button`.
- `body.still` disables animations and transitions. `state.motion` starts false when `prefers-reduced-motion: reduce` matches.
- Icon pixels are authored at 16×16 and scaled with `image-rendering: pixelated`. The display sizes (48px, pencil 32px) divide evenly by 16.
