// A number and what it counts, such as "14m 5s focused"
export default function Total({
  value,
  label,
}: {
  value: string | number;
  label: string;
}) {
  return (
    <span>
      <span
        style={{
          fontFamily: "var(--fg-mono)",
          fontWeight: 500,
          fontVariantNumeric: "tabular-nums",
          color: "var(--fg-text)",
          marginRight: 3,
        }}
      >
        {value}
      </span>{" "}
      {label}
    </span>
  );
}
