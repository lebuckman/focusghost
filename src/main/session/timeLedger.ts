import type { WindowCategory } from "../../shared/ipc-contract";

/**
 * Where a session's time went, as a list of stretches. Every millisecond from
 * the start to the last credit is in exactly one stretch, so focus, drift and
 * idle always add up to the session's length.
 *
 * Nothing here imports Electron, so it can run against a fake clock.
 */

// What was on screen. The next credit counts the time until then toward it.
export type Slice = {
  label: string; // the row in the recap: the site for browsers, else the app
  exemptKey: string; // the app or site that exempt and snooze use
  category: WindowCategory; // "inactive" is idle
};

type Segment = Slice & { start: number; end: number };

export type LedgerTotals = {
  focusMs: number; // focus, plus neutral and unknown surfaces, as before
  driftMs: number;
  idleMs: number;
  activeMs: number; // focus and drift: the time that counts toward the session
};

export type LedgerRow = {
  app: string;
  category: WindowCategory;
  seconds: number;
};

export type TimeLedger = {
  credit: (now: number, slice: Slice) => void;
  markIdleFrom: (from: number) => void;
  exempt: (key: string) => void;
  totals: () => LedgerTotals;
  activeBetween: (start: number, end: number) => number;
  driftBetween: (start: number, end: number) => number;
  breakdown: () => LedgerRow[];
};

export const IDLE_SLICE: Slice = {
  label: "",
  exemptKey: "",
  category: "inactive",
};

const sameSlice = (a: Slice, b: Slice) =>
  a.label === b.label &&
  a.exemptKey === b.exemptKey &&
  a.category === b.category;

export function createTimeLedger(startTime: number): TimeLedger {
  const segments: Segment[] = [];
  let creditedUntil = startTime;

  function push(segment: Segment) {
    const last = segments[segments.length - 1];
    if (last && last.end === segment.start && sameSlice(last, segment)) {
      last.end = segment.end;
    } else {
      segments.push(segment);
    }
  }

  // Counts the time since the last credit toward the slice.
  function credit(now: number, slice: Slice) {
    if (now <= creditedUntil) return;
    push({ ...slice, start: creditedUntil, end: now });
    creditedUntil = now;
  }

  // Everything from `from` on becomes idle, because the user was already gone
  // then. Used when the idle time is reached, counted from the last input.
  function markIdleFrom(from: number) {
    const kept = segments.splice(0);
    for (const s of kept) {
      if (s.end <= from || s.category === "inactive") {
        push(s);
      } else if (s.start >= from) {
        push({ ...IDLE_SLICE, start: s.start, end: s.end });
      } else {
        push({ ...s, end: from });
        push({ ...IDLE_SLICE, start: from, end: s.end });
      }
    }
  }

  // An exempt app or site counts as focus for the whole session, including
  // the time before it was exempted.
  function exempt(key: string) {
    for (const s of segments) {
      if (s.exemptKey === key && s.category === "distraction")
        s.category = "focus";
    }
  }

  function totals(): LedgerTotals {
    let focusMs = 0;
    let driftMs = 0;
    let idleMs = 0;
    for (const s of segments) {
      const ms = s.end - s.start;
      if (s.category === "inactive") idleMs += ms;
      else if (s.category === "distraction") driftMs += ms;
      else focusMs += ms;
    }
    return { focusMs, driftMs, idleMs, activeMs: focusMs + driftMs };
  }

  // Milliseconds between two times that weren't idle. Read from the stretches,
  // because a pause starts at the last input and can reach back over several
  // rows of the activity log.
  function activeBetween(start: number, end: number): number {
    return addBetween(start, end, (category) => category !== "inactive");
  }

  // The part of it that still counts as drifting, after any exempts
  function driftBetween(start: number, end: number): number {
    return addBetween(start, end, (category) => category === "distraction");
  }

  function addBetween(
    start: number,
    end: number,
    counts: (category: WindowCategory) => boolean,
  ): number {
    let ms = 0;
    for (const s of segments) {
      if (!counts(s.category)) continue;
      ms += Math.max(0, Math.min(s.end, end) - Math.max(s.start, start));
    }
    return ms;
  }

  // Time per app or site and category, longest first. Idle isn't an app, and
  // a stretch before anything was read has no name, so both are left out.
  function breakdown(): LedgerRow[] {
    const rows = new Map<string, { app: string; category: WindowCategory; ms: number }>();
    for (const s of segments) {
      if (s.category === "inactive" || s.label === "") continue;
      const id = `${s.category}\u0000${s.label}`;
      const row = rows.get(id);
      if (row) row.ms += s.end - s.start;
      else rows.set(id, { app: s.label, category: s.category, ms: s.end - s.start });
    }
    return Array.from(rows.values())
      .map(({ app, category, ms }) => ({
        app,
        category,
        seconds: Math.round(ms / 1000),
      }))
      .sort((a, b) => b.seconds - a.seconds);
  }

  return {
    credit,
    markIdleFrom,
    exempt,
    totals,
    activeBetween,
    driftBetween,
    breakdown,
  };
}
