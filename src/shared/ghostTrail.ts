import type { SwitchEntry } from "./ipc-contract";

// The rules for the ghost trail, from Ghost Trail in PRODUCT.md. The recap draws
// this trail and the insight describes it, so they can't disagree.

export type TrailTag = "start" | "drift portal" | "drift chain" | "recovery";

export interface TrailStop {
  app: string;
  isDrifting: boolean;
  tag: TrailTag | null;
}

export interface GhostTrail {
  stops: TrailStop[]; // the whole session
  shown: TrailStop[]; // the first few, which the recap draws
  ghostIndex: number; // the stop in `shown` where the ghost stands
}

const MAX_SHOWN = 5;

export function buildTrail(
  switchLog: readonly Pick<SwitchEntry, "app" | "category">[],
): GhostTrail {
  // The log has a row per tab or file. A stop is back-to-back time in one app,
  // until the user starts or stops drifting there. Neutral counts as work
  // until #30.
  const stops: TrailStop[] = [];
  for (const { app, category } of switchLog) {
    const isDrifting = category === "distraction";
    const last = stops[stops.length - 1];
    if (last?.app === app && last.isDrifting === isDrifting) continue;
    stops.push({ app, isDrifting, tag: null });
  }

  // Tags come from the whole session, not only the stops shown
  let hasPortal = false;
  let lastReturn: TrailStop | null = null;
  for (let i = 1; i < stops.length; i++) {
    const stop = stops[i];
    const wasDrifting = stops[i - 1].isDrifting;
    if (stop.isDrifting && wasDrifting) {
      stop.tag = "drift chain";
    } else if (stop.isDrifting && !hasPortal) {
      stop.tag = "drift portal";
      hasPortal = true;
    } else if (!stop.isDrifting && wasDrifting) {
      lastReturn = stop;
    }
  }
  if (lastReturn) lastReturn.tag = "recovery";
  if (stops.length > 0) stops[0].tag = "start";

  const shown = stops.slice(0, MAX_SHOWN);
  const firstDrift = shown.findIndex((stop) => stop.isDrifting);
  const middle = Math.floor(shown.length / 2);
  return { stops, shown, ghostIndex: firstDrift === -1 ? middle : firstDrift };
}
