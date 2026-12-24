// A gray tile with the app's icon, or its first letter when there isn't one.
// See DESIGN.md, 7 Iconography.
const SIZES = {
  row: {
    tile: 30,
    icon: 21,
    letter: 13,
    radius: "var(--fg-radius-icon)",
    background: "var(--fg-fill-icon)",
    color: "var(--fg-text)",
  },
  trail: {
    tile: 40,
    icon: 28,
    letter: 15,
    radius: "var(--fg-radius-tile)",
    background: "var(--fg-tile)",
    color: "var(--fg-text-strong)",
  },
};

export default function AppIcon({
  app,
  icon,
  size = "row",
  ring,
}: {
  app: string;
  icon?: string;
  size?: keyof typeof SIZES; // recent activity or the ghost trail
  ring?: string; // a color, for drifting stops on the trail
}) {
  const look = SIZES[size];
  const [letter = ""] = app.trim(); // by character, so an emoji stays whole
  return (
    <span
      aria-hidden="true"
      style={{
        flexShrink: 0,
        width: look.tile,
        height: look.tile,
        borderRadius: look.radius,
        background: look.background,
        boxShadow: ring && `inset 0 0 0 1.5px ${ring}`,
        color: look.color,
        fontSize: look.letter,
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon ? (
        <img src={icon} alt="" width={look.icon} height={look.icon} />
      ) : (
        letter.toUpperCase()
      )}
    </span>
  );
}
