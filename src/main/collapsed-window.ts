import {
  BrowserWindow,
  screen,
  type Point,
  type Rectangle,
  type WebContents,
} from "electron";
import path from "path";
import { IPC, type SessionUpdate } from "../shared/ipc-contract";
import { createClickFocus } from "./focus-return";
import { fadeInWindow, fadeOutWindow } from "./window/windowMotion";

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

// Room for the buttons, the time and "welcome back" around the ghost, which
// sits in the center. The rest is transparent and lets clicks through.
const WINDOW_WIDTH = 360;
const WINDOW_HEIGHT = 230;

// How close the ghost's center gets to each edge of the work area, so its
// buttons and the time stay on screen. The window itself can hang over.
const EDGE_X = 77;
const EDGE_TOP = 68;
const EDGE_BOTTOM = 82;

// Where the ghost first shows up, from the bottom-right corner
const FIRST_OFFSET = 131;

const DRAG_STEP_MS = 16;
const LEAVE_CHECK_MS = 100;

type Ghost = {
  win: BrowserWindow;
  ready: boolean; // loaded, so it can be shown
  waiting: boolean; // until the main window is out of the way
  entered: boolean; // shown before, so it doesn't fade in again
  away: boolean; // hidden behind the idle overlay
  center: Point;
  hovering: boolean; // the pointer is on the ghost or a button
  leaveTimer: ReturnType<typeof setInterval> | null;
  dragTimer: ReturnType<typeof setInterval> | null; // set while dragging
  pressedAt: number | null; // a press that may have taken focus
};

// Set exactly while the app is collapsed
let ghost: Ghost | null = null;
let lastCenter: Point | null = null;
const clickFocus = createClickFocus();

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

function keepOnScreen(center: Point): Point {
  const { workArea } = screen.getDisplayNearestPoint(center);
  return {
    x: Math.round(
      clamp(
        center.x,
        workArea.x + EDGE_X,
        workArea.x + workArea.width - EDGE_X,
      ),
    ),
    y: Math.round(
      clamp(
        center.y,
        workArea.y + EDGE_TOP,
        workArea.y + workArea.height - EDGE_BOTTOM,
      ),
    ),
  };
}

function boundsAround(center: Point): Rectangle {
  return {
    x: center.x - WINDOW_WIDTH / 2,
    y: center.y - WINDOW_HEIGHT / 2,
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
  };
}

// Always sets the size too. Moving between displays with different scaling
// can change it on Windows otherwise.
function moveGhost(g: Ghost, center: Point): void {
  g.center = keepOnScreen(center);
  lastCenter = g.center;
  g.win.setBounds(boundsAround(g.center));
}

// Takes clicks only while the pointer is on the ghost or a button. forward
// still reports mouse moves, so the page knows when that is.
function applyClickThrough(g: Ghost): void {
  g.win.setIgnoreMouseEvents(!g.hovering && !g.dragTimer, { forward: true });
}

function stopDrag(g: Ghost): void {
  if (g.dragTimer) clearInterval(g.dragTimer);
  g.dragTimer = null;
}

// Gives focus back after a press that didn't open the main window: a drag, or
// one that slid off before the mouse was up.
function giveBackFocus(g: Ghost): void {
  if (g.pressedAt === null) return;
  clickFocus.noteClick(g.pressedAt);
  g.pressedAt = null;
  clickFocus.giveBack();
}

function stopLeaveCheck(g: Ghost): void {
  if (g.leaveTimer) clearInterval(g.leaveTimer);
  g.leaveTimer = null;
}

// While clicks go through, the page may never hear that the pointer left the
// window, and the buttons would stay open. Tell it with a move to a corner.
function startLeaveCheck(g: Ghost): void {
  if (g.leaveTimer) return;
  g.leaveTimer = setInterval(() => {
    if (g.dragTimer) return;
    const cursor = screen.getCursorScreenPoint();
    const { x, y, width, height } = g.win.getBounds();
    if (
      cursor.x >= x &&
      cursor.x < x + width &&
      cursor.y >= y &&
      cursor.y < y + height
    )
      return;
    stopLeaveCheck(g);
    g.hovering = false;
    applyClickThrough(g);
    g.win.webContents.sendInputEvent({ type: "mouseMove", x: 0, y: 0 });
    giveBackFocus(g);
  }, LEAVE_CHECK_MS);
}

// Shows or hides the window to match its state.
function syncVisibility(g: Ghost): void {
  if (!g.ready || g.waiting) return;
  if (g.away) {
    stopDrag(g);
    stopLeaveCheck(g);
    g.hovering = false;
    applyClickThrough(g);
    g.win.hide();
  } else if (!g.win.isVisible()) {
    if (!g.entered) fadeInWindow(g.win);
    g.entered = true;
    g.win.showInactive();
    moveGhost(g, g.center); // showing it can move it on macOS
  }
}

type Options = {
  update: SessionUpdate; // what the ghost shows first
  alwaysShowTimer: boolean;
  near: Rectangle; // the main window, which decides the display
  away: boolean;
  onFailed: () => void;
};

// Starts loading the floating ghost. It shows up, without taking focus, once
// the returned function is called.
export function showCollapsedWindow({
  update,
  alwaysShowTimer,
  near,
  away,
  onFailed,
}: Options): () => void {
  closeCollapsedWindow();

  const { workArea } = screen.getDisplayMatching(near);
  const center = keepOnScreen(
    lastCenter ?? {
      x: workArea.x + workArea.width - FIRST_OFFSET,
      y: workArea.y + workArea.height - FIRST_OFFSET,
    },
  );

  const win = new BrowserWindow({
    ...boundsAround(center),
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    hasShadow: false,
    resizable: false,
    movable: false, // only by its drag button
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    focusable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    // macOS keeps windows below the menu bar unless this is set
    enableLargerThanScreen: true,
    // The same as the toast in toast-window.ts
    ...(process.platform === "darwin" && {
      type: "panel",
      acceptFirstMouse: true,
    }),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  const thisGhost: Ghost = {
    win,
    ready: false,
    waiting: true,
    entered: false,
    away,
    center,
    hovering: false,
    leaveTimer: null,
    dragTimer: null,
    pressedAt: null,
  };
  ghost = thisGhost;

  // Above other apps, but below the toast, blocking card and idle overlay
  win.setAlwaysOnTop(true, "floating");
  if (process.platform === "darwin") {
    win.setVisibleOnAllWorkspaces(true, {
      visibleOnFullScreen: true,
      // Otherwise the Dock icon disappears for a moment
      skipTransformProcessType: true,
    });
  }
  applyClickThrough(thisGhost);

  // The ghost doesn't show the activity list
  const query = {
    view: "collapsed",
    update: JSON.stringify({ ...update, recentSwitches: [] }),
    // Settings are in the main window, so this can't change while collapsed
    timer: alwaysShowTimer ? "always" : "hover",
  };
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    win.loadURL(
      `${MAIN_WINDOW_VITE_DEV_SERVER_URL}?${new URLSearchParams(query)}`,
    );
  } else {
    win.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
      { query },
    );
  }

  // Before the page hears about it, so it's known by the time a drag starts
  win.webContents.on("before-mouse-event", (_e, mouse) => {
    if (mouse.type === "mouseDown") thisGhost.pressedAt = Date.now();
  });

  win.once("ready-to-show", () => {
    if (ghost !== thisGhost) return;
    thisGhost.ready = true;
    syncVisibility(thisGhost);
  });

  // Without the ghost and the main window there'd be no way back into the app
  const fail = () => {
    if (ghost !== thisGhost) return;
    onFailed();
    closeCollapsedWindow();
  };
  win.webContents.once("did-fail-load", fail);
  win.webContents.once("render-process-gone", (_e, { reason }) => {
    if (reason !== "clean-exit") fail(); // clean when the app quits
  });

  const onDisplaysChanged = () => {
    if (ghost === thisGhost && !thisGhost.dragTimer)
      moveGhost(thisGhost, thisGhost.center);
  };
  screen.on("display-removed", onDisplaysChanged);
  screen.on("display-metrics-changed", onDisplaysChanged);
  win.on("closed", () => {
    screen.off("display-removed", onDisplaysChanged);
    screen.off("display-metrics-changed", onDisplaysChanged);
    stopDrag(thisGhost);
    stopLeaveCheck(thisGhost);
    if (ghost === thisGhost) ghost = null;
  });

  return () => {
    if (ghost !== thisGhost) return;
    thisGhost.waiting = false;
    syncVisibility(thisGhost);
  };
}

// The app stops being collapsed right away. The window itself fades out first.
export function closeCollapsedWindow(): void {
  const closing = ghost;
  ghost = null;
  if (!closing) return;
  stopDrag(closing);
  stopLeaveCheck(closing);
  clickFocus.keep(); // every way out opens the main window
  const { win } = closing;
  if (win.isDestroyed()) return;
  if (!win.isVisible()) {
    win.destroy();
    return;
  }
  win.setIgnoreMouseEvents(true);
  fadeOutWindow(win, { onHidden: () => win.destroy() });
}

export function isCollapsed(): boolean {
  return ghost !== null;
}

// The middle of the ghost on screen, or null when not collapsed.
export function getCollapsedCenter(): Point | null {
  return ghost?.center ?? null;
}

export function isCollapsedWindowSender(sender: WebContents): boolean {
  return (
    ghost !== null &&
    !ghost.win.isDestroyed() &&
    ghost.win.webContents === sender
  );
}

export function sendToCollapsedWindow(update: SessionUpdate): void {
  if (ghost && !ghost.win.isDestroyed())
    ghost.win.webContents.send(IPC.SESSION_UPDATE, update);
}

// Hides the ghost during the idle overlay.
export function setCollapsedAway(away: boolean): void {
  if (!ghost || ghost.win.isDestroyed()) return;
  ghost.away = away;
  syncVisibility(ghost);
}

export function setCollapsedHover(hovering: boolean): void {
  if (!ghost || ghost.win.isDestroyed() || ghost.away) return;
  ghost.hovering = hovering;
  applyClickThrough(ghost);
  if (hovering) startLeaveCheck(ghost);
  else if (!ghost.dragTimer) giveBackFocus(ghost);
}

// Moves the ghost with the pointer until the drag ends, then gives focus back.
// Not a CSS drag region, because those swallow the mouse events that hover and
// click-through need.
export function setCollapsedDrag(dragging: boolean): void {
  const g = ghost;
  if (!g || g.win.isDestroyed() || g.away) return;
  if (!dragging) {
    if (!g.dragTimer) return;
    stopDrag(g);
    applyClickThrough(g);
    giveBackFocus(g);
    return;
  }
  if (g.dragTimer) return;
  const start = screen.getCursorScreenPoint();
  const offset = { x: g.center.x - start.x, y: g.center.y - start.y };
  g.dragTimer = setInterval(() => {
    const cursor = screen.getCursorScreenPoint();
    moveGhost(g, { x: cursor.x + offset.x, y: cursor.y + offset.y });
  }, DRAG_STEP_MS);
  applyClickThrough(g);
}
