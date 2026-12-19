import { app, BrowserWindow, screen } from "electron";
import path from "path";
import type { NudgePayload } from "../shared/ipc-contract";

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

// Bigger than the 384px card, so its shadow and the snooze menu fit. The extra
// space is transparent and lets clicks through.
const WINDOW_WIDTH = 460;
const WINDOW_HEIGHT = 320;

let toastWindow: BrowserWindow | null = null;
let becameActiveAt = 0;
let tookFocus = false;

// On macOS 27, clicking an Electron panel still switches to FocusGhost, so
// remember when that happens and give focus back afterwards.
if (process.platform === "darwin") {
  app.on("did-become-active", () => {
    becameActiveAt = Date.now();
  });
  app.on("did-resign-active", () => {
    tookFocus = false;
  });
}

// Only a click that just switched apps counts. Someone who opened FocusGhost
// themselves should stay in it.
const CLICK_SWITCH_MS = 500;
function noteToastClick(): void {
  if (Date.now() - becameActiveAt < CLICK_SWITCH_MS) tookFocus = true;
}

// Hiding the app is the only way Electron can return to the previous app. The
// windows come straight back, without focus.
function giveBackFocus(): void {
  if (!tookFocus) return;
  tookFocus = false;
  const windows = BrowserWindow.getAllWindows().filter((w) => w.isVisible());
  app.once("did-resign-active", () => {
    for (const w of windows) if (!w.isDestroyed()) w.showInactive();
  });
  app.hide();
}

// For clicks that are meant to open FocusGhost, like the ghost.
export function keepToastFocus(): void {
  tookFocus = false;
}

// Opens the toast in the top-right corner without taking focus. onClosed runs
// however it closes. Returns a function that closes this toast.
export function showToastWindow(
  payload: NudgePayload,
  onClosed?: () => void,
): () => void {
  closeToastWindow();

  const { workArea } = screen.getPrimaryDisplay();
  const win = new BrowserWindow({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    x: workArea.x + workArea.width - WINDOW_WIDTH,
    y: workArea.y,
    show: false,
    frame: false,
    transparent: true,
    hasShadow: false, // the card draws its own
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    focusable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    // On macOS, a panel shouldn't switch to FocusGhost when clicked (see
    // giveBackFocus), and acceptFirstMouse makes that first click count.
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
  toastWindow = win;

  win.setAlwaysOnTop(true, "screen-saver");
  if (process.platform === "darwin") {
    win.setVisibleOnAllWorkspaces(true, {
      visibleOnFullScreen: true,
      // Otherwise the Dock icon disappears for a moment
      skipTransformProcessType: true,
    });
  }
  // forward still reports mouse moves, so the page knows when the pointer is
  // over the card
  win.setIgnoreMouseEvents(true, { forward: true });

  const nudge = JSON.stringify(payload);
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    win.loadURL(
      `${MAIN_WINDOW_VITE_DEV_SERVER_URL}?view=nudge-toast&nudge=${encodeURIComponent(nudge)}`,
    );
  } else {
    win.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
      { query: { view: "nudge-toast", nudge } },
    );
  }

  // macOS switches apps on mouse down, so by mouse up it's known
  win.webContents.on("before-mouse-event", (_e, mouse) => {
    if (mouse.type === "mouseUp") noteToastClick();
  });

  win.once("ready-to-show", () => win.showInactive());
  // A broken toast is invisible and would keep other nudges from opening
  win.webContents.once("did-fail-load", () => win.destroy());
  win.webContents.once("render-process-gone", () => win.destroy());
  win.on("closed", () => {
    if (toastWindow === win) toastWindow = null;
    giveBackFocus();
    onClosed?.();
  });

  return () => {
    if (!win.isDestroyed()) win.close();
  };
}

export function closeToastWindow(): void {
  if (toastWindow && !toastWindow.isDestroyed()) toastWindow.close();
  toastWindow = null;
}

export function isToastWindowSender(sender: Electron.WebContents): boolean {
  return (
    toastWindow !== null &&
    !toastWindow.isDestroyed() &&
    toastWindow.webContents === sender
  );
}

// Takes clicks while the pointer is over the card, and lets them through
// everywhere else.
export function setToastHover(hovering: boolean): void {
  if (!toastWindow || toastWindow.isDestroyed()) return;
  toastWindow.setIgnoreMouseEvents(!hovering, { forward: true });
  if (!hovering) giveBackFocus();
}
