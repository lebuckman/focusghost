// A gray tile with the app's first letter. See DESIGN.md, 7 Iconography.
export default function AppIcon({ app }: { app: string }) {
  const [letter = ""] = app.trim(); // by character, so an emoji stays whole
  return (
    <span
      aria-hidden="true"
      style={{
        flexShrink: 0,
        width: 30,
        height: 30,
        borderRadius: "var(--fg-radius-icon)",
        background: "var(--fg-fill-icon)",
        color: "var(--fg-text)",
        fontSize: 13,
        fontWeight: 600,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {letter.toUpperCase()}
    </span>
  );
}
