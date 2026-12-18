# ADR 0005: Keep feedback quiet and off to the side

- **Status:** Accepted
- **Date:** 2026-12-18
- **Record:** Snapshot of the mockup’s switches. Not kept in step with the app. A difference from `web/` is expected. The app’s clicks are [ADR 0008](0008-archive-repeat-sound.md).

## Context

The product intent, including who the board is for and what is fair to say about ADHD, is [ADR 0006](0006-adhd-reward.md). This record is only the switches the mockup actually has. A streak that snaps to zero was discussed against apps that punish a missed day (Duolingo, Finch, Todoist, Loop Habit Tracker) and was not built. That comparison is product research from the design session, not a clinical finding.

## Decision

- No score, rank, streak, or collectible UI exists, and none should be added unless asked.
- Sound defaults off. Turning it on plays a quiet square-wave tick when a subtask is checked and a short triangle-wave triad when a card is cleared. Unchecking is silent.
- Motion defaults on unless `prefers-reduced-motion: reduce` matches. It covers hover, the settle and pick animations, the progress-bar width transition, and the finish burst. Settings can turn it off; `body.still` then disables animations and transitions.
- The pixel burst runs only from `finish()` (**Move to Done**), and only while motion is on. Checking a subtask does not burst. Nothing in the code prevents two sounds from overlapping if two checks happen close together.
- Due dates use a yellow badge or a plain line. There is no red overdue style.

## Alternatives

- Sound on by default.
- A streak strip (the researched “4 of the last 7” design).
- Confetti on every completed subtask.

## Rationale

The page should be usable with no setup, so sound stays off until it is turned on. The mockup’s beeps are the placeholder described above. The app’s clicks are [ADR 0008](0008-archive-repeat-sound.md). A streak strip was researched and not built. The mockup does not include one.

## Consequences

- The settings window is the only place motion and sound appear. They are not in the undo snapshot.
- Anyone opening the file hears nothing until they opt in.
- A future streak is a new feature with its own decision, not an unfinished control in this page.
