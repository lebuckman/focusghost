import {
  systemPreferences,
  type BrowserWindow,
  type Point,
  type Rectangle,
} from "electron";

// Fades whole windows, for swapping the main window and the collapsed ghost, and
// for auto-dim. CSS can't do it, because the main window isn't transparent.

// The entry time and curve in DESIGN.md. Leaving is quicker.
const FADE_IN_MS = 350;
const FADE_OUT_MS = 180;
const DIM_MS = 300;
const DIMMED_OPACITY = 0.7;
const STEP_MS = 16;
const SLIDE_PX = 24;

const softOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
const smooth = (t: number) => t * t * (3 - 2 * t);

type Pose = { opacity: number; x: number; y: number }; // x and y from home
type Motion = {
  timer: ReturnType<typeof setInterval>;
  home: Rectangle; // where the window is when it isn't sliding
  pose: Pose;
};

const motions = new WeakMap<BrowserWindow, Motion>();

type Dim = { timer: ReturnType<typeof setInterval>; target: number };
const dims = new WeakMap<BrowserWindow, Dim>(); // only while one is running

function stopDim(win: BrowserWindow): void {
  clearInterval(dims.get(win)?.timer);
  dims.delete(win);
}

// Fades to the dimmed opacity, or back to full. It's asked for full opacity on
// every mouse move, so asking for the same one again changes nothing.
export function setDimmed(win: BrowserWindow, dimmed: boolean): void {
  if (motions.has(win)) return; // collapsing and expanding set the opacity
  const target = dimmed ? DIMMED_OPACITY : 1;
  const from = win.getOpacity();
  const heading = dims.get(win)?.target ?? from;
  if (Math.abs(heading - target) < 0.01) return;
  stopDim(win);
  const startedAt = Date.now();
  const timer = setInterval(() => {
    if (win.isDestroyed()) {
      clearInterval(timer);
      return;
    }
    const progress = Math.min(1, (Date.now() - startedAt) / DIM_MS);
    win.setOpacity(from + (target - from) * smooth(progress));
    if (progress === 1) stopDim(win);
  }, STEP_MS);
  dims.set(win, { timer, target });
}

// A short way from the window's center toward a point
function slideToward(win: BrowserWindow, point?: Point): Point {
  const still = { x: 0, y: 0 };
  // Moving a maximized window would restore it on Windows
  if (!point || win.isMaximized()) return still;
  if (systemPreferences.getAnimationSettings().prefersReducedMotion)
    return still;
  const { x, y, width, height } = win.getBounds();
  const dx = point.x - (x + width / 2);
  const dy = point.y - (y + height / 2);
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return still;
  const scale = Math.min(SLIDE_PX, distance) / distance;
  return { x: dx * scale, y: dy * scale };
}

function applyPose(win: BrowserWindow, home: Rectangle, pose: Pose): void {
  win.setOpacity(pose.opacity);
  const x = Math.round(home.x + pose.x);
  const y = Math.round(home.y + pose.y);
  const now = win.getBounds();
  if (now.x !== x || now.y !== y) win.setBounds({ ...home, x, y });
}

// Replaces any motion or dim the window is still in.
function animate(
  win: BrowserWindow,
  {
    home,
    from,
    to,
    durationMs,
    ease,
    after,
    onDone,
  }: {
    home: Rectangle;
    from: Pose;
    to: Pose;
    durationMs: number;
    ease: (t: number) => number;
    after?: Promise<void>; // holds the first pose until then
    onDone?: () => void;
  },
): void {
  clearInterval(motions.get(win)?.timer);
  stopDim(win);
  let startedAt = after ? null : Date.now();
  void after?.then(() => (startedAt = Date.now()));
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const timer = setInterval(() => {
    if (win.isDestroyed()) {
      clearInterval(timer);
      return;
    }
    if (startedAt === null) return;
    const progress = Math.min(1, (Date.now() - startedAt) / durationMs);
    const t = ease(progress);
    motion.pose = {
      opacity: mix(from.opacity, to.opacity, t),
      x: mix(from.x, to.x, t),
      y: mix(from.y, to.y, t),
    };
    applyPose(win, home, motion.pose);
    if (progress < 1) return;
    clearInterval(timer);
    motions.delete(win);
    onDone?.();
  }, STEP_MS);
  const motion: Motion = { timer, home, pose: from };
  motions.set(win, motion);
  applyPose(win, home, from);
}

const FIRST_FRAME_MAX_MS = 400;

// Resolves once a window that was hidden has drawn again. Coming forward can
// also hold up the screen for a moment, and a fade during that isn't seen.
export function whenDrawn(win: BrowserWindow): Promise<void> {
  const drawn = win.webContents
    .executeJavaScript(
      "new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))",
    )
    .catch((): void => undefined);
  const timeout = new Promise<void>((resolve) =>
    setTimeout(resolve, FIRST_FRAME_MAX_MS),
  );
  return Promise.race([drawn, timeout]);
}

// Call it before showing the window, so it doesn't flash at full opacity. A
// window that was fading out turns around from where it is. One that's already
// showing stays.
export function fadeInWindow(
  win: BrowserWindow,
  { from, after }: { from?: Point; after?: Promise<void> } = {},
): void {
  const running = motions.get(win);
  if (!running && win.isVisible()) return;
  animate(win, {
    home: running?.home ?? win.getBounds(),
    from: running?.pose ?? { opacity: 0, ...slideToward(win, from) },
    to: { opacity: 1, x: 0, y: 0 },
    durationMs: FADE_IN_MS,
    ease: softOut,
    after,
  });
}

// Fades the window out, then hides it. onHidden isn't called if the window
// fades back in first.
export function fadeOutWindow(
  win: BrowserWindow,
  {
    toward,
    after,
    onHidden,
  }: {
    toward?: Point;
    after?: Promise<void>;
    onHidden: (wasFocused: boolean) => void;
  },
): void {
  const running = motions.get(win);
  const home = running?.home ?? win.getBounds();
  animate(win, {
    home,
    from: running?.pose ?? { opacity: win.getOpacity(), x: 0, y: 0 },
    to: { opacity: 0, ...slideToward(win, toward) },
    durationMs: FADE_OUT_MS,
    ease: smooth,
    after,
    onDone: () => {
      const wasFocused = win.isFocused();
      win.hide();
      const { x, y } = win.getBounds();
      if (x !== home.x || y !== home.y) win.setBounds(home);
      onHidden(wasFocused);
    },
  });
}
