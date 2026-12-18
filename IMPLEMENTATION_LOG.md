# Implementation log

**Record:** Snapshot of 18 December 2026. This file is not kept in step with later changes. A difference from the current app is expected. Do not edit an old entry only to remove that difference. Behaviour that must stay current is listed in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) under “Which docs stay current”.

Dates below are 18 December 2026. The original plan was discussed in chat. It was never checked in as a spec file. This log records that plan, then what `mockup/index.html` contained that day.

**Planned** means agreed in that conversation and not built then. **Implemented** means the source did it then. **Verified** means someone used it in a browser then, not only read the code. This documentation pass re-read the source on 18 December 2026. It did not re-run drag, undo, or filter. Those were exercised in the browser during the mockup session the same day, and the source still matched that behaviour then.

The sections through “How to tell the three states apart” describe the prototype in `mockup/index.html` as it stood that day. The app in `web/` is a later pass the same day. It is summarised under [The app](#the-app) as it stood then, not as a living inventory. Questions that were still open, and must not be invented while coding unless a kept-current doc has since decided them, are under [Open design](#open-design-do-not-invent).

## Why it looks like this

The product owner asked for an ADHD-friendly kanban: playful, colourful, and 8-bit, with tactile sound still to come, so that checking a step and moving a card through To do, Doing, and Done feels satisfying. The board stays a kanban. There is no score, rank, streak, or collectible. The same owner later named [Krillion](https://krillion.io/) and [Geographido](https://geographido.com/) as the visual references for that playfulness: 8-bit, CRT, hand-drawn, animated, and tactile. See [docs/adr/0009-visual-references.md](docs/adr/0009-visual-references.md). The page does not draw a CRT overlay.

That request is a design intent, not a clinical result. The same record covers the other ADHD-oriented choices already in the page: Doing stays expanded while the other columns stay short, Pick for me suggests one card, due dates are written on the card without a red alarm, motion and sound can be turned down, and undo reverses a move. Each one is tied to a free source where a source exists. The typeface split has no ADHD-specific source and is marked that way. See [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md). The mockup’s current beeps are a placeholder for the tactile sounds, not that design.

## Original plan

A kanban that stays obviously a kanban. Progress should feel good. No scores, ranks, streaks, or collectibles.

- Columns: To do, Doing, Done. No cap on Doing.
- Doing cards show subtasks (five, then “show N more”). To do and Done stay collapsed to a progress bar until opened.
- Checking the first subtask moves To do → Doing. Unchecking does not send it back. The last subtask does not auto-move; the card offers Move to Done.
- Resting card: title, category tab, progress, and priority or due date only if set. Open card: subtasks, tiny first step, priority, due date, repeat, colour, notes and links. Empty fields are small “add …” controls.
- Always visible: three columns, one add control, filter, undo, settings, Pick for me on To do, an archive box on Done.
- Also intended, kept out of the way: custom categories, preset colours overridable per card, optional High / Medium / Low priority, optional due dates with a gentle due-soon label, recurring tasks, notes and links, an archive of finished cards, export/import, undo plus Ctrl+Z / Cmd+Z.
- Look: cream page, flat yellow / lavender / mint columns, thick black outlines, hard shadows, folder tabs, chunky pixel title, readable task text.
- Later product stack (not this mockup): React, TypeScript, Vite, mobile-friendly site, then Firebase and Google sign-in. Until then, browser storage. A streak display was researched and rejected for the product (no flame that snaps to zero). It was never part of the mockup.

## Milestones

| Milestone | Status |
| --- | --- |
| Single-file clickable mockup with sample tasks | Implemented. Board render observed in the browser. |
| Add, rename, filter chip, settings (progress, motion, sound), undo | Implemented. Undo after a drag was used in the browser. |
| First-check moves To do → Doing; Move to Done is manual; uncheck does not move back | Implemented in `toggleSub` and `finish`. Not re-clicked for this log. |
| Drag reorder with a 2px insertion line | Implemented. Verified in the browser earlier the same day (reorder within and across columns, same-slot drop does not undo). |
| Column headers without counts | Implemented and verified. Card progress numbers remain. |
| Custom 16×16 pixel icons, pencil at 32px | Implemented. Toolbar, die, archive, and pencil were looked at in the browser. |
| Tactile sound effects, persistence, archive behaviour, real recurrence, export/import, accounts, React app, streaks | Planned only. Tactile sound is the intended reward audio. The beeps in the file are a placeholder. |

## Deviations from the plan

| Plan | What shipped | Why |
| --- | --- | --- |
| React, TypeScript, Vite, then Firebase | One HTML file | The request was a mockup to look at and click before more design talk. |
| Save on every change (browser storage until Firebase) | Memory only; refresh restores the sample | A mockup that resets is easier to demo. Storage was left for the real app. |
| Archive stores finished cards | Archive button is drawn and has no handler | The control was needed so the column header matched the layout. The box itself was not designed in this pass. |
| Recurring tasks | Repeat toggles the label `"Weekly"` or clears it | Shows the field on the open card without a scheduler. |
| Custom categories | Categories are whatever string is already on a card. Filter lists those strings. New cards are always “Personal”. | No category editor was built. |
| Notes and links | One textarea. Placeholder mentions a Drive link. Text is not parsed into links. | Enough to show the field. |
| Empty fields as “add …” buttons | Open card uses that wording for priority, due date, repeat, and the tiny-step placeholder. Colour always has a value, so it shows the colour name. | Matches the open-card sketch for the fields that can be empty. |
| Export / import | Absent | Not started. |
| Streaks | Absent | Research concluded against a breakable flame. The mockup never included a streak. |

## Incomplete or abandoned

- **Abandoned for the product, never coded:** streak counter, points, ranks, collectibles, a setup wizard, native/PWA install.
- **Deferred:** tactile sound effects (the intended reward audio), the real app, Firebase, Google sign-in, `localStorage` or any other save, export/import, a working archive, recurrence that creates or resets tasks, adding or editing subtask titles, deleting a card, creating a category.
- **Present but partial:** sound is a placeholder tick when a subtask is checked and three notes when a card is cleared. Nothing plays on uncheck. Motion and sound are not restored by undo. The SVG filter `#ink` in the page is not referenced by any element.

## Known limitations

- Reload wipes every edit, including the board name.
- A card with no subtasks never shows **Move to Done** (`finish` is only offered when every subtask is checked and there is at least one).
- To do → Doing runs only when a check makes the completed count exactly 1. The sample “Network design in Packet Tracer” card already has one subtask done, so checking another does not move it.
- **Pick for me** only sets a short hop highlight. It sorts a copy of the visible To do list; it does not reorder the board.
- Due copy is not one phrase everywhere. A date that is tomorrow is the badge “Due tomorrow!” on a collapsed card, and “due Saturday” (or whatever that weekday is) on an expanded Doing card.
- Overdue dates use the same yellow badge style as other due badges. There is no red warning state.
- Settings progress choice overrides each card. With no choice, a card uses its own style, and any card with more than 10 subtasks uses a percent bar. The sample “Plan holiday gifts” card is marked percent on its own.
- Undo leaves out motion, sound, date format, and opening or closing the card. Ctrl+Z / Cmd+Z is ignored while an input or textarea is focused. Shift+Ctrl+Z is not redo. There is no redo stack.
- Below 980px the three columns stack. Drag still uses mouse drag events; touch dragging is not implemented.
- `mockup/icons/__pycache__/` is a leftover from a deleted icon-drawing script. Nothing in the page reads it.

## The app

Built in `web/` on 18 December 2026, after the prototype. Firebase and Google sign-in were not part of this pass.

| Piece | Status |
| --- | --- |
| React, TypeScript, Vite port of the board, the column rules, undo, filter, settings, Pick for me, and the placeholder beeps | Implemented. Checked in the browser the same day: first check moves To do to Doing, Move to Done is manual, filter chip, settings percent, add, delete, undo, and a pointer drag into Doing. |
| Save on each change in `localStorage` (`dopamine-kanban-v1`) | Implemented. A reload kept an added card and a card that had been moved to Done. Undo was empty after that reload. Shape: [docs/adr/0007-browser-save.md](docs/adr/0007-browser-save.md). |
| Export and import of that same JSON | Implemented in Settings. Import of a bad file is refused by `parseSaved`, which the unit tests cover. The happy-path file was not round-tripped in the browser in this pass. |
| Add, rename, and remove a step; delete a card | Implemented. Add a step and delete-then-undo were used in the browser. |
| Pointer drag for mouse and touch, columns stacking under 980px | Implemented. A synthesized pointer drag moved a card. At 390px wide the three columns stacked. A finger was not used. |
| Vitest for movement, pick order, undo, and import refusal | Implemented (`npm test`). |
| Due-date format in Settings: Fri, Dec 18 or mm/dd/yyyy | Implemented. Saved with the board. Older saves with no `dateFormat` stay on Fri, Dec 18. Checked in the browser: the toggle, a collapsed due line, the open-card button, a reload, and undo leaving the format in place. |
| Settings as a window, with page and column colours | Implemented. The gear opens a dialog. Filter stays a menu. Background, To do, Doing, and Done are colour squares, the same control as card colour. Saved on `theme`. Older saves with no `theme` keep cream, yellow, lilac, and mint. Undo does not restore colours. Checked in the browser: the dialog, the swatch grids, page and column colours, Escape, the dimmed page, a reload, and a 390px-wide window. |
| Done cards fade and show a centered check instead of “✓ Cleared” | Implemented. `check.svg` keeps the supplied thick mark. Done cards use `check-thin.svg`, the same shape with a thinner stroke. |
| Category on the open card | Implemented. The field changes that card only. A new card still starts as Personal. An empty name becomes Personal. The filter lists each distinct category still on a card, and clears itself when that name is no longer used. Checked in the browser: the field, the card tab, and a filter that listed the new name once and showed only that card. |
| Archive: drag a card onto the toolbar box, open lid while hovering, click to list and put back | Implemented in the app. The prototype button is still unwired. See [docs/adr/0008-archive-repeat-sound.md](docs/adr/0008-archive-repeat-sound.md). |
| Repeat: one next copy on the due date, no stack of missed days | Implemented in the app. The prototype still only stores the label. |
| Tactile clicks: tick, Doing click, Done knock, off until Sound is on | Implemented in the app. The prototype still uses the placeholder beep and chime. |
| Spin for me: a wheel of visible To do tasks, Even by default, Urgent in Settings, confirm moves the card to the top of To do | Implemented in the app. Checked in the browser: the wheel waits until SPIN, a landed card moves to the top of To do and hops, Escape leaves the order alone, Even slices are equal, Urgent slices follow the weights, and motion off skips the spin. The prototype still uses the die. See [docs/adr/0003-column-movement-rules.md](docs/adr/0003-column-movement-rules.md). |
| Opening links, accounts | Not built. |

The prototype file was not given these features. It still resets on refresh.

## Open design, do not invent

These were left undesigned on purpose. The controls that exist today stay as they are until someone decides the open point. Do not fill them in as a side effect of other work.

- **Archive, repeat, and sound.** Decided for the app in [docs/adr/0008-archive-repeat-sound.md](docs/adr/0008-archive-repeat-sound.md). Drag a card onto the toolbar box to file it, and put it back from the list. A repeating card stays in Done and one unchecked copy appears in To do on the next due date. Sound is a tick, a Doing click, and a Done knock. The prototype still has the unwired box, the unscheduled label, and the placeholder beeps.
- **Categories.** Decided: the open card edits that card’s category. Other cards that share the old name stay as they are. The filter lists each distinct name still on a card.
- **Notes and links.** The field is plain text. A pasted link is not opened. Still open: how a link should open.

Scores, streaks, ranks, collectibles, a setup wizard, and a native or PWA install stay out of the product unless someone asks again.

## How to tell the three states apart

- If a control is visible and wired in `mockup/index.html`, it is implemented.
- If this log says verified, a person clicked or dragged it in the browser during the mockup session. There is no automated test that re-checks it.
- If a feature appears only in this log’s plan section, it is not in the product.
