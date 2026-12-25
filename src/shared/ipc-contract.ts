/**
 * FocusGhost — Shared IPC Contract
 * THIS FILE IS THE NORTH STAR. DO NOT CHANGE WITHOUT TEAM DISCUSSION.
 */

export const IPC = {
  START_SESSION: "START_SESSION",
  END_SESSION: "END_SESSION",
  CHAT_MESSAGE: "CHAT_MESSAGE",
  DISMISS_NUDGE: "DISMISS_NUDGE",
  NUDGE_ACTION: "NUDGE_ACTION",
  UPDATE_SETTINGS: "UPDATE_SETTINGS",
  SESSION_UPDATE: "SESSION_UPDATE",
  TRIGGER_NUDGE: "TRIGGER_NUDGE",
  OPEN_GHOST_CHAT: "OPEN_GHOST_CHAT",
  GHOST_MESSAGE: "GHOST_MESSAGE",
  CHAT_RESPONSE: "CHAT_RESPONSE",
  SESSION_RECAP: "SESSION_RECAP",
  DEBUG_NUDGE: "DEBUG_NUDGE",
  NUDGE_DISMISSED: "NUDGE_DISMISSED",
  GET_SETTINGS: "GET_SETTINGS",
  SET_WINDOW_DIM: "SET_WINDOW_DIM",
  WINDOW_CLOSE: "WINDOW_CLOSE",
  WINDOW_MINIMIZE: "WINDOW_MINIMIZE",
  WINDOW_COLLAPSE: "WINDOW_COLLAPSE",
  WINDOW_EXPAND: "WINDOW_EXPAND",
  REQUEST_GHOST_CHAT: "REQUEST_GHOST_CHAT",
  SNOOZE_NUDGE: "SNOOZE_NUDGE",
  EXEMPT_APP: "EXEMPT_APP",
  TOAST_HOVER: "TOAST_HOVER",
  COLLAPSED_HOVER: "COLLAPSED_HOVER",
  COLLAPSED_DRAG: "COLLAPSED_DRAG",
  BLOCK_APP: "BLOCK_APP",
  CLASSIFY_CORRECTION: "CLASSIFY_CORRECTION",
  GET_GEMINI_KEY_SAVED: "GET_GEMINI_KEY_SAVED",
  SAVE_GEMINI_KEY: "SAVE_GEMINI_KEY",
  REMOVE_GEMINI_KEY: "REMOVE_GEMINI_KEY",
} as const;

export type IPCChannel = (typeof IPC)[keyof typeof IPC];

export type WindowCategory =
  | "focus"
  | "research"
  | "distraction"
  | "inactive"
  | "unknown";
export type DriftType = "frequency" | "distraction" | "stuck";
export type NudgeType =
  | "drifting"
  | "neutral"
  | "blocking"
  | "idle"
  | "stuck-helpful"
  | "pattern-observational"
  | "milestone-positive"
  | "in-app"
  | "clarify";
export type GhostMascotState =
  | "calm"
  | "concerned"
  | "thinking"
  | "happy"
  | "sleepy"
  | "angry" // drifting on something blocked
  | "neutral";
export type GhostMessageTrigger =
  | "stuck_drift"
  | "distraction_drift"
  | "frequency_drift"
  | "proactive"
  | "user_reply";

export interface SwitchEntry {
  app: string;
  category: WindowCategory;
  timestamp: number;
  title?: string;
  icon?: string;
  blocked?: boolean; // drifting on something on the block list
  // Seconds on this row, without time away. Only on the rows in SessionUpdate and
  // the recap. Recaps saved by older versions don't have it.
  activeSec?: number;
}
export interface ChatEntry {
  role: "user" | "ghost";
  content: string;
  timestamp: number;
}
export interface NudgeEntry {
  message: string;
  driftType: DriftType;
  timestamp: number;
}

export interface StartSessionPayload {
  task: string;
  durationMin: number;
}
export interface DismissNudgePayload {
  action: "acknowledged" | "break";
}
export interface ChatMessagePayload {
  message: string;
  chatHistory: ChatEntry[];
}

export interface SessionUpdate {
  currentApp: string; // display name: extracted tab title for browsers, app name otherwise
  currentAppProcess: string; // raw OS app name — used for categorization, never displayed
  currentAppBundle: string;
  currentAppTitle: string;
  category: WindowCategory;
  switchCount: number;
  elapsedSec: number;
  remainingSec: number;
  focusSec: number;
  driftSec: number;
  ghostState: GhostMascotState;
  recentSwitches: SwitchEntry[];
  appIcons?: Record<string, string>; // app name → image data, main window only
}

export interface NudgePayload {
  type: NudgeType;
  tier: 1 | 2;
  message: string;
  driftType: DriftType;
  context?: {
    task?: string;
    appName?: string;
    driftDurationSec?: number;
    investedSec?: number;
    remainingSec?: number;
    occurrences?: number;
    streakDays?: number;
    clarificationPayload?: {
      isBrowser: boolean;
      appName?: string;
      siteName?: string;
      titleKeywords: string[];
    };
  };
}
export interface OpenGhostChatPayload {
  trigger: DriftType;
  prefillMessage?: string;
}
export interface GhostMessagePayload {
  message: string;
  trigger: GhostMessageTrigger;
  timestamp: number;
}
export interface ChatResponsePayload {
  message: string;
  timestamp: number;
}

export interface SessionRecapPayload {
  task: string;
  durationMin: number;
  focusSec: number;
  driftSec: number;
  idleSec: number; // time away, while the session was paused
  totalSwitches: number;
  nudgesReceived: number;
  nudgesDismissedAsBreak: number;
  appBreakdown: Array<{
    app: string;
    category: WindowCategory;
    seconds: number;
  }>;
  insight: string;
  switchLog: SwitchEntry[];
}

export interface DriftEvent {
  type: "distraction" | "stuck" | "frequency" | "inactivity";
  app?: string;
  timestamp: number;
  sessionTask: string;
  recoveryTime?: number;
  userResponded?: "back_to_work" | "im_stuck" | "break" | "dismissed";
}

export interface AppSettings {
  driftThreshold: number;
  inactivityThreshold: number;
  nudgeEnabled: boolean;
  voiceEnabled: boolean;
  personality: "supportive" | "playful" | "drill-sergeant";
  opacity: number;
  nudgeSensitivity: "gentle" | "balanced" | "strict";
  alwaysOnTop: boolean;
  autoCollapse: boolean;
  alwaysShowTimer: boolean; // on the collapsed ghost, not only on hover
  autoDim: boolean;
  ghostHintSeen: boolean; // "click me if you want to talk", shown once
}

export type SaveGeminiKeyResult =
  | "saved"
  | "invalid" // wrong or expired
  | "unreachable" // offline, too slow, or another Gemini error
  | "unavailable"; // the system can't encrypt it

export interface ActiveSession {
  task: string;
  durationMin: number;
  startTime: number;
  switchLog: SwitchEntry[];
  nudgeLog: NudgeEntry[];
  chatHistory: ChatEntry[];
}

export interface AppStore {
  currentSession: ActiveSession | null;
  sessionHistory: SessionRecapPayload[];
  settings: AppSettings;
  geminiKey?: string; // encrypted, and never sent to the renderer
  deviceId: string;
  userId: string | null;
}

export const DEFAULT_SETTINGS: AppSettings = {
  driftThreshold: 120, // seconds
  inactivityThreshold: 240, // seconds
  nudgeEnabled: true,
  voiceEnabled: true,
  personality: "supportive",
  opacity: 0.9,
  nudgeSensitivity: "balanced",
  alwaysOnTop: true,
  autoCollapse: false,
  alwaysShowTimer: false,
  autoDim: false,
  ghostHintSeen: false,
};

export const MOCK_SESSION_UPDATE: SessionUpdate = {
  currentApp: "Visual Studio Code",
  currentAppProcess: "Visual Studio Code",
  currentAppBundle: "com.microsoft.VSCode",
  currentAppTitle: "src/main.ts — focusghost",
  category: "focus",
  switchCount: 3,
  elapsedSec: 720,
  remainingSec: 1080,
  focusSec: 600,
  driftSec: 120,
  ghostState: "calm",
  recentSwitches: [
    {
      app: "Visual Studio Code",
      category: "focus",
      timestamp: Date.now() - 10000,
    },
    {
      app: "Google Chrome",
      category: "research",
      timestamp: Date.now() - 40000,
    },
    { app: "Terminal", category: "focus", timestamp: Date.now() - 90000 },
    { app: "YouTube", category: "distraction", timestamp: Date.now() - 180000 },
    {
      app: "Visual Studio Code",
      category: "focus",
      timestamp: Date.now() - 240000,
    },
  ],
};

export const MOCK_RECAP: SessionRecapPayload = {
  task: "algorithms homework",
  durationMin: 30,
  focusSec: 1440,
  driftSec: 360,
  idleSec: 300,
  totalSwitches: 11,
  nudgesReceived: 2,
  nudgesDismissedAsBreak: 1,
  appBreakdown: [
    { app: "Visual Studio Code", category: "focus", seconds: 1200 },
    { app: "Google Chrome", category: "research", seconds: 420 },
    { app: "YouTube", category: "distraction", seconds: 180 },
  ],
  insight:
    "You stayed focused for the first 20 minutes — your best stretch yet. YouTube pulled you away right when you hit the recursion section. Next time, try closing that tab before you start.",
  switchLog: [],
};

export const MOCK_CHAT_HISTORY: ChatEntry[] = [
  {
    role: "ghost",
    content:
      "Noticed you've been cycling between VS Code and Chrome — what's snagging you?",
    timestamp: Date.now() - 120000,
  },
  {
    role: "user",
    content: "I keep getting this TypeError I can't figure out",
    timestamp: Date.now() - 90000,
  },
  {
    role: "ghost",
    content:
      "Try explaining the function out loud before Googling. What does it expect vs. what's it getting?",
    timestamp: Date.now() - 60000,
  },
];
