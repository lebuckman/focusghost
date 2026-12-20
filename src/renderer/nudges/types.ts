import type { SnoozeOption } from "../../shared/nudge.config";

export interface ToastContent {
  variant: "drifting" | "neutral";
  app: string; // drifting app or site, empty for neutral
  task: string;
  sessionSec: number; // time since the session started
  stateSec: number; // time spent drifting or neutral so far
}

export interface NudgeToastProps {
  content: ToastContent;
  show: boolean; // slides the toast in and out
  onClose: () => void; // the close icon, and when the time runs out
  onGhostClick: () => void;
  onSnooze: (option: SnoozeOption) => void;
  onExempt: () => void;
  onHoverChange: (hovering: boolean) => void;
}
