import type { GhostMascotState } from "../../shared/ipc-contract";
import type { GhostMood } from "./NudgeGhost";

// How each session state looks, on the collapsed ghost, the active session, and
// the recap.
// Same states as STATUSES in tray.ts, so the tray dot matches them.

export type GhostLook = {
  word: string;
  tint: string;
  mood: GhostMood;
  blush?: boolean;
  state: string; // state color, for the word and the time
  glow: string; // the same color, see-through, for the collapsed ghost
};

const FOCUSED: GhostLook = {
  word: "focused",
  tint: "var(--fg-ghost-calm)",
  mood: "happy",
  state: "var(--fg-focused)",
  glow: "rgba(45,212,191,0.55)",
};
const DRIFTING: GhostLook = {
  word: "drifting",
  tint: "var(--fg-ghost-concerned)",
  mood: "calm",
  blush: true,
  state: "var(--fg-drifting)",
  glow: "rgba(250,204,21,0.55)",
};
const NEUTRAL: GhostLook = {
  word: "neutral",
  tint: "var(--fg-ghost-neutral)",
  mood: "neutral",
  state: "var(--fg-neutral)",
  glow: "rgba(148,163,184,0.5)",
};

export const GHOST_LOOKS: Record<GhostMascotState, GhostLook> = {
  calm: FOCUSED,
  happy: FOCUSED,
  concerned: DRIFTING,
  thinking: DRIFTING,
  neutral: NEUTRAL,
  // Paused without the idle overlay, for example with nudges off
  sleepy: {
    ...NEUTRAL,
    word: "paused",
    tint: "var(--fg-ghost-sleepy)",
    mood: "sleepy",
  },
  angry: {
    word: "blocked",
    tint: "var(--fg-ghost-angry)",
    mood: "angry",
    state: "var(--fg-blocked)",
    glow: "rgba(248,113,113,0.6)",
  },
};
