# Using the board

This is a mockup of a colourful kanban. It is meant to be usable by people with ADHD, and by anyone else who wants a task to feel finished when it moves forward. The bright columns, chunky pixels, and the hop when a card lands are there so that moment is obvious. They are a design choice, not a medical treatment. The notes behind that choice, with links, are in the [design record](adr/0006-adhd-reward.md). Fuller click sounds are still to come. Turn **Sound** on in settings if you want the temporary beeps.

Nothing is saved. Refresh the page and the sample board comes back, including the name “My board”. There is no account to create.

Open `mockup/index.html`. The page needs a network connection only to load its fonts. The board still works offline, with plainer type.

## What’s on the page

- The coloured title is the board name. The pencil beside it renames it.
- Along the top: add a task (green plus), filter (funnel), undo (curved arrow), settings (gear).
- Three columns: **To do** (yellow), **Doing** (lavender), **Done** (mint).
- **Pick for me** (the die) sits on To do. **Archive** (the box) sits on Done. The box does not do anything yet.
- Hover a picture-button to see its name.

On a narrow window the columns sit one under another.

## Tasks

Each card has a folder tab with its category (for example IT188 or Personal) and a title.

- **To do** and **Done** cards stay short: title, a progress bar when the task has steps, and a due date or priority if one was set. Done cards also say **Cleared**.
- **Doing** cards are open on the board. They list steps. If there are more than five, **show N more** reveals the rest.
- Click a card (not a checkbox or button) to open it. Press Escape or **Close**, or click the dim area around it, to leave.

The sample board already has tasks. You cannot add, rename, or delete individual steps, and you cannot delete a card.

### Add a task

Press the green plus. A “New task” card appears at the top of To do, in the Personal category. If that name is taken, the next one is “New task 2”, and so on. Open it to rename it (up to 80 characters). If you clear the title and leave the field, it becomes “New task” again.

### Move work along

- Check the first unfinished step on a To do card that has no steps done yet. The card moves to Doing. Unchecking a step never sends a card backward.
- When every step is checked, the card glows and shows **Move to Done**. Press that when you mean it. The card does not jump to Done on its own.
- A task with no steps has no **Move to Done** button. Drag it if you want it in another column.

### Drag

Grab a card by its body, not by a checkbox or button. A black line shows where it will land: above a card, between cards, or at the bottom. Drop it. Dropping it on its current slot changes nothing.

### Pick for me

Press the die. One To do card hops. The board prefers a sooner due date, then High over Medium over Low over no priority. The card stays where it is. If To do has nothing in the current filter, the page says To do is clear (that message is for screen readers).

### Open card

- **Tiny first step** — a short note to yourself.
- **Priority** — press to cycle High, Medium, Low, and none.
- **Due date** — press the button and use the date picker. Clearing the date removes it.
- **Repeat** — press to mark the card Weekly, press again to clear it. The mockup does not create the next occurrence.
- **Card colour** — press to cycle the preset colours.
- **Notes and links** — plain text. Pasted links stay text; they are not opened as links.

Collapsed cards show a yellow due badge for today (“Due today”), tomorrow (“Due tomorrow!”), or an overdue date. Other future dates show as a line of text. Doing cards phrase a date in the next week as a weekday (“due Saturday”) instead of “tomorrow”.

## Filter

Press the funnel and choose a category, or **All**. Categories are the tabs already on cards. A chip under the toolbar shows the active filter; press the chip to clear it. Columns with no match say “Nothing in this filter.”

## Undo

Press the curved arrow, or Ctrl+Z (Cmd+Z on a Mac), when you are not typing in a field. Undo puts back the board name, cards, filter, and progress style. It does not redo, and it does not restore the motion or sound switches. The button looks faded when there is nothing to undo. About forty changes are kept.

## Rename the board

Press the pencil, type up to 18 characters, and press Enter or click away. Escape keeps the old name. An empty name also keeps the old name.

## Settings

Press the gear.

- **Progress** — **Blocks** draws one segment per step. **Percent** draws one bar. Press the active choice again to let each card decide. Cards with more than ten steps always use a percent bar when you have not forced a style.
- **Motion** — turns hover, settle, and the confetti burst on or off. If your system asks for reduced motion, motion starts off.
- **Sound** — off until you turn it on. A short tick plays when you check a step. A short three-note chime plays when you move a card to Done. Unchecking is silent.

## Troubleshooting

| What you see | What it means |
| --- | --- |
| Edits vanished after a refresh | Expected. This mockup does not save. |
| Undo does nothing while typing | Ctrl+Z edits the text. Click outside the field, then undo. |
| Archive does nothing | The button is only visual. |
| A To do card did not move when you checked a step | It moves only the first time a step becomes the card’s only completed step. If one step was already done, check marks stay and the card stays put. Drag it, or move it with **Move to Done** once every step is checked. |
| The title or headings look plain | The pixel fonts did not load. Check the network, then reload. |
| Columns are in one stack | The window is under 980 pixels wide. Widen it for three columns. |

## Questions

**Is my work stored?** No.

**Can I sign in?** No.

**Can I get finished cards back from the archive box?** No. Done cards stay in the Done column. The box has no action.

**Why is there no score or streak?** The card itself moves. That change is the reward, in the moment, instead of a point total. Colour and sound are part of making that moment noticeable. The research that choice leans on, and the limits of it, are in the [design record](adr/0006-adhd-reward.md). The richer click-and-move sounds are not in this mockup yet.
