import type { ReactNode } from "react";

interface Props {
  ghost: ReactNode; // the 104px column on the left
  status: ReactNode;
  statusColor: string;
  time: ReactNode;
  task: string;
  progress: number; // percent, the line along the bottom edge
  progressLabel: string; // read by screen readers
}

// The main box on the active session and the recap. See Active Session in
// DESIGN.md. Above the rest, because the speech bubble hangs over its edge.
export default function TopCard({
  ghost,
  status,
  statusColor,
  time,
  task,
  progress,
  progressLabel,
}: Props) {
  return (
    <div
      style={{
        position: "relative",
        zIndex: 1,
        flexShrink: 0,
        display: "flex",
        margin: "2px 12px 0",
        background: "var(--fg-card)",
        border: "0.5px solid var(--fg-border)",
        borderRadius: "var(--fg-radius-card)",
      }}
    >
      {ghost}

      <div
        style={{
          flex: 1,
          minWidth: 0,
          padding: "18px 18px 22px 4px",
          display: "flex",
          flexDirection: "column",
          gap: 5,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            fontSize: 12.5,
            lineHeight: "16px",
            fontWeight: 500,
            color: statusColor,
          }}
        >
          {status}
        </div>
        <div
          style={{
            font: "var(--fg-type-timer)",
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.03em",
            whiteSpace: "nowrap",
            color: "var(--fg-text-strong)",
          }}
        >
          {time}
        </div>
        <div
          style={{
            font: "var(--fg-type-task)",
            color: "var(--fg-text-strong)",
            textWrap: "pretty",
            overflowWrap: "anywhere",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {task}
        </div>
      </div>

      {/* Its own layer, so the corners clip the line but not the bubble */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "var(--fg-radius-card)",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          role="progressbar"
          aria-label={progressLabel}
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: "var(--fg-fill-icon)",
          }}
        >
          <div className="fg-session-progress" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
}
