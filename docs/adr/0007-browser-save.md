# ADR 0007: Save the app board in the browser

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

The clickable mockup keeps its state in memory ([ADR 0002](0002-in-memory-state.md)). The product intent, before any account, was to save on every change in the browser. Firebase and Google sign-in stay later, and they need configuration that is not part of this step.

## Decision

The app in `web/` writes one `localStorage` key, `dopamine-kanban-v1`. The value is JSON:

```json
{ "version": 1, "title": "", "cards": [], "filter": null, "progressMode": null, "dateFormat": "named", "motion": true, "sound": false }
```

- The first visit with no key loads the sample board and then writes it. Later visits load the save. Card ids stay as they were saved.
- A board change, including a motion, sound, or date-format toggle, writes the key. The undo stack is not in the file. Undo still restores only the title, cards, filter, and progress mode, up to 40 steps.
- Export downloads that same JSON. Import replaces the board, after pushing one undo snapshot of the current title, cards, filter, and progress mode. A file that is not this shape is refused. Motion, sound, and date format from the file apply immediately and are not undone. A file with no `dateFormat` loads as `"named"` (Fri, Dec 18). `"numeric"` is mm/dd/yyyy. Any other value is refused.
- The mockup file is unchanged and still resets on refresh.

## Alternatives

- Keep the app in memory until Firebase.
- IndexedDB.
- Save the undo stack too.

## Rationale

Browser storage is what the original plan named for the stretch before accounts. One JSON document matches export and import, so the file someone downloads is the file the app reads. Leaving undo in memory matches the mockup: refresh is not a time machine, and motion, sound, and date format stay preferences.

## Consequences

- The board is tied to one browser on one machine. Clearing site data drops it. Export is the way to take a copy before accounts exist.
- A future account sync is a new decision. This key is not a promise that Firebase will read it.
- The open product questions (archive, weekly repeat, categories, links, and the tactile sounds) are listed in [IMPLEMENTATION_LOG.md](../../IMPLEMENTATION_LOG.md) and are not implied by this file.
