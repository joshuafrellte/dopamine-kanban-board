# Codebase guide

The repository is the mockup and these docs. There is no `src/`, no `package.json`, and no test directory. A `.git` directory was not present when this guide was written.

```text
README.md
AGENTS.md
IMPLEMENTATION_LOG.md
docs/
  USER_GUIDE.md
  ARCHITECTURE.md
  CODEBASE_GUIDE.md
  adr/
mockup/
  index.html          markup, CSS, and all behaviour
  icons/
    plus.svg          add
    funnel.svg        filter
    undo.svg
    gear.svg          settings
    pencil.svg        rename
    die.svg           pick for me
    archive.svg       visual only
    __pycache__/      leftover bytecode from a deleted generator; unused
```

## `mockup/index.html`

| Region | Lines (approx.) | What it owns |
| --- | --- | --- |
| `<style>` | 10–477 | Tokens, layout, cards, sheet, motion, the 980px stack. |
| Header markup | 494–536 | Logo SVG, pencil, add, filter, undo, settings, popover. |
| Board shell | 534–540 | `#chips`, `#board`, `#dropLine`, `#sheet`, `#status` (screen-reader live region). |
| Palette and sample data | 543–619 | `COLORS`, `state`, the seven sample cards. |
| Render helpers | 621–852 | Cards, columns, sheet, filter and settings menus. |
| Paint and undo | 868–921 | `setLogo`, `render`, `pushHistory`, `undo`. |
| Moves and add | 923–1061 | Drag commit, first-check move, finish, pick, add, rename. |
| Menus and board events | 1063–1216 | Filter, settings, chip, click, checkbox, keyboard open, drag. |
| Sheet events | 1218–1288 | Close, cycle fields, date, text, Escape, Ctrl/Cmd+Z. |
| Sound and burst | 1290–1336 | Web Audio and the 10-pixel finish burst. |

Line numbers drift. Search for the function name.

## Where to put a change

Until there is a separate app, every feature lands in `mockup/index.html`.

- **New card field:** add it in `card()`, include it in the object `pushHistory` already serializes (`state.cards` is snapshotted whole), and render it from `sheetHTML` or `cardHTML`.
- **A new toolbar control:** button in the header, icon SVG in `mockup/icons/`, `src` with a new `?v=` if you replace an existing file. Wire the click next to the other toolbar listeners.
- **Something that must survive refresh:** there is no data-access module. Adding `localStorage` (or anything else) is a new decision; it is not a gap to quietly fill. See [adr/0002-in-memory-state.md](adr/0002-in-memory-state.md).
- **Business rules** such as when a card changes column live in `toggleSub`, `finish`, and `moveCard`. Do not duplicate them in the HTML helpers.
- **There are no API handlers.**

## Dependencies between pieces

- `render()` calls `boardHTML`, `sheetHTML`, `popoverHTML`, and `setLogo`. Those call `visible`, `cardHTML`, `dueInfo`, `styleOf`, `esc`.
- `boardHTML` rebuilds the die and archive buttons, so listeners must stay on `#board` (delegation). `#pick` is not a stable node across renders.
- `toggleSub` and the sheet checkbox handler both end in `toggleSub`. The sheet and the Doing column show the same `subtasks` array.
- Drag uses the module-level `dragId` because `dataTransfer.getData` is unreliable except on drop. `suppressClick` swallows the click that follows a drag.
- `finish` calls `placeInColumn`, which inserts at the first card already in that column (the top of the column), not at the visual drop slot. Drag uses `moveCard` instead, which can insert before a chosen card or after the last card in the column.

## Icons

Each file is one SVG, `viewBox="0 0 16 16"`, `shape-rendering="crispEdges"`, pixels as `<rect>` elements. The page does not run a generator. `__pycache__` can be deleted; the page will not notice.

## Docs

User steps: [USER_GUIDE.md](USER_GUIDE.md). Runtime structure: [ARCHITECTURE.md](ARCHITECTURE.md). What not to claim is built: [IMPLEMENTATION_LOG.md](../IMPLEMENTATION_LOG.md).
