# FocusGhost

Desktop focus companion (Electron, React, TypeScript) for macOS and Windows.
Started at BroncoHacks 2026. Now in wrap-up for the 1.0 release: finish the
Windows checks in #44 and fix what they find. No new features. Whether to archive
the repo after that is still undecided (#44).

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
- For AI in development, copy `.env.example` to `.env` and add your Gemini key, the
  only one the app needs. A key saved in settings wins over it.

## Rules

- The renderer never calls OS or AI APIs. Everything goes through
  `window.electronAPI`.
- A new IPC channel also needs `src/preload.ts` and `src/renderer/electron.d.ts`.
  A changed payload needs `src/shared/ipc-validators.ts`.
- Nudge logic (`src/main/drift/`, `fireNudge`, session timing) is being rebuilt
  with the nudge redesign. PRs that change shared code
  (`src/shared/ipc-contract.ts`, `src/main.ts`, classification) call it out for
  review.
- Backboard (memory across sessions) is off: `BACKBOARD_ENABLED` in
  `src/main/ai/backboardService.ts`. Its code stays until #76 decides.
- AI calls need a fallback. A bad response must never crash the app.

## Gotchas

- `get-windows` and `electron-store` stay external in `vite.main.config.ts`. Load
  `get-windows` with a dynamic `import()`.
- On macOS, `get-windows` needs Screen Recording permission. Keep its
  Accessibility check off: it only adds browser URLs, which the app doesn't use.
- Before opening a new packaged build on macOS, remove focusghost from System
  Settings > Privacy & Security > Screen Recording. Otherwise the new build
  doesn't get the permission.
- On Windows, native modules may need Visual Studio Build Tools.
- Nudges use production timings by default. Set `NUDGE_PROFILE=dev` in `.env` and
  restart for short ones. Both sets are in `src/main/drift/driftConstants.ts`.
- For screenshots and recordings, `HIDE_DEV_TOOLS=1 npm start` hides the nudge
  tester button. `NUDGE_PROFILE=dev` still works with it. Packaged builds ignore it.
- Packaged builds never read `.env` and always use production timings. Their AI
  uses the Gemini key saved in settings, or built-in text without one.
- The saved key never goes back to the renderer. `src/main/ai/geminiKey.ts` only
  uses `safeStorage` when a key is saved or being saved, because on macOS that can
  show a keychain prompt. The app isn't signed with an Apple certificate, so every
  new build can ask again.
- `forge.config.ts` packages `node_modules` for the external modules, and unpacks
  `get-windows` because its helper must be a real file.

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
- If a PR changes what the README or PRIVACY.md says, it updates them.
- Every PR includes:
  - before and after screenshots for UI changes (current app vs. new design)
  - what was tested, and on which OS
  - what the reviewer should check on the other OS
