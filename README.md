# ADHD Kanban Board

A clickable mockup of a kanban for people who want progress to feel immediate, including people with ADHD. The colourful 8-bit look, the moment a card changes column, and planned tactile sounds are design choices for that feeling. They are not a treatment, and the research behind them is linked in [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md). The page is a prototype: the board, sample tasks, and settings live in the browser tab and disappear on refresh. There is no account, server, or saved data.

## Core features

What the page actually does:

- Three columns: **To do**, **Doing**, and **Done**.
- Add a task to the top of To do.
- Open a card to edit its title, tiny first step, priority, due date, a weekly/off repeat label, colour, and notes.
- Check subtasks on Doing cards and in the open card. The first completed subtask on a To do card moves that card to Doing. Finishing every subtask shows **Move to Done**; nothing moves to Done by itself.
- Drag a card up, down, or into another column. A thin line marks the drop slot.
- Filter by a category that already exists on a card. The active filter is a chip.
- **Pick for me** highlights one To do card (sooner due date, then higher priority). It does not move the card.
- Undo the last board change with the undo button or Ctrl+Z / Cmd+Z (up to 40 steps). Typing in a field keeps normal text undo.
- Rename the board (up to 18 characters).
- Settings for progress style (blocks or percent), motion, and sound. Sound is off until turned on.

What you hear today, if sound is on, is a short beep when a step is checked and a short chime when a card reaches Done. The fuller tactile sound design is planned, not in this file yet.

A full click-path is in [docs/USER_GUIDE.md](docs/USER_GUIDE.md). Why the board looks like this is in [docs/adr/0006-adhd-reward.md](docs/adr/0006-adhd-reward.md). Planned work that is **not** in this mockup (tactile sound, saving, archive, accounts, a real app) is listed in [IMPLEMENTATION_LOG.md](IMPLEMENTATION_LOG.md).

## Technology stack

- One HTML file with embedded CSS and JavaScript. No framework, bundler, or package manifest.
- [Google Fonts](https://fonts.google.com/): Press Start 2P, Pixelify Sans, Silkscreen, Bricolage Grotesque. Body text falls back to Segoe UI if the font request fails.
- Pixel icons are local SVG files in `mockup/icons/`.
- Optional sound uses the browser Web Audio API. There is no audio file.

## Installation and setup

No install step. From this folder, open `mockup/index.html` in a browser.

The page loads fonts from `fonts.googleapis.com`. Without a network connection the layout still works; the pixel title and headings use the browser’s monospace fallback.

To serve the folder instead of opening the file directly (optional; Python is not part of the project):

```bash
cd mockup
python -m http.server 8765
```

Then open `http://127.0.0.1:8765/`.

## Development commands

There is no build, lint, or test command. Edit `mockup/index.html` and reload the browser. Icon art is the SVG files in `mockup/icons/`; the page requests them with `?v=2` so a replaced icon is not stuck in cache.

## Documentation

- [User guide](docs/USER_GUIDE.md) — how to use the mockup
- [Architecture](docs/ARCHITECTURE.md) — how the page is put together
- [Codebase guide](docs/CODEBASE_GUIDE.md) — where to change things
- [Implementation log](IMPLEMENTATION_LOG.md) — what was built, what was only planned
- [Architecture decision records](docs/adr/) — why the mockup is shaped this way
- [AGENTS.md](AGENTS.md) — notes for coding agents
