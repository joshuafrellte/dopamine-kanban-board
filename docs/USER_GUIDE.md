# Using the board

This is a colourful kanban. It is meant to be usable by people with ADHD, and by anyone else who wants a task to feel finished when it moves forward. The bright columns, chunky pixels, and the hop when a card lands are there so that moment is obvious. They are a design choice, not a medical treatment. The notes behind that choice, with links, are in the [design record](adr/0006-adhd-reward.md). Fuller click sounds are still to come. Turn **Sound** on in settings if you want the temporary beeps.

The app remembers the board in this browser. Closing the tab does not wipe it. There is no account. Another computer, or a cleared site storage, starts from the sample again unless you import a file you exported.

The older page at `mockup/index.html` is a prototype. It still forgets every edit on refresh, and it cannot add, rename, or delete steps.

From the `web` folder, run `npm install` once, then `npm run dev`, and open the address it prints.

## What’s on the page

- The coloured title is the board name. The pencil beside it renames it.
- Along the top: filter (funnel), undo (curved arrow), settings (gear).
- Three columns: **To do** (yellow), **Doing** (lavender), **Done** (mint).
- **Pick for me** (the die) sits on To do. **Archive** (the box) sits on Done. The box does not do anything yet.
- Hover a picture-button to see its name.

On a narrow window the columns sit one under another. A card can be dragged with a mouse or a finger.

## Tasks

Each card has a folder tab with its category (for example IT188 or Personal) and a title.

- **To do** and **Done** cards stay short: title, a progress bar when the task has steps, and a due date or priority if one was set. A Done card is faded, and a green check sits in its center.
- **Doing** cards are open on the board. They list steps. If there are more than five, **show N more** reveals the rest.
- Click a card (not a checkbox or button) to open it. The step’s words are part of the card, so they open it too. Only the box marks that step done. Press Escape or the X, or click the dim area around it, to leave.

The first visit starts from a sample board. After that, what you see is what this browser saved.

### Add a task

At the bottom of **To do** is a green plus button, as wide as the cards. Press it. A “New task” card appears at the bottom of To do, above that button, in the Personal category. If that name is taken, the next one is “New task 2”, and so on. Open it to rename it (up to 80 characters). If you clear the title and leave the field, it becomes “New task” again.

### Steps

On the open card, **Add a step** appends a step named “New step” (then “New step 2”, and so on). Edit the name in the row. **×** removes that step. An empty name becomes “New step” when you leave the field.

### Delete a card

On the open card, press the red button with the trash bin. A task you just added, and have not changed, leaves straight away. Any other task asks first. **Cancel** is the blue button with the back arrow and keeps the task. **Confirm** is the red button with the trash bin and deletes it. Undo puts a deleted card back.

### Move work along

- Press the box beside the first unfinished step on a To do card that has no steps done yet. The card moves to Doing. The words next to the box do not check it. Unchecking a step never sends a card backward.
- When every step is checked, the card glows and shows **Move to Done**. Press that when you mean it. The card does not jump to Done on its own.
- A task with no steps has no **Move to Done** button. Drag it if you want it in another column.

### Drag

Grab a card by its body, not by a checkbox or button. A black line shows where it will land: above a card, between cards, or at the bottom. Drop it. Dropping it on its current slot changes nothing. The same gesture works with a finger.

### Pick for me

Press the die. One To do card hops. The board prefers a sooner due date, then High over Medium over Low over no priority. The card stays where it is. If To do has nothing in the current filter, the page says To do is clear (that message is for screen readers).

### Open card

- **Tiny first step** — a short note to yourself.
- **Priority** — press to cycle High, Medium, Low, and none.
- **Due date** — press the button. A calendar opens. Press a day to set it, or **Clear date** to remove it.
- **Repeat** — press the button and choose **None**, **Daily**, **Weekly**, or **Every** plus a number of days. The app stores that choice and does not create the next occurrence.
- **Card colour** — the button is a square of the card’s colour. Press it and choose another square from the grid.
- **Notes and links** — plain text. Pasted links stay text; they are not opened as links.

Collapsed cards show a yellow due badge for today (“Due today”), tomorrow (“Due tomorrow!”), or an overdue date. Other future dates show as a line of text. Doing cards phrase a date in the next week as a weekday (“due Saturday”). Settings can switch those dates to mm/dd/yyyy. Today and tomorrow stay worded that way on a collapsed card.

## Filter

Press the funnel and choose a category, or **All**. Categories are the tabs already on cards. A chip under the toolbar shows the active filter; press the chip to clear it. Columns with no match say “Nothing in this filter.” New cards are always Personal. There is no screen for renaming a category everywhere.

## Undo

Press the curved arrow, or Ctrl+Z (Cmd+Z on a Mac), when you are not typing in a field. Undo puts back the board name, cards, filter, and progress style. Motion, sound, and date format stay as they are. The button looks faded when there is nothing to undo. About forty changes are kept. They last for this visit only. Refresh keeps the board and clears the undo stack.

## Rename the board

Press the pencil, type up to 18 characters, and press Enter or click away. Escape keeps the old name. An empty name also keeps the old name.

## Settings

Press the gear.

- **Progress** — **Blocks** draws one segment per step. **Percent** draws one bar. Press the active choice again to let each card decide. Cards with more than ten steps always use a percent bar when you have not forced a style.
- **Date format** — **Fri, Dec 18** is the starting choice: a short weekday, then the month and day. **mm/dd/yyyy** writes the same dates as numbers, such as 12/18/2026. The choice covers the due line on a card and the due button on the open card.
- **Motion** — turns hover, settle, and the pixel burst on or off. If your system asks for reduced motion, motion starts off the first time you open the app. After that, the switch is whatever you last saved.
- **Sound** — off until you turn it on. A short tick plays when you check a step. A short three-note chime plays when you move a card to Done. Unchecking is silent.
- **Export** downloads `kanban-board.json`. **Import** replaces the board with a file of that shape. A file that is not a board is refused, and the page says so. Import can be undone once. Motion, sound, and date format from the file stay even if you undo the cards. A file saved before this choice existed opens with **Fri, Dec 18**.

## Troubleshooting

| What you see | What it means |
| --- | --- |
| The sample board is back | This browser had no save, or site data was cleared. Import a file if you exported one. |
| Undo does nothing while typing | Ctrl+Z edits the text. Click outside the field, then undo. |
| Undo does nothing after a refresh | The undo stack is not saved. The board itself is. |
| Archive does nothing | The button is only visual. |
| A To do card did not move when you checked a step | It moves only the first time a step becomes the card’s only completed step. If one step was already done, check marks stay and the card stays put. Drag it, or move it with **Move to Done** once every step is checked. |
| The title or headings look plain | The pixel fonts did not load. Check the network, then reload. |
| Columns are in one stack | The window is under 980 pixels wide. Widen it for three columns. |
| “That file is not a board.” | The import is not the JSON this app exports. |

## Questions

**Is my work stored?** Yes, in this browser, until site data is cleared. Export a file if you want a copy you can move.

**Can I sign in?** No.

**Can I get finished cards back from the archive box?** No. Done cards stay in the Done column. The box has no action.

**Why is there no score or streak?** The card itself moves. That change is the reward, in the moment, instead of a point total. Colour and sound are part of making that moment noticeable. The research that choice leans on, and the limits of it, are in the [design record](adr/0006-adhd-reward.md). The richer click-and-move sounds are not in this app yet.
