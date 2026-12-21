import type { NudgePayload, NudgeType } from "../../shared/ipc-contract";

// Dev only: opens each nudge in its real window, without waiting for it to
// trigger. App.tsx leaves this out of production builds.

interface Sample {
  label: string;
  type: NudgeType;
  context?: NudgePayload["context"]; // on top of the defaults in main.ts
}

const LONG_APP = "Some Really Long Product Name Studio";
const LONG_TASK = "finish the entire calculus problem set before midnight";

const SAMPLES: Sample[] = [
  { label: "drifting", type: "drifting" },
  { label: "long app", type: "drifting", context: { appName: LONG_APP } },
  { label: "long task", type: "drifting", context: { task: LONG_TASK } },
  {
    label: "long app and task",
    type: "drifting",
    context: { appName: LONG_APP, task: LONG_TASK },
  },
  {
    label: "under a minute",
    type: "drifting",
    context: { driftDurationSec: 8 },
  },
  { label: "neutral", type: "neutral" },
  { label: "blocking", type: "blocking" },
  {
    label: "blocking, game",
    type: "blocking",
    context: { appName: "Steam" },
  },
  {
    label: "blocking, long app",
    type: "blocking",
    context: { appName: LONG_APP },
  },
  {
    label: "blocking, long app and task",
    type: "blocking",
    context: { appName: LONG_APP, task: LONG_TASK },
  },
  { label: "idle", type: "idle" },
];

const button: React.CSSProperties = {
  padding: "8px 12px",
  fontSize: 11,
  fontFamily: "inherit",
  textAlign: "left",
  color: "#e5e5e5",
  background: "#1a1a1a",
  border: "0.5px solid rgba(255,255,255,0.08)",
  borderRadius: 6,
  cursor: "pointer",
};

export default function NudgePreview({ onClose }: { onClose: () => void }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 20,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        background: "#111111",
        color: "#e5e5e5",
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
        nudge preview
      </div>
      {SAMPLES.map(({ label, type, context }) => (
        <button
          key={label}
          style={button}
          onClick={() => window.electronAPI.debugNudge(type, context)}
        >
          {label}
        </button>
      ))}
      <button
        style={{ ...button, marginTop: 6, color: "#a3a3a3" }}
        onClick={onClose}
      >
        close
      </button>
    </div>
  );
}
