# ADR 0003: Move cards forward under explicit rules

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

The board has three columns and no Doing limit. The interaction that was agreed: starting a task should move it, finishing a task should be a deliberate click, and undoing a checkbox should not bounce the card backward.

## Decision

Implemented in `toggleSub`, `finish`, and `moveCard`:

- Checking a subtask moves the card from To do to Doing only when that check makes the completed count exactly 1.
- Unchecking never changes the column.
- When every subtask is done and there is at least one, the card shows **Move to Done**. `finish()` moves it. The last check does not.
- Drag may place a card in any column, in a chosen slot. A drop on the current slot is ignored and does not create an undo entry.
- **Pick for me** highlights a To do card and does not move it.

## Alternatives

- Auto-move to Done when the last subtask is checked.
- A Doing column with a work-in-progress cap.
- Pick for me moves the chosen card to the top or into Doing.

## Rationale

Auto-moving on the last check hides the moment the task is actually finished. A cap on Doing was considered and rejected so the column would not block starting. Pick for me is a suggestion, so it leaves order alone.

## Consequences

- Cards with zero subtasks cannot be finished with the button. Drag is the only column change for them.
- A To do card that already has one subtask done (the sample network card does) will not move on a later check.
- `finish()` inserts at the top of Done via `placeInColumn`. Drag to Done uses the drop slot instead. The two paths do not share insertion code.
