---
name: FocusGhost
description: A quiet, always-on-top desktop focus companion — perceptive, low-key, honest.
colors:
  # Surfaces
  app-bg: "#111111"
  nudge-bg: "#0f1419"
  surface: "#1a1a1a"
  surface-hover: "#222222"
  surface-raised: "rgba(255,255,255,0.055)"
  ink-void: "#0a0a0a"

  # Borders (all 0.5px inside app window)
  border: "rgba(255,255,255,0.06)"
  border-soft: "rgba(255,255,255,0.08)"
  border-hover: "rgba(255,255,255,0.14)"
  border-strong: "rgba(255,255,255,0.25)"

  # Text
  text-white: "#ffffff"
  text-primary: "#e5e5e5"
  text-strong: "#f5f5f5"
  text-secondary: "#a3a3a3"
  text-muted: "#737373"
  text-faint: "#525252"
  text-invert: "#0a0a0a"

  # Session state colors (used in ambient status, tray dot, category badges)
  # Rule: these colors appear only when describing what the user is doing right now.
  state-focused: "#2dd4bf"
  state-neutral: "#737373"
  state-drifting: "#facc15"
  state-blocked: "#f87171"
  state-success: "#34d399"

  # Ghost mascot tints (distinct from UI accent — slightly desaturated)
  ghost-calm: "#5dd8e6"
  ghost-concerned: "#7dc8d8"
  ghost-thinking: "#6fc4d4"
  ghost-happy: "#6fe0d4"
  ghost-sleepy: "#6fb8c8"
  # ghost-angry: TBD — needed for blocking nudge. Add when mascot state is defined.

  # Legacy / supplementary
  signal-blue: "#60a5fa"   # No longer a session state color. Available for future UI use.
  accent-violet: "#a78bfa" # Theme alternate
typography:
  heading:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "9px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.08em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "normal"
  nudge-headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
rounded:
  xs: "3px"
  sm: "5px"
  md: "6px"
  lg: "8px"
  chat: "10px"
  tell-me: "14px"
  composer: "18px"
  full: "999px"
spacing:
  xs: "3px"
  sm: "6px"
  md: "8px"
  lg: "12px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.state-focused}"
    textColor: "{colors.ink-void}"
    rounded: "{rounded.md}"
    padding: "11px 0"
    typography: "{typography.label}"
  button-primary-disabled:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-faint}"
    rounded: "{rounded.md}"
    padding: "11px 0"
  input-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
    typography: "{typography.body}"
  pill-duration:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.md}"
    padding: "8px 0"
  pill-duration-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.state-focused}"
    rounded: "{rounded.md}"
    padding: "8px 0"
  metric-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.sm}"
    padding: "8px 9px"
  nudge-overlay-idle:
    backgroundColor: "rgba(10,10,10,0.92)"
    layout: "fullscreen, all monitors"
    ghostState: "sleepy"
  nudge-card-blocking:
    backgroundColor: "{colors.nudge-bg}"
    rounded: "{rounded.lg}"
    border: "{colors.border-soft}"
    layout: "frameless, centered, screen-saver z-level"
    ghostState: "angry (TBD — see open flag in Section 5)"
  nudge-toast:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    border: "{colors.border-soft}"
    layout: "frameless, centered on screen, showInactive"
    ghostState: "concerned (drifting) | neutral (neutral idle)"
---

# Design System: FocusGhost

## 1. Overview

**Creative North Star: "The Quiet Companion"**

FocusGhost is a small always-on-top window that lives *beside* the user's real work, not in front of it. The visual system is built around restraint: near-black surfaces, hairline borders, a single soft accent glow that appears only when the companion has something to say. Nothing decorates for its own sake. The interface is perceptive and low-key by design — it should feel like a calm presence at the edge of the screen, invisible until it earns attention. Color is a signal, not a texture.

The system is dark-only and compact. The main window is a fixed **380px-wide frameless panel** (~620px tall expanded, ~80px collapsed), so this is not a responsive fluid layout — it is a single tuned column at a consistent size. Type is small and intentional (body 11px, headers 12px; nudge popups reach up to 22px — nothing smaller than 9px or larger than 22px in-app without a real reason). Density is high, and the accent color carries state (focused, selection, active) while the session state colors (teal/amber/red/gray) carry semantic meaning.

**Nudge surfaces are the explicit exception to the 380px constraint.** The idle overlay is fullscreen across all monitors. The blocking card is a separate centered frameless window. Drifting and neutral toasts are small frameless windows centered on screen. These are Electron windows, not in-app modals.

This system explicitly rejects three things: the **blocker/nanny** look (no aggressive reds-as-punishment, no lock-out chrome), the **corporate productivity dashboard** (no dense chart grids, no KPI tiles competing for attention), and the **generic AI-chatbot wrapper** (the ghost is an ambient presence, not a text box bolted onto a shell).

**Key Characteristics:**
- Near-black tonal surfaces (`#111` → `#1a1a1a`) with hairline `0.5px` white-alpha borders
- Session state colors: teal = focused, gray = neutral, amber = drifting, red = blocked (escalation of drifting)
- Signal Blue (`#60a5fa`) is no longer a session state color — it was the old "research" category, which is retired
- Inter for all UI text + JetBrains Mono for every data number (timers, timestamps, metrics) — no exceptions
- Flat by default; the only glow belongs to the ghost mascot and active accent elements
- Compact, fixed 380px column — density over breathing room, but never cramped
- One visible nudge window at a time; nudge surfaces are separate Electron windows with `showInactive` where noted

## 2. Colors

A near-monochrome dark palette where session state colors and a single accent do all the talking. Surfaces stay grayscale. Color is earned — it only appears when describing what the user is doing right now.

### Surfaces
- **App Bg** (`#111111`): The window background and title bar.
- **Nudge Bg** (`#0f1419`): Background for popup/toast nudge windows. The moody deep panel.
- **Surface** (`#1a1a1a`): Every card, chip, input, pill, and component fill.
- **Surface Hover** (`#222222`): Input and interactive-surface hover state.
- **Surface Raised** (`rgba(255,255,255,0.055)`): Recap metric tiles.
- **Ink Void** (`#0a0a0a`): Text on accent buttons; the deepest tone.

### Session State Colors
These are the only fully-saturated colors in the palette. They appear exclusively when describing the user's current session state — in the tray dot, ambient status indicator, category badges, and state-reactive UI.

| token | value | meaning |
| --- | --- | --- |
| `state-focused` | `#2dd4bf` | focused — primary CTAs, tray dot, focus category |
| `state-neutral` | `#737373` | neutral — user on desktop, empty tab, file explorer, etc. |
| `state-drifting` | `#facc15` | drifting — tray dot and drifting indicators |
| `state-blocked` | `#f87171` | blocked — escalation of drifting when app is on the block list |
| `state-success` | `#34d399` | positive reinforcement — recap and milestone moments |

**The Escalation Rule.** Ambient status shows: teal (focused) → gray (neutral) → amber (drifting) → red (blocked). Red is not its own category — it's amber with a block flag. Red means "you're somewhere blocked," not "you failed." Low-alpha fills only (`rgba(248,113,113,0.10)`) in drift/block surfaces; never full-bleed red panels.

**Signal Blue** (`#60a5fa`): No longer a session state color. The old "research" category is retired in favor of focused/drifting/neutral. Available for future non-state UI use.

**Open flag — accent vs. drifting amber conflict.** `state-drifting` uses `#facc15`, the same value as the Companion Amber theme alternate. If a user selects the Amber theme, their focus accent and drifting indicator share the same color — the tray dot becomes unreadable. Resolve before shipping the theme system: either (a) remove Amber as a theme option and keep it purely semantic, or (b) use a distinct shade for the drifting indicator when the Amber theme is active.

### Ghost Mascot Tints
The ghost's body color is intentionally a touch desaturated from the focus-teal accent, so it reads as a character with its own color, not as a brand button.

| state | body tint | when |
| --- | --- | --- |
| calm | `#5dd8e6` | default — user is focused |
| concerned | `#7dc8d8` | drifting nudge |
| thinking | `#6fc4d4` | user is stuck |
| happy | `#6fe0d4` | win, milestone, welcome back |
| sleepy | `#6fb8c8` | idle nudge overlay |
| angry | TBD | blocking nudge — **open flag: state not yet defined in brand doc** |

The `angry` state is needed for the blocking nudge and not yet in the original 5-state table. Confirm whether to add a 6th state or intensify `concerned`. Also confirm which state covers the **neutral idle nudge** (closest candidate: `thinking`, but semantics don't perfectly match — decide before implementation).

### Named Rules
**The One Voice Rule.** The accent appears on the primary action, the current selection, and active-state indicators — nothing else. If a screen looks teal, delete accent until only the one thing that matters is teal.

**The Warm-Not-Punishing Rule.** Red means "blocked/drifting," never "bad." Low-alpha fills only. The tool watches *with* the user, not *over* them.

**The Don't-Introduce-a-Fifth-State-Color Rule.** teal / amber / red / gray covers every session state. Resist adding new saturated colors. If something needs color, ask whether it maps to an existing state.

## 3. Typography

**UI Font:** Inter (400 / 500 / 600 / 700), `system-ui, sans-serif` fallback
**Data Font:** JetBrains Mono (500), `ui-monospace, monospace` fallback, always `font-variant-numeric: tabular-nums`

The scale is small and intentional — this is a companion panel, not a landing page. Nothing smaller than 9px or larger than 22px in-app without a real reason.

### Scale
| role | family | size | weight | tracking | use |
| --- | --- | --- | --- | --- | --- |
| Nudge Headline | Inter | 22px | 700 | -0.02em | Big nudge overlays only (idle, blocking) |
| Heading | Inter | 12px | 600 | -0.01em | Screen titles ("what are you working on?") |
| Title | Inter | 11px | 600 | -0.01em | Card and section titles |
| Body | Inter | 11px | 400 | normal | Default reading text, chat, nudge body copy |
| Label | Inter | 9px | 500 | 0.08–0.12em UPPERCASE | Eyebrows, metric labels, category badges |
| Data / Mono | JetBrains Mono | 11px | 500 | normal, tabular | Every timer, timestamp, metric value, countdown |

### Named Rules
**The Every-Number-Is-Mono Rule.** Any digit the user reads as data — a countdown, an elapsed time, a switch count, a drift duration — is JetBrains Mono with `tabular-nums`. Inter never renders live data numbers.

**The No-Display-Type Rule.** The ceiling in-app is 22px and that's only for full-interrupt nudge headlines. The heading ceiling in the main window is 12px. No clamp(), no hero type.

**Letter-spacing matters.** Eyebrow labels track out (0.08–0.12em, UPPERCASE). Large mono numbers track in (-0.02em). Headers track in slightly (-0.01em).

## 4. Elevation

The system is **flat by default**. Depth comes entirely from tonal layering (`#111` app → `#1a1a1a` surface → `#0f1419` nudge panel) and `0.5px` hairline white-alpha borders. No drop-shadows on cards, chips, popups, or buttons. The **one exception** is glow: the ghost mascot and active accent elements carry a colored `drop-shadow` in the accent hue. This glow signals life and attention — it belongs only to the ghost and active accent state.

### Borders
All borders inside the app window are `0.5px`. Popup window buttons may use `1px` since they sit on a larger surface.

| token | value | use |
| --- | --- | --- |
| `border` | `rgba(255,255,255,0.06)` | between sections |
| `border-soft` | `rgba(255,255,255,0.08)` | cards, inputs |
| `border-hover` | `rgba(255,255,255,0.14)` | hover |
| `border-strong` | `rgba(255,255,255,0.25)` | emphasis |

### Named Rules
**The Glow-Is-The-Ghost's Rule.** Colored glow is reserved for the ghost mascot and active accent state only. If a card has a box-shadow, remove it.

## 5. Components

### Corners
| radius | use |
| --- | --- |
| 3px | category badge |
| 5px | small chips, metric tiles |
| 6px | inputs, duration pills, activity rows, default buttons |
| 8px | trail card, stuck card, popup window buttons |
| 10px | chat bubbles (asymmetric — see below) |
| 14px | "tell me which" chips |
| 18px | chat composer pill |
| 999px | toggles, status dots |

### Buttons
- **Primary:** Accent fill, `#0a0a0a` text, Inter 600 10px, `11px 0` padding, `6px` radius, full-width. Start button and primary nudge CTAs.
- **Disabled:** `#1a1a1a` fill, hairline border, `#525252` text, `not-allowed` cursor.
- **Ghost / Icon:** Transparent, no border, `#525252`–`#737373` icon. Hover lifts color, not fill.
- **Hover / Focus:** ~150ms transitions. `focus-visible` shows accent border (WCAG AA requirement).

### Chips (Metrics & Categories)
- **Metric Chip:** `#1a1a1a` fill, `0.5px` hairline border, `5px` radius, `8px 9px` padding. Uppercase 9px `#737373` label over JetBrains Mono 11px value; value tints by session state color.
- **Category Badge:** State-colored dot + low-alpha tinted fill + matching text. Fill is always the state color at `0.10–0.12` alpha, never solid. States: focused (`#2dd4bf`), drifting (`#facc15`), blocked (`#f87171`), neutral (`#737373`).

### Duration Pills
- **Unselected:** `#1a1a1a` fill, hairline border, `#a3a3a3` text, `6px` radius.
- **Selected:** Accent fill at ~12% alpha, accent border at ~50%, accent text.
- **Hover:** Faint accent wash (`{accent}0f`) + accent text.

### Inputs
- `#1a1a1a` fill, `0.5px` hairline border, `6px` radius, `10px 12px` padding, Inter 11px, `#e5e5e5` text.
- **Focus:** border shifts to accent at ~40% alpha.
- **Invalid:** border and inline indicator shift to `#f87171`.

### Ghost Chat Bubbles
- **Ghost message:** `#1a1a1a` surface, radius `2px 10px 10px 10px` (notched top-left, toward the ghost), left-aligned.
- **User message:** Accent-tinted, radius `10px 10px 2px 10px` (notched bottom-right), right-aligned.
- Asymmetric radii are a brand signature — keep them.

### Ghost Mascot
An animated SVG companion that reacts to `GhostMascotState`. It is the only element with personality and the only element with glow. A gentle `ghostFloat` idle animation drifts it ~2px up and rotates ±1°. Motion is reactive, never decorative.

**Ghost state → nudge mapping:**

| GhostMascotState | trigger / context | body tint |
| --- | --- | --- |
| `calm` | ambient — user focused | `#5dd8e6` |
| `concerned` | drifting nudge (stage B toast) | `#7dc8d8` |
| `thinking` | user declared "i'm stuck" | `#6fc4d4` |
| `happy` | post-idle welcome back, milestone | `#6fe0d4` |
| `sleepy` | idle nudge (fullscreen overlay) | `#6fb8c8` |
| `angry` | blocking nudge — **state not yet defined; add to mascot SVG before implementing blocking nudge** | TBD |

Open: the neutral idle nudge has no clear mascot state. Closest candidates are `thinking` or `concerned` at lower intensity. Decide before implementation.

### Nudge Surfaces

Nudges are separate Electron windows, not in-app modals. All except the idle overlay use `showInactive` — they never steal focus from the user's work. **One visible nudge window at a time.** Priority: `idle >= blocking > drifting > neutral > milestone`. A global quiet period (~60–90s) after any toast/overlay prevents stacking. A 2–3s debounce prevents double-firing on back-to-back poll ticks.

---

**Idle Overlay** (level 4 — full interrupt)
- Fullscreen dim across all monitors: `alwaysOnTop: 'screen-saver'`, `visibleOnAllWorkspaces`
- Background: `rgba(10,10,10,0.92)` — near-opaque, dark
- Ghost: `sleepy` — large, centered, breathing loop animation, drifting zzz particles
- Headline: "still there?" (22px, Inter 700, `#ffffff`)
- Body: "paused for you. pick up when you're ready." (11px, Inter 400, `#a3a3a3`)
- No CTAs. No auto-pause countdown. No auto-dismiss.
- Dismiss: any keyboard/mouse input → overlay fades out
- On return: ghost transitions to `happy`, main window shows transient "welcome back" line that auto-fades. No second OS notification.
- Session timer pauses for the full idle stretch; idle time logged as its own category.
- Suppress if foreground app is actively playing media/audio (passive media edge case).

---

**Blocking Card** (level 4 — full interrupt)
- Frameless centered window: `frame: false`, `alwaysOnTop: 'screen-saver'`, `visibleOnAllWorkspaces(visibleOnFullScreen: true)`
- Background: `#0f1419` (Nudge Bg), `0.5px` hairline border, `8px` radius
- Ghost: `angry` — animated (state TBD; see open flag above)
- Headline: "[app] is on your blocked list" (Inter 600, 12px, `#e5e5e5`)
- Body: rotating line from per-nudge list, e.g. "[app] again. [task] misses you." — no two identical consecutive lines; dynamic text uses actual app name and declared task.
- CTA 1: "back to focus" — primary button (accent fill, Ink Void text). Dismisses the card.
- CTA 2: "end session" — ghost/text button. Navigates to session summary.
- No auto-dismiss. No cooldown. If dismissed and user returns to the blocked app past threshold, card fires again.
- ElevenLabs ping plays on trigger.
- Trigger: near-immediate on blocked app detection, but with a short delay (~5–10s) to avoid firing on accidental tab switches.

---

**Drifting Toast** (level 3 — active; stage B of drifting escalation)
- Stage A (immediate, no window): dock bounce (`flashFrame()`) + ambient status shifts to amber. Stage B fires after threshold from stage A.
- Frameless window centered on screen: `showInactive`, `focusable: false`, `skipTaskbar: true`
- Background: `#1a1a1a`, `0.5px` hairline border, `8px` radius
- Ghost: `concerned` — small, inline
- Copy: same rotating-line format as blocking card; references actual drifting app and task.
- CTA 1: "okay" (dismiss)
- CTA 2: "snooze" — extends the threshold for this specific site/app for the remainder of the session
- CTA 3: ghost icon — opens AI chat in main window (same behavior as main window ghost icon)
- Auto-dismisses after ~10s if no interaction. No audio ping. Never steals focus.
- Timer semantics: each new drifting destination restarts its own clock. Snooze extends the clock for that destination only.

---

**Neutral Idle Toast** (level 3 — active)
- Identical Electron config, surface, sizing, and positioning to Drifting Toast.
- Ghost: `neutral` state (TBD — see open flag above)
- Fires after threshold of sustained neutral activity without switching to a focused or drifting app. Timer counts the neutral state as a whole — switching between neutral surfaces (empty tab → file explorer → desktop) does not reset the clock.
- CTA 1: "okay" (dismiss)
- CTA 2: ghost icon — opens AI chat
- Auto-dismisses after ~10s. No audio ping. Never steals focus.

## 6. Motion

Fades and slides only. No bounces, no spring overshoot beyond ~1.02× scale.

| timing | use |
| --- | --- |
| 150ms | hover state transitions |
| 350ms, cubic-bezier(0.16, 1, 0.3, 1) | screen / element entry (soft-out curve) |
| 500ms linear | progress fill |
| 4s loop, ~2px travel, ±1° rotation | ghost idle float |

Gentle infinite loops on the ghost mascot, the "live" pulse dot, and chat thinking dots. The launch portal animation is the *only* showy moment — it plays once on app open and never again. Don't add more of these.

All motion honors `prefers-reduced-motion`: reduce to a crossfade or instant state. The ghost float, portal, and trail already do this — maintain it for every new animation.

## 7. Iconography

Three sources. No icon font, no third-party library.

1. **Inline hand-drawn SVG** for the small functional set: gear (settings), collapse/expand corner brackets, send arrow, info icon. The whole vocabulary fits on one screen of code — keep it that way.
2. **App glyphs** for the activity feed: a 28×28 square with a monospaced glyph on a tinted background (e.g. `</>` blue for editors, `▶` red for YouTube). Unknown apps fall back to the first letter on gray; browser tabs may fall back to a favicon.
3. **Unicode micro-icons** as punctuation inside text: `↳` (stuck arrow), `◉` (pinned), `←` (back). Flat, tiny, inline — never standalone icon buttons.

## 8. Do's and Don'ts

### Do:
- **Do** keep every border inside the app window `0.5px` and use white-alpha hairlines.
- **Do** render every data number in JetBrains Mono with `tabular-nums`.
- **Do** use session state colors (teal/amber/red/gray) only to describe current user state — nowhere else.
- **Do** convey depth with tone (`#111` → `#1a1a1a` → `#0f1419`) and hairlines, not shadows.
- **Do** let the ghost be the one warm, glowing, characterful element.
- **Do** honor `prefers-reduced-motion` on every animation.
- **Do** meet WCAG AA contrast on every surface.
- **Do** use `showInactive` on all toast nudges — they must never steal focus.
- **Do** keep copy lowercase. The only exceptions are proper app names and user-typed input.

### Don't:
- **Don't** ship the **blocker/nanny** look — no full-bleed red panels, no lock-out chrome, no "you failed" states. Red means drifting/blocked at low alpha.
- **Don't** build a **corporate productivity dashboard** — no dense chart grids, no KPI hero tiles.
- **Don't** let the ghost degrade into a **generic AI-chatbot wrapper** — it is ambient and contextual.
- **Don't** put a box-shadow on a card, chip, popup, or button. Glow belongs only to the ghost and active accent.
- **Don't** use display-scale type in the main window. Ceiling is 12px for headers, 22px for full-interrupt nudge headlines only.
- **Don't** introduce a second UI font. Inter for text, JetBrains Mono for numbers.
- **Don't** use the accent as a background texture or gradient fill — it is a signal, not a surface.
- **Don't** introduce a fifth session state color. teal / amber / red / gray is the complete vocabulary.
- **Don't** use em dashes in copy. Use a hyphen with spaces (" - ") or a comma.
- **Don't** use title case. Everything in the app is lowercase except proper app names and user input.
