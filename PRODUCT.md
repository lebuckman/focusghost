# Product

## Register

product

## Platform

desktop (macOS and Windows, Electron)

## Users

FocusGhost is for anyone who does focused work at a screen — students, knowledge workers, developers, writers — people who lose real time to context-switching and distraction and often don't notice it happening.

The user is always mid-task when they meet the interface: they've declared an intention ("finish the algorithms homework", "draft the spec") and they want to hold themselves to it. The app runs as a small, always-on-top companion beside their real work, so it's rarely the thing they're looking at — it's the thing watching alongside them. Success is a session where they stayed closer to their intention than they would have alone, and, over time, a growing sense of their own attention patterns.

## Session States

Three mutually exclusive states describe what the user is doing at any given moment:

- **focused** — the foreground app/tab is relevant to the declared task.
- **drifting** — the foreground app/tab is unrelated to the task and not on the block list.
- **neutral** — the foreground surface is neither focus nor drift (empty tab, file explorer, desktop, settings).

**Neutral is designed but off until #30.** The classifier also calls every app it doesn't know neutral, so for now that time counts and shows as focused.

**Blocked is not a fourth state.** It is a policy flag applied on top of classification. The classifier returns focused/drifting/neutral; a separate layer checks whether the app/site is on the block list. Drifting + blocked = blocking nudge. Drifting alone = drifting nudge. Ambient status escalates: neutral = gray, drifting = amber, blocked = red.

Use "drifting" language throughout — never "distraction" in copy or code. The word signals a pattern the user can correct, not a moral failure.

## Product Purpose

FocusGhost is a desktop focus companion that watches the active window, detects when the user is drifting or stuck, and gently nudges them back — without blocking or controlling them. It exists because existing tools are blockers or timers that don't understand *what* you're doing or *why* you drifted; FocusGhost does, because it knows the task you declared and reads what's on screen with it in mind.

The primary job is focus in the moment: keep the user honest to the intention they declared. Self-awareness is the reward that accrues as a byproduct. The session recap, the ghost trail, and ghost chat turn "you drifted" into "here's where, and what pulled you away". It is a benefit, not the headline. Success looks like a session the user finishes feeling they got more done than they would have alone, with a clear picture of where it went off track.

## Nudge System

Nudges follow a 4-level interruption model. Intensity is matched to signal confidence and drift severity — the ghost earns each level of interruption before using it.

| level | surface | feel |
| --- | --- | --- |
| 1 — ambient | tray/menu-bar dot + ghost mascot state | no interruption, glanceable |
| 2 — passive | OS native notification | auto-dismissing, respects system DND (future) |
| 3 — active | frameless toast in the top-right corner of the screen | noticeable, non-blocking, showInactive |
| 4 — full interrupt | fullscreen overlay, or card centered over a dimmed screen | unavoidable, steals focus only when warranted |

Active nudge types:

- **ambient status** (level 1) — continuous, not triggerable. tray dot and ghost mascot reflect session state at all times.
- **idle nudge** (level 4) — fullscreen dim overlay. fires on system idle past threshold. pauses session timer.
- **blocking nudge** (level 4) — card centered over a dimmed screen. fires when foreground app/site is on the block list.
- **drifting nudge** (level 1 → 3 escalation) — stage A: dock bounce only. stage B: small toast after threshold.
- **neutral idle nudge** (level 3) — small toast. fires when user is on neutral surfaces past threshold without returning to focus or drift.
- **milestone nudge** (deferred) — native OS notification only. not a custom window.

One visible nudge window at a time. Priority when two fire on the same tick: idle >= blocking > drifting > neutral > milestone.

The old popups (pattern, stuck, clarify, and in-app) are off. Only the debug command opens them. #52 decides whether any come back.

A global quiet period of 60s after any nudge closes prevents stacking. Idle and blocking skip it. Nudge sensitivity ("time between nudges" in settings) scales it: gentle 120s, balanced 60s (default), strict 30s.

Production timings:

| nudge | fires after |
| --- | --- |
| idle | 240s without mouse or keyboard input |
| blocking | 5s on a blocked app/site |
| drifting | 120s on a drifting app/site (stage B toast) |
| neutral | 180s on neutral surfaces |

Idle and drifting are defaults. The "inactivity timeout" and "drift threshold" sliders in settings change them, from 1 to 10 minutes. Focus time stops counting at the idle time too.

Dev timings are separate. They are shorter, only for testing, and win over the sliders.

Known limits:

- Watching a video without touching the mouse or keyboard counts as idle.
- A wrongly blocked game can't be exempted. The only ways to stop its card are ending the session or turning off all nudges ("all nudges" in settings).

## Main Window

- **The pin and "always on top" are one setting.** The pin in the title bar and the toggle in settings read and change the same value, so they always match.
- **Every ghost that opens chat is labeled "chat with ghost"**: in the main window, on toasts, and on the blocking card. The collapsed ghost is the exception. It opens the main window, so it's labeled "open main window".
- **"click me if you want to talk" shows once**, in a bubble under the ghost at the start of the first session. It counts as seen after its full 10s on screen, or once chat has been opened. If the window is collapsed or the session ends before that, it shows again next time.

## AI

- **What uses it:** ghost chat replies and the recap insight. Nothing else does.
- **It needs the user's own Gemini key**, added in settings. The app never ships with one, so without a key both use built-in text. So does a call that fails or takes too long.
- **The key** is checked with Gemini before it's saved, then stored encrypted on the computer. Settings only shows whether one is saved. If it can't be encrypted, it isn't saved.

## Ghost Trail

The trail on the recap shows where a session went off track. The AI insight reads the same trail, so both follow one set of rules, worked out over the whole session.

- **Stops:** each app the user was in, in order. Back-to-back time in one app is one stop, but it splits when the user starts or stops drifting there. Going from homework to YouTube in the same browser is two stops.
- **Shown:** the whole session. All the work between two drifts is one row, with the time in each app. Each drifting stop has its own row, with how long it lasted. Time away doesn't count.
- **Work** means anything that isn't drifting. Until #30, that includes neutral.

| tag | goes on |
| --- | --- |
| start | the first stop, even if it's drifting |
| drift portal | the first drifting stop that comes straight after work |
| drift chain | every drifting stop that comes straight after another drifting stop |
| recovery | the last stop where the user returned to work straight after drifting, wherever it is |

- A stop has one tag at most. "start" always wins on the first stop.
- Folding work into one row never hides a tag, because "start" and "recovery" can only be on the first stop of a row.
- Drifting again after a return to work gets no tag, unless it leads straight to more drifting. Then the next stop is a "drift chain".
- **The ghost** stands beside the first drifting stop, even if that's the start. With no drifting, it waits at the end of the trail.

Example: Preview (start), Zen (drift portal), Discord (drift chain), Preview, Steam (no tag), Preview (recovery). Each is its own row, because no two work stops are back to back.

## Positioning

A focus companion that knows what you set out to do and shows you where you drifted. It nudges instead of blocks. Blockers only know a list and timers only know the clock, but FocusGhost starts from your task.

## Brand Personality

Perceptive, low-key, honest. The ghost is an observant presence that notices patterns and names them plainly — no cheerleading, no fluff, no guilt. It is a companion the user feels understood by, never policed by: it watches *with* them, not *over* them. Warmth comes from being genuinely useful and straight with the user, not from being loud or cute-for-its-own-sake. When it speaks, it earns the interruption; the rest of the time it stays ambient and out of the way.

## Anti-references

- **A blocker / nanny app** (Freedom, Cold Turkey): FocusGhost never locks the user out, punishes, or guilt-trips. Distraction handling is soft — detect and gently interrupt, never control. Red in the UI means "blocked," never "you failed."
- **A corporate productivity dashboard** (RescueTime-style KPI/analytics): not a dense grid of charts and metrics-for-metrics'-sake. Insight is delivered as a plain observation, not a spreadsheet.
- **A generic AI chatbot wrapper**: the ghost is ambient and contextual — a presence that observes and speaks when it matters — not a chat box bolted onto an app that the user has to go visit.

## Design Principles

- **Understood, not policed.** Every surface is built to make the user feel watched *with*, not watched *over*. Non-judgmental by construction — tone, copy, and interaction never nag, shame, or control.
- **Ambient over intrusive.** The tool disappears into the task. Presence is felt through a quiet status layer; active interruption is rare and must earn its place on an intensity ladder matched to how present the user is and how confident the signal is.
- **Perceptive honesty.** Observe patterns and state them plainly. No cheerleading, no filler, no manufactured positivity — a plain true observation beats a decorated one.
- **The task is the context.** Everything starts from what the user said they'd do. Nudges, ghost chat, and the recap all come back to that task, and design should make the link easy to see.
- **Focus is the job; awareness is the reward.** Help in the moment first; let self-knowledge accrue as a byproduct. Never sacrifice the in-task experience to surface an insight.

## Voice Rules

Everything in the app is lowercase. The only exceptions: proper app names ("YouTube", "VS Code") and user-typed input.

These rules also cover everything Gemini writes, in ghost chat and the recap insight, and the built-in texts used without a key or when a call fails.

- No em dashes. Use a hyphen with spaces (" - ") or a comma.
- No rule-of-three cadence.
- Second person. "you've been on twitter for 3 min" — not "the user has been distracted."
- Short. One sentence for most ghost messages. Two sentences max for nudges.
- Specific, not vague. Name the actual app, the actual pattern.
- Honest, not flattering. If it was a long drift, say so.
- Cheeky, never naggy. "hey - eyes on me." is fine. "you keep failing your goals" is not.

Gut-check: write the line out loud as if texting a friend who's grinding on homework. If it sounds like a help-desk macro, rewrite it.

## Accessibility & Inclusion

Target WCAG 2.1 AA. Body text and UI meet AA contrast ratios (>=4.5:1 for text, >=3:1 for large text and meaningful non-text UI), every interactive control has a visible focus state, and the app is keyboard-navigable. Motion honors `prefers-reduced-motion` on every animation — reduce to a crossfade or instant state. The app is dark-only today; that's an accepted constraint for now, not a commitment against a future light mode.
