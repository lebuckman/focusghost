import type { ReactNode } from "react";
import { IconButton } from "./Controls";
import { BackIcon } from "./Icons";

interface Props {
  title: string;
  // Leave these out when the title bar closes the screen
  backLabel?: string;
  onBack?: () => void;
  children?: ReactNode; // at the right end
}

// The row under the title bar on ghost chat and settings
export default function ScreenHeader({
  title,
  backLabel,
  onBack,
  children,
}: Props) {
  return (
    <div
      style={{
        height: 40,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: onBack ? "0 20px 0 10px" : "0 24px",
      }}
    >
      {onBack && (
        <IconButton label={backLabel ?? "back"} onClick={onBack}>
          <BackIcon />
        </IconButton>
      )}
      <h1
        style={{
          flex: 1,
          margin: 0,
          font: "var(--fg-type-title)",
          color: "var(--fg-text-strong)",
        }}
      >
        {title}
      </h1>
      {children}
    </div>
  );
}
