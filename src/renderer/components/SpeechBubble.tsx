import { useRef } from "react";

// A message from the ghost, pointing up at it. Goes inside the ghost's button,
// so a click on it does the same. See Speech Bubble in DESIGN.md.
export default function SpeechBubble({ text }: { text: string | null }) {
  const lastText = useRef(text);
  if (text !== null) lastText.current = text; // still there while it fades out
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
      {lastText.current}
    </span>
  );
}
