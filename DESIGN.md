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
  nudge-text-muted: "#94a3b8" # Nudge surfaces only: body copy, quiet buttons, hints

  # Session state colors (used in ambient status, tray dot, category badges)
  # Rule: these colors appear only when describing what the user is doing right now.
  state-focused: "#2dd4bf"
  state-neutral: "#94a3b8"
  state-drifting: "#facc15"
  state-blocked: "#f87171"
  state-success: "#34d399"

  # Ghost mascot tints (distinct from UI accent — slightly desaturated)
  ghost-calm: "#5dd8e6"
  ghost-concerned: "#7dc8d8"
  ghost-thinking: "#6fc4d4"
  ghost-happy: "#6fe0d4"
  ghost-sleepy: "#6fb8c8"
  ghost-angry: "#7dc8d8"
  ghost-neutral: "#6fb8c8"

  # Nudge primary button
  nudge-action: "#5dd8e6"
  nudge-action-ink: "#08222a"

  # Legacy / supplementary
  signal-blue: "#60a5fa"   # No longer a session state color. Available for future UI use.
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
  button:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.02em"
  nudge-headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 500
    lineHeight: 1.18
    letterSpacing: "-0.01em"
  nudge-button:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "normal"
rounded:
  xs: "3px"
  sm: "5px"
  md: "6px"
  lg: "8px"
  chat: "10px"
  tell-me: "14px"
  toast: "14px"
  nudge-button: "14px"
  composer: "18px"
  nudge-card: "24px"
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
    typography: "{typography.button}"
  button-primary-disabled:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-faint}"
    rounded: "{rounded.md}"
    padding: "11px 0"
  button-nudge-primary:
    backgroundColor: "{colors.nudge-action}"
    textColor: "{colors.nudge-action-ink}"
    rounded: "{rounded.nudge-button}"
    padding: "0 26px"
    height: "54px"
    typography: "{typography.nudge-button}"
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
    backgroundColor: "rgba(8,10,14,0.82)"
    layout: "fullscreen, all monitors"
    ghostState: "sleepy"
  nudge-card-blocking:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.nudge-card}"
    border: "rgba(248,113,113,0.18)"
    shadow: "0 28px 80px rgba(0,0,0,0.55)"
    width: "660px"
    layout: "card centered in a fullscreen dimmed window, screen-saver z-level, takes focus"
    ghostState: "angry"
  nudge-toast:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.toast}"
    border: "{colors.border-soft}"
    shadow: "0 12px 40px rgba(0,0,0,0.45)"
    width: "384px"
    layout: "frameless, top-right of the screen, showInactive"
    ghostState: "concerned (drifting) | neutral (neutral idle)"
  collapsed-ghost:
    backgroundColor: "transparent"
    shadow: "buttons 0 8px 22px rgba(0,0,0,0.5)"
    width: "360px"
    height: "230px"
    layout: "frameless, clicks pass through except on the ghost and its open buttons, bottom-right first, then where it was left"
    ghostState: "calm | concerned | angry | neutral | sleepy"
---

# Design System: FocusGhost

## 1. Overview

**Creative North Star: "The Quiet Companion"**

FocusGhost is a small always-on-top window that lives *beside* the user's real work, not in front of it. The visual system is built around restraint: near-black surfaces, hairline borders, a single soft accent glow that appears only when the companion has something to say. Nothing decorates for its own sake. The interface is perceptive and low-key by design — it should feel like a calm presence at the edge of the screen, invisible until it earns attention. Color is a signal, not a texture.

The system is dark-only and compact. The main window is a fixed **380px-wide frameless panel** (~620px tall), so this is not a responsive fluid layout — it is a single tuned column at a consistent size. Type is small and intentional (body 11px, headers 12px, nothing smaller than 9px). Nudges have their own larger scale, up to 34px (see Section 3). Density is high, and the accent color carries state (focused, selection, active) while the session state colors (teal/amber/red/gray) carry semantic meaning.

**Nudge surfaces are the explicit exception to the 380px constraint.** The idle overlay is fullscreen across all monitors. The blocking card is centered over a dimmed screen. Drifting and neutral toasts are small frameless windows in the top-right corner of the screen. These are Electron windows, not in-app modals. Collapsing the main window replaces it with the collapsed ghost, a small floating window of its own.

This system explicitly rejects three things: the **blocker/nanny** look (no aggressive reds-as-punishment, no lock-out chrome), the **corporate productivity dashboard** (no dense chart grids, no KPI tiles competing for attention), and the **generic AI-chatbot wrapper** (the ghost is an ambient presence, not a text box bolted onto a shell).

**Key Characteristics:**
- Near-black tonal surfaces (`#111` → `#1a1a1a`) with hairline `0.5px` white-alpha borders
- Session state colors: teal = focused, gray = neutral, amber = drifting, red = blocked (escalation of drifting)
- Signal Blue (`#60a5fa`) is no longer a session state color — it was the old "research" category, which is retired
- Inter for all UI text + JetBrains Mono for every data number (timers, timestamps, metrics)
- Flat by default; only surfaces that float over other apps cast a shadow, and the only glow belongs to the ghost mascot and active accent elements
- Compact, fixed 380px column — density over breathing room, but never cramped
- One visible nudge window at a time; nudge surfaces are separate Electron windows with `showInactive` where noted

## 2. Colors

A near-monochrome dark palette where session state colors and a single accent do all the talking. Surfaces stay grayscale. Color is earned — it only appears when describing what the user is doing right now.

### Surfaces
- **App Bg** (`#111111`): The window background and title bar.
- **Nudge Bg** (`#0f1419`): Background of the old popup windows only (pattern, stuck, clarify), which are off. The toast and blocking card use Surface.
- **Surface** (`#1a1a1a`): Every card, chip, input, pill, and component fill.
- **Surface Hover** (`#222222`): Input and interactive-surface hover state.
- **Surface Raised** (`rgba(255,255,255,0.055)`): Recap metric tiles.
- **Ink Void** (`#0a0a0a`): Text on main window accent buttons; the deepest tone.

### Nudge Colors
- **Nudge Action** (`#5dd8e6`) with **Nudge Action Ink** (`#08222a`) text: the primary button on a nudge, and the "add to exempt list" item in the snooze menu. It stays cyan, not the teal accent.
- **Nudge Text Muted** (`#94a3b8`): nudge body copy, quiet buttons, and hints. It is the dimmest text allowed on a nudge, because it has to stay above AA contrast even when the idle overlay dims a bright screen. Headlines and the task name are `#ffffff`.

### Session State Colors
These are the only fully-saturated colors in the palette. They appear exclusively when describing the user's current session state — in the tray dot, ambient status indicator, category badges, and state-reactive UI.

| token | value | meaning |
| --- | --- | --- |
| `state-focused` | `#2dd4bf` | focused — primary CTAs, tray dot, focus category |
| `state-neutral` | `#94a3b8` | neutral — user on desktop, empty tab, file explorer, etc. |
| `state-drifting` | `#facc15` | drifting — tray dot and drifting indicators |
| `state-blocked` | `#f87171` | blocked — escalation of drifting when app is on the block list |
| `state-success` | `#34d399` | positive reinforcement — recap and milestone moments |

**The Escalation Rule.** Ambient status shows: teal (focused) → gray (neutral) → amber (drifting) → red (blocked). Red is not its own category — it's amber with a block flag. Red means "you're somewhere blocked," not "you failed." Low-alpha fills only (`rgba(248,113,113,0.10)`) in drift/block surfaces; never full-bleed red panels.

**Signal Blue** (`#60a5fa`): No longer a session state color. The old "research" category is retired in favor of focused/drifting/neutral. Available for future non-state UI use.

**The accent is always teal** (`#2dd4bf`). There is no accent setting. Amber can never be the accent, because it would be the same color as `state-drifting` (`#facc15`). Amber only ever means drifting.

### Ghost Mascot Tints
The ghost's body color is intentionally a touch desaturated from the focus-teal accent, so it reads as a character with its own color, not as a brand button.

| state | body tint | when |
| --- | --- | --- |
| calm | `#5dd8e6` | default — user is focused |
| concerned | `#7dc8d8` | drifting nudge: calm eyes, blush |
| thinking | `#6fc4d4` | user is stuck |
| happy | `#6fe0d4` | win, milestone, welcome back |
| sleepy | `#6fb8c8` | idle nudge overlay |
| angry | `#7dc8d8` | blocking nudge: narrowed eyes, blush, 💢 |
| neutral | `#6fb8c8` | neutral toast: calm eyes, no blush |

### Named Rules
**The One Voice Rule.** The accent appears on the primary action, the current selection, and active-state indicators — nothing else. If a screen looks teal, delete accent until only the one thing that matters is teal.

**The Warm-Not-Punishing Rule.** Red means "blocked," never "bad." Low-alpha fills only. The tool watches *with* the user, not *over* them.

**The Don't-Introduce-a-Fifth-State-Color Rule.** teal / amber / red / gray covers every session state. Resist adding new saturated colors. If something needs color, ask whether it maps to an existing state.

## 3. Typography

**UI Font:** Inter (400 / 500 / 600 / 700), `system-ui, sans-serif` fallback
**Data Font:** JetBrains Mono (500), `ui-monospace, monospace` fallback, always `font-variant-numeric: tabular-nums`

The main window scale is small and intentional — this is a companion panel, not a landing page. Nothing smaller than 9px. Nudges are read from further away, so they have their own larger scale.

### Scale
| role | family | size | weight | tracking | use |
| --- | --- | --- | --- | --- | --- |
| Heading | Inter | 12px | 600 | -0.01em | Screen titles ("what are you working on?") |
| Title | Inter | 11px | 600 | -0.01em | Card and section titles |
| Body | Inter | 11px | 400 | normal | Default reading text, chat |
| Button | Inter | 12px | 600 | 0.02em | Main window primary button |
| Label | Inter | 9px | 500 | 0.08–0.12em UPPERCASE | Eyebrows, metric labels, category badges |
| Data / Mono | JetBrains Mono | 11px | 500 | normal, tabular | Every timer, timestamp, metric value, countdown |

### Nudge Scale
Used on the idle overlay, blocking card, and toasts only.

| role | family | size | weight | tracking | use |
| --- | --- | --- | --- | --- | --- |
| Nudge Headline | Inter | 34px | 500 | -0.01em | Idle overlay and blocking card |
| Toast Title | Inter | 20px | 500 | -0.01em | Drifting toast (the neutral toast has no title) |
| Blocking Body | Inter | 20px | 400 | normal | Reminder line on the blocking card |
| Nudge Button | Inter | 18px | 500 | normal | Both blocking card buttons |
| Idle Body | Inter | 17px | 400 | normal | Line under the idle headline |
| Blocking Label | Inter | 14px | 500 | 0.12em UPPERCASE | "blocked" |
| Toast Body | Inter | 13.5px | 400 | normal | Both toasts |
| Snooze Item | Inter | 12.5px | 400 | normal | Snooze menu |
| Toast Label | Inter, time in JetBrains Mono | 11px | 500 | 0.08em UPPERCASE | State and time, "drifting · 3m 12s" |
| Idle Hint | Inter | 11px | 400 | 0.04em | Line at the bottom of the idle overlay |

### Named Rules
**The Every-Number-Is-Mono Rule.** Any digit the user reads as data — a countdown, an elapsed time, a switch count, a drift duration — is JetBrains Mono with `tabular-nums`. Inter never renders live data numbers. A number inside a nudge sentence ("you're 14 min into...") is copy, not live data, so it stays in Inter.

**The No-Display-Type Rule.** The ceiling is 34px and that's only for full-interrupt nudge headlines. The heading ceiling in the main window is 12px. No clamp(), no hero type.

**Letter-spacing matters.** Eyebrow labels track out (0.08–0.12em, UPPERCASE). Large mono numbers track in (-0.02em). Headers track in slightly (-0.01em).

## 4. Elevation

The system is **flat by default**. In the main window, depth comes entirely from tonal layering (`#111` app → `#1a1a1a` surface) and `0.5px` hairline white-alpha borders. No drop-shadows on its cards, chips, or buttons.

Nudges and the collapsed ghost float over other apps, so they are the exception: they need to separate from whatever is behind them. Only these cast a shadow, and it is always black:

| surface | shadow |
| --- | --- |
| toast | `0 12px 40px rgba(0,0,0,0.45)` |
| snooze menu (part of the toast) | `0 8px 26px rgba(0,0,0,0.5)` |
| blocking card | `0 28px 80px rgba(0,0,0,0.55)` |
| collapsed ghost buttons | `0 8px 22px rgba(0,0,0,0.5)` |
| collapsed ghost time pill | `0 6px 18px rgba(0,0,0,0.4)` |
| collapsed ghost speech bubble | `0 8px 22px rgba(0,0,0,0.45)` |

Glow is separate from shadow: the ghost mascot and active accent elements carry a colored `drop-shadow` in the accent hue. On nudges the ghost's glow is always cyan, like its body. The collapsed ghost is the exception: its glow is the session state color, because it is the ambient status. This glow signals life and attention — it belongs only to the ghost and active accent state.

### Borders
All borders inside the app window are `0.5px`. Popup window buttons may use `1px` since they sit on a larger surface.

| token | value | use |
| --- | --- | --- |
| `border` | `rgba(255,255,255,0.06)` | between sections |
| `border-soft` | `rgba(255,255,255,0.08)` | cards, inputs |
| `border-hover` | `rgba(255,255,255,0.14)` | hover |
| `border-strong` | `rgba(255,255,255,0.25)` | emphasis |

### Named Rules
**The Glow-Is-The-Ghost's Rule.** Colored glow is reserved for the ghost mascot and active accent state only. If anything other than the surfaces in the shadow table has a box-shadow, remove it.

## 5. Components

### Corners
| radius | use |
| --- | --- |
| 3px | category badge |
| 5px | small chips, metric tiles |
| 6px | inputs, duration pills, activity rows, default buttons |
| 8px | trail card, stuck card, old popup window buttons |
| 10px | chat bubbles (asymmetric — see below), snooze menu |
| 12px | collapsed ghost speech bubble |
| 14px | "tell me which" chips, toast, blocking card buttons |
| 18px | chat composer pill |
| 24px | blocking card |
| 999px | toggles, status dots, collapsed ghost time pill |

### Buttons
- **Primary (main window):** Accent fill, `#0a0a0a` text, Inter 600 12px, `11px 0` padding, `6px` radius, full-width. Start button.
- **Primary (nudges):** `#5dd8e6` fill, `#08222a` text, Inter 500. On the blocking card: 18px, 54px tall, `14px` radius.
- **Disabled:** `#1a1a1a` fill, hairline border, `#525252` text, `not-allowed` cursor.
- **Ghost / Icon:** Transparent, no border, `#525252`–`#737373` icon. Hover lifts color, not fill.
- **Hover / Focus:** ~150ms transitions. `focus-visible` shows accent border (WCAG AA requirement).

### Chips (Metrics & Categories)
- **Metric Chip:** `#1a1a1a` fill, `0.5px` hairline border, `5px` radius, `8px 9px` padding. Uppercase 9px `#737373` label over JetBrains Mono 11px value; value tints by session state color.
- **Category Badge:** State-colored dot + low-alpha tinted fill + matching text. Fill is always the state color at `0.10–0.12` alpha, never solid. States: focused (`#2dd4bf`), drifting (`#facc15`), blocked (`#f87171`), neutral (`#94a3b8`).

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
| `concerned` | drifting nudge (stage B toast: calm eyes, blush) | `#7dc8d8` |
| `thinking` | user declared "i'm stuck" | `#6fc4d4` |
| `happy` | post-idle welcome back, milestone | `#6fe0d4` |
| `sleepy` | idle nudge (fullscreen overlay) | `#6fb8c8` |
| `angry` | blocking nudge (narrowed eyes, blush, 💢) | `#7dc8d8` |
| `neutral` | neutral toast (calm eyes, no blush) | `#6fb8c8` |

### Collapsed Ghost

What the main window collapses to: a small ghost floating over other apps, with no panel behind it. It is part of the ambient status (level 1), so it shows the state but never interrupts. It is there only while collapsed, and only during a session.

- Window: 360 × 230px, transparent, `showInactive`, `focusable: false`, `skipTaskbar: true`, always on top but below every nudge. Clicks pass through it, except on the ghost and its open buttons.
- Ghost: 60px wide. The glow is the session state color:

| state | GhostMascotState | face | glow |
| --- | --- | --- | --- |
| focused | `calm` | closed eyes, smile | `#2dd4bf` |
| drifting | `concerned` | calm eyes, blush | `#facc15` |
| blocked | `angry` | narrowed eyes, blush, 💢 | `#f87171` |
| neutral | `neutral` | tall oval eyes | `#94a3b8` |
| paused | `sleepy` | closed eyes | `#94a3b8` |

- Drifting shows right away (stage A), not when the toast fires.
- Hovering the ghost opens three round buttons in an arc: "ghost chat", "drag to move", and "end session" (42px, `#1f1f23`, `0.5px` border in `rgba(255,255,255,0.16)`; end session turns `#f87171` on hover).
- Time pill on the other side of the ghost, "24:18 left" (12px mono 500, text and border in the state color, `rgba(22,22,26,0.96)` fill). It shows on hover, or all the time with the "always show timer" setting (off by default).
- The buttons open above the ghost, or below it near the top of the screen.
- Clicking the ghost opens the main window where the ghost is. Clicking any nudge that leads to the main window opens it too.
- Position: bottom-right of the screen at first, then wherever it was left, until the app quits. The ghost, buttons, and pill always stay on screen.
- Hidden while the idle overlay is up. On return: `happy` tint and a "welcome back" speech bubble (12.5px, Surface fill) on the side toward the middle of the screen, for 3s.

### Tray Dot

The session's status in the macOS menu bar or Windows tray. It is the other half of the ambient status (level 1), for when the main window and the ghost are both out of sight. It is there only during a session.

- Dot: 9px in a 16px icon, in the session state color. It always shows the same state as the collapsed ghost. Paused is `#94a3b8`, like the ghost's glow.
- Edge: 1px, `rgba(0,0,0,0.55)`. It outlines the dot on a light bar, where amber and teal are faint. No glow and no animation.
- macOS shows the time left next to it, "24:18", with fixed-width digits.
- Hovering names the state, "focusghost - drifting", so it isn't shown by color alone.
- Clicking it opens the main window.

### Nudge Surfaces

Nudges are separate Electron windows, not in-app modals. Toasts use `showInactive`, so they never steal focus from the user's work. The idle overlay and blocking card do take focus, so they can react to the keyboard.

- **One visible nudge window at a time.** Priority: `idle >= blocking > drifting > neutral > milestone`. A higher nudge replaces a lower one.
- **Old popups are off:** pattern, stuck, clarify, and in-app (see PRODUCT.md).
- **Quiet period:** 60s after any nudge closes. Idle and blocking skip it. Nudge sensitivity scales it (see PRODUCT.md).
- **Debounce:** 2–3s, to prevent double-firing on back-to-back poll ticks.
- **Silent:** the idle overlay, blocking card, and toasts play no sound or voice.
- Trigger times are in PRODUCT.md, Nudge System.

---

**Idle Overlay** (level 4 — full interrupt)
- Fullscreen dim across all monitors: `alwaysOnTop: 'screen-saver'`, `visibleOnAllWorkspaces`
- Background: `rgba(8,10,14,0.82)`, dark but see-through
- Ghost: `sleepy` — large, centered, breathing loop animation, drifting zzz particles
- Headline: "still there?" (34px, Inter 500, `#ffffff`)
- Body: "paused for you. pick up when you're ready." (17px, Inter 400, `#94a3b8`)
- Hint at the bottom: "move your mouse or press a key to come back" (11px, Inter 400, `#94a3b8`)
- No CTAs. No auto-pause countdown. No auto-dismiss.
- Dismiss: any keyboard/mouse input → overlay fades out
- On return: ghost transitions to `happy`, main window shows transient "welcome back" line that auto-fades. No second OS notification.
- Session timer pauses for the full idle stretch; idle time logged as its own category.
- Known limit: watching a video without touching the mouse or keyboard counts as idle (see PRODUCT.md).

---

**Blocking Card** (level 4 — full interrupt)
- Fullscreen transparent window that dims the screen, with the card centered in it: `frame: false`, `alwaysOnTop: 'screen-saver'`, `visibleOnAllWorkspaces(visibleOnFullScreen: true)`
- Dimming: black, from `0.30` alpha in the center to `0.62` at the edges
- Card: 660px wide, `#1a1a1a`, `0.5px` border in `rgba(248,113,113,0.18)`, `24px` radius, shadow (see Section 4)
- Ghost: `angry`, large, wobbling. Click opens AI chat in the main window.
- Label: red dot and "blocked" (14px, Inter 500, `#f87171`)
- Headline: "[app] is on your blocked list." (34px, Inter 500, `#ffffff`)
- Body (20px, Inter 400, `#94a3b8`, task name in `#ffffff`): rotating line from per-nudge list, e.g. "[app] pulled you away. [task] misses you." Never say "again". No two identical consecutive lines; dynamic text uses actual app name and declared task.
- Long names: same limits as the toast (app over 14 characters, task over 26). The headline becomes "this one's on your blocked list.", and the body switches to a shorter line. The copy never says "site", because games are apps too.
- CTA 1: "back to focus" — nudge primary button (`#5dd8e6` fill, `#08222a` text, 18px). Dismisses the card, and so does Esc.
- CTA 2: "end session" — quiet outlined button, `#94a3b8` text, turning `#f87171` on hover. Navigates to session summary.
- No auto-dismiss. No cooldown. If the user stays on the blocked app or returns to it, the card fires again after the same delay.
- Trigger: 5s on a blocked app, so an accidental tab switch doesn't fire it.

---

**Drifting Toast** (level 3 — active; stage B of drifting escalation)
- Stage A (immediate, no window): dock bounce (`flashFrame()`) + ambient status shifts to amber. Stage B fires after threshold from stage A.
- Frameless window in the top-right corner of the screen: `showInactive`, `focusable: false`, `skipTaskbar: true`
- Card: 384px wide, `#1a1a1a`, `0.5px` hairline border, `14px` radius, shadow (see Section 4)
- Ghost: `concerned`, on the left at full card height
- Label: amber dot, "drifting", and the live time on the app (11px, `#facc15`, time in mono)
- Title: short rotating line, e.g. "[app] snuck in." (20px, Inter 500, `#ffffff`). Never say "again".
- Body: names the actual app and task (13.5px, Inter 400, `#94a3b8`, task name in `#ffffff`)
- Long names: an app name over 14 characters or a task name over 26 is left out, and the title and body switch to shorter lines.
- Under a minute of drifting (dev timings only), the body doesn't mention minutes.
- Close icon, top-right of the card: dismisses
- Snooze icon, next to it: opens a menu with "5 minutes", "15 minutes", "rest of session", and "add to exempt list" (184px wide, `#202024`, `0.5px` hairline border, `10px` radius). Applies to this app or site only.
- Ghost click: opens AI chat in main window (same behavior as main window ghost icon)
- Auto-dismisses after ~10s if no interaction, with a thin progress line along the bottom edge. Never steals focus.
- Timer semantics: each new drifting destination restarts its own clock. Snoozing one destination doesn't silence another.

---

**Neutral Idle Toast** (level 3 — active)
- Identical Electron config, surface, sizing, and positioning to Drifting Toast.
- Ghost: `neutral`
- Label: "neutral" and the live time, in `#94a3b8`. No title and no snooze.
- Fires after threshold of sustained neutral activity without switching to a focused or drifting app. Timer counts the neutral state as a whole — switching between neutral surfaces (empty tab → file explorer → desktop) does not reset the clock.
- Close icon, top-right of the card: dismisses
- Ghost click: opens AI chat
- Auto-dismisses after ~10s. Never steals focus.

## 6. Motion

Fades and slides only, apart from the nudge motion below. No bounces, no spring overshoot beyond ~1.02× scale.

| timing | use |
| --- | --- |
| 150ms | hover state transitions |
| 350ms, cubic-bezier(0.16, 1, 0.3, 1) | screen / element entry (soft-out curve) |
| 500ms linear | progress fill |
| 4s loop, ~2px travel, ±1° rotation | ghost idle float |

Gentle infinite loops on the ghost mascot, the "live" pulse dot, and chat thinking dots. The launch portal animation is the *only* showy moment — it plays once on app open and never again. Don't add more of these.

**Nudge motion.** Nudges may also use these:

| surface | motion |
| --- | --- |
| toast | slides in from the right (420ms), ghost floats ~4px, progress line drains over the ~10s before it closes |
| blocking card | scales in from 0.94 (260ms), one 420ms shake on entry, ghost wobbles ±2.5°, 💢 pulses |
| idle overlay | fades in (500ms), ghost breathes (4.5s loop), zzz float, one pulse ring |

The ghost on a toast or blocking card grows to 1.05× on hover, and so do the collapsed ghost and its buttons.

With reduced motion, each nudge only fades in and out. The toast's progress line still drains, because it shows the time left.

**Collapsing and expanding.** The main window slides 24px toward the ghost while it fades out (180ms), then the ghost fades in (350ms, entry curve). Expanding is the reverse: the main window slides out of the ghost as it fades in, while the ghost fades out. With reduced motion, both only fade.

**Collapsed ghost motion.** It floats like the ghost on a toast. When it turns blocked it shakes once (420ms), then wobbles ±2.5°. The buttons and time pill fade in (180ms) and the speech bubble fades (250ms). With reduced motion, only the fades remain.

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
- **Do** convey depth in the main window with tone (`#111` → `#1a1a1a`) and hairlines, not shadows.
- **Do** let the ghost be the one warm, glowing, characterful element.
- **Do** honor `prefers-reduced-motion` on every animation.
- **Do** meet WCAG AA contrast on every surface.
- **Do** use `showInactive` on all toast nudges — they must never steal focus.
- **Do** keep copy lowercase. The only exceptions are proper app names and user-typed input.

### Don't:
- **Don't** ship the **blocker/nanny** look — no full-bleed red panels, no lock-out chrome, no "you failed" states. Red means blocked, at low alpha.
- **Don't** build a **corporate productivity dashboard** — no dense chart grids, no KPI hero tiles.
- **Don't** let the ghost degrade into a **generic AI-chatbot wrapper** — it is ambient and contextual.
- **Don't** put a box-shadow on anything outside the shadow table in Section 4. Glow belongs only to the ghost and active accent.
- **Don't** use display-scale type in the main window. Ceiling is 12px for headers. 34px is for full-interrupt nudge headlines only.
- **Don't** introduce a second UI font. Inter for text, JetBrains Mono for numbers.
- **Don't** use the accent as a background texture or gradient fill — it is a signal, not a surface.
- **Don't** introduce a fifth session state color. teal / amber / red / gray is the complete vocabulary.
- **Don't** use em dashes in copy. Use a hyphen with spaces (" - ") or a comma.
- **Don't** use title case. Everything in the app is lowercase except proper app names and user input.
