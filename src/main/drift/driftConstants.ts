import { app } from "electron";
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

// Old popups use Gemini text, a sound, and voice. They're off, so only the debug
// command opens them. New nudges are silent and write their own text, so don't
// add them here.
export const OLD_POPUP_TYPES: ReadonlySet<NudgeType> = new Set<NudgeType>([
  "stuck-helpful",
  "pattern-observational",
  "milestone-positive",
  "in-app",
  "clarify",
]);

// ── Drift detection thresholds ────────────────────────────────────────────────

// Seconds before each nudge fires.
export type NudgeTimings = {
  idleSec: number; // no mouse or keyboard input
  blockingSec: number; // on a blocked app or site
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

// main.ts imports env.ts first, so .env is already loaded here. Packaged builds
// always use production timings, even if the shell sets NUDGE_PROFILE.
const isDevProfile =
  !app.isPackaged && process.env.NUDGE_PROFILE?.trim().toLowerCase() === "dev";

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

// The pattern and stuck popups are off, so nothing below triggers a nudge. Visits
// are still counted. #52 decides whether the popups come back.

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
