# ADR 0009: Take the look from Krillion and Geographido

- **Status:** Accepted as a visual reference. A CRT overlay is not drawn.
- **Date:** 2026-12-18

## Context

On 18 December 2026 the product owner asked that the board be recorded as inspired by the visual styles of [Krillion](https://krillion.io/) and [Geographido](https://geographido.com/). The qualities they named are playfulness, 8-bit graphics, a CRT feel, hand-drawn art, animation, and a tactile response.

Krillion is a daily trivia game. An unofficial skin that strips the original page describes that page as neon and CRT: scanlines, film grain, chromatic glitch, flicker, and a pixel terminal font ([Clean UI for Krillion](https://extscope.org/extension/eajjbhbjidagodhjfloabillgheghpoh)). Geographido is a set of illustrated geography games, including a cartogram puzzle and a globe ([Geographido](https://geographido.com/)). Neither site is a kanban. Neither published a measurement of this board. No source was found that tests whether copying those looks helps people with ADHD. The research limits on colour, motion, and sound stay in [ADR 0006](0006-adhd-reward.md).

## Decision

New visual work should feel like those two games: playful, 8-bit, hand-drawn, animated, and tactile, with a CRT flavour in the chunk and the glow rather than a pasted scanline filter.

What already points that way:

- Hand-built 16×16 pixel icons and the banded pixel title ([ADR 0004](0004-pixel-icons-and-svg-title.md)).
- A short hop when a card is picked, a settle when a card lands, and the wheel’s pixel confetti when a card is finished, while motion is on.
- Optional clicks on a check and on a column change ([ADR 0008](0008-archive-repeat-sound.md)).

The page does not draw scanlines, film grain, or flicker. Do not describe a CRT overlay as implemented.

## Alternatives

- Adopting a neobrutalist or pixel component kit. Rejected. Those kits restyle a whole app and do not carry Krillion’s or Geographido’s drawn game feel. The board keeps its own CSS.
- Adding a scanline or grain overlay so the CRT reference is literal. Not chosen. The owner named CRT as part of the inspiration. The current page stays flat colour, ink outlines, and hard shadows.

## Consequences

- Docs that describe the look should point here instead of inventing a new style source.
- A quieter board remains available: motion and sound can both be turned off ([ADR 0005](0005-calm-defaults.md)).
