import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { SessionUpdate } from "../../shared/ipc-contract";
import { useReducedMotion } from "./useReducedMotion";

// While paused, the timers hold still. On return, the time since the last input
// turns out to be idle, so they step back. This rolls them there, so it reads
// as a correction and not a glitch. See Idle Overlay in DESIGN.md.

const HOLD_MS = 500; // the idle overlay is still fading out
const ROLL_MS = 1500;
// Too late to roll, for example in a window that was collapsed until now
const LATE_MS = 1000;

// The times shown during the pause, and how much of it was idle after all
type CatchUp = {
  paused: SessionUpdate;
  back: SessionUpdate; // the first update after the pause
  rolls: boolean; // false with reduced motion, so it changes at once
};

// The times on their way from the paused ones to the live ones. Each stops as
// soon as it meets the live time, so seconds that pass meanwhile don't make it
// go back and forth.
function rollTo(live: SessionUpdate, catchUp: CatchUp, done: number) {
  const { paused, back } = catchUp;
  const roll = (now: number, before: number, after: number) =>
    Math.max(now, before - Math.round((before - after) * done));
  const secByRow = ({ recentSwitches }: SessionUpdate) =>
    new Map(recentSwitches.map((row) => [row.timestamp, row.activeSec ?? 0]));
  const before = secByRow(paused);
  const after = secByRow(back);

  const elapsedSec = roll(live.elapsedSec, paused.elapsedSec, back.elapsedSec);
  return {
    ...live,
    elapsedSec,
    remainingSec: live.remainingSec - (elapsedSec - live.elapsedSec),
    focusSec: roll(live.focusSec, paused.focusSec, back.focusSec),
    driftSec: roll(live.driftSec, paused.driftSec, back.driftSec),
    recentSwitches: live.recentSwitches.map((row) => {
      const sec = row.activeSec ?? 0;
      const was = before.get(row.timestamp) ?? sec;
      return {
        ...row,
        activeSec: roll(sec, was, after.get(row.timestamp) ?? was),
      };
    }),
  };
}

// "9s", "4m". The idle time is set in minutes, but the last update before the
// pause can be a second short of it.
function formatIdle(sec: number): string {
  return sec < 59 ? `${sec}s` : `${Math.round(sec / 60)}m`;
}

// The update to show, and what the "welcome back" bubble says about it
export function useCatchUp<T extends SessionUpdate | null>(
  update: T,
): { shown: T; idleNote: string | null } {
  const reduced = useReducedMotion();
  const [catchUp, setCatchUp] = useState<CatchUp | null>(null);
  const [done, setDone] = useState(1); // how far the roll is, from 0 to 1
  const paused = useRef<SessionUpdate | null>(null);

  // Before paint, so the corrected times don't flash first
  useLayoutEffect(() => {
    if (update?.category === "inactive") {
      paused.current = update;
      setDone(1);
    } else if (update && paused.current) {
      setCatchUp({ paused: paused.current, back: update, rolls: !reduced });
      setDone(reduced ? 1 : 0);
      paused.current = null;
    }
  }, [update, reduced]);

  useEffect(() => {
    if (!catchUp?.rolls) return;
    const askedAt = performance.now();
    let start: number | null = null;
    let frame = requestAnimationFrame(function step(now) {
      // Frames only come while the window is visible
      if (start === null) start = now - askedAt > LATE_MS ? -Infinity : now;
      const t = Math.min(1, Math.max(0, (now - start - HOLD_MS) / ROLL_MS));
      setDone(1 - (1 - t) ** 2); // ease-out
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [catchUp]);

  const takenSec = catchUp
    ? catchUp.paused.elapsedSec - catchUp.back.elapsedSec
    : 0;

  return {
    shown:
      update && catchUp && done < 1
        ? (rollTo(update, catchUp, done) as T)
        : update,
    idleNote: takenSec > 0 ? `${formatIdle(takenSec)} moved to idle` : null,
  };
}
