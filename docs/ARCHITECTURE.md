# Architecture

The running board is the Vite app in [web/](../web/). It is a kanban whose look and motion are meant to make a stage change feel immediate, including for people with ADHD. That rationale, and what it does not claim, is [adr/0006-adhd-reward.md](adr/0006-adhd-reward.md). The playful, 8-bit, CRT, hand-drawn, animated, tactile feel is inspired by Krillion and Geographido ([adr/0009-visual-references.md](adr/0009-visual-references.md)). There is no server and no account. The save is one browser key, described in [adr/0007-browser-save.md](adr/0007-browser-save.md). Google Fonts supplies the pixel title and headings. Optional clicks use the Web Audio API and stay off until Sound is turned on ([adr/0008-archive-repeat-sound.md](adr/0008-archive-repeat-sound.md)).

[mockup/index.html](../mockup/index.html) is the earlier prototype. It still has no save. Which notes describe this app, and which are a snapshot that may lag it, is [Which docs stay current](#which-docs-stay-current).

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
| `BoardState` | Title, cards, archived cards, repeat schedules, filter, progress mode, bar look, checkbox look, date format, theme colours, motion, sound, wheel choice (Even or Urgent), which card is open, undo stack. |
| `apply` | Every board change, including column rules. |
| `loadBoard` / `writeSaved` | Read and write the browser save. |
| `BoardProvider` | Holds state, plays the clicks, writes the save, spawns a due repeat when the local day changes, handles undo keys. |
| Views | Header, columns, cards, the open card, filter, settings, and the wheel. |
| Pointer drag | Drop slot and `moveCard`. Mouse and touch. |

Column ids are `todo`, `doing`, and `done`. Visible order is array order filtered by `column` and, when set, `category`. The open card edits that card’s `category`. `categories()` lists each distinct non-empty name in first-seen order for the filter. A blank name becomes `"Personal"` when the field is left. If the active filter matches no card, it is cleared.

## Boundaries

- **View:** React components and one CSS file.
- **State:** one object. Card records hold `id`, `column`, `title`, `category`, `color`, `priority`, `due` (`YYYY-MM-DD` or null), `progressStyle` (`segments` or `percent`), `tiny`, `notes`, `repeat` (null, `{ kind: "daily" }`, `{ kind: "weekly" }`, or `{ kind: "days", n }` with `n` from 1 to 365), optional `seriesId`, `showAll`, and `subtasks` (`id`, `title`, `done`). A saved `"Weekly"` string is read as weekly. `archived` holds filed cards. `schedules` holds each series id, the repeat rule, the next due date, and a template.
- **Persistence:** `localStorage` key `dopamine-kanban-v1`. The undo stack stays in memory.
- **Auth:** none. The page does not know who is using it.

A drag that starts on a step row or a button is ignored. A drop on the toolbar archive button files the card. The open-lid sprite shows only during that hover.

## Data flow

1. `loadBoard` reads the save. With no key, it builds the sample (the same seven cards as the prototype) and the provider writes that sample.
2. An event calls `apply()`. Changes that should be undoable snapshot title, cards, archived cards, repeat schedules, filter, and progress mode first.
3. React draws the next state.
4. The provider writes the save when title, cards, archived cards, schedules, filter, progress mode, bar look, checkbox look, date format, theme colours, dark mode, motion, sound, or the wheel choice change. On load, and when a visible tab enters a new local day, a due schedule with no active copy adds one card to To do.

Progress display: `styleOf()` uses the board progress mode when it is `"segments"` or `"percent"`. Otherwise a card with more than 10 subtasks is percent, and the rest use `card.progressStyle`. `barLook` is `"flat"` or `"8bit"`. 8-bit is the starting look. It clips each corner pixel, adds a short hard shadow, and shades the green fill with a lighter top and a darker bottom. Flat is a thin outline and a plain green fill. The provider sets `body.bars-8bit` for the 8-bit look. The choice is saved and left out of the undo snapshot. A save with no `barLook` loads as `"8bit"`. Any other value is refused.

`checkLook` is `"flat"` or `"8bit"`. 8-bit is the starting look: two 10×10 sprites, an open white box and a checked green box with a white check, each with a 1-pixel hard shadow. Both looks draw the box at 16×16 CSS pixels. The provider sets `body.checks-8bit` for that look. Checking a step switches from the open sprite to the checked sprite. Flat keeps the earlier square. The choice is saved and left out of the undo snapshot. A save with no `checkLook` loads as `"8bit"`. Any other value is refused.

Due labels: `dueInfo()` compares a local calendar date with today. `diff === 0` → “Due today”; `diff === 1` → “Due tomorrow!”; `diff < 0` → “Due” plus a short date; `diff <= 2` → “Due” plus the weekday. Those four set `badge`, drawn as a yellow chip on collapsed cards. Expanded Doing cards say “due” plus the weekday for any date in the next seven days, including tomorrow. Settings stores `dateFormat` as `"named"` (Fri, Dec 18) or `"numeric"` (mm/dd/yyyy). Numeric mode replaces the short date and the near weekday with mm/dd/yyyy. Today and tomorrow stay worded that way. The choice is saved with the board and is left out of the undo snapshot, same as motion and sound. A save with no `dateFormat` loads as `"named"`.

Theme colours live on `theme`: `background`, `todo`, `doing`, and `done`. Each value is a key in `THEME_COLORS` (the eight colour names) or a CSS hex or `rgb()` / `rgba()` colour. The provider writes the resolved colours to `--page`, `--stage-todo`, `--stage-doing`, and `--stage-done`. Defaults are cream, yellow, lilac, and mint, which match the original page and columns. A save with no `theme` loads those defaults. A theme value that is neither a known name nor a hex or rgba colour is refused. An old dark-partner name, such as `creamDark`, loads as the matching light name. `darkMode` is saved with the board. A save with no `darkMode` loads as light. Turning dark mode on or off does not rewrite the theme colours. In dark mode the page, columns, and cards use black and gray fills, the column colours paint the column outlines, and each card colour paints that card’s outline ([ADR 0010](adr/0010-dark-theme-partners.md)). Theme colours and dark mode are left out of the undo snapshot. Settings is a dialog. It keeps a gap from the page edge and scrolls inside that height when the controls need more room, the same way the open card does. Appearance is a small sun-and-moon switch. The other choices show a preview of that look. The filter stays a popover.

Spin for me lists the visible To do cards. `wheelBias` false is Even: every slice has weight 1. `wheelBias` true is Urgent: the weight is 1, plus a priority part (high 3, medium 2, low 1, none 0), plus a due part (overdue or today 3, within 7 days 2, later 1, none 0). **Let's go** moves that card to the top of the visible To do list and leaves it in To do. Closing before that does not reorder. An empty To do does not open the wheel, and the page says To do is clear. The choice is saved and left out of the undo snapshot. A save with no `wheelBias` loads as Even. Any value other than true or false is refused.

## Authentication and authorization

None.

## External integrations

- Google Fonts stylesheet in `web/index.html`. No API key.
- Web Audio API in the page, created only after sound is turned on.
- `localStorage` for the board file.
- No analytics and no remote API.

## Constraints

- Do not introduce a second source of truth beside the board state `apply()` returns.
- Notes stay plain text. Do not open pasted links unless that question is decided. Archive and repeat behave as [adr/0008-archive-repeat-sound.md](adr/0008-archive-repeat-sound.md).
- `body.still` disables animations and transitions. A first visit sets motion off when `prefers-reduced-motion: reduce` matches. A saved visit uses the stored switch.
- Icon pixels are authored at 16×16 and scaled with `image-rendering: pixelated`. The display sizes (48px, pencil 32px) divide evenly by 16. The 8-bit checkboxes are authored at 10×10 and still drawn at 16px.

## Which docs stay current

Update these when behaviour changes: [README](../README.md), [USER_GUIDE.md](USER_GUIDE.md), this file, [CODEBASE_GUIDE.md](CODEBASE_GUIDE.md), [AGENTS.md](../AGENTS.md), and ADRs [0003](adr/0003-column-movement-rules.md), [0004](adr/0004-pixel-icons-and-svg-title.md), [0007](adr/0007-browser-save.md), [0008](adr/0008-archive-repeat-sound.md), [0009](adr/0009-visual-references.md), and [0010](adr/0010-dark-theme-partners.md). In [0006](adr/0006-adhd-reward.md), keep the product intent and any row that states what the app does. The research limits in that file stay as written.

These are a snapshot of 18 December 2026. A later difference from the app is expected. Do not edit them only to remove that difference:

- [IMPLEMENTATION_LOG.md](../IMPLEMENTATION_LOG.md) records the plan, the prototype, and the app as they stood that day.
- [ADR 0005](adr/0005-calm-defaults.md) records the mockup’s sound and motion switches. The app’s clicks are [ADR 0008](adr/0008-archive-repeat-sound.md).
- In ADR 0006, the status line that says sound is not implemented, and the column headed “In the mockup”, record the prototype.

[ADR 0001](adr/0001-single-file-mockup.md) and [ADR 0002](adr/0002-in-memory-state.md) decide the prototype. They are not a picture of the app, and they are not rewritten when the app changes.

## Prototype

The mockup is still one document: markup, CSS, and script in [mockup/index.html](../mockup/index.html), plus the icons beside it. It has the same columns and the same movement rules, and none of the save, export, step editing, or delete behaviour. Drag there is HTML5 mouse drag only.
