# Agent notes

The board people use is the Vite app in [web/](web/). [mockup/index.html](mockup/index.html) is the static prototype and still resets on refresh. Read the source before describing behaviour. [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md) separates planned, implemented, and checked behaviour, and it lists the product questions that are not to be invented in passing.

## Overview and stack

- Purpose: a kanban where moving work forward feels satisfying, aimed at people with ADHD among others. Keep the colourful 8-bit look and the visible stage change. The sourced rationale is [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md).
- Every UI and UX element follows the 8-bit neobrutalist theme inspired by [Krillion](https://krillion.io/) and [Geographido](https://geographido.com/) ([docs/adr/0009-visual-references.md](docs/adr/0009-visual-references.md)). That covers layout, colour, type, icons, motion, overlays, and any new control. The feel is playful, chunky pixels, hard ink outlines, hard shadows, hand-drawn, animated, and tactile, with a CRT flavour in the chunk rather than a pasted filter. Do not add a scanline overlay unless the user asks. The page does not have one.
- When writing about ADHD, name people rather than a single “ADHD brain,” and link a freely readable source at the sentence that uses it. Do not write that this board treats ADHD, raises dopamine, or increases retention. Colour and sound are design choices; the open research on them is mixed and is summarised in that ADR.
- Sound is two short clicks and one celebration: a tick on a check that does not move the card, a fuller click when a card enters Doing, and the wheel’s square-wave celebration when a card reaches Done. The wheel adds a peg click per slice and the same celebration when it stops. It stays off until the user turns sound on. Uncheck, reorder, and a drop back to To do are silent. Do not add a failure sound, a tune, or a streak.
- No scores, streaks, ranks, or collectibles unless the user asks. The reward is the feel of progress, not a point total.
- App code: [web/src](web/src/). Icons stay in [mockup/icons/](mockup/icons/). The app imports them; do not fork a second set.
- The app saves to `localStorage` under `dopamine-kanban-v1`. See [docs/adr/0007-browser-save.md](docs/adr/0007-browser-save.md). The mockup does not save. Do not claim the prototype persists.
- Do not add Firebase, Google sign-in, or another backend unless the user asks. If they ask, stop and ask for configuration before writing any config.
- Do not build link opening. Notes stay plain text. Archive, repeat, and the clicks are decided in [docs/adr/0008-archive-repeat-sound.md](docs/adr/0008-archive-repeat-sound.md). Do not stack a missed repeat into more than one card, and do not add a missed-count.
- A card’s category is edited on that card only. The filter lists each distinct category still written on a card. Do not rename every card that shares a name unless the user asks.

## Development commands

From `web/`:

- `npm install` once.
- `npm run dev` to serve the app.
- `npm test` for the rule checks.
- `npm run build` to typecheck and build.
- `npm run lint` for Oxlint.

The prototype is opened as `mockup/index.html` or any static server on `mockup/`. It has no npm script.

## Conventions

- New app behaviour goes through `apply()` in [web/src/model/rules.ts](web/src/model/rules.ts). Views read state and dispatch actions. Do not keep a second copy of the column rules in a component.
- Card text is rendered as React children, not as HTML strings. Do not reintroduce `innerHTML` for titles or notes.
- Board title is three SVG `<text>` nodes in `Logo`. Do not set the heading’s text content to a single string and drop the outlines.
- Pixel icons stay `viewBox="0 0 16 16"` with `shape-rendering="crispEdges"`. The 8-bit checkbox pair is the exception: `check-off.svg` and `check-on.svg` use `viewBox="0 0 10 10"` and still draw at 16×16 CSS pixels. Toolbar buttons are 48×48 CSS pixels; the pencil button is 32×32. When asked to create or rebuild an icon SVG, render a preview at the size it is shown and look at it. Cross-check that preview against the reference, repeatedly, until the icon matches. Do not say it is done, and do not put it in the app, until the preview looks right. If a reference image was given, the SVG matches that reference before it is used. Depart from the reference only when the developer asks for a specific change to it.
- Column headers are the names only (`To do`, `Doing`, `Done`). Do not put a count back on the header. Per-card progress (`1/4`, `50%`) stays.
- Mint (`#c6e8aa` column, `#2f9e44` progress) is the done / completed colour. Light-mode outlines and hard shadows use `#1a120c`. Dark mode uses black and gray fills; column and card colours paint those outlines.
- Sound stays off unless the user turns it on. On a first visit, motion follows `prefers-reduced-motion`. A later visit uses the saved switch.
- Keep changes to the mockup only when the task is about the prototype. The app is the place for product behaviour.

## Architectural constraints

- One board state object, updated by `apply()`. Undo stores up to 40 snapshots of title, cards, archived cards, repeat schedules, filter, and progress mode. Motion, sound, date format, theme colours, bar look, and checkbox look are not in that snapshot. The undo stack is not written to `localStorage`.
- Drag uses pointer events on the board, for mouse and touch. The insertion line is `#dropLine`. A drop on `#archiveBtn` files the card. The open-lid icon shows only while the pointer is over that button.
- Repeat stores daily, weekly, or every n days. Finishing schedules one later copy. It does not create a card per missed interval.
- There is no router, API, or auth. Do not document those as present.

Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/CODEBASE_GUIDE.md](docs/CODEBASE_GUIDE.md), decisions in [docs/adr/](docs/adr/).

## Testing and validation

`npm test` covers the movement rules, pick order, undo, and import refusal. It does not click the page.

After a UI change, reload the app and use the affected control: click, type, drag, and check the other column or the open card if they share the same state. Also check a narrow window if layout changed (the board stacks under 980px). Say what you exercised in the browser and what the unit tests covered.

## Git commit messages

When asked for a git commit message, cover every change since the last commit. The subject is one brief general summary of the whole change. Use a semantic prefix (`feat`, `fix`, `docs`, or another fitting type) and keep that line short. When more than one feature or fix is included, put each one on its own list line in the body. Do not pack them into one long sentence.

## Documentation

Update the matching doc when behaviour changes. Do not describe a planned feature as implemented. User-facing steps live in [docs/USER_GUIDE.md](docs/USER_GUIDE.md). Some files are a snapshot of 18 December 2026 and are allowed to disagree with the later app. Do not edit those only to catch up. The list is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) under “Which docs stay current”.

For a key design choice, look up what already exists before inventing a rationale. That includes a public guideline, a freely readable study, a product people already use, and the reason for a UI library if one is in the running. Record what you compared and why this option won. Link the source next to the claim. Say what the source actually measured, and say when you found no source. [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md) is the pattern: stage changes, Pick for me, due labels, and the motion switch each cite a free page, and the typeface split is marked as having no ADHD-specific source. Do not paste that research into the user guide; point to the decision record.
