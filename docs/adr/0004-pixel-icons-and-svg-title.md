# ADR 0004: Draw pixel icons and the board title as SVG

- **Status:** Accepted
- **Date:** 2026-12-18

## Context

The look is playful and colourful, with an 8-bit touch: chunky pixels, thick ink outlines, a short board name in a banded orange–pink–purple fill. The product owner points that feel at [Krillion](https://krillion.io/) and [Geographido](https://geographido.com/): playful, 8-bit, CRT, hand-drawn, animated, and tactile ([ADR 0009](0009-visual-references.md)). That look is a design choice for a board meant to feel rewarding to use, including for people with ADHD. What the research does and does not say about colour is [ADR 0006](0006-adhd-reward.md). Early icon libraries looked too fine. A CSS text stroke on Press Start 2P ate the letter fill.

## Decision

- Icons are hand-built 16×16 SVGs in `mockup/icons/`, displayed at 48×48 (pencil 32×32, checkbox 16×16) with `image-rendering: pixelated`. The 8-bit checkbox pair is 10×10 and is still displayed at 16×16. Shapes use square `<rect>`s and `shape-rendering="crispEdges"`.
- The board title is three SVG `<text>` nodes (shadow, stroke, gradient fill), measured with `getComputedTextLength()` and written only through `setLogo()`. The name is capped at 18 characters.

## Alternatives

- A pixel-icon library such as [pixelarticons](https://github.com/halfmage/pixelarticons). During the mockup session those sets were swapped in and then removed. The current tree has no icon-library import; only the custom SVGs remain.
- Icon font or CSS-drawn shapes.
- HTML text with `-webkit-text-stroke` for the title.

## Rationale

16×16 scales by an integer at the toolbar and pencil sizes (3 CSS pixels and 2). Flat and 8-bit checkboxes share the 16px size so the checklist stays even. The 8-bit pair is drawn from a 10×10 grid because that is the supplied sprite. A 12×12 grid would not divide into the 32px pencil. Owning the SVGs keeps outline, shade, and silhouette in the same grid. SVG text can fill and stroke the same glyphs; the CSS stroke could not.

## Consequences

- Replacing an icon means editing the SVG and bumping the `?v=` on its `<img>` src. The page does not inline the files.
- The title cannot be `textContent` on the `<h1>`; that would wipe the SVG. `render()` calls `setLogo` unless a rename is in progress.
- Fonts still come from Google. If they fail, the SVG text falls back to monospace and `setLogo` still measures whatever font is in use.
- A deleted generator left `mockup/icons/__pycache__/`. It is not part of the decision and is not used.
