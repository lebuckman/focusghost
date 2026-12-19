import type { NudgeType } from "../../shared/ipc-contract";
import { NUDGE_DEBOUNCE_MS, NUDGE_MIN_GAP_MS } from "./driftConstants";

/**
 * Decides whether a nudge may open. It covers every nudge surface, so the old
 * popups and the new windows share one slot. See Nudge System in PRODUCT.md.
 *
 * Nothing here imports Electron, so the rules can run against a fake clock.
 */

// A higher rank replaces a lower one. Equal ranks never replace each other.
const NUDGE_RANK: Record<NudgeType, number> = {
  "idle-soft": 5,
  "distraction-hard": 4, // the blocking card replaces this popup in #28
  "distraction-firm": 3,
  "pattern-observational": 3,
  // 2 is for the neutral toast (#30)
  "stuck-helpful": 1,
  clarify: 1,
  "in-app": 1,
  "milestone-positive": 0,
};

const SKIPS_QUIET_PERIOD = new Set<NudgeType>(["idle-soft", "distraction-hard"]);

// Held by a nudge from the moment it's allowed until it closes.
export type NudgeTicket = {
  type: NudgeType;
  dismiss?: () => void; // set once the nudge is on screen
};

type NudgeGateDeps = {
  now: () => number;
  getQuietPeriodMs: () => number;
};

export type NudgeGate = {
  claim: (type: NudgeType) => NudgeTicket | null;
  isCurrent: (ticket: NudgeTicket) => boolean;
  markShown: (ticket: NudgeTicket, dismiss: () => void) => void;
  markClosed: (ticket: NudgeTicket) => void;
  cancel: (ticket: NudgeTicket) => void;
};

export function createNudgeGate({
  now,
  getQuietPeriodMs,
}: NudgeGateDeps): NudgeGate {
  let active: NudgeTicket | null = null;
  let lastClosedAt: number | null = null;
  const lastUsedAt: Partial<Record<NudgeType, number>> = {};

  // Takes the slot before the nudge is on screen, because its text can take
  // seconds to arrive. Closes the nudge it replaces.
  function claim(type: NudgeType): NudgeTicket | null {
    const time = now();

    if (active && NUDGE_RANK[type] <= NUDGE_RANK[active.type]) return null;

    const usedAt = lastUsedAt[type];
    const minGapMs = NUDGE_MIN_GAP_MS[type] ?? NUDGE_DEBOUNCE_MS;
    if (usedAt !== undefined && time - usedAt < minGapMs) return null;

    const isQuiet =
      lastClosedAt !== null && time - lastClosedAt < getQuietPeriodMs();
    if (isQuiet && !SKIPS_QUIET_PERIOD.has(type)) return null;

    const replaced = active;
    const ticket: NudgeTicket = { type };
    active = ticket;
    lastUsedAt[type] = time;

    if (replaced?.dismiss) {
      lastClosedAt = time;
      replaced.dismiss();
    }
    return ticket;
  }

  const isCurrent = (ticket: NudgeTicket) => active === ticket;

  function markShown(ticket: NudgeTicket, dismiss: () => void) {
    ticket.dismiss = dismiss;
  }

  // Starts the quiet period. A replaced nudge can report its close late, so
  // anything that no longer holds the slot is ignored.
  function markClosed(ticket: NudgeTicket) {
    if (!isCurrent(ticket)) return;
    active = null;
    lastClosedAt = now();
    lastUsedAt[ticket.type] = lastClosedAt;
  }

  // Frees the slot for a nudge that never got on screen.
  function cancel(ticket: NudgeTicket) {
    if (isCurrent(ticket)) active = null;
  }

  return { claim, isCurrent, markShown, markClosed, cancel };
}
