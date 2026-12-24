import { nativeImage, screen, Tray, type NativeImage } from "electron";
import type { GhostMascotState, SessionUpdate } from "../shared/ipc-contract";

// The session's status dot in the macOS menu bar or Windows tray. See Tray Dot
// in DESIGN.md.

// How far a point is from the edge of a shape, in px from the icon's center.
// Negative inside.
type Shape = (x: number, y: number) => number;

const circle =
  (radius: number): Shape =>
  (x, y) =>
    Math.hypot(x, y) - radius;

const rect =
  (width: number, height: number, corner = 0): Shape =>
  (x, y) => {
    const dx = Math.abs(x) - width / 2 + corner;
    const dy = Math.abs(y) - height / 2 + corner;
    const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
    return outside + Math.min(Math.max(dx, dy), 0) - corner;
  };

const turned45 =
  (shape: Shape): Shape =>
  (x, y) =>
    shape((x + y) * Math.SQRT1_2, (y - x) * Math.SQRT1_2);

const cutOut =
  (shape: Shape, hole: Shape): Shape =>
  (x, y) =>
    Math.max(shape(x, y), -hole(x, y));

// The same shape on the left and right, each this far from the center
const pair =
  (shape: Shape, offset: number): Shape =>
  (x, y) =>
    shape(Math.abs(x) - offset, y);

type Status = { color: string; word: string; shape: Shape };

const FOCUSED: Status = {
  color: "#2dd4bf",
  word: "focused",
  shape: circle(5),
};
const DRIFTING: Status = {
  color: "#facc15",
  word: "drifting",
  shape: turned45(rect(8.4, 8.4, 1)), // a diamond
};

// Same states as GHOST_LOOKS in ghostLooks.ts, so the dot matches the ghost
const STATUSES: Record<GhostMascotState, Status> = {
  calm: FOCUSED,
  happy: FOCUSED,
  concerned: DRIFTING,
  thinking: DRIFTING,
  // Nothing shows neutral until #30
  neutral: {
    color: "#94a3b8",
    word: "neutral",
    shape: cutOut(circle(5.5), circle(3)), // a ring
  },
  sleepy: {
    color: "#94a3b8",
    word: "paused",
    shape: pair(rect(3, 10, 0.5), 3.5), // two bars, 4px apart
  },
  angry: {
    color: "#f87171",
    word: "blocked",
    shape: cutOut(rect(10, 10, 2), rect(6, 2)), // a square with a slot
  },
};

const ICON_SIZE = 16;
// Dark and see-through. Outlines the shape, also inside the slot and the ring,
// on a light bar, where amber and teal are faint. Disappears on a dark one.
const EDGE_WIDTH = 1;
const EDGE_ALPHA = 0.55;

// How much of a pixel is inside a shape, from its distance to the edge
const coverage = (distance: number) => Math.max(0, Math.min(1, 0.5 - distance));

// The dot as raw pixels: blue, green, red, alpha, with the colors already
// multiplied by alpha.
function drawDot({ color, shape }: Status, scale: number) {
  const size = Math.round(ICON_SIZE * scale);
  const [red, green, blue] = [1, 3, 5].map((i) =>
    parseInt(color.slice(i, i + 2), 16),
  );
  const buffer = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = shape(
        (x + 0.5 - size / 2) / scale,
        (y + 0.5 - size / 2) / scale,
      );
      const dot = coverage(distance * scale);
      const edge = coverage((distance - EDGE_WIDTH) * scale);
      const alpha = dot + (1 - dot) * edge * EDGE_ALPHA; // the edge is black
      const pixel = [blue * dot, green * dot, red * dot, 255 * alpha];
      buffer.set(pixel.map(Math.round), (y * size + x) * 4);
    }
  }
  return { buffer, width: size, height: size };
}

function createIcon(status: Status): NativeImage {
  if (process.platform === "darwin") {
    const icon = nativeImage.createEmpty();
    for (const scaleFactor of [1, 2])
      icon.addRepresentation({ scaleFactor, ...drawDot(status, scaleFactor) });
    return icon;
  }
  // Windows only takes one size, so draw it for the display the tray is on
  const { scaleFactor } = screen.getPrimaryDisplay();
  const { buffer, width, height } = drawDot(status, scaleFactor);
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
    t.setImage(createIcon(status));
    t.setToolTip(`focusghost - ${status.word}`);
  }
  // Fixed-width digits, so the icons beside it don't shift every second
  if (process.platform === "darwin")
    t.setTitle(formatTimeLeft(remainingSec), { fontType: "monospacedDigit" });
}

// Adds the dot when a session starts. Keeps the one that's there, if any.
export function showTray(update: SessionUpdate, onClick: () => void): void {
  if (!tray) {
    tray = new Tray(createIcon(STATUSES[update.ghostState]));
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
