interface Props {
  tint: string; // body color
  size?: number; // width in px
  blush?: boolean;
}

// The ghost on nudge windows, drawn from the mockups. The main window keeps its
// own GhostMascot. Its glow is always cyan, whatever the tint (DESIGN.md).
export default function NudgeGhost({ tint, size = 68, blush = false }: Props) {
  return (
    <svg
      className="fg-nudge-ghost"
      viewBox="0 0 100 110"
      width={size}
      height={(size * 110) / 100}
      aria-hidden="true"
      style={{
        color: tint,
        filter:
          "drop-shadow(0 0 7px rgba(93,216,230,0.5)) drop-shadow(0 0 16px rgba(93,216,230,0.25))",
        overflow: "visible",
        display: "block",
      }}
    >
      <path
        d="M 15 55 Q 15 11 50 11 Q 85 11 85 55 L 85 93.5 Q 78 104.5 70 93.5 Q 60 82.5 50 93.5 Q 40 104.5 30 93.5 Q 22 82.5 15 93.5 Z"
        fill="currentColor"
        opacity={0.95}
      />
      <ellipse cx={38} cy={46.2} rx={5} ry={2.4} fill="#111" />
      <ellipse cx={62} cy={46.2} rx={5} ry={2.4} fill="#111" />
      {blush && (
        <>
          <circle cx={28} cy={60.5} r={4} fill="#f87171" opacity={0.4} />
          <circle cx={72} cy={60.5} r={4} fill="#f87171" opacity={0.4} />
        </>
      )}
    </svg>
  );
}
