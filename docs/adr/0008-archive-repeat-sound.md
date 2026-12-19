# ADR 0008: File finished cards, repeat one at a time, and click instead of chime

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

The board’s reward is the moment a card moves, not a score ([ADR 0006](0006-adhd-reward.md)). Three controls were drawn before they had a behaviour: the archive box, the repeat field, and the sound switch. The switch played a square-wave beep and a three-note chime. This record is the behaviour chosen for the app in `web/`. The prototype file is unchanged apart from the new open-box icon living beside the others.

People with ADHD are often described as having a harder time holding a long list in working memory while they organise it. A CHADD article by Heller and Copper says a crowded visual list taxes that memory and makes it easier to ignore the items that matter ([CHADD, Keeping Organized Goes Beyond a Task List](https://chadd.org/adhd-news/adhd-news-adults/keeping-organized-goes-beyond-a-task-list/)). CHADD’s short guide on lists says to cross an item off or remove it once it is done, and to keep the daily list short ([CHADD, Manage Time with To-Do Lists](https://chadd.org/wp-content/uploads/2021/03/QF_Time_Management_with_Lists_and_Day_Planners-Kaiser5.pdf)). Neither source tested this board. Personal Kanban’s practice is to look at Done, then file the cards rather than delete them ([Personal Kanban, Getting Beyond Done](https://personalkanban.com/pk/primers-getting-beyond-donewhen-to-archive/)).

A repeating task has to come back without punishing a missed day. Things warns that a fixed daily schedule can stack a copy for every missed day ([Things, Choosing a Repeat Pattern](https://culturedcode.com/things/support/articles/3743733/)). Todoist, when a repeating task is completed so late that the next date has also passed, moves it to a future date instead of leaving another overdue copy ([Todoist, Introduction to recurring dates](https://www.todoist.com/help/todoist/features/introduction-to-recurring-dates-YUYVJJAV)). Those are product behaviours, not clinical results. This board already rejected a streak that snaps to zero ([ADR 0005](0005-calm-defaults.md)).

Sound is feedback in the same moment as the action, and it stays optional ([ADR 0006](0006-adhd-reward.md)). Material Design says a sound that plays often must stay short enough to bear repetition, and a richer sound is for a rare moment ([Material Design, Applying sound to UI](https://m2.material.io/design/sound/applying-sound-to-ui.html)). There is no `prefers-reduced-sound` query, so the existing Sound switch remains the control ([ADR 0005](0005-calm-defaults.md)).

## Decision

- The archive box is the leftmost toolbar button. Dragging a card onto it files that card. While the pointer is over the button, the icon is the same chest with the lid open. A click opens the list. **Put back** returns the card to the end of the column it left. Undo does the same for a drop in this visit. The list is saved. Archiving the card that is still in To do or Doing stops its future repeats. Archiving a Done receipt does not.
- A card set to daily, weekly, or every N days stays in Done when it is finished, steps still checked. The next copy is one card, added to the bottom of To do on the due date, with steps unchecked. The date is counted from the card’s due date, or from the day it was finished if it had none. If that next date is still today or earlier, the schedule jumps forward until the date is in the future, so finishing late does not drop a second card today. Opening the app after several missed intervals still adds one card, dated on the scheduled day, not one per missed interval. There is no missed-count and no streak. Clearing the repeat, deleting, or archiving the active copy stops the schedule. Dragging the Done receipt back into To do or Doing blocks a second copy.
- With Sound on, a check that does not move the card is a very short high click, and a card entering Doing is a slightly fuller click. A card reaching Done plays the same four-note square-wave celebration as the wheel, whether the card was moved with **Move to Done** or dropped on Done. The first check that moves a card plays only the Doing click. The wheel adds a shorter peg click each time a slice passes the pointer, and that celebration when the wheel stops. Uncheck, hover, typing, reordering inside a column, and a drop back to To do are silent. Card sounds are noise through a band-pass filter. The celebration is a short square-wave arpeggio, not a song, and nothing is an audio file. With motion on, a card reaching Done also plays the same falling pixel confetti as the wheel.

## Alternatives

- Cards leave Done on their own after a day. Rejected. The finish should stay visible until the person decides the column is in the way.
- The box deletes cards and keeps them only on the undo stack. Rejected. Undo is not saved, so a reload would be a delete. CHADD’s list advice is to remove a finished item from the working list, not to throw away the record.
- The same card jumps back to To do with its steps cleared. Rejected. That erases the receipt at the moment of finishing.
- A copy appears in To do the instant the card is finished. Rejected. Tomorrow’s task would sit in today’s list.
- One copy per missed day. Rejected. Things shows how that pile grows, and a pile of overdue copies is the sort of crowded list the CHADD article warns about.
- Keep the beep and the three-note chime. Rejected. A tune on every completion is a louder, rarer-style sound on a frequent action. Material’s rule is the other way around.
- A sound for unchecking or for a missed repeat. Rejected. [ADR 0006](0006-adhd-reward.md) says the sound marks progress and does not punish a miss.

## Consequences

- `archived` and `schedules` are part of `dopamine-kanban-v1`. A save without them loads as empty. Both are on the undo snapshot. See [ADR 0007](0007-browser-save.md).
- The next copy is created when the app loads, and when a visible tab notices a new local day. Nothing runs while the tab is closed.
- Notes stay plain text. Opening a pasted link is still undecided.
