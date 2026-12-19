import type { AppSettings, NudgeType } from "../../shared/ipc-contract";

// ── Nudge timing rules ────────────────────────────────────────────────────────
// How often nudges can appear, whatever their type. nudgeGate.ts applies these.

// No new nudge for this long after any nudge closes, by nudge sensitivity.
// Idle and blocking skip it.
export const QUIET_PERIOD_MS: Record<AppSettings["nudgeSensitivity"], number> =
  {
    gentle: 120 * 1000,
    balanced: 60 * 1000,
    strict: 30 * 1000,
  };

// The same nudge can't fire twice within this long.
export const NUDGE_DEBOUNCE_MS = 2 * 1000;

// Longer gaps for nudges that need one. The game popup skips the quiet period
// and triggers after 1s, so without this it would return as soon as it closed.
export const NUDGE_MIN_GAP_MS: Partial<Record<NudgeType, number>> = {
  "distraction-hard": 15 * 1000,
};

// Old popups use Gemini text, a sound, and voice. New nudges are silent and
// write their own text, so don't add them here.
export const OLD_POPUP_TYPES: ReadonlySet<NudgeType> = new Set<NudgeType>([
  "distraction-firm",
  "distraction-hard",
  "stuck-helpful",
  "idle-soft",
  "pattern-observational",
  "milestone-positive",
  "in-app",
  "clarify",
]);

// ── Drift detection thresholds ────────────────────────────────────────────────

// Seconds before each nudge fires. Production values come from PRODUCT.md.
const PRODUCTION_TIMINGS = {
  // No mouse or keyboard input.
  idleSec: 240,
  // On a blocked app or site. Used once the blocking card ships (#28).
  blockingSec: 5,
  // On a drifting app or site.
  driftingSec: 120,
  // On neutral surfaces. Used once the neutral toast ships (#30).
  neutralSec: 180,
};

// Short values for testing. Set NUDGE_PROFILE=dev in .env to use them.
const DEV_TIMINGS: typeof PRODUCTION_TIMINGS = {
  idleSec: 10,
  blockingSec: 1,
  driftingSec: 8,
  neutralSec: 10,
};

// main.ts imports dotenv first, so .env is already loaded here.
export const NUDGE_TIMINGS =
  process.env.NUDGE_PROFILE?.trim().toLowerCase() === "dev"
    ? DEV_TIMINGS
    : PRODUCTION_TIMINGS;

// Games and apps the user blocked get the old popup almost right away.
export const QUICK_TRIGGER_SEC = 1;

// Number of repeat visits needed before showing the pattern nudge.
// Demo: 1 means it can fire very quickly. Production idea: 2.
export const PATTERN_VISIT_COUNT = 1;

// Time window for counting repeat distraction visits.
// Demo: last 90 seconds.
export const PATTERN_WINDOW_SEC = 90;

// Number of quick app/tab switches needed before checking for “stuck” behavior.
export const STUCK_SWITCH_COUNT = 3;

// Time window for counting those recent switches.
export const STUCK_WINDOW_SEC = 45;

// The latest switch must be this recent to count as actively stuck.
export const STUCK_RECENCY_SEC = 15;

// Continuous focus time needed before showing a positive milestone.
// Demo: 20 seconds. Production idea: 25 minutes.
export const MILESTONE_STREAK_SEC = 20;
