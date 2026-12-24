import type { SessionRecapPayload } from "../../shared/ipc-contract";
import type { SessionState } from "./sessionTypes";

export function buildRecap(currentSession: SessionState): SessionRecapPayload {
  // Each app or site gets a row per category, so time is labeled by what it
  // was at the time, not by how the app was first seen
  const { ledger } = currentSession;
  const appBreakdown = ledger.breakdown();

  // How long each row was on screen, for the ghost trail. Not rounded, because
  // the trail adds rows up.
  const switchLog = currentSession.switchLog.map((entry, i, log) => {
    const end = log[i + 1]?.timestamp ?? Infinity;
    const activeSec = ledger.activeBetween(entry.timestamp, end) / 1000;
    return { ...entry, activeSec };
  });

  return {
    task: currentSession.task,
    durationMin: currentSession.durationMin,
    focusSec: currentSession.focusSec,
    driftSec: currentSession.driftSec,
    idleSec: currentSession.idleSec,
    totalSwitches: currentSession.switchCount,
    nudgesReceived: currentSession.nudgeLog.length,
    nudgesDismissedAsBreak: 0,
    appBreakdown,
    insight: "", // loading, until the real one is ready
    switchLog,
  };
}
