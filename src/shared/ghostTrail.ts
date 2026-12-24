import type { SwitchEntry } from "./ipc-contract";

// The rules for the ghost trail, from Ghost Trail in PRODUCT.md. The recap draws
// this trail and the insight describes it, so they can't disagree.

export type TrailTag = "start" | "drift portal" | "drift chain" | "recovery";

export interface TrailStop {
  app: string;
  isDrifting: boolean;
  tag: TrailTag | null;
}

// Time in one app during a stretch
export interface TrailApp {
  app: string;
  title: string | null; // the window or page with the most time
  sec: number | null; // null in recaps saved without times
}

// A row on the recap: all the work between two drifts, or one drifting stop
export interface TrailStretch {
  isDrifting: boolean;
  tag: TrailTag | null;
  sec: number | null;
  apps: TrailApp[]; // most time first, and only one while drifting
}

export interface GhostTrail {
  stops: TrailStop[]; // the whole session
  stretches: TrailStretch[]; // the same stops, with work folded together
  shown: TrailStop[]; // the first few, which the recap draws
  ghostIndex: number; // the stop in `shown` where the ghost stands
}

const MAX_SHOWN = 5;

type LogRow = Pick<SwitchEntry, "app" | "category" | "title" | "activeSec">;

const addSec = (rows: readonly LogRow[]): number | null =>
  rows.some((row) => row.activeSec === undefined)
    ? null
    : rows.reduce((sum, row) => sum + (row.activeSec ?? 0), 0);

function groupBy(rows: readonly LogRow[], getKey: (row: LogRow) => string) {
  const groups = new Map<string, LogRow[]>();
  for (const row of rows) {
    const group = groups.get(getKey(row));
    if (group) group.push(row);
    else groups.set(getKey(row), [row]);
  }
  // Most time first. Without times, they stay in the order they came up.
  return Array.from(groups, ([key, group]) => ({
    key,
    rows: group,
    sec: addSec(group),
  })).sort((a, b) => (b.sec ?? 0) - (a.sec ?? 0));
}

function buildStretch(
  { isDrifting, tag }: TrailStop,
  rows: readonly LogRow[],
): TrailStretch {
  return {
    isDrifting,
    tag,
    sec: addSec(rows),
    apps: groupBy(rows, (row) => row.app).map(({ key, rows, sec }) => {
      const titled = rows.filter((row) => row.title);
      const [longest] = groupBy(titled, (row) => row.title ?? "");
      return { app: key, title: longest?.key ?? null, sec };
    }),
  };
}

export function buildTrail(switchLog: readonly LogRow[]): GhostTrail {
  // The log has a row per tab or file. A stop is back-to-back time in one app,
  // until the user starts or stops drifting there. Neutral counts as work
  // until #30.
  const stops: TrailStop[] = [];
  const rowsByStop: LogRow[][] = [];
  for (const row of switchLog) {
    const isDrifting = row.category === "distraction";
    const last = stops[stops.length - 1];
    if (last?.app === row.app && last.isDrifting === isDrifting) {
      rowsByStop[rowsByStop.length - 1].push(row);
      continue;
    }
    stops.push({ app: row.app, isDrifting, tag: null });
    rowsByStop.push([row]);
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

  // Work after work joins the stretch before it. That never drops a tag, because
  // "start" and "recovery" are always on a stretch's first stop.
  const stretches: TrailStretch[] = [];
  for (let i = 0; i < stops.length; ) {
    let end = i + 1;
    if (!stops[i].isDrifting) {
      while (end < stops.length && !stops[end].isDrifting) end++;
    }
    stretches.push(buildStretch(stops[i], rowsByStop.slice(i, end).flat()));
    i = end;
  }

  const shown = stops.slice(0, MAX_SHOWN);
  const firstDrift = shown.findIndex((stop) => stop.isDrifting);
  const middle = Math.floor(shown.length / 2);
  return { stops, stretches, shown, ghostIndex: firstDrift === -1 ? middle : firstDrift };
}
