import React, { useEffect, useRef, useState } from "react";
import {
  SNOOZE_MS,
  TOAST_AUTO_CLOSE_MS,
  type SnoozeOption,
} from "../../shared/nudge.config";
import NudgeGhost from "./NudgeGhost";
import {
  SNOOZE_LABELS,
  buildToastBody,
  formatStateTime,
  pickDriftingTitle,
} from "./nudgeCopy";
import type { NudgeToastProps } from "./types";

// The small card for the drifting and neutral nudges. Matches toast.html in the
// mockups and Nudge Surfaces in DESIGN.md.

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => window.matchMedia(REDUCED_MOTION).matches,
  );
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION);
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

const SnoozeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width={16}
    height={16}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx={12} cy={13} r={8} />
    <path d="M12 9.5V13l2 1.5" />
    <path d="M5 3 2.5 5.5" />
    <path d="M22 5.5 19.5 3" />
  </svg>
);

const CloseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width={14}
    height={14}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        width: 26,
        height: 26,
        borderRadius: 7,
        border: "none",
        padding: 0,
        background: hover ? "rgba(255,255,255,0.09)" : "transparent",
        color: hover ? "var(--fg-text-strong)" : "var(--fg-text-muted)",
        opacity: hover ? 1 : 0.7,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition:
          "opacity 0.15s ease, background 0.15s ease, color 0.15s ease",
      }}
    >
      {children}
    </button>
  );
}

function MenuItem({
  label,
  color = "var(--fg-text)",
  onClick,
}: {
  label: string;
  color?: string;
  onClick: () => void;
}) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "block",
        width: "100%",
        textAlign: "left",
        border: "none",
        background: hover ? "rgba(255,255,255,0.06)" : "transparent",
        color,
        fontFamily: "inherit",
        fontSize: 12.5,
        lineHeight: "normal",
        padding: "8px 10px",
        borderRadius: 7,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

function SnoozeMenu({
  open,
  reduced,
  onSnooze,
  onExempt,
}: {
  open: boolean;
  reduced: boolean;
  onSnooze: (option: SnoozeOption) => void;
  onExempt: () => void;
}) {
  return (
    <div
      style={{
        position: "absolute",
        // Just under the snooze icon, lined up with its right edge
        top: 50,
        right: 37,
        width: 184,
        boxSizing: "border-box",
        background: "var(--fg-menu)",
        border: "0.5px solid var(--fg-border)",
        borderRadius: 10,
        padding: 5,
        boxShadow: "0 8px 26px rgba(0,0,0,0.5)",
        opacity: open ? 1 : 0,
        transform: open || reduced ? "none" : "translateY(-4px)",
        visibility: open ? "visible" : "hidden",
        transition:
          "opacity 0.15s ease, transform 0.15s ease, visibility 0.15s",
      }}
    >
      {(Object.keys(SNOOZE_MS) as SnoozeOption[]).map((option) => (
        <MenuItem
          key={option}
          label={SNOOZE_LABELS[option]}
          onClick={() => onSnooze(option)}
        />
      ))}
      <div
        style={{
          height: "0.5px",
          background: "var(--fg-border)",
          margin: "5px 6px",
        }}
      />
      <MenuItem
        label="add to exempt list"
        color="var(--fg-action)"
        onClick={onExempt}
      />
    </div>
  );
}

export default function NudgeToast({
  content,
  show,
  onClose,
  onGhostClick,
  onSnooze,
  onExempt,
  onHoverChange,
}: NudgeToastProps) {
  const reduced = useReducedMotion();
  const isDrifting = content.variant === "drifting";
  const accent = isDrifting ? "var(--fg-drifting)" : "var(--fg-neutral)";

  const [title] = useState(() => pickDriftingTitle(content.app));
  const [hovering, setHovering] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ghostHover, setGhostHover] = useState(false);

  const [stateSec, setStateSec] = useState(content.stateSec);
  useEffect(() => {
    if (!show) return;
    const timer = setInterval(() => setStateSec((sec) => sec + 1), 1000);
    return () => clearInterval(timer);
  }, [show]);

  // Close by itself, but wait while the pointer is on the toast
  const remainingMs = useRef(TOAST_AUTO_CLOSE_MS);
  useEffect(() => {
    if (!show || hovering) return;
    const startedAt = Date.now();
    const timer = setTimeout(onClose, remainingMs.current);
    return () => {
      clearTimeout(timer);
      remainingMs.current -= Date.now() - startedAt;
    };
  }, [show, hovering, onClose]);

  const changeHover = (next: boolean) => {
    setHovering(next);
    onHoverChange(next);
    // Clicks outside the toast go to other apps, so leaving is what closes it
    if (!next) setMenuOpen(false);
  };

  return (
    <div
      onMouseEnter={() => changeHover(true)}
      onMouseLeave={() => changeHover(false)}
      onClick={() => setMenuOpen(false)}
      style={{
        position: "relative",
        width: 384,
        fontFamily: "var(--fg-font)",
        color: "var(--fg-text)",
        opacity: show ? 1 : 0,
        transform: show || reduced ? "none" : "translateX(calc(100% + 34px))",
        transition: reduced
          ? "opacity 0.42s ease"
          : "transform 0.42s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.42s ease",
      }}
    >
      <div
        role="status"
        style={{
          position: "relative",
          display: "flex",
          boxSizing: "border-box",
          background: "var(--fg-card)",
          border: "0.5px solid var(--fg-border)",
          borderRadius: 14,
          boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
          overflow: "hidden",
        }}
      >
        <button
          onClick={onGhostClick}
          onMouseEnter={() => setGhostHover(true)}
          onMouseLeave={() => setGhostHover(false)}
          aria-label="open ghost chat"
          title="opens ghost chat"
          style={{
            flexShrink: 0,
            width: 96,
            border: "none",
            padding: 0,
            background: "transparent",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: ghostHover && !reduced ? "scale(1.05)" : "none",
            transition: "transform 0.25s ease",
          }}
        >
          <NudgeGhost
            tint={
              isDrifting
                ? "var(--fg-ghost-concerned)"
                : "var(--fg-ghost-neutral)"
            }
            blush={isDrifting}
          />
        </button>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            padding: "18px 20px 18px 6px",
            display: "flex",
            flexDirection: "column",
            gap: 9,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 7,
                color: accent,
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: accent,
                }}
              />
              <span>
                {content.variant} ·{" "}
                <span
                  style={{
                    fontFamily: "var(--fg-mono)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {formatStateTime(stateSec)}
                </span>
              </span>
            </div>

            {/* Pulled right so the icons line up with the text edge, not their
                larger click areas */}
            <div style={{ display: "flex", gap: 3, marginRight: -12 }}>
              {isDrifting && (
                <IconButton
                  label="snooze"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpen((open) => !open);
                  }}
                >
                  <SnoozeIcon />
                </IconButton>
              )}
              <IconButton label="dismiss" onClick={onClose}>
                <CloseIcon />
              </IconButton>
            </div>
          </div>

          {isDrifting && (
            <h2
              style={{
                fontSize: 20,
                fontWeight: 500,
                color: "var(--fg-text-strong)",
                lineHeight: 1.15,
                letterSpacing: "-0.01em",
                margin: 0,
                textWrap: "balance",
              }}
            >
              {title}
            </h2>
          )}

          <p
            style={{
              fontSize: 13.5,
              lineHeight: 1.5,
              color: "var(--fg-text-muted)",
              margin: 0,
              textWrap: "pretty",
            }}
          >
            {buildToastBody(content).map((part, i) =>
              typeof part === "string" ? (
                part
              ) : (
                <span key={i} style={{ color: "var(--fg-text-strong)" }}>
                  {part.task}
                </span>
              ),
            )}
          </p>
        </div>

        {show && (
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: "100%",
              height: 2,
              background: accent,
              opacity: 0.5,
              transformOrigin: "left",
              animation: `fgToastDrain ${TOAST_AUTO_CLOSE_MS}ms linear forwards`,
              animationPlayState: hovering ? "paused" : "running",
            }}
          />
        )}
      </div>

      {isDrifting && (
        <SnoozeMenu
          open={menuOpen}
          reduced={reduced}
          onSnooze={onSnooze}
          onExempt={onExempt}
        />
      )}
    </div>
  );
}
