# ADR 0007: Save the app board in the browser

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

The clickable mockup keeps its state in memory ([ADR 0002](0002-in-memory-state.md)). The product intent, before any account, was to save on every change in the browser. Firebase and Google sign-in stay later, and they need configuration that is not part of this step.

## Decision

The app in `web/` writes one `localStorage` key, `dopamine-kanban-v1`. The value is JSON:

```json
{ "version": 1, "title": "", "cards": [], "archived": [], "schedules": [], "filter": null, "progressMode": null, "barLook": "flat", "checkLook": "8bit", "dateFormat": "named", "theme": { "background": "cream", "todo": "yellow", "doing": "lilac", "done": "mint" }, "darkMode": false, "motion": true, "sound": false, "wheelBias": false }
```

- The first visit with no key loads the sample board and then writes it. Later visits load the save. Card ids stay as they were saved.
- A board change, including a motion, sound, date-format, theme-colour, dark-mode, bar-look, checkbox-look, or wheel-choice change, writes the key. The undo stack is not in the file. Undo restores the title, cards, archived cards, repeat schedules, filter, and progress mode, up to 40 steps. A save with no `archived` or no `schedules` loads those as empty. A present value that is not that shape is refused.
- Export downloads that same JSON. Import replaces the board, after pushing one undo snapshot of the current title, cards, archived cards, schedules, filter, and progress mode. A file that is not this shape is refused. Motion, sound, date format, theme colours, dark mode, bar look, checkbox look, and the wheel choice from the file apply immediately and are not undone. A file with no `dateFormat` loads as `"named"` (Fri, Dec 18). `"numeric"` is mm/dd/yyyy. Any other value is refused. A file with no `theme` loads cream, yellow, lilac, and mint. A theme colour must be one of the eight colour names, or a hex or rgba colour. An old dark-partner name, such as `creamDark`, loads as the matching light name. Any other value is refused. A file with no `darkMode` loads as `false`. Any value other than true or false is refused. A file with no `barLook` loads as `"flat"`. `"8bit"` is the clipped-corner bars with a short hard shadow. Any other value is refused. A file with no `checkLook` loads as `"8bit"`. `"flat"` is the earlier square checkbox. Any other value is refused. A file with no `wheelBias` loads as `false` (Even). `true` is Urgent. Any other value is refused.
- The mockup file is unchanged and still resets on refresh.

## Alternatives

- Keep the app in memory until Firebase.
- IndexedDB.
- Save the undo stack too.

## Rationale

Browser storage is what the original plan named for the stretch before accounts. One JSON document matches export and import, so the file someone downloads is the file the app reads. Leaving undo in memory matches the mockup: refresh is not a time machine, and motion, sound, date format, theme colours, bar look, checkbox look, and the wheel choice stay preferences.

## Consequences

- The board is tied to one browser on one machine. Clearing site data drops it. Export is the way to take a copy before accounts exist.
- A future account sync is a new decision. This key is not a promise that Firebase will read it.
- Opening a pasted link, and accounts, stay open questions in [IMPLEMENTATION_LOG.md](../../IMPLEMENTATION_LOG.md). Archive, repeat, and the clicks are [ADR 0008](0008-archive-repeat-sound.md). A card’s category is edited on that card; the filter lists the distinct names still in use.
