import { useRef } from "react";

// A message from the ghost, pointing up at it. Goes inside the ghost's button,
// so a click on it does the same. See Speech Bubble in DESIGN.md.
export default function SpeechBubble({
  text,
  note = null,
}: {
  text: string | null;
  note?: string | null; // quieter, after the text
}) {
  const last = useRef({ text, note });
  if (text !== null) last.current = { text, note }; // still there while it fades out
  return (
    <span
      className="fg-bubble"
      aria-hidden="true"
      style={
        text === null
          ? { opacity: 0, visibility: "hidden", pointerEvents: "none" }
          : undefined
      }
    >
      {last.current.text}
      {last.current.note && (
        <span
          style={{
            marginLeft: 8,
            fontWeight: 400,
            color: "var(--fg-text-muted)",
          }}
        >
          {last.current.note}
        </span>
      )}
    </span>
  );
}
