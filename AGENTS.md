# FocusGhost

Desktop focus companion (Electron, React, TypeScript) for macOS and Windows.
Started at BroncoHacks 2026. Now in wrap-up: finish the nudge redesign, then
archive. No new features.

## Design docs

- Read DESIGN.md before any UI change: tokens, type, components, nudge specs.
- Read PRODUCT.md for copy rules, session states, and nudge behavior.
- Call it "drifting" in copy, never "distraction". Existing code names such as
  the `distraction` category stay; don't rename them in a UI PR.

## Commands

- `npm start` runs the app. `npm run lint` lints. `npx tsc --noEmit` typechecks.
- Use npm 11. npm 12 makes install scripts opt-in, and Electron needs its own.
- Lint already reports 4 `import/no-unresolved` errors in `vite.*.config.ts`.
  Don't add new ones.
- `npm run make` only builds for the OS it runs on.
- Copy `.env.example` to `.env` and add your API keys.

## Rules

- The renderer never calls OS or AI APIs. Everything goes through
  `window.electronAPI`.
- A new IPC channel also needs `src/preload.ts` and `src/renderer/electron.d.ts`.
  A changed payload needs `src/shared/ipc-validators.ts`.
- Nudge logic (`src/main/drift/`, `fireNudge`, session timing) is being rebuilt
  with the nudge redesign. PRs that change shared code
  (`src/shared/ipc-contract.ts`, `src/main.ts`, classification) call it out for
  review.
- AI calls need a fallback. A bad response must never crash the app.

## Gotchas

- `active-win` and `electron-store` stay external in `vite.main.config.ts`. Load
  `active-win` with a dynamic `import()`.
- On macOS, `active-win` needs Accessibility and Screen Recording permission.
- On Windows, native modules may need Visual Studio Build Tools.
- Timings in `src/main/drift/driftConstants.ts` and `DEFAULT_SETTINGS` are demo
  values until the nudge infrastructure PR adds a dev profile; production
  defaults live in PRODUCT.md.

## Every nudge PR

- Matches its mockup and DESIGN.md.
- New nudges play no sound or voice and use no Gemini text.
- Respects `prefers-reduced-motion`.
- Follows the nudge order and quiet period in PRODUCT.md (idle and blocking skip
  the quiet period).

## Git and pull requests

- `main` is protected. Work as one issue, one branch, one PR.
- Branches: `type/short-description`. Commits: Conventional Commits, one logical
  change each.
- No co-author trailers or AI credit in commits, PRs, or issues.
- Every PR includes:
  - before and after screenshots for UI changes (current app vs. new design)
  - what was tested, and on which OS
  - what the reviewer should check on the other OS
