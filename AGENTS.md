# Agent notes

This repository is a **static mockup**, not an application. Read the source before describing behaviour. [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md) separates planned, implemented, and checked behaviour.

## Overview and stack

- Purpose: a kanban where moving work forward feels satisfying, aimed at people with ADHD among others. Keep the colourful 8-bit look and the visible stage change. The sourced rationale is [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md).
- When writing about ADHD, name people rather than a single “ADHD brain,” and link a freely readable source at the sentence that uses it. Do not write that this board treats ADHD, raises dopamine, or increases retention. Colour and sound are design choices; the open research on them is mixed and is summarised in that ADR.
- Tactile sound effects are planned and not built. The current beeps (check tick, Done chime) are a stand-in and stay off until the user turns sound on. Do not describe them as the finished sound design.
- No scores, streaks, ranks, or collectibles unless the user asks. The reward is the feel of progress, not a point total.
- Code: [mockup/index.html](mockup/index.html) (markup, CSS, and script) and [mockup/icons/](mockup/icons/) (16×16 SVG icons).
- No React, Vite, TypeScript, Firebase, backend, database, or package manager. Do not add them unless the user asks. If they ask for Firebase or Google sign-in, stop and ask for configuration before writing any config.
- Sample tasks are hardcoded in the `state.cards` array. Refreshing the page restores that sample. Do not claim data is saved.

## Development commands

- Open `mockup/index.html`, or serve `mockup/` with any static file server and reload.
- No test runner, linter, or build script exists. Do not invent `npm` scripts.

## Conventions

- Keep changes inside the mockup unless the user asks for a real app. New UI behaviour belongs in `mockup/index.html`: data on the `state` object, drawing in `render()` and the `*HTML()` helpers, events on the existing listeners.
- Card and board text is escaped with `esc()` when it is interpolated into HTML.
- Board title is three SVG `<text>` nodes updated by `setLogo()`. Do not set `logoEl.textContent`.
- Pixel icons stay `viewBox="0 0 16 16"` with `shape-rendering="crispEdges"`. Toolbar buttons are 48×48 CSS pixels; the pencil button is 32×32. Bump the `?v=` query on an icon `src` when the SVG bytes change.
- Column headers are the names only (`To do`, `Doing`, `Done`). Do not put a count back on the header. Per-card progress (`1/4`, `50%`) stays.
- Mint (`#c6e8aa` column, `#2f9e44` progress) is the done / completed colour. Outlines and hard shadows use `#1a120c`.
- Sound stays off unless the user turns it on. Motion follows `prefers-reduced-motion` on load and can be toggled in Settings.

## Architectural constraints

- One in-memory `state` object. `render()` rewrites `#board`, `#sheet`, and `#popover`.
- Undo stores JSON snapshots (title, cards, filter, progress mode), capped at 40. Motion and sound are not in that snapshot.
- Drag-and-drop uses the HTML5 drag events in this file. The insertion line is `#dropLine` (2px, outside `#board` so a re-render does not remove it).
- The archive control is a button with no click behaviour. Repeat stores the string `"Weekly"` or `null` and does not schedule anything.
- There is no router, API, auth, or persistence layer. Do not document those as present.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/CODEBASE_GUIDE.md](docs/CODEBASE_GUIDE.md), decisions in [docs/adr/](docs/adr/).

## Testing and validation

After a UI change, reload the mockup and use the affected control: click, type, drag, and check the other column or the open card if they share the same state. Also check a narrow window if layout changed (the board stacks under 980px).

There is no automated test suite. Say what you exercised in the browser and what you only inspected in source.

## Documentation

Update the matching doc when behaviour changes. Do not describe a planned feature as implemented. User-facing steps live in [docs/USER_GUIDE.md](docs/USER_GUIDE.md); history and gaps live in [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md).

For a key design choice, look up what already exists before inventing a rationale. That includes a public guideline, a freely readable study, a product people already use, and the reason for a UI library if one is in the running. Record what you compared and why this option won. Link the source next to the claim. Say what the source actually measured, and say when you found no source. [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md) is the pattern: stage changes, Pick for me, due labels, and the motion switch each cite a free page, and the typeface split is marked as having no ADHD-specific source. Do not paste that research into the user guide; point to the decision record.
