import type { AppSettings } from "./ipc-contract";

// Settings the main process and the app's windows share.
// Trigger times are in src/main/drift/driftConstants.ts.

// No new nudge for this long after any nudge closes, by nudge sensitivity.
// Idle and blocking skip it.
export const QUIET_PERIOD_MS: Record<AppSettings["nudgeSensitivity"], number> =
  {
    gentle: 120 * 1000,
    balanced: 60 * 1000,
    strict: 30 * 1000,
  };

// How long a toast stays open if the user doesn't touch it.
export const TOAST_AUTO_CLOSE_MS = 10 * 1000;

// Longer names are left out of toast copy, which switches to a shorter line.
export const APP_NAME_MAX = 14;
export const TASK_NAME_MAX = 26;

// How long each snooze option lasts. Infinity is the rest of the session,
// because snoozes are cleared with it.
export const SNOOZE_MS = {
  "5m": 5 * 60 * 1000,
  "15m": 15 * 60 * 1000,
  rest: Infinity,
} as const;

export type SnoozeOption = keyof typeof SNOOZE_MS;
