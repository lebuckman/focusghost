import { BrowserWindow, screen } from "electron";
import path from "path";
import type { NudgePayload } from "../shared/ipc-contract";
import { createClickFocus } from "./focus-return";

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

// Bigger than the 384px card, so its shadow and the snooze menu fit. The extra
// space is transparent and lets clicks through.
const WINDOW_WIDTH = 460;
const WINDOW_HEIGHT = 320;

let toastWindow: BrowserWindow | null = null;
const clickFocus = createClickFocus();

// For clicks that are meant to open FocusGhost, like the ghost.
export const keepToastFocus = clickFocus.keep;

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
    // createClickFocus), and acceptFirstMouse makes that first click count.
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
    if (mouse.type === "mouseUp") clickFocus.noteClick();
  });

  win.once("ready-to-show", () => win.showInactive());
  // A broken toast is invisible and would keep other nudges from opening
  win.webContents.once("did-fail-load", () => win.destroy());
  win.webContents.once("render-process-gone", () => win.destroy());
  win.on("closed", () => {
    if (toastWindow === win) toastWindow = null;
    clickFocus.giveBack();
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
  if (!hovering) clickFocus.giveBack();
}
