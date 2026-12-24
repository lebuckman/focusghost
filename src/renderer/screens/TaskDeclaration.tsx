import { useState, type FormEvent, type KeyboardEvent } from "react";
import {
  PrimaryButton,
  SegmentedControl,
  TextField,
} from "../components/Controls";
import LaunchGhostAnimation from "../components/LaunchGhostAnimation";

// Matches Task Declaration in DESIGN.md

interface Props {
  onStart: (task: string, durationMin: number) => void;
}

const DURATIONS = [15, 30, 45, 60].map((min) => ({
  value: min,
  text: min,
  label: `${min} minutes`,
}));
const MIN_CUSTOM = 1;
const MAX_CUSTOM = 480;

export default function TaskDeclaration({ onStart }: Props) {
  const [taskText, setTaskText] = useState("");
  const [preset, setPreset] = useState(30);
  const [custom, setCustom] = useState<string | null>(null); // null when a preset is selected

  const task = taskText.trim();
  const minutes = custom === null ? preset : Number(custom); // 0 when empty
  const isValid = minutes >= MIN_CUSTOM && minutes <= MAX_CUSTOM;
  const isOutOfRange = custom !== null && custom !== "" && !isValid;
  const canStart = task !== "" && isValid;

  let hint = "press enter to start";
  if (isOutOfRange) hint = `${MIN_CUSTOM} to ${MAX_CUSTOM} minutes`;
  else if (task === "") hint = "name a task to start";
  else if (!isValid) hint = "pick a duration to start";

  const start = () => {
    if (!canStart) return;
    window.electronAPI.startSession({ task, durationMin: minutes });
    onStart(task, minutes);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    start();
  };

  // Enter on the selected duration starts too, as the hint says. Not while the
  // key is held, or choosing a duration would also start the session.
  const handleKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || e.repeat) return;
    if (!(e.target as Element).matches('[aria-pressed="true"]')) return;
    e.preventDefault();
    start();
  };

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      style={{
        boxSizing: "border-box",
        height: "100%",
        padding: "0 24px 40px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        fontFamily: "var(--fg-font)",
        color: "var(--fg-text-muted)",
        textAlign: "center",
      }}
    >
      <LaunchGhostAnimation />

      <h1
        style={{
          margin: "10px 0 0",
          font: "var(--fg-type-heading)",
          letterSpacing: "-0.01em",
          color: "var(--fg-text-strong)",
        }}
      >
        what are you working on?
      </h1>
      <div style={{ marginTop: 4, font: "var(--fg-type-body)" }}>
        i'll keep you company
      </div>

      <TextField
        autoFocus
        aria-label="what are you working on?"
        value={taskText}
        onChange={(e) => setTaskText(e.target.value)}
        placeholder="e.g. finish calc problem set"
        style={{ marginTop: 24, textAlign: "center" }}
      />

      <div
        aria-hidden="true" // the group below has the same name
        style={{
          margin: "20px 0 8px",
          fontSize: 12.5,
          lineHeight: "16px",
        }}
      >
        duration (in minutes)
      </div>
      <SegmentedControl
        label="duration (in minutes)"
        options={DURATIONS}
        value={custom === null ? preset : null}
        onChange={(min) => {
          setPreset(min);
          setCustom(null);
        }}
      >
        {custom === null ? (
          <button
            type="button"
            className="fg-segment-custom"
            aria-pressed={false}
            onClick={() => setCustom("")}
          >
            custom
          </button>
        ) : (
          <label className="fg-segment-custom fg-focus-group">
            <input
              autoFocus
              type="text"
              inputMode="numeric"
              aria-label="custom duration in minutes"
              aria-invalid={isOutOfRange}
              value={custom}
              onChange={(e) =>
                setCustom(e.target.value.replace(/\D/g, "").slice(0, 3))
              }
            />
          </label>
        )}
      </SegmentedControl>

      <PrimaryButton type="submit" disabled={!canStart} style={{ marginTop: 24 }}>
        start focus session
      </PrimaryButton>
      <div
        role="status"
        style={{ marginTop: 12, fontSize: 13, lineHeight: "18px" }}
      >
        {hint}
      </div>
    </form>
  );
}
