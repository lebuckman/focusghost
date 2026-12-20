import { app, BrowserWindow, screen } from "electron";
import path from "path";
import type { NudgePayload } from "../shared/ipc-contract";
import { returnFocusToPreviousApp } from "./focus-return";

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

// Same count as the body lines in src/renderer/nudges/nudgeCopy.ts
const BODY_LINE_COUNT = 4;

type OpenCard = {
  win: BrowserWindow;
  keepFocus: boolean; // FocusGhost should stay in front after it closes
  returnFocus: boolean; // set when the user dismisses it
};

let card: OpenCard | null = null;
// Moves on with every card, so the same body line never shows twice in a row
let nextLine = Math.floor(Math.random() * BODY_LINE_COUNT);

// Opens the card over a dimmed screen, on the display with the pointer, and
// takes focus so Esc works right away. onClosed runs however it closes.
// Returns a function that closes this card without giving focus back, for
// when another nudge replaces it.
export function showBlockingWindow(
  payload: NudgePayload,
  onClosed?: () => void,
): () => void {
  closeBlockingWindow();

  // FocusGhost was already in front, as with the dev preview, so there's no
  // other app to return to
  const keepFocus = BrowserWindow.getFocusedWindow() !== null;

  const { bounds } = screen.getDisplayNearestPoint(
    screen.getCursorScreenPoint(),
  );
  const win = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    show: false,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    hasShadow: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    // macOS keeps windows below the menu bar unless this is set
    enableLargerThanScreen: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  const thisCard: OpenCard = { win, keepFocus, returnFocus: false };
  card = thisCard;

  win.setAlwaysOnTop(true, "screen-saver");
  if (process.platform === "darwin") {
    win.setVisibleOnAllWorkspaces(true, {
      visibleOnFullScreen: true,
      // Otherwise the Dock icon disappears for a moment
      skipTransformProcessType: true,
    });
  }

  const nudge = JSON.stringify(payload);
  const line = String(nextLine);
  nextLine = (nextLine + 1) % BODY_LINE_COUNT;
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    win.loadURL(
      `${MAIN_WINDOW_VITE_DEV_SERVER_URL}?view=nudge-blocking&line=${line}&nudge=${encodeURIComponent(nudge)}`,
    );
  } else {
    win.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
      { query: { view: "nudge-blocking", line, nudge } },
    );
  }

  win.once("ready-to-show", () => {
    win.show();
    // macOS moves the window down when it shows, so put it back over the
    // menu bar
    win.setBounds(bounds);
    // On macOS, focus() alone doesn't bring an app in the background forward
    app.focus({ steal: true });
    win.focus();
  });
  // A broken card is invisible, but would still cover the screen and take
  // every click
  win.webContents.once("did-fail-load", () => win.destroy());
  win.webContents.once("render-process-gone", () => win.destroy());
  win.on("closed", () => {
    if (card === thisCard) card = null;
    if (thisCard.returnFocus) returnFocusToPreviousApp();
    onClosed?.();
  });

  return () => {
    if (!win.isDestroyed()) win.close();
  };
}

// Closes the card without giving focus back.
export function closeBlockingWindow(): void {
  if (card && !card.win.isDestroyed()) card.win.close();
  card = null;
}

// "back to focus" and Esc: closes the card and returns to the blocked app, so
// staying there brings the card back.
export function dismissBlockingWindow(): void {
  if (!card || card.win.isDestroyed()) return;
  card.returnFocus = !card.keepFocus;
  if (card.returnFocus && process.platform !== "darwin") {
    // Windows activates the next window down once this one is gone. Without
    // this, that can be FocusGhost's main window, which is always on top.
    card.win.blur();
  }
  closeBlockingWindow();
}

// For clicks that are meant to open FocusGhost, like the ghost.
export function keepBlockingFocus(): void {
  if (card) card.keepFocus = true;
}

export function isBlockingWindowSender(sender: Electron.WebContents): boolean {
  return (
    card !== null && !card.win.isDestroyed() && card.win.webContents === sender
  );
}
