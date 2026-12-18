# ADHD Kanban Board

A kanban for people who want progress to feel immediate, including people with ADHD. The colourful 8-bit look, the moment a card changes column, and planned tactile sounds are design choices for that feeling. They are not a treatment, and the research behind them is linked in [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md).

The board people use is the app in `web/`. It runs in the browser, saves on this computer, and has no account. `mockup/index.html` is the earlier clickable prototype. That page still forgets everything on refresh.

## Core features

What the app does:

- Three columns: **To do**, **Doing**, and **Done**.
- Add a task to the bottom of To do. Open a card to edit its title, steps, tiny first step, priority, due date, a weekly/off repeat label, colour, and notes. Delete a card from the open card. A task that is still as it was when you added it deletes immediately. Any other task asks first.
- Check steps on Doing cards and in the open card. The first completed step on a To do card moves that card to Doing. Finishing every step shows **Move to Done**; nothing moves to Done by itself.
- Drag a card up, down, or into another column, with a mouse or a finger. A thin line marks the drop slot.
- Filter by a category that already exists on a card. The active filter is a chip.
- **Pick for me** highlights one To do card (sooner due date, then higher priority). It does not move the card.
- Undo the last board change with the undo button or Ctrl+Z / Cmd+Z (up to 40 steps). Typing in a field keeps normal text undo.
- Rename the board (up to 18 characters).
- Settings for progress style (blocks or percent), due-date format (weekday or mm/dd/yyyy), motion, and sound. Sound is off until turned on.
- The board is written to this browser on each change. Export downloads that save. Import replaces the board with a file of the same shape.

What you hear today, if sound is on, is a short beep when a step is checked and a short chime when a card reaches Done. The fuller tactile sound design is planned, not in this app yet.

A full click-path is in [docs/USER_GUIDE.md](docs/USER_GUIDE.md). Why the board looks like this is in [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md). Work that is still only planned (tactile sound, archive, real repeat, accounts) is listed in [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md).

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
