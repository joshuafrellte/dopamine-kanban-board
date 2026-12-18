# ADR 0002: Keep board state in memory

- **Status:** Accepted
- **Date:** 2026-12-18
- **Record:** This decision is about the prototype. It is not a picture of the app in `web/`, and it is not rewritten when that app changes.

## Context

The product intent was to save on every change, using browser storage until a backend existed. The thing being built was a mockup seeded with sample tasks.

## Decision

All state lives in the `state` object inside the page. Refresh reconstructs the sample. Undo keeps up to 40 JSON snapshots of the title, cards, filter, and progress mode in the same object. `localStorage`, IndexedDB, and any server are not used.

## Alternatives

- `localStorage` on each change, as the later product described.
- A backend now.

## Rationale

A mockup that always reopens on the same sample is predictable to demo and to edit. Persistence would need a schema, a migration story, and a way to reset the demo, none of which the mockup needed.

## Consequences

- Closing or refreshing the tab drops edits. The user guide states that.
- Undo cannot outlive the tab, and it leaves out motion, sound, and date format (those flags are omitted from the snapshot on purpose in `pushHistory`).
- Adding storage later is a new decision, not a bugfix. There is no hidden save format to stay compatible with.
- The app in `web/` made that decision in [ADR 0007](0007-browser-save.md). This record still describes the prototype only.
