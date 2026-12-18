# ADR 0001: Ship a single-file mockup before an application

- **Status:** Accepted
- **Date:** 2026-12-18
- **Record:** This decision is about the prototype. It is not a picture of the app in `web/`, and it is not rewritten when that app changes.

## Context

The board’s layout and interactions were still being settled. The intended product stack (React, TypeScript, Vite, later Firebase and Google sign-in) was discussed only as later work. The immediate request was a page people could click.

## Decision

The prototype is `mockup/index.html`: one document with its own CSS and script, plus SVG icons beside it. No framework, bundler, or package manifest.

## Alternatives

- Start the React + Vite app and treat the first screen as the mockup.
- A design file only, with no running page.

## Rationale

A single file can be opened and changed without a toolchain, which matches a prototype that is still being redrawn (icons, drag line, column headers). Standing up the real stack would have frozen structure before the interactions were tried.

## Consequences

- There is no component split, typecheck, or hot reload. Behaviour is easy to read and easy to tangle.
- The product stack is not started. Moving to it means a rewrite, not a migration.
- Firebase and sign-in stay out until someone asks and supplies configuration. See [IMPLEMENTATION_LOG.md](../../IMPLEMENTATION_LOG.md).
