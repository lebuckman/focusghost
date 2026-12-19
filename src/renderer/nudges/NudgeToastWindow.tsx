import { useCallback, useEffect, useState } from "react";
import type { NudgePayload } from "../../shared/ipc-contract";
import { isNudgePayload } from "../../shared/ipc-validators";
import type { SnoozeOption } from "../../shared/nudge.config";
import NudgeToast from "./NudgeToast";
import type { ToastContent } from "./types";

const SLIDE_OUT_MS = 420;

// The main process passes the nudge in the URL (src/main/toast-window.ts), so
// it's there on the first render.
function readContent(): ToastContent | null {
  let payload: unknown;
  try {
    const query = new URLSearchParams(window.location.search);
    payload = JSON.parse(query.get("nudge") ?? "");
  } catch {
    return null;
  }
  return isNudgePayload(payload) ? toContent(payload) : null;
}

function toContent({ type, context }: NudgePayload): ToastContent {
  return {
    variant: type === "neutral" ? "neutral" : "drifting",
    app: context?.appName ?? "",
    task: context?.task ?? "",
    sessionSec: context?.investedSec ?? 0,
    stateSec: context?.driftDurationSec ?? 0,
  };
}

// Everything inside the toast window.
export default function NudgeToastWindow() {
  const [content] = useState(readContent);
  const [show, setShow] = useState(false);

  // The page loads before its window is on screen. Wait for that, so the slide
  // and the 10 seconds don't start early.
  useEffect(() => {
    if (!content) {
      console.warn("[NudgeToastWindow] Ignored invalid nudge payload");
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

  const close = useCallback(() => {
    setShow(false);
    setTimeout(() => window.electronAPI.dismissNudge(), SLIDE_OUT_MS);
  }, []);

  if (!content) return null;

  return (
    <div
      style={{
        height: "100vh",
        boxSizing: "border-box",
        padding: 20,
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "flex-start",
        overflow: "hidden",
      }}
    >
      <NudgeToast
        content={content}
        show={show}
        onClose={close}
        onGhostClick={() => {
          window.electronAPI.requestGhostChat();
          close();
        }}
        onSnooze={(option: SnoozeOption) => {
          window.electronAPI.snoozeNudge(option);
          close();
        }}
        onExempt={() => {
          window.electronAPI.exemptApp();
          close();
        }}
        onHoverChange={(hovering) => window.electronAPI.setToastHover(hovering)}
      />
    </div>
  );
}
