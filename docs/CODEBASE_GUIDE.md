# Codebase guide

The app lives in `web/`. The prototype and the icons live in `mockup/`. Docs are beside them.

```text
README.md
AGENTS.md
IMPLEMENTATION_LOG.md
docs/
  USER_GUIDE.md
  ARCHITECTURE.md
  CODEBASE_GUIDE.md
  adr/
web/
  package.json
  index.html          fonts and the root node
  src/main.tsx
  src/App.tsx
  src/styles.css
  src/audio.ts        clicks, the wheel celebration, and confetti
  src/icons.ts        imports mockup/icons
  src/model/rules.ts  board rules, undo, import check
  src/model/rules.test.ts
  src/model/sample.ts
  src/model/storage.ts
  src/state/          provider and context
  src/components/     header, board, card, open card, settings, logo, colour picker, pixel scrollbar
mockup/
  index.html          prototype only; still resets on refresh
  icons/
    plus.svg          add
    check-off.svg     8-bit checkbox, open, 10×10
    check-on.svg      8-bit checkbox, checked, 10×10
    check-press.svg   8-bit checkbox frame, pressed
    check-fill.svg    8-bit checkbox frame, fill rising
    check-spark.svg   8-bit checkbox frame, checked with sparks
    check-sheet.svg   8-bit checkbox frames
    funnel.svg        filter
    undo.svg
    gear.svg          settings
    pencil.svg        rename
    die.svg           prototype pick for me
    wheel.svg         spin for me, used by the app
    archive.svg       closed box
    archive-open.svg  open lid, shown while a card is over the box
    trash.svg         delete a card
    back.svg          cancel a delete
    x.svg             close the open card
    sun.svg           settings, light
    moon.svg          settings, dark
    calendar.svg      settings, date format
    speaker.svg       settings, sound on
    speaker-off.svg   settings, sound off
    spark.svg         settings, motion on
    floppy.svg        settings, export and import
    arrow-up.svg      settings, export
    arrow-down.svg    settings, import
    warn.svg          settings, urgent wheel
```

`mockup/icons/__pycache__/` is leftover bytecode from a deleted generator, if it is still on disk. Nothing reads it.

## Where to put a change

- **A new card field:** add it on the card type, in `parseCard` so import accepts it, in the sample if the sample should show it, and in the open card. `pushHistory` already snapshots the whole card list.
- **A new toolbar control:** button in `Header`, icon SVG in `mockup/icons/`, and a new import in `src/icons.ts`.
- **A column rule:** `apply()` in `src/model/rules.ts`, plus a test in `rules.test.ts`. Do not copy the rule into a component.
- **Save shape:** [adr/0007-browser-save.md](adr/0007-browser-save.md). Bump the version in `parseSaved` if the JSON changes in a way old files cannot satisfy.
- **Theme colours:** hex values live in `src/model/palette.ts`. Dark mode keeps those colours and uses them as outlines, described in [ADR 0010](adr/0010-dark-theme-partners.md).
- **The prototype:** only when the task is about `mockup/index.html`. It does not import the app.

## Dependencies between pieces

- Views call `act()`, which calls `apply()` and then plays sound or the finish confetti.
- Doing cards and the open card both render `card.subtasks`.
- Drag asks `moveCard` for a column and a `beforeId`. `sameSlot` skips a drop that would not change order, and that drop does not push undo.
- `finish` inserts at the first card already in Done (the top of the column). Drag to Done uses the drop slot instead.

## Icons

Each file is one SVG, `viewBox="0 0 16 16"`, `shape-rendering="crispEdges"`, pixels as `<rect>` elements. `check-off.svg` and `check-on.svg` use `viewBox="0 0 10 10"`. The app does not run a generator.

## Docs

User steps: [USER_GUIDE.md](USER_GUIDE.md). Runtime structure: [ARCHITECTURE.md](ARCHITECTURE.md). That architecture note lists which docs stay current and which are a snapshot of 18 December 2026. A snapshot, including [IMPLEMENTATION_LOG.md](../IMPLEMENTATION_LOG.md), is allowed to lag the app. Do not edit one only to catch the app up.

## Commands

From `web/`: `npm run dev`, `npm test`, `npm run build`, `npm run lint`.
