import type { ActivityCategory } from "../../shared/classificationTypes";
import type { NudgePayload, WindowCategory } from "../../shared/ipc-contract";
import type { SessionState } from "../session/sessionTypes";
import {
  type NudgeTimings,
  PATTERN_VISIT_COUNT,
  PATTERN_WINDOW_SEC,
  STUCK_SWITCH_COUNT,
  STUCK_WINDOW_SEC,
  STUCK_RECENCY_SEC,
} from "./driftConstants";

type SessionContext = Record<string, unknown>;

// Resolves to true only if the nudge was shown.
type FireNudge = (payload: NudgePayload) => Promise<boolean>;

type DriftEngineDeps = {
  getSession: () => SessionState | null;
  fireNudge: FireNudge;
  sessionContext: () => SessionContext;
  getSystemIdleTime: () => number;
  getTimings: () => NudgeTimings; // read on every check, so slider changes apply right away
  setDriftAlert: (on: boolean) => void;
};

export type DriftEngine = {
  checkFrequencyDrift: (now: number) => Promise<void>;
  checkDistractionDrift: (
    processName: string,
    distractionKey: string,
    category: WindowCategory,
    activityCategory: ActivityCategory,
    now: number,
  ) => Promise<void>;
  checkPatternDrift: (
    distractionKey: string,
    driftedSec: number,
  ) => Promise<boolean>;
  checkStuckDrift: (now: number) => Promise<void>;
  checkInactivity: (now: number) => Promise<void>;
};

// On the block list, in this order: the default list (everything the
// classifier calls a game), then the session list (blocked from the pattern
// popup). The exempt list wins over both, but never gets here: main.ts counts
// exempt apps as focus.
export function isBlocked(
  session: SessionState,
  processName: string, // OS app name
  distractionKey: string, // site name for browsers, app name for desktop
  activityCategory: ActivityCategory,
  now: number,
): boolean {
  const blockedUntil =
    session.blockedApps.get(distractionKey) ??
    session.blockedApps.get(processName);
  return (
    activityCategory === "hard-distraction" ||
    (blockedUntil !== undefined && now < blockedUntil)
  );
}

export function createDriftEngine({
  getSession,
  fireNudge,
  sessionContext,
  getSystemIdleTime,
  getTimings,
  setDriftAlert,
}: DriftEngineDeps): DriftEngine {
  async function checkFrequencyDrift(_now: number) {
    // Frequency data is tracked via session.switchLog/switchCount for stats.
    // No popup is fired — the inline in-app nudge component isn't wired yet,
    // and distraction/stuck nudges cover the meaningful drift cases.
    void _now;
  }

  async function checkDistractionDrift(
    processName: string, // OS app name — used for blockedApps lookup
    distractionKey: string, // site name for browsers, app name for desktop
    category: WindowCategory,
    activityCategory: ActivityCategory,
    now: number,
  ) {
    const session = getSession();
    if (!session) return;

    if (category !== "distraction") {
      session.distractionStartTime = null;
      session.driftingSince = null;
      setDriftAlert(false);
      // A tutorial on a drifting site isn't a departure, so going back to another
      // page there isn't a new arrival
      if (session.driftDestination !== distractionKey)
        session.driftDestination = null;
      return;
    }

    const isOnBlocked = isBlocked(
      session,
      processName,
      distractionKey,
      activityCategory,
      now,
    );
    // Blocked apps have no snooze
    const isSnoozed =
      !isOnBlocked && now < (session.snoozedUntil.get(distractionKey) ?? 0);

    const windowStart = now - PATTERN_WINDOW_SEC * 1000;
    const recentVisits = (
      session.distractionHistory[distractionKey] ?? []
    ).filter((t) => t >= windowStart);
    if (session.driftDestination !== distractionKey) {
      session.driftDestination = distractionKey;
      if (!isSnoozed) recentVisits.push(now);
      // Each app or site gets its own clock
      session.distractionStartTime = null;
      session.driftingSince = null;
      setDriftAlert(!isOnBlocked && !isSnoozed);
    }
    session.distractionHistory[distractionKey] = recentVisits;

    session.driftingSince ??= now;
    if (session.distractionStartTime === null) {
      session.distractionStartTime = now;
      return;
    }
    // The clock keeps running, so staying put brings the nudge back as soon as
    // the snooze ends
    if (isSnoozed) return;

    const triggerSec = isOnBlocked
      ? getTimings().blockingSec
      : getTimings().driftingSec;
    const consecutiveSec = (now - session.distractionStartTime) / 1000;
    if (consecutiveSec < triggerSec) return;

    const driftedSec = Math.floor((now - session.driftingSince) / 1000);

    let fired: boolean;
    if (isOnBlocked) {
      fired = await fireNudge({
        type: "blocking",
        tier: 2,
        message: `blocked: ${distractionKey}`, // for the log, the card writes its own
        driftType: "distraction",
        context: {
          appName: distractionKey,
          driftDurationSec: driftedSec,
          ...sessionContext(),
        },
      });
    } else {
      fired = await fireNudge({
        type: "drifting",
        tier: 2,
        message: `drifting on ${distractionKey}`, // for the log, the toast writes its own
        driftType: "distraction",
        context: {
          appName: distractionKey,
          driftDurationSec: driftedSec,
          ...sessionContext(),
        },
      });
    }

    // A nudge held back by the quiet period tries again on the next tick, so
    // only a shown one restarts the timer. Null instead of now, because the
    // text can take seconds and the popup may already have focus.
    if (!fired) return;
    session.distractionStartTime = null;
  }

  // Off since #53, so nothing calls it. #52 decides whether it comes back. To
  // use it again, call it from checkDistractionDrift before the drifting nudge,
  // but not for blocked apps, because it offers to block the app.
  async function checkPatternDrift(
    distractionKey: string,
    driftedSec: number,
  ): Promise<boolean> {
    const session = getSession();
    if (!session) return false;

    const visits = session.distractionHistory[distractionKey] ?? [];
    if (visits.length < PATTERN_VISIT_COUNT) return false;

    const fired = await fireNudge({
      type: "pattern-observational",
      tier: 2,
      message: `${distractionKey.toLowerCase()} again — want me to block it for the rest of the session?`,
      driftType: "distraction",
      context: {
        appName: distractionKey,
        driftDurationSec: driftedSec,
        occurrences: visits.length,
        ...sessionContext(),
      },
    });
    // Start counting over, so staying doesn't repeat the pattern nudge
    if (fired) session.distractionHistory[distractionKey] = [];
    return fired;
  }

  // Off since #53, so nothing calls it. #52 decides whether it comes back.
  async function checkStuckDrift(now: number) {
    const session = getSession();
    if (!session) return;

    // Prune entries older than the rolling window
    session.stuckRollingLog = session.stuckRollingLog.filter(
      (s) => s.timestamp >= now - STUCK_WINDOW_SEC * 1000,
    );

    if (session.stuckRollingLog.length < STUCK_SWITCH_COUNT) return;

    // Most recent switch must be recent — user is actively cycling right now
    const mostRecent =
      session.stuckRollingLog[session.stuckRollingLog.length - 1];
    if (now - mostRecent.timestamp > STUCK_RECENCY_SEC * 1000) return;

    // Fewer than 20% distraction switches — this is a focus/stuck pattern, not distraction drift
    const distractionCount = session.stuckRollingLog.filter(
      (s) => s.category === "distraction",
    ).length;
    if (distractionCount / session.stuckRollingLog.length >= 0.2) return;

    // Build a compact sequence of categories (remove consecutive duplicates)
    const recent = session.stuckRollingLog;
    const seq: WindowCategory[] = [];
    for (const s of recent) {
      if (seq.length === 0 || seq[seq.length - 1] !== s.category)
        seq.push(s.category);
    }

    // Count alternations between focus and non-focus that indicate cycling
    let alternations = 0;
    for (let i = 0; i + 1 < seq.length; i++) {
      const a = seq[i];
      const b = seq[i + 1];
      if (
        (a === "focus" && (b === "research" || b === "unknown")) ||
        (b === "focus" && (a === "research" || a === "unknown"))
      ) {
        alternations++;
      }
    }

    // If we see 3 or more alternations within the window, consider it stuck
    if (alternations < 3) return;

    const fired = await fireNudge({
      type: "stuck-helpful",
      tier: 2,
      message: `you've been cycling apps — what's snagging you?`,
      driftType: "stuck",
      context: { ...sessionContext() },
    });

    // Clear the log after firing so stuck can't re-fire on the same switch burst
    if (fired) session.stuckRollingLog = [];
  }

  // Shows the idle overlay once per time away. main.ts pauses the session;
  // this only shows the overlay while it's paused.
  async function checkInactivity(_now: number) {
    void _now;
    const session = getSession();
    if (!session) return;
    if (session.pausedAt === null) {
      session.idleOverlayShown = false;
      return;
    }
    if (session.idleOverlayShown) return;
    // A pause from sleep can end with the user already back, so check they
    // are still away
    if (getSystemIdleTime() < getTimings().idleSec) return;

    // Held back only by another idle overlay, so try again on the next tick
    const fired = await fireNudge({
      type: "idle",
      tier: 2,
      message: "still there?", // for the log, the overlay writes its own
      driftType: "distraction",
      context: { ...sessionContext() },
    });
    if (fired) session.idleOverlayShown = true;
  }

  return {
    checkFrequencyDrift,
    checkDistractionDrift,
    checkPatternDrift,
    checkStuckDrift,
    checkInactivity,
  };
}
