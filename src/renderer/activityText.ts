import type { CSSProperties } from "react";

// Shared by recent activity and the ghost trail, so both name things the same way

export const ONE_LINE: CSSProperties = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

// Whole minutes, or seconds under a minute
export function fmtMin(sec: number): string {
  const s = Math.round(sec);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m`;
}

// Extracts sub-context from a window title, stripping app-name suffixes.
// "App.jsx — focusghost — Visual Studio Code" → "App.jsx"
// "#general — Discord" → "#general"
// Returns null when result equals the app name (nothing useful to show).
export function deriveSubLabel(
  title: string | undefined,
  appName: string,
): string | null {
  if (!title) return null;
  const knownSuffixes = [
    "Visual Studio Code", "VS Code", "Discord", "Google Chrome", "Safari",
    "Firefox", "Notion", "Obsidian", "Slack", "Figma", "Spotify",
  ];
  let result = title;
  for (const suffix of [appName, ...knownSuffixes]) {
    const escaped = suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result
      .replace(new RegExp(`\\s*[\\-—|]\\s*${escaped}.*$`, "i"), "")
      .trim();
  }
  if (!result || result.toLowerCase() === appName.toLowerCase()) return null;
  return result;
}
