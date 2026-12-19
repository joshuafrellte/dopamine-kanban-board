# ADHD Kanban Board

A kanban for people who want progress to feel immediate, including people with ADHD. The colourful 8-bit look, the moment a card changes column, and the optional clicks are design choices for that feeling. They are not a treatment, and the research behind them is linked in [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md). The playfulness, 8-bit pixels, CRT flavour, hand-drawn art, animation, and tactile clicks take their cue from [Krillion](https://krillion.io/) and [Geographido](https://geographido.com/), recorded in [docs/adr/0009-visual-references.md](docs/adr/0009-visual-references.md).

The board people use is the app in `web/`. It runs in the browser, saves on this computer, and has no account. `mockup/index.html` is the earlier clickable prototype. That page still forgets everything on refresh.

## Core features

What the app does:

- Three columns: **To do**, **Doing**, and **Done**.
- Add a task to the bottom of To do. Open a card to edit its title, category, steps, tiny first step, priority, due date, repeat, colour, and notes. A new task starts as Personal. Delete a card from the open card. A task that is still as it was when you added it deletes immediately. Any other task asks first.
- Drag a card onto the archive box in the toolbar to file it. The lid opens while the card is over the box. Click the box to see what is filed, and put a card back in the column it left.
- Check steps on Doing cards and in the open card. The first completed step on a To do card moves that card to Doing. Finishing every step shows **Move to Done**; nothing moves to Done by itself.
- Drag a card up, down, or into another column, with a mouse or a finger. A thin line marks the drop slot. Dropping it on the archive box files it instead.
- Set a card to repeat daily, weekly, or every few days. The finished card stays in Done. One next copy appears in To do on the due date, with its steps unchecked. Missed intervals do not pile up.
- Filter by a category written on a card. The list shows each distinct category once. The active filter is a chip.
- **Spin for me** opens a wheel of the visible To do tasks. Slice colours are a new mix each time it opens. Even slices are the default. Urgent, in Settings, gives sooner and higher-priority tasks a larger slice. **Let's go** moves the landed card to the top of To do. Closing before that leaves the order alone.
- Undo the last board change with the undo button or Ctrl+Z / Cmd+Z (up to 40 steps). Typing in a field keeps normal text undo.
- Rename the board (up to 18 characters).
- Settings opens in a window for light or dark appearance, progress style (blocks or percent), bar look (flat or 8-bit), checkbox look (flat or 8-bit), due-date format (weekday or mm/dd/yyyy), page and column colours, motion, and sound. Sound is off until turned on. Colour choices are squares, including a custom hex or RGBA colour. Dark mode keeps those colours as outlines on black and gray surfaces.
- The board is written to this browser on each change. Export downloads that save. Import replaces the board with a file of the same shape.

What you hear, if sound is on, is a short click when a step is checked, a fuller click when a card enters Doing, a peg click as the wheel turns, and a short 8-bit celebration when the wheel stops or a card reaches Done.

A full click-path is in [docs/USER_GUIDE.md](docs/USER_GUIDE.md). Why the board looks like this is in [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md). Archive, repeat, and the clicks are recorded in [docs/adr/0008-archive-repeat-sound.md](docs/adr/0008-archive-repeat-sound.md). Work that is still only planned (opening links, accounts) is listed in [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md).

## Technology stack

- React, TypeScript, and Vite in `web/`.
- Board rules are plain functions, checked with Vitest.
- The save is one `localStorage` key. There is no server and no account. See [docs/adr/0007-browser-save.md](docs/adr/0007-browser-save.md).
- [Google Fonts](https://fonts.google.com/): Press Start 2P, Pixelify Sans, Silkscreen, Bricolage Grotesque. Body text falls back to Segoe UI if the font request fails.
- Pixel icons are the SVG files in `mockup/icons/`. The app loads those same files.
- Optional sound uses the browser Web Audio API. There is no audio file.
- The prototype remains one HTML file, `mockup/index.html`, with no package manifest of its own.

## Installation and setup

From `web/`:

```bash
npm install
npm run dev
```

Open the local address Vite prints (usually `http://localhost:5173/`).

```bash
npm test
npm run build
```

`npm test` runs the board-rule checks. `npm run build` typechecks and writes `web/dist/`.

The page loads fonts from `fonts.googleapis.com`. Without a network connection the layout still works; the pixel title and headings use the browser’s monospace fallback.

To open the prototype instead:

```bash
cd mockup
python -m http.server 8765
```

Then open `http://127.0.0.1:8765/`. Python is only a way to serve that folder. It is not part of the app.

## Development commands

| Command | Where | What it does |
| --- | --- | --- |
| `npm run dev` | `web/` | Dev server with reload |
| `npm test` | `web/` | Vitest for column rules, undo, and import checks |
| `npm run build` | `web/` | Typecheck and production build |
| `npm run lint` | `web/` | Oxlint |

There is no browser test suite. After a UI change, use the affected control in the running app. Icon art is the SVG files in `mockup/icons/`.

## Documentation

- [User guide](docs/USER_GUIDE.md) — how to use the app
- [Architecture](docs/ARCHITECTURE.md) — how the app is put together
- [Codebase guide](docs/CODEBASE_GUIDE.md) — where to change things
- [Implementation log](IMPLEMENTATION_LOG.md) — what was built, and what is still only a reminder
- [Architecture decision records](docs/adr/) — why the board is shaped this way
- [AGENTS.md](AGENTS.md) — notes for coding agents
