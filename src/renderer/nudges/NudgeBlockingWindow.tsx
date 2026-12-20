import { useCallback, useEffect, useRef, useState } from "react";
import { isNudgePayload } from "../../shared/ipc-validators";
import NudgeBlocking from "./NudgeBlocking";
import type { BlockingContent } from "./types";
import { useReducedMotion } from "./useReducedMotion";

const FADE_MS = 260;
const SHAKE_DELAY_MS = 220;

// The main process passes the nudge and the body line in the URL
// (src/main/blocking-window.ts), so they're there on the first render.
function readContent(): BlockingContent | null {
  const query = new URLSearchParams(window.location.search);
  let payload: unknown;
  try {
    payload = JSON.parse(query.get("nudge") ?? "");
  } catch {
    return null;
  }
  if (!isNudgePayload(payload)) return null;
  const line = Number(query.get("line"));
  return {
    app: payload.context?.appName ?? "",
    task: payload.context?.task ?? "",
    line: Number.isFinite(line) ? line : 0,
  };
}

// Everything inside the blocking window: the dimming, the centered card, and
// the keyboard. It never closes by itself.
export default function NudgeBlockingWindow() {
  const reduced = useReducedMotion();
  const [content] = useState(readContent);
  const [show, setShow] = useState(false);
  const [shake, setShake] = useState(false);
  const closing = useRef(false);

  // The page loads before its window is on screen. Wait for that, so the
  // entry isn't over before anyone sees it.
  useEffect(() => {
    if (!content) {
      console.warn("[NudgeBlockingWindow] Ignored invalid nudge payload");
      window.electronAPI.dismissNudge();
      return;
    }
    const start = () => {
      if (document.visibilityState === "visible")
        requestAnimationFrame(() => setShow(true));
    };
    start();
    document.addEventListener("visibilitychange", start, { once: true });
    return () => document.removeEventListener("visibilitychange", start);
  }, [content]);

  // One shake, just after the card scales in
  useEffect(() => {
    if (!show || reduced) return;
    const timer = setTimeout(() => setShake(true), SHAKE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [show, reduced]);

  // Fades out, then runs then(). Only the first call counts, so a double
  // click or Esc during the fade does nothing.
  const leave = useCallback((then: () => void) => {
    if (closing.current) return;
    closing.current = true;
    setShow(false);
    setTimeout(then, FADE_MS);
  }, []);

  const backToFocus = useCallback(
    () => leave(() => window.electronAPI.dismissNudge()),
    [leave],
  );

  // The window takes focus when it opens, so Esc works without a click first
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") backToFocus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [backToFocus]);

  if (!content) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(60% 60% at 50% 45%, rgba(0,0,0,0.30), rgba(0,0,0,0.62))",
          opacity: show ? 1 : 0,
          transition: "opacity 0.3s ease",
        }}
      />

      {/* The shake and the scale are on separate elements, so their
          transforms don't replace each other */}
      <div
        onAnimationEnd={() => setShake(false)}
        style={{
          position: "relative",
          animation: shake ? "fgNudgeCardShake 0.42s ease" : "none",
        }}
      >
        <div
          style={{
            opacity: show ? 1 : 0,
            transform: show || reduced ? "none" : "scale(0.94)",
            transition: reduced
              ? `opacity ${FADE_MS}ms ease`
              : `opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`,
          }}
        >
          <NudgeBlocking
            content={content}
            onBackToFocus={backToFocus}
            onEndSession={() =>
              leave(() => window.electronAPI.endSession())
            }
            onGhostClick={() =>
              leave(() => {
                window.electronAPI.requestGhostChat();
                window.electronAPI.dismissNudge();
              })
            }
          />
        </div>
      </div>
    </div>
  );
}
