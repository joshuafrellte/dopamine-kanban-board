# ADR 0010: Dark mode uses gray surfaces and coloured outlines

- **Status:** Accepted. Dark mode no longer swaps in a second colour palette.
- **Date:** 2026-12-19

## Context

Dark mode first mapped each of the eight light theme colours to a darkened partner. Those partners looked muddy next to each other, and a later set that locked one lightness still filled the page and columns with dark colour. The product owner asked to drop that partner palette, keep the Light and Dark toggle, and give dark mode a black-to-gray look. In that look, the page and column colour choices, and a card’s colour, paint only the outline.

The dark reference they attached is a task board with a near-black page, charcoal panels, light text, and a few saturated accents. No public page for that screenshot was given, and none was found. The kanban still keeps its own 8-bit neobrutalist chunk: thick outlines and hard offset shadows ([ADR 0009](0009-visual-references.md)).

No source was found that tests a dark kanban palette for people with ADHD. The research limits on colour stay in [ADR 0006](0006-adhd-reward.md).

## Decision

Dark mode paints the page, columns, cards, and dialogs in shades from black to gray, with light text. The saved theme colours stay the light names or the custom colour. They are not rewritten when the toggle changes.

In dark mode:

- The page stays black. The Background colour is kept for light mode and does not paint the dark page.
- To do, Doing, and Done colours paint the column outline and its hard shadow.
- A card’s colour paints that card’s outline and hard shadow, including the open card. The category tab uses the lighter tab colour for its outline.
- The add-task button, the progress bars, and the pixel icons keep their colours.

A save or import that still names an old dark partner, such as `creamDark`, loads the matching light name.

## Consequences

- The colour grid shows the eight light colours and Custom. The dark partner squares are gone.
- Light mode still fills the page, columns, and cards with the chosen colours.
- Cards, settings, and the open card use light text in dark mode so the gray fills stay readable.
