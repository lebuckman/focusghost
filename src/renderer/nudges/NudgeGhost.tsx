// angry: blocking card, sleepy: idle overlay, happy and neutral: collapsed ghost
// and active session, which use every mood but open and thinking. open: task
// declaration, thinking: ghost chat
export type GhostMood =
  | "calm"
  | "angry"
  | "sleepy"
  | "happy"
  | "neutral"
  | "open"
  | "thinking";

interface Props {
  tint: string; // body color
  size?: number; // width in px
  blush?: boolean;
  mood?: GhostMood;
  glow?: string; // a CSS filter, where the glow follows the session state
  still?: boolean; // no motion, beside chat messages
}

// The ghost on every screen and nudge window, drawn from the mockups. Only the
// old popups still use GhostMascot. On nudges its glow is always cyan, whatever
// the tint (DESIGN.md).
export default function NudgeGhost({
  tint,
  size = 68,
  blush = false,
  mood = "calm",
  glow,
  still = false,
}: Props) {
  const isAngry = mood === "angry";
  const className = {
    calm: "fg-nudge-ghost",
    angry: "fg-nudge-ghost-angry",
    sleepy: "fg-nudge-ghost-sleepy",
    happy: "fg-nudge-ghost",
    neutral: "fg-nudge-ghost",
    open: "fg-nudge-ghost",
    thinking: "fg-nudge-ghost",
  }[mood];
  return (
    <svg
      className={still ? undefined : className}
      viewBox="0 0 100 110"
      width={size}
      height={(size * 110) / 100}
      aria-hidden="true"
      style={{
        color: tint,
        filter:
          glow
          ?? "drop-shadow(0 0 7px rgba(93,216,230,0.5)) drop-shadow(0 0 16px rgba(93,216,230,0.25))",
        overflow: "visible",
        display: "block",
      }}
    >
      <path
        d="M 15 55 Q 15 11 50 11 Q 85 11 85 55 L 85 93.5 Q 78 104.5 70 93.5 Q 60 82.5 50 93.5 Q 40 104.5 30 93.5 Q 22 82.5 15 93.5 Z"
        fill="currentColor"
        opacity={0.95}
      />
      {mood === "sleepy" ? (
        <>
          {/* Closed eyes, as in idle.html */}
          <path d="M33 46.5 Q38 48 43 46.5" stroke="#111" strokeWidth={2.8} fill="none" strokeLinecap="round" />
          <path d="M57 46.5 Q62 48 67 46.5" stroke="#111" strokeWidth={2.8} fill="none" strokeLinecap="round" />
        </>
      ) : mood === "happy" ? (
        <>
          {/* Closed eyes and a smile, as in collapsed.html */}
          <path d="M33 46.5 Q38 49.5 43 46.5" stroke="#111" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <path d="M57 46.5 Q62 49.5 67 46.5" stroke="#111" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <path d="M42 60 Q50 67 58 60" stroke="#111" strokeWidth={2} fill="none" strokeLinecap="round" />
        </>
      ) : mood === "neutral" ? (
        <>
          {/* Tall oval eyes, as in collapsed.html */}
          <ellipse cx={38} cy={45.5} rx={3.4} ry={5.2} fill="#111" />
          <ellipse cx={62} cy={45.5} rx={3.4} ry={5.2} fill="#111" />
        </>
      ) : mood === "thinking" ? (
        // Open eyes and a small open mouth
        <g fill="#111">
          <ellipse cx={38} cy={45.5} rx={3.4} ry={5.2} />
          <ellipse cx={62} cy={45.5} rx={3.4} ry={5.2} />
          <ellipse cx={50} cy={61} rx={3.4} ry={2} />
        </g>
      ) : mood === "open" ? (
        // Grouped, so they can look around in the opening animation
        <g className="fg-ghost-eyes" fill="#111">
          <ellipse cx={38} cy={45.5} rx={3.8} ry={5.4} />
          <ellipse cx={62} cy={45.5} rx={3.8} ry={5.4} />
        </g>
      ) : isAngry ? (
        <>
          {/* Narrowed eyes and a bigger blush, as in blocking.html */}
          <ellipse cx={38} cy={47} rx={4.4} ry={3.6} fill="#111" />
          <ellipse cx={62} cy={47} rx={4.4} ry={3.6} fill="#111" />
          <circle cx={27} cy={58} r={4.6} fill="#f87171" opacity={0.45} />
          <circle cx={73} cy={58} r={4.6} fill="#f87171" opacity={0.45} />
          <text
            className="fg-nudge-anger"
            x={74}
            y={20}
            fontSize={30}
            textAnchor="middle"
            dominantBaseline="middle"
          >
            💢
          </text>
        </>
      ) : (
        <>
          <ellipse cx={38} cy={46.2} rx={5} ry={2.4} fill="#111" />
          <ellipse cx={62} cy={46.2} rx={5} ry={2.4} fill="#111" />
          {blush && (
            <>
              <circle cx={28} cy={60.5} r={4} fill="#f87171" opacity={0.4} />
              <circle cx={72} cy={60.5} r={4} fill="#f87171" opacity={0.4} />
            </>
          )}
        </>
      )}
    </svg>
  );
}
