// Settings the main process and the nudge windows share.
// Trigger times are in src/main/drift/driftConstants.ts.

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
