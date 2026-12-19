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

// Seconds before each nudge fires.
export type NudgeTimings = {
  idleSec: number; // no mouse or keyboard input
  blockingSec: number; // on a blocked app or site, used once #28 ships
  driftingSec: number; // on a drifting app or site
  neutralSec: number; // on neutral surfaces, used once #30 ships
};

// Production values from PRODUCT.md. Idle and drifting come from the settings
// sliders, so their defaults are in DEFAULT_SETTINGS.
const FIXED_TIMINGS = {
  blockingSec: 5,
  neutralSec: 180,
};

// Short values for testing. Set NUDGE_PROFILE=dev in .env to use them.
const DEV_TIMINGS: NudgeTimings = {
  idleSec: 10,
  blockingSec: 1,
  driftingSec: 8,
  neutralSec: 10,
};

// main.ts imports dotenv first, so .env is already loaded here.
const isDevProfile = process.env.NUDGE_PROFILE?.trim().toLowerCase() === "dev";

// The dev profile wins over saved settings. It's applied here and not when
// settings load, because saving any setting would then store the dev values.
export function getNudgeTimings(
  settings: Pick<AppSettings, "driftThreshold" | "inactivityThreshold">,
): NudgeTimings {
  if (isDevProfile) return DEV_TIMINGS;
  return {
    ...FIXED_TIMINGS,
    driftingSec: settings.driftThreshold,
    idleSec: settings.inactivityThreshold,
  };
}

// Games and apps the user blocked get the old popup almost right away.
export const QUICK_TRIGGER_SEC = 1;

// Arrivals at the same drifting app or site, counting the current one, before
// the pattern nudge shows instead of the drifting one.
export const PATTERN_VISIT_COUNT = 3;

// Time window for counting those arrivals.
export const PATTERN_WINDOW_SEC = 10 * 60;

// Number of quick app/tab switches needed before checking for “stuck” behavior.
export const STUCK_SWITCH_COUNT = 3;

// Time window for counting those recent switches.
export const STUCK_WINDOW_SEC = 45;

// The latest switch must be this recent to count as actively stuck.
export const STUCK_RECENCY_SEC = 15;
