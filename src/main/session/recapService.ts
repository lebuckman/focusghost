import type { SessionRecapPayload } from "../../shared/ipc-contract";
import type { SessionState } from "./sessionTypes";

export function buildRecap(currentSession: SessionState): SessionRecapPayload {
  // Each app or site gets a row per category, so time is labeled by what it
  // was at the time, not by how the app was first seen
  const appBreakdown = currentSession.ledger.breakdown();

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
    switchLog: currentSession.switchLog,
  };
}
