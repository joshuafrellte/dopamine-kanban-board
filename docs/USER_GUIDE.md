# Using the board

This is a colourful kanban. It is meant to be usable by people with ADHD, and by anyone else who wants a task to feel finished when it moves forward. The bright columns, chunky pixels, and the hop when a card lands are there so that moment is obvious. They are a design choice, not a medical treatment. The notes behind that choice, with links, are in the [design record](adr/0006-adhd-reward.md). The playful 8-bit, hand-drawn, animated feel, including its CRT flavour, follows Krillion and Geographido; that note is in the [visual references](adr/0009-visual-references.md). Turn **Sound** on in settings if you want the clicks.

The app remembers the board in this browser. Closing the tab does not wipe it. There is no account. Another computer, or a cleared site storage, starts from the sample again unless you import a file you exported.

The older page at `mockup/index.html` is a prototype. It still forgets every edit on refresh, and it cannot add, rename, or delete steps.

From the `web` folder, run `npm install` once, then `npm run dev`, and open the address it prints.

## What’s on the page

- The coloured title is the board name. The pencil beside it renames it.
- Along the top, from the left of that group: archive (the box), filter (funnel), undo (curved arrow), settings (gear).
- Three columns: **To do** (yellow), **Doing** (lavender), **Done** (mint).
- **Spin for me** (the colour wheel) sits on To do.
- Hover a picture-button to see its name.

On a narrow window the columns sit one under another. A card can be dragged with a mouse or a finger.

## Tasks

Each card has a folder tab with its category (for example IT188 or Personal) and a title.

- **To do** and **Done** cards stay short: title, a progress bar when the task has steps, and a due date or priority if one was set. A Done card is faded, and a green check sits in its center.
- **Doing** cards are open on the board. They list steps. If there are more than five, **show N more** reveals the rest.
- Click a card (not a checkbox or button) to open it. The step’s words are part of the card, so they open it too. Only the box marks that step done. Press Escape or the X, or click the dim area around it, to leave. The open card leaves the same space above and below. When the steps, notes, or other fields need more room, the card scrolls inside that height.

The first visit starts from a sample board. After that, what you see is what this browser saved.

### Add a task

At the bottom of **To do** is a green plus button, as wide as the cards. Press it. A “New task” card appears at the bottom of To do, above that button, in the Personal category. If that name is taken, the next one is “New task 2”, and so on. Open it to rename it (up to 80 characters) and to change its category. If you clear the title and leave the field, it becomes “New task” again.

### Steps

On the open card, **Add a step** appends a step named “New step” (then “New step 2”, and so on). Edit the name in the row. **×** removes that step. An empty name becomes “New step” when you leave the field.

### Delete a card

On the open card, press the red button with the trash bin. A task you just added, and have not changed, leaves straight away. Any other task asks first. **Cancel** is the blue button with the back arrow and keeps the task. **Confirm** is the red button with the trash bin and deletes it. Undo puts a deleted card back.

### Move work along

- Press the box beside the first unfinished step on a To do card that has no steps done yet. The card moves to Doing. The words next to the box do not check it. Unchecking a step never sends a card backward.
- When every step is checked, the card glows and shows **Move to Done**. Press that when you mean it. The card does not jump to Done on its own.
- A task with no steps has no **Move to Done** button. Drag it if you want it in another column.

### Drag

Grab a card by its body, not by a checkbox or button. A black line shows where it will land: above a card, between cards, or at the bottom. Drop it. Dropping it on its current slot changes nothing. The same gesture works with a finger. Dropping a card on the archive box files it. The box lid opens while the card is over that button.

### Spin for me

Press the colour wheel on To do. A wheel opens over a darkened board, with one slice for every task you can see in To do. Slice colours are a new mix each time the wheel opens. Press **SPIN**. It starts fast and slows down, and each slice that passes the red pointer clicks if Sound is on. Space during the spin skips to the result. When it stops, the landed task is named, pixel confetti falls, and a short 8-bit celebration plays if Sound is on. **Let's go** puts that card at the top of To do and closes the wheel. The card stays in To do. Escape, or the dark area, before **Let's go** leaves the list as it was. If To do has nothing in the current filter, the wheel does not open and the page says To do is clear (that message is for screen readers).

**Even**, the starting choice in Settings, makes every slice the same size. **Urgent** makes a sooner due date and a higher priority a bigger slice. High and due today is the widest. A task with no priority and no date stays the narrowest, and it can still win.

### Archive

The box is the leftmost button in the top toolbar. Drag a card onto it to file that card. It leaves the board. Press the box, with no drag, to open the list. **Put back** returns that card to the end of the column it left. An empty box says so. Undo also puts back a card you filed during this visit. After a refresh, the list is still there and the undo stack is not.

### Open card

- **Category** — the name on the card’s tab. A new task starts as Personal. Type another name (up to 40 characters) and leave the field, or press Enter. That changes this card only. An empty name becomes Personal again. The label at the top of the open card updates as you type.
- **Tiny first step** — a short note to yourself.
- **Priority** — press to cycle High, Medium, Low, and none.
- **Due date** — press the button. A calendar opens. Press a day to set it, or **Clear date** to remove it.
- **Repeat** — press the button and choose **None**, **Daily**, **Weekly**, or **Every** plus a number of days. When you move that card to Done, it stays there with its steps checked. The next copy appears at the bottom of To do on the next due date, with the steps unchecked. The date is counted from the due date, or from the day you finished if you did not set one. A late finish skips ahead to a future date, so you do not get a second card the same day. If you open the app after missing several intervals, one card is waiting, not one for each missed day. There is no count of misses. Clearing the repeat, deleting the card, or archiving it while it is still in To do or Doing stops the next copies. Archiving the finished card does not.
- **Card colour** — the button is a square of the card’s colour. Press it and choose another square from the grid.
- **Notes and links** — plain text. Pasted links stay text; they are not opened as links.

Collapsed cards show a yellow due badge for today (“Due today”), tomorrow (“Due tomorrow!”), or an overdue date. Other future dates show as a line of text. Doing cards phrase a date in the next week as a weekday (“due Saturday”). Settings can switch those dates to mm/dd/yyyy. Today and tomorrow stay worded that way on a collapsed card.

## Filter

Press the funnel and choose a category, or **All**. The list is every distinct category written on a card, in the order those names first appear. A chip under the toolbar shows the active filter; press the chip to clear it. Columns with no match say “Nothing in this filter.” Changing one card’s category does not rename the others. If the active filter names a category that no card uses anymore, the filter clears.

## Undo

Press the curved arrow, or Ctrl+Z (Cmd+Z on a Mac), when you are not typing in a field. Undo puts back the board name, cards, the archive list, repeating schedules, filter, and progress style. Motion, sound, date format, and colours stay as they are. The button looks faded when there is nothing to undo. About forty changes are kept. They last for this visit only. Refresh keeps the board and clears the undo stack.

## Rename the board

Hover the board title, or the small space beside it, to show the pencil. Press the pencil, type up to 18 characters, and press Enter or click away. Escape keeps the old name. An empty name also keeps the old name.

## Settings

Press the gear. Settings opens in a window on top of the board. Press ×, press Escape, or click the dimmed page to close it. If a colour grid is open, Escape closes that grid first. The window leaves the same space above and below. When the settings need more room, the window scrolls inside that height. The filter stays a small menu. Each choice shows a small preview of that look.

- **Appearance** — a small sun-and-moon switch for **Light** or **Dark**. Dark turns the page, columns, cards, and windows into black and gray, and the text turns light. The colour choices stay as you set them. In dark mode those choices paint outlines: a column colour outlines that column, and a card colour outlines that card. The add-task button, the progress bars, and the icons keep their colours. The Background colour is kept for Light and does not paint the dark page.
- **Colours** — **Background** paints the page in Light. **To do**, **Doing**, and **Done** paint those columns in Light, and outline them in Dark. Background is a square of the current colour. Each column is a small card in that colour, with a pencil and a matching square. Press a square or a card and choose another colour. The grid has the eight colours. The bottom row opens **Custom**, a colour picker with hex and RGBA. The squares do not spell out colour names. The starting colours are cream for the page, yellow for To do, lilac for Doing, and mint for Done. A save from before this choice keeps those colours.
- **Progress** — **Blocks** draws one segment per step. **Percent** draws one bar. Press the active choice again to let each card decide. Cards with more than ten steps always use a percent bar when you have not forced a style.
- **Bar look** — **8-bit** is the starting look: each corner pixel is clipped, the bar has a short hard shadow, and the green fill is lighter on top and darker at the bottom. **Flat** is a thin outline and a plain green fill. The count beside the bar stays the same. The choice is saved. Undo does not change it. A save from before this choice opens on 8-bit.
- **Checkbox look** — **8-bit** is the starting look: a small square with a hard shadow, a white box when the step is open, and a green box with a white check when it is done. Checking a step switches straight from the open box to the checked box. **Flat** is the earlier square with a plain green fill. Both looks use the same box size. The choice is saved. Undo does not change it. A save from before this choice opens on 8-bit.
- **Date format** — **Fri, Dec 18** is the starting choice: a short weekday, then the month and day. **mm/dd/yyyy** writes the same dates as numbers, such as 12/18/2026. The choice covers the due line on a card and the due button on the open card.
- **Wheel** — **Even** gives every visible To do task the same slice. **Urgent** gives sooner due dates and higher priorities a larger slice. The choice is saved. Undo does not change it. A save from before this choice stays on Even.
- **Motion** — turns hover, settle, the finish confetti, and the wheel spin on or off. If your system asks for reduced motion, motion starts off the first time you open the app. After that, the switch is whatever you last saved. With motion off, **SPIN** names the task straight away, with no spin and no confetti. Finishing a task also skips the confetti.
- **Sound** — off until you turn it on. A short click plays when you check a step. A slightly fuller click plays when a card enters Doing. The same short 8-bit celebration as the wheel plays when a card reaches Done, whether you press **Move to Done** or drop it there. The first check that moves a card plays only the Doing click. The wheel adds a peg click each time a slice passes, and that celebration when it stops. Unchecking, reordering inside a column, and dropping a card back in To do are silent.
- **Export** downloads `kanban-board.json`. **Import** replaces the board with a file of that shape. A file that is not a board is refused, and the page says so. Import can be undone once. Motion, sound, the wheel choice, date format, and colours from the file stay even if you undo the cards. A file saved before the date choice existed opens with **Fri, Dec 18**. A file saved before the colour choice existed opens with the starting colours. A file saved before the wheel choice existed opens on **Even**. A file saved before the bar look choice existed opens on **8-bit**. A file saved before the checkbox look choice existed opens on **8-bit**.

## Troubleshooting

| What you see | What it means |
| --- | --- |
| The sample board is back | This browser had no save, or site data was cleared. Import a file if you exported one. |
| Undo does nothing while typing | Ctrl+Z edits the text. Click outside the field, then undo. |
| Undo does nothing after a refresh | The undo stack is not saved. The board itself is. |
| The archive list is empty | Nothing has been dragged onto the box in this browser, or each card was put back. |
| A To do card did not move when you checked a step | It moves only the first time a step becomes the card’s only completed step. If one step was already done, check marks stay and the card stays put. Drag it, or move it with **Move to Done** once every step is checked. |
| The title or headings look plain | The pixel fonts did not load. Check the network, then reload. |
| Columns are in one stack | The window is under 980 pixels wide. Widen it for three columns. |
| “That file is not a board.” | The import is not the JSON this app exports. |

## Questions

**Is my work stored?** Yes, in this browser, until site data is cleared. Export a file if you want a copy you can move.

**Can I sign in?** No.

**Can I get a card back from the archive box?** Yes. Press the box and choose **Put back**. The card returns to the column it left.

**Why is there no score or streak?** The card itself moves. That change is the reward, in the moment, instead of a point total. Colour and sound are part of making that moment noticeable. The research that choice leans on, and the limits of it, are in the [design record](adr/0006-adhd-reward.md).
