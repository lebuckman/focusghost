import { useEffect, useRef, useState } from "react";
import { IPC } from "../../shared/ipc-contract";
import NudgeIdle from "./NudgeIdle";
import { IDLE_COPY } from "./nudgeCopy";

// Same as the wait in src/main/idle-window.ts before the windows close
const FADE_MS = 500;
// Input this soon after opening is ignored, so the pointer still settling
// doesn't close the overlay as it comes up
const ARM_DELAY_MS = 700;
// The main process ignores input that wasn't real, so keep reporting, but
// not on every mouse event
const REPORT_EVERY_MS = 250;

// Everything inside one display's idle window: the dimming, the sleeping ghost
// and the hint. It has no buttons and never closes by itself. Any mouse or
// keyboard input tells the main process the user is back, and the main
// process fades every display out.
export default function NudgeIdleWindow() {
  const [show, setShow] = useState(false);
  const armed = useRef(false);
  const lastReport = useRef(0);

  // The page loads before its window is on screen. Wait for that, so the fade
  // in isn't over before anyone sees it.
  useEffect(() => {
    const start = () => {
      if (document.visibilityState === "visible")
        requestAnimationFrame(() => setShow(true));
    };
    start();
    document.addEventListener("visibilitychange", start, { once: true });
    return () => document.removeEventListener("visibilitychange", start);
  }, []);

  useEffect(() => {
    const armTimer = setTimeout(() => (armed.current = true), ARM_DELAY_MS);
    const onInput = () => {
      const now = Date.now();
      if (!armed.current || now - lastReport.current < REPORT_EVERY_MS) return;
      lastReport.current = now;
      window.electronAPI.dismissNudge();
    };
    window.addEventListener("mousemove", onInput);
    window.addEventListener("mousedown", onInput);
    window.addEventListener("wheel", onInput);
    window.addEventListener("keydown", onInput);
    // Sent to every display once the user is back, wherever the input was
    window.electronAPI.onNudgeDismissed(() => setShow(false));
    return () => {
      clearTimeout(armTimer);
      window.removeEventListener("mousemove", onInput);
      window.removeEventListener("mousedown", onInput);
      window.removeEventListener("wheel", onInput);
      window.removeEventListener("keydown", onInput);
      window.electronAPI.removeAllListeners(IPC.NUDGE_DISMISSED);
    };
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: "rgba(8,10,14,0.82)",
        opacity: show ? 1 : 0,
        transition: `opacity ${FADE_MS}ms ease`,
        fontFamily: "var(--fg-font)",
        color: "var(--fg-text)",
        cursor: "default",
      }}
    >
      <NudgeIdle />
      <div
        style={{
          position: "absolute",
          bottom: 56,
          fontSize: 11,
          fontWeight: 400,
          letterSpacing: "0.04em",
          color: "var(--fg-text-muted)",
        }}
      >
        {IDLE_COPY.hint}
      </div>
    </div>
  );
}
