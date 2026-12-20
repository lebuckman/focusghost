import React, { useState } from "react";
import NudgeGhost from "./NudgeGhost";
import { blockingHeadline, buildBlockingBody } from "./nudgeCopy";
import type { NudgeBlockingProps } from "./types";
import { useReducedMotion } from "./useReducedMotion";

// The card for an app or site on the block list. Matches Blocking Card in
// DESIGN.md, which wins over blocking.html on size and headline. The dimming,
// entry motion and Esc are in NudgeBlockingWindow.

const button: React.CSSProperties = {
  height: 54,
  padding: "0 26px",
  borderRadius: 14,
  fontFamily: "inherit",
  fontSize: 18,
  fontWeight: 500,
  lineHeight: 1.2,
  cursor: "pointer",
  transition:
    "background 0.15s ease, color 0.15s ease, border-color 0.15s ease, filter 0.15s ease",
};

export default function NudgeBlocking({
  content,
  onBackToFocus,
  onEndSession,
  onGhostClick,
}: NudgeBlockingProps) {
  const reduced = useReducedMotion();
  const [ghostHover, setGhostHover] = useState(false);
  const [endHover, setEndHover] = useState(false);
  const [backHover, setBackHover] = useState(false);

  const headline = blockingHeadline(content.app);

  return (
    <div
      role="alertdialog"
      aria-labelledby="fg-blocking-headline"
      aria-describedby="fg-blocking-body"
      style={{
        width: 660,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 18,
        padding: "46px 54px 38px",
        background: "var(--fg-card)",
        border: "0.5px solid rgba(248,113,113,0.18)",
        borderRadius: 24,
        boxShadow: "0 28px 80px rgba(0,0,0,0.55)",
        fontFamily: "var(--fg-font)",
        color: "var(--fg-text)",
      }}
    >
      <button
        className="fg-nudge-button"
        onClick={onGhostClick}
        onMouseEnter={() => setGhostHover(true)}
        onMouseLeave={() => setGhostHover(false)}
        aria-label="open ghost chat"
        title="opens ghost chat"
        style={{
          border: "none",
          padding: 0,
          background: "transparent",
          borderRadius: 12,
          lineHeight: 0,
          cursor: "pointer",
          transform: ghostHover && !reduced ? "scale(1.05)" : "none",
          transition: "transform 0.2s ease",
        }}
      >
        <NudgeGhost tint="var(--fg-ghost-angry)" size={158} mood="angry" />
      </button>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: "var(--fg-blocked)",
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: "50%",
            background: "var(--fg-blocked)",
          }}
        />
        blocked
      </div>

      <h2
        id="fg-blocking-headline"
        style={{
          fontSize: 34,
          fontWeight: 500,
          lineHeight: 1.18,
          letterSpacing: "-0.01em",
          color: "var(--fg-text-strong)",
          margin: 0,
          maxWidth: 520,
          textWrap: "balance",
        }}
      >
        {headline}
      </h2>

      <p
        id="fg-blocking-body"
        style={{
          fontSize: 20,
          lineHeight: 1.5,
          color: "var(--fg-text-muted)",
          margin: "3px 0 0",
          maxWidth: 500,
          textWrap: "pretty",
        }}
      >
        {buildBlockingBody(content.app, content.task, content.line).map(
          (part, i) =>
            typeof part === "string" ? (
              part
            ) : (
              <span key={i} style={{ color: "var(--fg-text-strong)" }}>
                {part.task}
              </span>
            ),
        )}
      </p>

      <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
        <button
          className="fg-nudge-button"
          onClick={onEndSession}
          onMouseEnter={() => setEndHover(true)}
          onMouseLeave={() => setEndHover(false)}
          style={{
            ...button,
            background: endHover ? "rgba(248,113,113,0.12)" : "transparent",
            color: endHover ? "var(--fg-blocked)" : "var(--fg-text-muted)",
            border: `0.5px solid ${
              endHover ? "rgba(248,113,113,0.5)" : "rgba(255,255,255,0.16)"
            }`,
          }}
        >
          end session
        </button>
        <button
          className="fg-nudge-button"
          onClick={onBackToFocus}
          onMouseEnter={() => setBackHover(true)}
          onMouseLeave={() => setBackHover(false)}
          style={{
            ...button,
            background: "var(--fg-action)",
            color: "var(--fg-action-ink)",
            border: "0.5px solid var(--fg-action)",
            filter: backHover ? "brightness(1.06)" : "none",
          }}
        >
          back to focus
        </button>
      </div>
    </div>
  );
}
