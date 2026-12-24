import { nativeImage, screen, Tray, type NativeImage } from "electron";
import type { GhostMascotState, SessionUpdate } from "../shared/ipc-contract";

// The session's status dot in the macOS menu bar or Windows tray. See Tray Dot
// in DESIGN.md.

type Status = { color: string; word: string };

const FOCUSED: Status = { color: "#2dd4bf", word: "focused" };
const DRIFTING: Status = { color: "#facc15", word: "drifting" };

// Same states as GHOST_LOOKS in ghostLooks.ts, so the dot matches the ghost
const STATUSES: Record<GhostMascotState, Status> = {
  calm: FOCUSED,
  happy: FOCUSED,
  concerned: DRIFTING,
  thinking: DRIFTING,
  neutral: { color: "#94a3b8", word: "neutral" },
  sleepy: { color: "#94a3b8", word: "paused" },
  angry: { color: "#f87171", word: "blocked" },
};

const ICON_SIZE = 16;
const DOT_RADIUS = 4.5;
// Dark and see-through. Outlines the dot on a light bar, where amber and teal
// are faint, and disappears on a dark one.
const EDGE_WIDTH = 1;
const EDGE_ALPHA = 0.55;

// How much of a pixel is inside a circle, from its distance to the center
const coverage = (radius: number, distance: number) =>
  Math.max(0, Math.min(1, radius - distance + 0.5));

// The dot as raw pixels: blue, green, red, alpha, with the colors already
// multiplied by alpha.
function drawDot(color: string, scale: number) {
  const size = Math.round(ICON_SIZE * scale);
  const [red, green, blue] = [1, 3, 5].map((i) =>
    parseInt(color.slice(i, i + 2), 16),
  );
  const buffer = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2);
      const dot = coverage(DOT_RADIUS * scale, distance);
      const edge = coverage((DOT_RADIUS + EDGE_WIDTH) * scale, distance);
      const alpha = dot + (1 - dot) * edge * EDGE_ALPHA; // the edge is black
      const pixel = [blue * dot, green * dot, red * dot, 255 * alpha];
      buffer.set(pixel.map(Math.round), (y * size + x) * 4);
    }
  }
  return { buffer, width: size, height: size };
}

function createIcon(color: string): NativeImage {
  if (process.platform === "darwin") {
    const icon = nativeImage.createEmpty();
    for (const scaleFactor of [1, 2])
      icon.addRepresentation({ scaleFactor, ...drawDot(color, scaleFactor) });
    return icon;
  }
  // Windows only takes one size, so draw it for the display the tray is on
  const { scaleFactor } = screen.getPrimaryDisplay();
  const { buffer, width, height } = drawDot(color, scaleFactor);
  return nativeImage.createFromBitmap(buffer, { width, height });
}

// The same format as the time next to the ghost
function formatTimeLeft(totalSec: number): string {
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

// Set exactly while a session has a dot
let tray: Tray | null = null;
let shownStatus: Status | null = null;

function render(t: Tray, { ghostState, remainingSec }: SessionUpdate): void {
  const status = STATUSES[ghostState];
  if (status !== shownStatus) {
    shownStatus = status;
    t.setImage(createIcon(status.color));
    t.setToolTip(`focusghost - ${status.word}`);
  }
  // Fixed-width digits, so the icons beside it don't shift every second
  if (process.platform === "darwin")
    t.setTitle(formatTimeLeft(remainingSec), { fontType: "monospacedDigit" });
}

// Adds the dot when a session starts. Keeps the one that's there, if any.
export function showTray(update: SessionUpdate, onClick: () => void): void {
  if (!tray) {
    tray = new Tray(createIcon(STATUSES[update.ghostState].color));
    tray.on("click", onClick);
  }
  render(tray, update);
}

// Never adds the dot, so a late update can't bring it back after the session.
export function updateTray(update: SessionUpdate): void {
  if (tray) render(tray, update);
}

export function closeTray(): void {
  tray?.destroy();
  tray = null;
  shownStatus = null;
}
