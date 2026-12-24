import type {
  SwitchEntry,
  NudgeEntry,
  ChatEntry,
  SessionUpdate,
  WindowCategory,
} from "../../shared/ipc-contract";
import type { Slice, TimeLedger } from "./timeLedger";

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
  // Where the time went. The totals are read from it on every tick.
  ledger: TimeLedger;
  slice: Slice; // what's on screen, credited on the next tick
  isOnBlocked: boolean; // what's on screen is on the block list
  focusSec: number;
  driftSec: number;
  idleSec: number;
  // Paused while the user is away. Paused time counts as idle and doesn't
  // bring the end closer.
  pausedAt: number | null; // the last input before the pause
  lastActiveUpdate: SessionUpdate | null; // sent before the pause, and shown during it
  suspendedAt: number | null; // when the computer went to sleep
  lastIdleSec: number; // system idle time on the last tick; a drop means input
  switchCount: number;
  pollTimer: ReturnType<typeof setInterval> | null;
  // drift detection
  lastSwitchTime: number;
  distractionStartTime: number | null; // nudge clock, restarts after each nudge
  driftDestination: string | null; // drifting app or site the user is on now
  driftingSince: number | null; // when the user got to it, for the time shown on nudges
  distractionHistory: Record<string, number[]>; // arrival times per drifting app or site
  snoozedUntil: Map<string, number>; // drifting app or site → when its nudges come back
  exemptApps: Set<string>; // apps and sites that count as focus this session
  stuckRollingLog: SwitchEntry[]; // cleared after stuck fires; separate from switchLog
  idleOverlayShown: boolean; // the idle overlay showed during this pause
  blockedApps: Map<string, number>; // appName → blockedUntil timestamp
  sessionCorrections: import("../../shared/classificationTypes").SessionCorrection[]; // user overrides for this session only
  pendingClarifications: Set<string>; // keys already asked about ("appName:tabTitle")
}
