import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  IPC,
  type GhostMascotState,
  type SessionUpdate,
} from "../../shared/ipc-contract";
import { isSessionUpdate } from "../../shared/ipc-validators";
import NudgeGhost, { type GhostMood } from "./NudgeGhost";
import { useReducedMotion } from "./useReducedMotion";
import { useWelcomeBack } from "./useWelcomeBack";

// The floating ghost that replaces the main window while it's collapsed.
// Matches collapsed.html in the mockups and Collapsed Ghost in DESIGN.md. Its
// window is in src/main/collapsed-window.ts.

// The buttons stay open while the pointer is within this area, so it can cross
// the gaps between them
const HOVER_AREA = 230;
const CLOSE_DELAY_MS = 200;

// What the buttons need above the ghost's center
const ROOM_ABOVE = 100;

type Look = {
  tint: string;
  mood: GhostMood;
  blush?: boolean;
  state: string; // state color, for the time
  glow: string; // the same color, see-through
};

const FOCUSED: Look = {
  tint: "var(--fg-ghost-calm)",
  mood: "happy",
  state: "var(--fg-focused)",
  glow: "rgba(45,212,191,0.55)",
};
const DRIFTING: Look = {
  tint: "var(--fg-ghost-concerned)",
  mood: "calm",
  blush: true,
  state: "var(--fg-drifting)",
  glow: "rgba(250,204,21,0.55)",
};
const NEUTRAL: Look = {
  tint: "var(--fg-ghost-neutral)",
  mood: "neutral",
  state: "var(--fg-neutral)",
  glow: "rgba(148,163,184,0.5)",
};

const LOOKS: Record<GhostMascotState, Look> = {
  calm: FOCUSED,
  happy: FOCUSED,
  concerned: DRIFTING,
  thinking: DRIFTING,
  neutral: NEUTRAL,
  // Paused without the idle overlay, for example with nudges off
  sleepy: { ...NEUTRAL, tint: "var(--fg-ghost-sleepy)", mood: "sleepy" },
  angry: {
    tint: "var(--fg-ghost-angry)",
    mood: "angry",
    state: "var(--fg-blocked)",
    glow: "rgba(248,113,113,0.6)",
  },
};

// From the "always show timer" setting
const ALWAYS_SHOW_TIMER =
  new URLSearchParams(window.location.search).get("timer") === "always";

// The main process passes the first update in the URL, so the ghost starts out
// right. The rest come every second.
function readFirstUpdate(): SessionUpdate | null {
  try {
    const query = new URLSearchParams(window.location.search);
    const update: unknown = JSON.parse(query.get("update") ?? "");
    return isSessionUpdate(update) ? update : null;
  } catch {
    return null;
  }
}

function formatTimeLeft(totalSec: number): string {
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// The window's center on screen, from the edges of the work area
function readPlace() {
  // availLeft and availTop are in Chromium, but not in TypeScript's types
  const { availLeft, availTop, availWidth } = window.screen as Screen & {
    availLeft: number;
    availTop: number;
  };
  const x = window.screenX + window.innerWidth / 2 - availLeft;
  const y = window.screenY + window.innerHeight / 2 - availTop;
  return { below: y < ROOM_ABOVE, onLeft: x < availWidth / 2 };
}

const SHADOW = "0 8px 22px rgba(0,0,0,0.5)";

function FanButton({
  label,
  title = label,
  x,
  y,
  open,
  danger = false,
  cursor = "pointer",
  onHover,
  children,
  ...events
}: {
  label: string;
  title?: string;
  x: number;
  y: number;
  open: boolean;
  danger?: boolean;
  cursor?: string;
  onHover: (hovering: boolean) => void;
  children: React.ReactNode;
} & Pick<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  | "onClick"
  | "onPointerDown"
  | "onPointerMove"
  | "onPointerUp"
  | "onLostPointerCapture"
>) {
  const reduced = useReducedMotion();
  const [hover, setHover] = useState(false);
  const change = (next: boolean) => {
    setHover(next);
    onHover(next);
  };
  return (
    <button
      {...events}
      aria-label={label}
      title={title}
      onMouseEnter={() => change(true)}
      // See the ghost below
      onMouseMove={() => {
        if (!hover) change(true);
      }}
      onMouseLeave={() => change(false)}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 42,
        height: 42,
        margin: "-21px 0 0 -21px",
        padding: 0,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: hover ? "#2a2a30" : "#1f1f23",
        color: hover && danger ? "var(--fg-blocked)" : "var(--fg-text)",
        border: `0.5px solid ${
          !hover
            ? "rgba(255,255,255,0.16)"
            : danger
              ? "rgba(248,113,113,0.6)"
              : "rgba(255,255,255,0.4)"
        }`,
        boxShadow: SHADOW,
        cursor,
        opacity: open ? 1 : 0,
        pointerEvents: open ? "auto" : "none",
        transform: `translate(${x}px, ${y}px) scale(${hover && !reduced ? 1.05 : 1})`,
        transition:
          "opacity 0.18s ease, transform 0.15s ease, color 0.15s ease, border-color 0.15s ease, background 0.15s ease",
      }}
    >
      {children}
    </button>
  );
}

const icon = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export default function CollapsedGhost() {
  const reduced = useReducedMotion();
  const [update, setUpdate] = useState(readFirstUpdate);
  const [open, setOpen] = useState(false);
  const [ghostHover, setGhostHover] = useState(false);
  const [place, setPlace] = useState(readPlace);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    window.electronAPI.onSessionUpdate(setUpdate);
    return () => window.electronAPI.removeAllListeners(IPC.SESSION_UPDATE);
  }, []);

  const welcomeBack = useWelcomeBack(update?.category ?? "unknown");
  useEffect(() => {
    if (welcomeBack) setPlace(readPlace());
  }, [welcomeBack]);

  const keepOpen = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);
  const closeSoon = useCallback(() => {
    keepOpen();
    if (dragging.current) return;
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  }, [keepOpen]);

  const endDrag = useCallback(() => {
    if (!dragging.current) return;
    dragging.current = false;
    window.electronAPI.setCollapsedDrag(false);
    setPlace(readPlace());
  }, []);

  // Nothing stays open behind the idle overlay
  useEffect(() => {
    const onHidden = () => {
      if (document.visibilityState === "visible") return;
      dragging.current = false;
      keepOpen();
      setOpen(false);
      setGhostHover(false);
      window.electronAPI.setCollapsedHover(false);
    };
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      document.removeEventListener("visibilitychange", onHidden);
      keepOpen();
    };
  }, [keepOpen]);

  const reportHover = (hovering: boolean) =>
    window.electronAPI.setCollapsedHover(hovering);

  const enterGhost = () => {
    setGhostHover(true);
    reportHover(true);
    // Don't move the buttons to the other side while they're open
    if (!open) setPlace(readPlace());
    setOpen(true);
  };

  const state = update?.ghostState ?? "calm";
  const look = LOOKS[state];
  const isBlocked = state === "angry" && !welcomeBack;
  const side = place.below ? 1 : -1;
  const showSpeech = welcomeBack && !open;

  return (
    <div
      style={{
        height: "100vh",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--fg-font)",
      }}
    >
      <div
        onMouseEnter={keepOpen}
        onMouseLeave={closeSoon}
        style={{
          position: "relative",
          width: HOVER_AREA,
          height: HOVER_AREA,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <button
          onClick={() => window.electronAPI.expandWindow()}
          onMouseEnter={enterGhost}
          // If the pointer was here when the window hid, no enter event comes
          // once it's back
          onMouseMove={() => {
            if (!ghostHover) enterGhost();
          }}
          onMouseLeave={() => {
            setGhostHover(false);
            reportHover(false);
          }}
          aria-label="open main window"
          title="opens main window"
          style={{
            border: "none",
            padding: 0,
            background: "transparent",
            lineHeight: 0,
            cursor: "pointer",
            transform: ghostHover && !reduced ? "scale(1.05)" : "none",
            transition: "transform 0.2s ease",
          }}
        >
          {/* A new key plays the shake once each time it turns blocked */}
          <span
            key={isBlocked ? "blocked" : "other"}
            className={isBlocked ? "fg-collapsed-shake" : undefined}
            style={{ display: "block" }}
          >
            <NudgeGhost
              tint={welcomeBack ? "var(--fg-ghost-happy)" : look.tint}
              mood={welcomeBack ? "happy" : look.mood}
              blush={look.blush}
              glow={look.glow}
              size={60}
            />
          </span>
        </button>

        <FanButton
          label="ghost chat"
          x={-48}
          y={54 * side}
          open={open}
          onHover={reportHover}
          onClick={() => window.electronAPI.requestGhostChat()}
        >
          <svg {...icon} width={17} height={17} viewBox="0 0 16 16" strokeWidth={1.3}>
            <path d="M8 3c-3.3 0-6 2-6 4.4 0 1.4.9 2.6 2.2 3.4-.2.9-.8 1.7-.8 1.7s1.6-.2 2.7-.9c.6.2 1.2.2 1.9.2 3.3 0 6-2 6-4.4S11.3 3 8 3Z" />
          </svg>
        </FanButton>
        <FanButton
          label="drag to move"
          x={0}
          y={72 * side}
          open={open}
          cursor="grab"
          onHover={reportHover}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            // Keeps the release coming here, wherever the pointer ends up
            e.currentTarget.setPointerCapture(e.pointerId);
            dragging.current = true;
            window.electronAPI.setCollapsedDrag(true);
          }}
          onPointerMove={(e) => {
            if (e.buttons === 0) endDrag();
          }}
          onPointerUp={endDrag}
          onLostPointerCapture={endDrag}
        >
          <svg {...icon} width={17} height={17} viewBox="0 0 16 16" strokeWidth={1.2}>
            <path d="M8 2v12M2 8h12M8 2 6 4M8 2l2 2M8 14l-2-2M8 14l2-2M2 8l2-2M2 8l2 2M14 8l-2-2M14 8l-2 2" />
          </svg>
        </FanButton>
        <FanButton
          label="end session"
          x={48}
          y={54 * side}
          open={open}
          danger
          onHover={reportHover}
          onClick={() => window.electronAPI.endSession()}
        >
          <svg {...icon} width={15} height={15} viewBox="0 0 24 24" strokeWidth={2}>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </FanButton>

        {/* On the other side of the ghost from the buttons */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, ${place.below ? -60 : 50}px)`,
            fontFamily: "var(--fg-mono)",
            fontVariantNumeric: "tabular-nums",
            fontSize: 12,
            fontWeight: 500,
            lineHeight: "normal",
            color: look.state,
            background: "rgba(22,22,26,0.96)",
            border: `0.5px solid ${look.state}`,
            borderRadius: 999,
            padding: "4px 12px",
            whiteSpace: "nowrap",
            boxShadow: "0 6px 18px rgba(0,0,0,0.4)",
            opacity: (open || ALWAYS_SHOW_TIMER) && update ? 1 : 0,
            pointerEvents: "none",
            transition: "opacity 0.18s ease",
          }}
        >
          {formatTimeLeft(update?.remainingSec ?? 0)} left
        </div>

        <div
          role="status"
          style={{
            position: "absolute",
            top: "50%",
            transform: "translateY(-50%)",
            // Toward the middle of the screen
            [place.onLeft ? "left" : "right"]: "calc(50% + 42px)",
            background: "var(--fg-card)",
            border: "0.5px solid var(--fg-border)",
            borderRadius: 12,
            padding: "7px 12px",
            whiteSpace: "nowrap",
            fontSize: 12.5,
            lineHeight: "normal",
            color: "var(--fg-text)",
            boxShadow: "0 8px 22px rgba(0,0,0,0.45)",
            opacity: showSpeech ? 1 : 0,
            pointerEvents: "none",
            transition: "opacity 0.25s ease",
          }}
        >
          {welcomeBack && "welcome back"}
          <span
            style={{
              position: "absolute",
              top: "50%",
              [place.onLeft ? "left" : "right"]: -5,
              width: 9,
              height: 9,
              boxSizing: "border-box",
              background: "var(--fg-card)",
              transform: `translateY(-50%) rotate(${place.onLeft ? 45 : 225}deg)`,
              borderLeft: "0.5px solid var(--fg-border)",
              borderBottom: "0.5px solid var(--fg-border)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
