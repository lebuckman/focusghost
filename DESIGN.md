---
name: FocusGhost
description: A quiet, always-on-top desktop focus companion — perceptive, low-key, honest.
colors:
  # Surfaces
  app-bg: "#111111"
  nudge-bg: "#0f1419"
  surface: "#1a1a1a"
  surface-tile: "#242424" # App tiles on the ghost trail
  surface-bubble: "#26262b" # Speech bubble in the main window
  fill-icon: "rgba(255,255,255,0.07)" # Activity icons, progress tracks, empty send button
  fill-hover: "rgba(255,255,255,0.12)" # Icon button hover
  ink-void: "#0a0a0a"

  # Borders (0.5px inside the app window, 1px on end session)
  border: "rgba(255,255,255,0.06)"
  border-soft: "rgba(255,255,255,0.08)"
  border-hover: "rgba(255,255,255,0.14)"
  border-strong: "rgba(255,255,255,0.25)"

  # Text
  text-white: "#ffffff"
  text-primary: "#e5e5e5"
  text-muted: "#94a3b8" # All secondary text, icons, and quiet buttons. The dimmest text allowed.
  text-disabled: "#8b8f96" # Disabled primary button only
  text-invert: "#0a0a0a"

  # Accent (always teal)
  accent: "#2dd4bf"
  accent-hover: "#5eead4"
  accent-fill: "rgba(45,212,191,0.14)" # Selected option, user chat bubble
  accent-line: "rgba(45,212,191,0.6)" # Line around the selected option

  # Session state colors (used in ambient status, tray dot, activity rows, ghost trail)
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
  timer:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "34px"
    fontWeight: 500
    lineHeight: "40px"
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: "26px"
    letterSpacing: "-0.01em"
  screen-title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 500
    lineHeight: "20px"
    letterSpacing: "normal"
  task:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
    letterSpacing: "normal"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: "20px"
    letterSpacing: "normal"
  secondary:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: "17px"
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "normal"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "17px"
    letterSpacing: "normal"
  button:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "normal"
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
  icon-button: "8px"
  segment: "9px"
  button: "10px"
  trail-tile: "11px"
  segmented: "12px"
  bubble: "12px"
  card: "14px"
  chat: "14px"
  toast: "14px"
  nudge-button: "14px"
  composer: "22px"
  nudge-card: "24px"
  full: "999px"
spacing:
  icon-gap: "2px"
  control-pad: "4px"
  sm: "8px"
  window-edge: "12px"
  text-edge: "24px"
  section: "30px"
components:
  title-bar:
    backgroundColor: "{colors.app-bg}"
    height: "40px"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.icon-button}"
    width: "32px"
    height: "32px"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink-void}"
    rounded: "{rounded.button}"
    height: "44px"
    typography: "{typography.button}"
  button-primary-disabled:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-disabled}"
    rounded: "{rounded.button}"
    height: "44px"
    typography: "{typography.button}"
  button-end-session:
    backgroundColor: "{colors.app-bg}"
    textColor: "{colors.text-muted}"
    border: "1px {colors.border-hover}"
    rounded: "{rounded.button}"
    height: "40px"
  button-nudge-primary:
    backgroundColor: "{colors.nudge-action}"
    textColor: "{colors.nudge-action-ink}"
    rounded: "{rounded.nudge-button}"
    padding: "0 26px"
    height: "54px"
    typography: "{typography.nudge-button}"
  input-text:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-white}"
    rounded: "{rounded.button}"
    padding: "0 14px"
    height: "44px"
  segmented-control:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.segmented}"
    padding: "{spacing.control-pad}"
  segment:
    backgroundColor: "transparent"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.segment}"
    height: "36px"
  segment-selected:
    backgroundColor: "{colors.accent-fill}"
    textColor: "{colors.text-white}"
    border: "1px {colors.accent-line}"
    rounded: "{rounded.segment}"
    height: "36px"
  toggle:
    backgroundColor: "{colors.accent} on | rgba(255,255,255,0.2) off"
    rounded: "{rounded.full}"
    width: "40px"
    height: "24px"
  slider:
    backgroundColor: "{colors.accent} filled | rgba(255,255,255,0.16) empty"
    height: "32px"
  top-card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    border: "0.5px {colors.border-soft}"
  chat-composer:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.composer}"
    border: "0.5px {colors.border-hover}"
    height: "44px"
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

The system is dark-only and compact. The main window is a fixed **380px-wide frameless panel** (~620px tall), so this is not a responsive fluid layout — it is a single tuned column at a consistent size. Type is small and intentional: 12px to 15px for almost everything, 20px for the one question on the task screen, and 34px for the timer. Nothing is smaller than 12px. Nudges have their own larger scale (see Section 3). Density is high, and the accent color carries state (focused, selection, active) while the session state colors (teal/amber/red/gray) carry semantic meaning.

**Nudge surfaces are the explicit exception to the 380px constraint.** The idle overlay is fullscreen across all monitors. The blocking card is centered over a dimmed screen. Drifting and neutral toasts are small frameless windows in the top-right corner of the screen. These are Electron windows, not in-app modals. Collapsing the main window replaces it with the collapsed ghost, a small floating window of its own.

This system explicitly rejects three things: the **blocker/nanny** look (no aggressive reds-as-punishment, no lock-out chrome), the **corporate productivity dashboard** (no dense chart grids, no KPI tiles competing for attention), and the **generic AI-chatbot wrapper** (the ghost is an ambient presence, not a text box bolted onto a shell).

**Key Characteristics:**
- Near-black tonal surfaces (`#111` → `#1a1a1a`) with hairline `0.5px` white-alpha borders
- Few boxes: the top card, inputs, and chat bubbles. Everything else sits straight on the window background
- Session state colors: teal = focused, gray = neutral, amber = drifting, red = blocked (escalation of drifting)
- Signal Blue (`#60a5fa`) is no longer a session state color — it was the old "research" category, which is retired
- Inter for all UI text + JetBrains Mono for every data number (timers, timestamps, metrics)
- Flat by default; only surfaces that float over other apps cast a shadow, and the only glow belongs to the ghost mascot and active accent elements
- Compact, fixed 380px column with every click area at least 32 × 32px
- One visible nudge window at a time; nudge surfaces are separate Electron windows with `showInactive` where noted

## 2. Colors

A near-monochrome dark palette where session state colors and a single accent do all the talking. Surfaces stay grayscale. Color is earned — it only appears when describing what the user is doing right now.

### Surfaces
- **App Bg** (`#111111`): The window background and title bar.
- **Nudge Bg** (`#0f1419`): Background of the old popup windows only (pattern, stuck, clarify), which are off. The toast and blocking card use Surface.
- **Surface** (`#1a1a1a`): The top card, inputs, segmented controls, ghost chat bubbles, and the trail popup.
- **Surface Tile** (`#242424`): App tiles on the ghost trail.
- **Surface Bubble** (`#26262b`): The speech bubble under the ghost in the main window.
- **Ink Void** (`#0a0a0a`): Text on main window accent buttons; the deepest tone.

### Text
Three colors, in the main window and on nudges:

| token | value | use | contrast on `#111` / `#1a1a1a` |
| --- | --- | --- | --- |
| `text-white` | `#ffffff` | names, titles, the timer, the current row | 18.9 / 17.4 |
| `text-primary` | `#e5e5e5` | reading text, totals | 15.0 / 13.8 |
| `text-muted` | `#94a3b8` | labels, descriptions, icons, quiet buttons | 7.4 / 6.8 |

Muted is the dimmest text allowed. The one exception is the disabled primary button (`#8b8f96`, 5.4 on `#1a1a1a`). Never fade text with opacity, except on settings that are disabled.

### Nudge Colors
- **Nudge Action** (`#5dd8e6`) with **Nudge Action Ink** (`#08222a`) text: the primary button on a nudge, and the "add to exempt list" item in the snooze menu. It stays cyan, not the teal accent.
- Body copy, quiet buttons, and hints are Text Muted (`#94a3b8`), because they have to stay above AA contrast even when the idle overlay dims a bright screen. Headlines and the task name are `#ffffff`.

### Session State Colors
These are the only fully-saturated colors in the palette, apart from real app icons (see Section 7). They appear exclusively when describing the user's current session state — in the state word, activity row marks, the tray dot, the ghost's glow, and drifting stops on the ghost trail.

| token | value | meaning |
| --- | --- | --- |
| `state-focused` | `#2dd4bf` | focused — tray dot, state word. The same teal is the accent |
| `state-neutral` | `#94a3b8` | neutral — user on desktop, empty tab, file explorer, etc. Designed, but off until #30 (see PRODUCT.md). Also paused |
| `state-drifting` | `#facc15` | drifting — tray dot and drifting indicators |
| `state-blocked` | `#f87171` | blocked — escalation of drifting when app is on the block list |
| `state-success` | `#34d399` | positive reinforcement — milestone moments (deferred). Not used in the main window |

**The Escalation Rule.** Ambient status shows: teal (focused) → gray (neutral) → amber (drifting) → red (blocked). Red is not its own category — it's amber with a block flag. Red means "you're somewhere blocked," not "you failed." Low-alpha fills only (`rgba(248,113,113,0.10)`) in drift/block surfaces; never full-bleed red panels.

**Signal Blue** (`#60a5fa`): No longer a session state color. The old "research" category is retired in favor of focused/drifting/neutral. Available for future non-state UI use.

**The accent is always teal** (`#2dd4bf`). There is no accent setting. Hovering a filled accent button lightens it to `#5eead4`. A selected option and the user's chat bubbles use it at 14% alpha. Amber can never be the accent, because it would be the same color as `state-drifting` (`#facc15`). Amber only ever means drifting.

### Ghost Mascot Tints
The ghost's body color is intentionally a touch desaturated from the focus-teal accent, so it reads as a character with its own color, not as a brand button.

| state | body tint | when |
| --- | --- | --- |
| calm | `#5dd8e6` | default — user is focused |
| concerned | `#7dc8d8` | drifting nudge: calm eyes, blush |
| thinking | `#6fc4d4` | user is stuck. In ghost chat the thinking ghost stays `#5dd8e6`, like the ones above it |
| happy | `#6fe0d4` | milestone, and welcome back on the collapsed ghost |
| sleepy | `#6fb8c8` | idle nudge overlay |
| angry | `#7dc8d8` | blocking nudge: narrowed eyes, blush, 💢 |
| neutral | `#6fb8c8` | neutral toast: calm eyes, no blush |

### Named Rules
**The One Voice Rule.** The accent appears on the primary action, the current selection, and active-state indicators — nothing else. If a screen looks teal, delete accent until only the one thing that matters is teal.

**The Warm-Not-Punishing Rule.** Red means "blocked," never "bad." Low-alpha fills only. The tool watches *with* the user, not *over* them.

**The Don't-Introduce-a-Fifth-State-Color Rule.** teal / amber / red / gray covers every session state. Resist adding new saturated colors. If something needs color, ask whether it maps to an existing state.

## 3. Typography

**UI Font:** Inter (400 / 500 / 600), `system-ui, sans-serif` fallback
**Data Font:** JetBrains Mono (500), `ui-monospace, monospace` fallback, always `font-variant-numeric: tabular-nums`

The main window scale is small and intentional — this is a companion panel, not a landing page. Nothing smaller than 12px. Labels are lowercase like everything else, with no added letter spacing. Nudges are read from further away, so they have their own larger scale.

### Scale
| role | family | size / line | weight | tracking | use |
| --- | --- | --- | --- | --- | --- |
| Timer | JetBrains Mono | 34 / 40px | 500 | -0.03em, tabular | Time left, and the recap's total |
| Heading | Inter | 20 / 26px | 500 | -0.01em | "what are you working on?" |
| Screen Title | Inter | 15 / 20px | 500 | normal | "ghost chat", "settings" |
| Button | Inter | 14px | 600 | normal | Primary button. "end session" is 13.5px 500 |
| Task | Inter | 14 / 20px | 500 | normal | Task name on the top card. The task field is 14px 400 |
| Body | Inter | 13.5 / 20px | 400 | normal | Chat (insight: 21px line). Setting names are 13.5px 500 |
| Row Name | Inter | 13 / 18px | 500 | normal | App names in recent activity and on the trail, segmented control options |
| Secondary | Inter | 12.5 / 17px | 400 | normal | Descriptions, totals. The state word and bubble are 12.5px 500 |
| Label | Inter | 12 / 16px | 400 | normal | "recent activity", "ghost trail", "insight", settings groups, trail tags |
| Data / Mono | JetBrains Mono | 12 to 14px | 500 | normal, tabular | Every other live number, at the size of the text beside it. The recap's totals are 16px |

### Nudge Scale
Used on the idle overlay, blocking card, and toasts only.

| role | family | size | weight | tracking | use |
| --- | --- | --- | --- | --- | --- |
| Nudge Headline | Inter | 34px | 500 | -0.01em | Idle overlay and blocking card |
| Toast Title | Inter | 20px | 500 | -0.01em | Drifting toast (the neutral toast has no title) |
| Blocking Body | Inter | 20px | 400 | normal | Reminder line on the blocking card |
| Nudge Button | Inter | 18px | 500 | normal | Both blocking card buttons |
| Idle Body | Inter | 17px | 400 | normal | Line under the idle headline |
| Blocking Label | Inter | 14px | 500 | normal | "blocked" |
| Toast Body | Inter | 13.5px | 400 | normal | Both toasts |
| Snooze Item | Inter | 12.5px | 400 | normal | Snooze menu |
| Toast Label | Inter, time in JetBrains Mono | 11px | 500 | normal | State and time, "drifting · 3m 12s" |
| Idle Hint | Inter | 11px | 400 | 0.04em | Line at the bottom of the idle overlay |

### Named Rules
**The Every-Number-Is-Mono Rule.** Any digit the user reads as data — a countdown, an elapsed time, a switch count, a drift duration — is JetBrains Mono with `tabular-nums`. Inter never renders live data numbers. A number inside a nudge sentence ("you're 14 min into...") is copy, not live data, so it stays in Inter. So does a number inside a chat message or the insight.

**The Numbers-Have-No-State Rule.** Live numbers in the main window are `#ffffff`, `#e5e5e5`, or `#94a3b8`, never a state color. The state word next to them carries the color.

**The No-Display-Type Rule.** The ceiling is 34px: the timer in the main window, and full-interrupt nudge headlines. The ceiling for words in the main window is 20px. No clamp(), no hero type.

**Letter-spacing matters.** Nothing tracks out. The timer tracks in (-0.03em), and so do large headings (-0.01em).

## 4. Elevation

The system is **flat by default**. In the main window, depth comes entirely from tonal layering (`#111` app → `#1a1a1a` surface) and `0.5px` hairline white-alpha borders. No drop-shadows on its cards, buttons, speech bubble, or popup.

Nudges and the collapsed ghost float over other apps, so they are the exception: they need to separate from whatever is behind them. Only these cast a shadow, and it is always black:

| surface | shadow |
| --- | --- |
| toast | `0 12px 40px rgba(0,0,0,0.45)` |
| snooze menu (part of the toast) | `0 8px 26px rgba(0,0,0,0.5)` |
| blocking card | `0 28px 80px rgba(0,0,0,0.55)` |
| collapsed ghost buttons | `0 8px 22px rgba(0,0,0,0.5)` |
| collapsed ghost time pill | `0 6px 18px rgba(0,0,0,0.4)` |
| collapsed ghost speech bubble | `0 8px 22px rgba(0,0,0,0.45)` |

Glow is separate from shadow: the ghost mascot and active accent elements carry a colored `drop-shadow` in the accent hue. On nudges the ghost's glow is always cyan, like its body. The collapsed ghost and the ghost on the active session are the exceptions: their glow is the session state color, because they show the ambient status. This glow signals life and attention — it belongs only to the ghost and active accent state.

### Borders
Borders inside the app window are `0.5px`, with two `1px` exceptions: the end session button, and the line around a selected option. Popup window buttons may use `1px` since they sit on a larger surface.

| token | value | use |
| --- | --- | --- |
| `border` | `rgba(255,255,255,0.06)` | old popups. Main window screens have no lines between sections |
| `border-soft` | `rgba(255,255,255,0.08)` | top card, trail popup |
| `border-hover` | `rgba(255,255,255,0.14)` | chat composer, end session, hover |
| `border-strong` | `rgba(255,255,255,0.25)` | emphasis |

### Named Rules
**The Glow-Is-The-Ghost's Rule.** Colored glow is reserved for the ghost mascot and active accent state only. If anything other than the surfaces in the shadow table has a box-shadow, remove it.

## 5. Components

### Corners
| radius | use |
| --- | --- |
| 8px | icon buttons, activity icons, old popup window buttons |
| 9px | one option in a segmented control |
| 10px | primary button, end session, task field, snooze menu |
| 11px | ghost trail tiles |
| 12px | segmented control, speech bubbles |
| 14px | top card, trail popup, chat bubbles (asymmetric, see Ghost Chat), toast, blocking card buttons |
| 22px | chat composer, Gemini key field |
| 24px | blocking card |
| 999px | toggles, status dots, collapsed ghost time pill |

### Title Bar
40px tall, `#111111`, on every screen. No app name and no other text. The empty part drags the window, so every button needs `-webkit-app-region: no-drag` over its whole click area.

| | left | right | padding |
| --- | --- | --- | --- |
| macOS | traffic lights, 12px each, 8px apart | pin, collapse, settings | `0 10px 0 14px` |
| Windows | pin, collapse, settings | minimize, close | `0 0 0 10px` |

- Windows minimize and close: 46px wide, the full 40px tall, square corners, no gap. Icon 12px with a 1.2px line. They hover like the icon buttons. The focus ring is drawn 3px inside, because the window edge would clip it.
- Collapse only shows during a session, because the collapsed ghost only exists during one. Settings keeps the icons of the screen it was opened from, so nothing moves:

| screen | icons |
| --- | --- |
| task declaration | pin, settings |
| active session | pin, collapse, settings |
| ghost chat | pin, collapse, settings |
| recap | pin, settings |
| settings | pin, collapse (during a session), close settings |

**Pin.** Turns "always on top" on and off (one setting, see PRODUCT.md). On: filled icon. Off: outlined icon. Both are `#94a3b8` with no background, and the pin always shows. `aria-pressed` says which.

**Settings and close.** One button, in the same place on every screen. While settings is open, the gear turns into a cross that goes back to the screen before (see Motion). Settings has no back arrow. The mockup has one, and this replaces it on purpose.

**Screen header.** Ghost chat and settings have a 40px row under the title bar. Ghost chat: `0 20px 0 10px` padding, a back icon button, 6px, then the screen title. Settings: `0 24px` padding and only the title, in line with the text below it.

### Buttons
- **Icon button:** 32 × 32px click area with a 16 to 17px icon in the middle, `8px` radius, no border. The whole square takes the click, the hover, and the focus ring. `#94a3b8` icon. Hover: `rgba(255,255,255,0.12)` fill, white icon. 2px between neighbors, so click areas never overlap.
- **Primary (main window):** full width, 44px tall, `10px` radius, `#2dd4bf` fill, `#0a0a0a` text, 14px 600. Hover: `#5eead4` fill.
- **Primary, disabled:** `#1a1a1a` fill, `#8b8f96` text, `not-allowed` cursor.
- **End session:** full width, 40px tall, `10px` radius, `#111111` fill, `1px` border in `rgba(255,255,255,0.14)`, `#94a3b8` text, 13.5px 500. Hover: `#f87171` text, border at 50% of it, fill at 10%.
- **Primary (nudges):** `#5dd8e6` fill, `#08222a` text, Inter 500. On the blocking card: 18px, 54px tall, `14px` radius.
- The bottom button on a screen sits in `8px 12px 12px` padding and never scrolls.
- Hover transitions take 150ms.

**Labels.** Every icon-only button has an `aria-label` and a `title`. There are no custom tooltips.

| button | `aria-label` | `title` |
| --- | --- | --- |
| ghost, wherever it opens chat (main window, toasts, blocking card) | chat with ghost | chat with ghost |
| collapsed ghost | open main window | open main window |
| pin | keep on top | "stop keeping on top" when on, "keep on top" when off |
| collapse | collapse to ghost | collapse to ghost |
| settings | settings | settings |
| settings, while it's open | close settings | close settings |
| back, in chat | back to session | back to session |
| trail info | how the ghost trail works | how the ghost trail works |
| send | send | send |

### Keyboard Focus
One style for every control: a 2px solid `#2dd4bf` outline, 2px away from it, on `:focus-visible` only.

- Where an edge would clip the ring, draw it inside instead: 3px in for the Windows buttons, 4px in for the ghost on the top card.
- When a field sits inside a larger shape (custom duration, chat composer), the ring goes around the whole shape.
- Never remove the outline without replacing it, and never use the browser's default ring.

### Segmented Control
One choice out of a few: duration, and time between nudges.

- Track: `#1a1a1a`, `12px` radius, `4px` padding, `2px` between options. Options share the width equally.
- Option: 36px tall, `9px` radius, 13px 500, `#94a3b8` text, white on hover. Numbers are mono.
- Selected: `rgba(45,212,191,0.14)` fill, `1px` line inside the edge in `rgba(45,212,191,0.6)`, white text.
- It's a labeled group, and each option has `aria-pressed`.

### Toggle
- Track 40 × 24px, fully round, in a 44 × 32px click area. On: `#2dd4bf`. Off: `rgba(255,255,255,0.2)`.
- Thumb: 18px, white, 3px from the edge. It slides in 200ms.
- `role="switch"` with `aria-checked`. The thumb's side shows the state, so it doesn't rely on color.

### Slider
- A native range input, 32px tall click area. 4px track: `#2dd4bf` up to the thumb, `rgba(255,255,255,0.16)` after it. Thumb: 18px, white.
- The value is at the right of the setting's name, 13px mono, white. `aria-valuetext` includes the unit ("2 min").

### Inputs
- **Text field:** 44px tall, `10px` radius, `#1a1a1a` fill, no border, `0 14px` padding, 14px white text. Placeholder `#94a3b8`.
- **Chat composer:** see Ghost Chat.
- **Gemini key field:** the chat composer's shape, with a button that changes with the state. See Settings.
- **Invalid:** `rgba(248,113,113,0.12)` fill, `1px` line in `#f87171`, and a hint that says why.

### Speech Bubble
A message from the ghost in the main window: under the ghost, pointing up at it. `#26262b` fill, `0.5px` border in `rgba(255,255,255,0.2)`, `12px` radius, `8px 13px` padding, 12.5px 500 white text, one line, no shadow. The tip is a 9px square turned 45 degrees, 30px from the left. Fades in and out (250ms). Clicking it does the same as clicking the ghost, and it's hidden from screen readers.

### Main Window Screens

380 × 620px. Cards, buttons, and the composer sit 12px from the window's edges, and plain text sits 24px from them (20px in chat).

---

**Active Session**

Top to bottom: title bar, top card, totals, recent activity, end session.

*Top card:* the only box on the screen. `#1a1a1a`, `0.5px` border in `rgba(255,255,255,0.08)`, `14px` radius, `2px 12px 0` margin.
- Left: the ghost, 72px wide, in a 104px column. The whole column opens ghost chat. The ghost grows to 1.05× on hover.
- Right, `18px 18px 22px 4px` padding, 5px between lines:
  - state: 7px dot and word (12.5px 500), in the state color
  - time left: timer type, white
  - task name: 14px 500, white, two lines at most, then cut off
- Session progress: a 3px line along the bottom edge, `#2dd4bf` on `rgba(255,255,255,0.07)`, clipped by the card's corners

| state | word | ghost | glow |
| --- | --- | --- | --- |
| focused | focused, `#2dd4bf` | `#5dd8e6`, closed eyes, smile | `#2dd4bf` |
| drifting | drifting, `#facc15` | `#7dc8d8`, calm eyes, blush | `#facc15` |
| blocked | blocked, `#f87171` | `#7dc8d8`, narrowed eyes, blush, 💢 | `#f87171` |
| neutral (off until #30) | neutral, `#94a3b8` | `#6fb8c8`, tall oval eyes | `#94a3b8` |
| paused | paused, `#94a3b8` | `#6fb8c8`, closed eyes | `#94a3b8` |

Glow: two drop shadows in the state color, 5px at 50% and 14px at 35%.

*Totals:* one line, no boxes. "14m 5s focused", "2m 5s drifting", "5 switches", at the left edge, the center, and the right edge, so a longer time never moves the others. 12.5px, `#94a3b8`, with the numbers in mono `#e5e5e5`. `16px 24px 0` padding.

*Recent activity:* a "recent activity" label (`20px 24px 4px` padding), then a list that scrolls and fades out over its last 28px.
- Row: `7px 0` padding, 12px gaps. A 30px app icon (see Section 7), the app name (13px 500, white) over the window title (12px, `#94a3b8`, one line, cut off with an ellipsis), and the time at the right (12px mono, `#94a3b8`).
- Back-to-back tabs, channels, or files in one app share a row, until its state changes. Each has its own line under the app name, newest first, with its title at the left and its time at the right. Going back to one adds to its time. After three lines, the rest become one: "2 more".
- Drifting, blocked, and neutral rows have a 6px dot and the word after the app name, 12px, in the state color. Focused rows have nothing.
- Older rows never fade, because that would drop them below AA contrast.
- Current row: "now" (12px 600, white) above its time, which is white and counts up every second from 0s. While paused, "now" becomes "paused" and the time stops. Earlier rows show their final time.

*End session:* see Buttons.

*Speech bubbles:* one at a time. "welcome back" wins, and the first session one starts over after it.
- "welcome back": for 3s when the session resumes after time away. Beside it, how much time the timers gave back, such as "4m moved to idle" (400, `#94a3b8`). Never the whole time away, because that wouldn't match the change on screen. The ghost has the smile and teal glow.
- "click me if you want to talk": in the first session only, 2s after the screen opens, for 10s. Opening chat hides it. See PRODUCT.md for when it counts as seen.

---

**Task Declaration**

One group, centered in the window, `0 24px 40px` padding. No top card.

- Ghost: 92px wide, `#5dd8e6`, open eyes, no mouth, teal glow. Not a button, because chat needs a session, but a click makes it wiggle (see Motion). The app's opening animation plays here (see Section 6).
- "what are you working on?": heading type, white, centered
- "i'll keep you company": 13.5px, `#94a3b8`, centered, 4px below
- Task field: 24px below, centered text, placeholder "e.g. finish calc problem set". It has focus when the screen opens.
- "duration (in minutes)": 12.5px, `#94a3b8`, centered, 20px below. Then, 8px below, a segmented control: 15, 30 (default), 45, 60, custom. "custom" is 1.35 times as wide as the others. Each number's `aria-label` includes its unit ("30 minutes").
- Choosing "custom" turns that option into a number field for up to 3 digits, already selected
- "start focus session": primary button, 24px below, disabled until there's a task and a valid duration
- Hint: 12px below, 13px, `#94a3b8`, centered, `role="status"`:

| state | hint |
| --- | --- |
| no task yet | name a task to start |
| custom is empty | pick a duration to start |
| custom is out of range (the option looks invalid, see Inputs) | 1 to 480 minutes |
| ready | press enter to start |

---

**Recap**

Top to bottom: title bar, top card, a scrolling area (`0 24px 16px` padding, fades out over its last 16px), "start new session" (primary button).

*Top card:* same as the active session, but it doesn't open chat. The ghost has the smile and teal glow, and a click makes it wiggle (see Motion). "session complete" (`#94a3b8`, no dot), the total time with "of 30m" beside it (14px mono, `#94a3b8`), and the task name. The line along the bottom is how much of the planned time was completed.

*Totals:* a box of their own, 8px below the top card and as wide, with the same surface, border, and radius. `13px 8px 12px` padding. Five equal columns: focused, drifting, idle, switches, nudges. Each has its number (16px mono 500, white) centered over its label (12px, `#94a3b8`), 3px apart. "1 nudge", not "1 nudges". The mockup has two rows of plain text, which ran into the insight.

*Insight:* an "insight" label 24px below the totals, then plain text 7px below it (13.5px on a 21px line, `#e5e5e5`). No box and no second ghost. While it loads: two pulsing bars (11px tall, 94% and 62% wide, 10px apart, `rgba(255,255,255,0.1)`). It always keeps room for 3 lines, so the trail doesn't jump when the text arrives.

*Ghost trail:* the highlight of the screen, and the only part with glow and motion besides the ghost. PRODUCT.md, Ghost Trail, has the rules for rows, tags, and where the ghost stands. The mockup has a sideways trail of 5 stops above the insight. This one replaces it on purpose, because 5 stops often left out where the user drifted.
- Label: "ghost trail", 24px below the insight, with the info icon button at the right edge. The trail starts 16px below it.
- Rows: top to bottom, 22px apart. Each has a 40px tile (`#242424`, `11px` radius) with the app's icon (see Section 7), 12px from its text.
  - First line: the name (13px 500, white), its tag 8px after it (12px), and the time at the right (12px mono, white). Tags are `#facc15` on drifting stops and `#94a3b8` on the others.
  - Work in one app: the app's name
  - Work in several apps: "focused", with the icon of the app with the most time. Then a line per app with its time (12px on a 17px line, `#94a3b8`), most time first. After three, the rest become one: "2 more".
  - Drifting: the app's name, then the title of the page with the most time (12px, `#94a3b8`, cut off with an ellipsis)
- Drifting stops sit 40px further right, with a `1.5px` ring in `#facc15`. They keep both when they have no tag.
- Times: whole minutes, or seconds under a minute. Recaps saved without them show none.
- Line: 3px, `#2dd4bf`, round ends, with a soft glow (`drop-shadow(0 0 5px rgba(45,212,191,0.35))`), behind the tiles. It runs straight down and curves over the last 56px before a tile on the other side.
- Ghost: 36px. Beside the first drifting stop, in the space to its left: `concerned`, with a yellow glow. With no drifting, the line goes on past the last row to the ghost at its end: the smile, with a teal glow.

---

**Ghost Trail Popup**

Explains the trail. No mockup, so this entry is the source. Sizes and colors come from the recap.

- A small popover, not a full-screen dialog. It opens from the info button across from "ghost trail", below it, or above it when there's no room. It always stays inside the window, 12px from each side. Keep the text this short: with one more line, it covers the button at some scroll positions.
- Surface: same as the recap's top card: `#1a1a1a`, `0.5px` border in `rgba(255,255,255,0.08)`, `14px` radius, no shadow. `16px 18px` padding.
- Closes on Esc, a click outside, or the info button again
- Opening it moves focus into it. Closing it returns focus to the info button.
- `role="dialog"`, named by its title. The info button has `aria-haspopup="dialog"` and `aria-expanded`.
- Fades in and out (150ms). With reduced motion, it appears without animation.

| part | text | style |
| --- | --- | --- |
| title | how the ghost trail works | 13.5px 500, white |
| intro | your whole session, in order. work between two drifts is one stop, and each drift gets its own. | 12.5px, `#94a3b8` |
| start | where the session began | term in `#94a3b8` |
| drift portal | the first time you drifted away from your work | term in `#facc15` |
| drift chain | drifting from one app straight into another | term in `#facc15` |
| recovery | where you came back to work after drifting | term in `#94a3b8` |
| last line | the ghost marks where you first drifted, or waits at the end if you never did. | 12.5px, `#94a3b8` |

Terms are 12.5px 500, in the same color as their tag on the trail. Their explanations are 12.5px, `#e5e5e5`, so a gray term still stands apart.

---

**Ghost Chat**

Top to bottom: title bar, screen header, messages, composer.

- Header: back, "ghost chat", and the session state at the right (7px dot and word, 12.5px 500, in the state color)
- Messages: 13.5px on a 20px line, `10px 14px` padding, no borders, 14px apart. The list scrolls and fades out over its last 12px.
  - Ghost: left, `#1a1a1a`, `#e5e5e5` text, radius `2px 14px 14px 14px` (notched top-left, toward the ghost). A 28px ghost beside it, `#5dd8e6`, smiling, with no glow and no motion.
  - User: right, 270px wide at most, `rgba(45,212,191,0.14)`, white text, radius `14px 14px 2px 14px` (notched bottom-right)
  - Asymmetric radii are a brand signature. Keep them.
- Time sent, under every message on the same side: "2:38 pm", 12px mono, `#94a3b8`. It follows the system's 12 or 24 hour setting.
- Thinking: three 6px dots in `#94a3b8` in a ghost bubble, with no time. The ghost has open eyes and a small open mouth. Only one message can wait for an answer at a time.
- Composer: 44px tall, `22px` radius, `#1a1a1a`, `0.5px` border in `rgba(255,255,255,0.14)`, `0 6px 0 16px` padding. Placeholder "chat with your ghost". Send is a 32px circle: `#2dd4bf` with a `#0a0a0a` arrow when there's something to send, otherwise `rgba(255,255,255,0.07)` with `#94a3b8`.
- Opening message: "hey, i'm here while you work on "[task]". i'll stay quiet unless something changes."

---

**Settings**

Top to bottom: title bar, screen header, a scrolling area that fades out over its last 24px. Four groups with a label each, 22px apart. No lines or boxes.

- Setting: `9px 0` padding. Name (13.5px 500, white) over its description (12.5px, `#94a3b8`), with a toggle at the right, or a segmented control or slider below.

| group | setting | control | description |
| --- | --- | --- | --- |
| nudges | all nudges | toggle | turn off to stop every kind of nudge |
| nudges | time between nudges | gentle, balanced, strict | idle and blocked nudges don't wait |
| nudges | drift threshold | slider, 1 to 10 min | how long you can drift before the ghost nudges you |
| session timer | inactivity timeout | slider, 1 to 10 min | how long without mouse or keyboard input before the session pauses |
| session timer | always show timer | toggle | keep the time by the collapsed ghost, not only on hover |
| window | always on top | toggle | keep the window above other apps |
| window | auto-collapse when idle | toggle | during a session, shrink to the ghost after 30s without using this window |
| window | auto-dim when idle | toggle | fade after 5s without using this window |
| ai | Gemini key | key field | for real ghost chat replies and recap insights. get a key at aistudio.google.com |

- "time between nudges" shows its wait at the right, like a slider's value: 120s, 60s, or 30s
- With all nudges off, "time between nudges" and "drift threshold" drop to 65% opacity and are disabled, so they can't be focused. "inactivity timeout" stays on, because it also pauses the session.
- The block and exempt lists aren't here. They wait for #52.

*Gemini key field:* one pill, the same size, fill, border, and focus ring as the chat composer. It never moves or changes size. The 32px round button at the right saves the key, and so does Enter.

| state | in the pill | button |
| --- | --- | --- |
| empty | "paste your key" | gray check |
| key typed | dots | teal check |
| checking | dots | teal, with a turning ring |
| just saved, for 1s | key saved | teal check |
| saved | key saved | "remove", 74px wide, gray, hovers like end session |
| wrong or expired key | Gemini didn't accept that key (Invalid look) | gray check |
| offline, too slow, or another Gemini error | couldn't check it with Gemini | teal retry arrow |
| can't be encrypted, macOS | FocusGhost can't use the keychain | teal retry arrow |
| can't be encrypted, Windows | Windows couldn't encrypt the key | teal retry arrow |

- Messages show in the pill, over the typed key, never under it. A wrong key stays selected, so typing or pasting replaces it.
- Below it, only on macOS and only without a saved key: "macOS may ask to let FocusGhost use the keychain. choose "Always Allow" and it won't ask again." Its space stays when it's hidden, so nothing moves.
- Once a key is saved, the description ends with "without it, they use built-in text" instead.
- A hidden `role="status"` line says each change. The button is never `disabled`, only `aria-disabled`, so it keeps keyboard focus. Its label is "save key", "checking key", "try again", "key saved", or "remove key".

### Ghost Mascot
An animated SVG companion that reacts to `GhostMascotState`. It is the only element with personality and the only element with glow. A gentle idle animation floats it 4px up and back over 4s. Motion is reactive, never decorative. The one exception is the wiggle on a click (see Motion).

**Ghost state → nudge mapping:**

| GhostMascotState | trigger / context | body tint |
| --- | --- | --- |
| `calm` | ambient — user focused (closed eyes, smile) | `#5dd8e6` |
| `concerned` | drifting nudge (stage B toast: calm eyes, blush) | `#7dc8d8` |
| `thinking` | user declared "i'm stuck" | `#6fc4d4` |
| `happy` | post-idle welcome back on the collapsed ghost, milestone | `#6fe0d4` |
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
- Hidden while the idle overlay is up. On return: `happy` tint and a "welcome back" speech bubble (12.5px, Surface fill) on the side toward the middle of the screen, for 3s. "4m moved to idle" goes under it (12px, `#94a3b8`).

### Tray Dot

The session's status in the macOS menu bar or Windows tray. It is the other half of the ambient status (level 1), for when the main window and the ghost are both out of sight. It is there only during a session.

- Each state has its own shape, so it reads without color. All are centered in a 16px icon, in the session state color, and always show the same state as the collapsed ghost:

| state | shape | size | color |
| --- | --- | --- | --- |
| focused | solid circle | 10px wide | `#2dd4bf` |
| drifting | diamond | 8.4px square turned 45 degrees, 1px corners | `#facc15` |
| blocked | square with a slot, like a no-entry sign | 10px square, 2px corners, 6 × 2px slot | `#f87171` |
| neutral (off until #30) | ring | 11px wide, 2.5px thick | `#94a3b8` |
| paused | two bars, like a pause button | 3 × 10px each, 4px apart, 0.5px corners | `#94a3b8` |

- Edge: 1px, `rgba(0,0,0,0.55)`, also inside the slot and the ring. It outlines the shape on a light bar, where amber and teal are faint. No glow and no animation.
- macOS shows the time left next to it, "24:18", with fixed-width digits.
- Hovering names the state, "focusghost - drifting".
- Clicking it opens the main window.

### App Icon

The ghost with open eyes on a dark tile. No mouth, blush, or 💢.

- Ghost: `#5dd8e6` with a soft glow of the same color (45%). Eyes: `#0f1416`.
- Tile: `#26262b` at the top to `#111111` at the bottom, with a thin white edge at 14%
- macOS: a rounded square, 824px wide on a 1024px canvas, with empty space around it. The ghost is about half the tile's width.
- Windows: the tile nearly fills the canvas, 960px of 1024 with `200px` corners
- Small sizes are drawn on their own, not scaled down: a bigger ghost, bigger eyes, no glow. 16px is fitted to the pixel grid.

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
- On return: ghost transitions to `happy`, main window shows a "welcome back" speech bubble for 3s. No second OS notification.
- The session pauses for the full idle stretch, counted from the last input, and that time is logged as idle.
- Timers hold still while paused: time left, totals, and row times, in the main window, the collapsed ghost, and the tray. They catch up on return, together with "welcome back". The numbers in both windows roll to the corrected times (see Motion).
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

Fades and slides only, apart from the settings icon, the nudge motion, elastic scrolling, the opening animation, the ghost wiggle, and the ghost trail drawing itself, all below. No other bounces, no spring overshoot beyond ~1.02× scale.

| timing | use |
| --- | --- |
| 150ms | hover state transitions, trail popup fade |
| 200ms | toggle, and the gear turning a quarter as it fades into the close icon. With reduced motion, it only fades |
| 250ms | speech bubble fade |
| 300ms | auto-dim: the whole window fades to 70% and back, also with reduced motion |
| 350ms, cubic-bezier(0.16, 1, 0.3, 1) | screen / element entry (soft-out curve) |
| 500ms linear | progress fill |
| 1.5s ease-out, after 500ms | timers rolling back to the corrected times after a pause, once the idle overlay has faded. They stop when they meet the live time, so they never go back and forth. With reduced motion, they change at once |
| 4s loop, 4px travel | ghost idle float |
| 1.2s loop, 3px travel, dots 150ms apart | chat thinking dots |
| 1.4s loop, 50% to 100% opacity | insight loading bars |
| 200ms | Gemini key field: messages fade in and slide up 4px, and icons fade into each other |
| 250ms, entry curve | the Gemini key field's button widening into "remove", and back |
| 0.8s linear loop | the ring while a Gemini key is checked. With reduced motion, it stands still |

Gentle infinite loops only on the ghost mascot, the chat thinking dots, the insight loading bars, and the ring while a Gemini key is checked.

**Opening animation.** The ghost climbs out of a portal on the task declaration screen. It plays once per app launch and is the *only* showy moment. Don't add more of these. One 3.2s timeline:

| time | what happens |
| --- | --- |
| 0 to 0.6s | the portal opens: two turning rings in `#2dd4bf` (2px, and 1px at 55%) around a dark teal center |
| 0.4 to 1s | the ghost peeks over the bottom edge, tilted 7 degrees |
| 1 to 1.5s | it looks left (5px) and holds |
| 1.5 to 2.2s | it looks right (5px), holds, then looks ahead |
| 2.1 to 2.7s | it comes up and straightens |
| 2.3 to 3s | the portal grows to 1.25× and fades out |
| from 3.2s | only the ghost is left, floating as usual |

- The portal's circle (126px) crops the ghost while it's open, and the crop widens as the portal fades, so the glow is never cut off.
- The task field has focus from the start, so nobody waits for the animation. Starting a session stops it at once.
- Leaving the screen early counts as played. On later visits, and with reduced motion, the ghost is already there.

**Ghost trail.** When the recap opens, after 0.3s, the line draws itself from top to bottom (1s) while the ghost slides straight down behind the tiles to its place (0.8s), fading in on the way. Both use `cubic-bezier(0.5, 0, 0.2, 1)`. Once per recap. With reduced motion, both are already in place.

**Ghost wiggle.** On task declaration and the recap, where the ghost isn't a button, a click makes it wiggle once (600ms): it crouches, hops 7px, and sways less and less, 8 degrees at most. Clicks during it or during the opening animation do nothing. No sound, no tab stop, and hidden from screen readers. Off with reduced motion.

**Elastic scrolling.** In every scrolling area of the main window (recent activity, recap, chat, settings), scrolling past an end pulls the area up to 28px, with less give the further it goes. It eases back in about a third of a second, with no overshoot. Only when there's something to scroll, and off with reduced motion. Custom, so it works the same on Windows. Electron's `scrollBounce` is macOS only and stays off.

**Nudge motion.** Nudges may also use these:

| surface | motion |
| --- | --- |
| toast | slides in from the right (420ms), ghost floats ~4px, progress line drains over the ~10s before it closes |
| blocking card | scales in from 0.94 (260ms), one 420ms shake on entry, ghost wobbles ±2.5°, 💢 pulses |
| idle overlay | fades in (500ms), ghost breathes (4.5s loop), zzz float, one pulse ring |

The ghost on a toast or blocking card grows to 1.05× on hover, and so do the ghost on the active session, the collapsed ghost, and its buttons.

With reduced motion, each nudge only fades in and out. The toast's progress line still drains, because it shows the time left.

**Collapsing and expanding.** The two windows crossfade. The main window slides 24px toward the ghost while it fades out (180ms), and the ghost fades in at the same time (350ms, entry curve). Expanding is the reverse: the main window slides out of the ghost as it fades in, while the ghost fades out. Neither starts until the window that's coming in has drawn. With reduced motion, both only fade. On macOS, giving focus back to the previous app hides the ghost for a few frames, and Electron has no clean way around it.

**Collapsed ghost motion.** It floats like the ghost on a toast. When it turns blocked it shakes once (420ms), then wobbles ±2.5°. The buttons and time pill fade in (180ms) and the speech bubble fades (250ms). With reduced motion, only the fades remain.

All motion honors `prefers-reduced-motion`: reduce to a crossfade or instant state. Maintain it for every new animation.

## 7. Iconography

Three sources. No icon font, no third-party library.

1. **Inline hand-drawn SVG** for the small functional set: pin, collapse (a window with a small filled one in its corner), gear (settings), cross (close settings), back arrow, send arrow, info, check, retry arrow, and the Windows minimize and close. Round line ends, 1.6 to 2.2px lines on a 24px grid (Windows minimize and close: 1.2px on 12). The whole vocabulary fits on one screen of code — keep it that way.
2. **App icons** for recent activity and the ghost trail: the app's own icon, in its own colors, centered on a gray tile. Icons are read from the app on disk and nothing is downloaded, so a site shows its browser's icon. When there's no icon, the tile shows the app's first letter in Inter 600 instead. The mockups only show this fallback.

   | | tile | icon | letter fallback |
   | --- | --- | --- | --- |
   | recent activity | 30px, `8px` radius, `rgba(255,255,255,0.07)` | 21px | 13px, `#e5e5e5` |
   | ghost trail | 40px, `11px` radius, `#242424` | 28px | 15px, `#ffffff` |

   Tiles never take a brand color. Icons are decorative (`alt=""`), because the app's name is always beside or below them.
3. **Unicode micro-icons** as punctuation inside text: `↳` (stuck arrow). Flat, tiny, inline, never a button.

## 8. Do's and Don'ts

### Do:
- **Do** keep borders inside the app window `0.5px` white-alpha hairlines, except the two `1px` ones in Section 4.
- **Do** give every control a click area of at least 32 × 32px and the one focus style.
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
- **Don't** use display-scale type in the main window. Words stop at 20px. 34px is for the timer and full-interrupt nudge headlines only.
- **Don't** go below 12px or dimmer than `#94a3b8` for text in the main window, and don't use uppercase or spaced-out labels.
- **Don't** introduce a second UI font. Inter for text, JetBrains Mono for numbers.
- **Don't** use the accent as a background texture or gradient fill — it is a signal, not a surface.
- **Don't** introduce a fifth session state color. teal / amber / red / gray is the complete vocabulary.
- **Don't** use em dashes in copy. Use a hyphen with spaces (" - ") or a comma.
- **Don't** use title case. Everything in the app is lowercase except proper app names and user input.
