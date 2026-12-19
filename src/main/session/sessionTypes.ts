import type {
  SwitchEntry,
  NudgeEntry,
  ChatEntry,
  WindowCategory,
} from "../../shared/ipc-contract";

export interface SessionState {
  task: string;
  durationMin: number;
  startTime: number;
  switchLog: SwitchEntry[];
  nudgeLog: NudgeEntry[];
  chatHistory: ChatEntry[];
  lastApp: string;
  lastDisplayName: string; // comparison key: tab title for browsers, raw title for others
  lastCategory: WindowCategory;
  focusSec: number;
  driftSec: number;
  switchCount: number;
  pollTimer: ReturnType<typeof setInterval> | null;
  endTimer: ReturnType<typeof setTimeout> | null;
  // drift detection
  lastSwitchTime: number;
  distractionStartTime: number | null; // nudge clock, restarts after each nudge
  driftDestination: string | null; // drifting app or site the user is on now
  driftingSince: number | null; // when the user got to it, for the time shown on nudges
  distractionHistory: Record<string, number[]>; // arrival times per drifting app or site
  snoozedUntil: Map<string, number>; // drifting app or site → when its nudges come back
  exemptApps: Set<string>; // apps and sites that count as focus this session
  stuckRollingLog: SwitchEntry[]; // cleared after stuck fires; separate from switchLog
  idleSoftFired: boolean; // true after idle-soft fires; reset when user is active
  blockedApps: Map<string, number>; // appName → blockedUntil timestamp
  sessionCorrections: import("../../shared/classificationTypes").SessionCorrection[]; // user overrides for this session only
  pendingClarifications: Set<string>; // keys already asked about ("appName:tabTitle")
}
