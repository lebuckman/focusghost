import {
  APP_NAME_MAX,
  TASK_NAME_MAX,
  type SnoozeOption,
} from "../../shared/nudge.config";
import type { ToastContent } from "./types";

// What the nudges say. Voice rules are in PRODUCT.md.

export const SNOOZE_LABELS: Record<SnoozeOption, string> = {
  "5m": "5 minutes",
  "15m": "15 minutes",
  rest: "rest of session",
};

const DRIFTING_TITLES: Array<(app: string) => string> = [
  (app) => `${app} snuck in.`,
  (app) => `off to ${app}.`,
  (app) => `${app}'s got your eyes.`,
  (app) => `a wild ${app} appeared.`,
  (app) => `${app} detour.`,
];

// For app names too long to fit in a title
const DRIFTING_TITLES_NO_APP = [
  "drifting off.",
  "a little detour.",
  "off track.",
  "wandering eyes.",
  "a quick escape.",
];

const fits = (name: string, max: number) =>
  name.length > 0 && name.length <= max;

export function pickDriftingTitle(app: string): string {
  const titles = fits(app, APP_NAME_MAX)
    ? DRIFTING_TITLES.map((title) => title(app))
    : DRIFTING_TITLES_NO_APP;
  return titles[Math.floor(Math.random() * titles.length)];
}

// A toast body in pieces, so the task name can be shown in white.
export type BodyPart = string | { task: string };

export function buildToastBody({
  variant,
  app,
  task,
  sessionSec,
  stateSec,
}: ToastContent): BodyPart[] {
  const hasApp = fits(app, APP_NAME_MAX);
  const hasTask = fits(task, TASK_NAME_MAX);

  if (variant === "neutral") {
    return hasTask
      ? ["parked on a blank tab. ready to dive back into ", { task }, "?"]
      : ["parked on a blank tab. ready to dive back in?"];
  }

  const sessionMin = Math.floor(sessionSec / 60);
  const driftMin = Math.floor(stateSec / 60);

  // Under a minute there's no number worth saying. Only the dev timings are
  // this short.
  if (driftMin < 1) {
    const drifted = hasApp ? `you drifted to ${app}. ` : "you drifted off. ";
    return hasTask
      ? [drifted, { task }, " is still waiting."]
      : [`${drifted}your task is still waiting.`];
  }

  if (hasApp && hasTask)
    return [
      `you're ${sessionMin} min into `,
      { task },
      ` and ${app} has ${driftMin} of them.`,
    ];
  if (hasTask)
    return [
      `you're ${sessionMin} min into `,
      { task },
      ", but your eyes wandered off.",
    ];
  if (hasApp)
    return [`you're ${sessionMin} min in and ${app} has ${driftMin} of them.`];
  return ["you've drifted off for a bit. your task is still waiting."];
}

// "3m 12s", or "9s" under a minute
export function formatStateTime(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  if (sec < 60) return `${sec}s`;
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}
