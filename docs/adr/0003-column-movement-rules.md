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
- **Spin for me** opens a wheel of the visible To do cards. **Let's go** moves the landed card to the top of that list and leaves it in To do. Closing the wheel before that does not reorder. An empty To do does not open the wheel.

## Alternatives

- Auto-move to Done when the last subtask is checked.
- A Doing column with a work-in-progress cap.
- Leave the chosen card where it is and only highlight it. This was the earlier rule. On 18 December 2026 the owner replaced it: after **Let's go**, the landed card is first in To do.
- Move the landed card into Doing. Rejected. Starting the task stays a separate action.

## Rationale

Auto-moving on the last check hides the moment the task is actually finished. A cap on Doing was considered and rejected so the column would not block starting. The wheel is a choice the person confirms. Until **Let's go**, the list stays as it is. After that, the chosen card is first in To do so it is the one in front of them.

## Consequences

- Cards with zero subtasks cannot be finished with the button. Drag is the only column change for them.
- A To do card that already has one subtask done (the sample network card does) will not move on a later check.
- `finish()` inserts at the top of Done via `placeInColumn`. Drag to Done uses the drop slot instead. The two paths do not share insertion code.
