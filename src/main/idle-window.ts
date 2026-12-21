import { app, BrowserWindow, screen, type Rectangle } from "electron";
import path from "path";
import { IPC } from "../shared/ipc-contract";
import { returnFocusToPreviousApp } from "./focus-return";

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string;
declare const MAIN_WINDOW_VITE_NAME: string;

// Same as the fade in src/renderer/nudges/NudgeIdleWindow.tsx
const FADE_MS = 500;

// One window per display, so every monitor is dimmed
type Overlay = {
  windows: Set<BrowserWindow>;
  keepFocus: boolean; // FocusGhost should stay in front after it closes
  returnFocus: boolean; // set when the user comes back
  fading: boolean;
  onClosed?: () => void;
};

let overlay: Overlay | null = null;

function loadIdleView(win: BrowserWindow): void {
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    win.loadURL(`${MAIN_WINDOW_VITE_DEV_SERVER_URL}?view=nudge-idle`);
  } else {
    win.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
      { query: { view: "nudge-idle" } },
    );
  }
}

// Covers a whole display, menu bar included, the same way as the blocking
// card in blocking-window.ts.
function createOverlayWindow(
  bounds: Rectangle,
  takesFocus: boolean,
): BrowserWindow {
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

  win.setAlwaysOnTop(true, "screen-saver");
  if (process.platform === "darwin") {
    win.setVisibleOnAllWorkspaces(true, {
      visibleOnFullScreen: true,
      // Otherwise the Dock icon disappears for a moment
      skipTransformProcessType: true,
    });
  }

  loadIdleView(win);
  win.once("ready-to-show", () => {
    if (takesFocus) {
      win.show();
      // On macOS, focus() alone doesn't bring an app in the background forward
      app.focus({ steal: true });
      win.focus();
    } else {
      win.showInactive();
    }
    // macOS moves the window down when it shows, so put it back over the
    // menu bar
    win.setBounds(bounds);
  });
  // A broken overlay is invisible, but would still cover the screen and take
  // every click
  win.webContents.once("did-fail-load", () => win.destroy());
  win.webContents.once("render-process-gone", () => win.destroy());
  return win;
}

// Dims every display. The one with the pointer takes focus, so a key press
// reaches it. onClosed runs once, after the last window has closed. Returns a
// function that closes the overlay right away without giving focus back.
export function showIdleWindow(onClosed?: () => void): () => void {
  closeIdleWindow();

  // FocusGhost was already in front, as with the dev preview, so there's no
  // other app to return to
  const keepFocus = BrowserWindow.getFocusedWindow() !== null;
  const pointerDisplay = screen.getDisplayNearestPoint(
    screen.getCursorScreenPoint(),
  );

  const thisOverlay: Overlay = {
    windows: new Set(),
    keepFocus,
    returnFocus: false,
    fading: false,
    onClosed,
  };
  overlay = thisOverlay;

  for (const display of screen.getAllDisplays()) {
    const win = createOverlayWindow(
      display.bounds,
      display.id === pointerDisplay.id,
    );
    thisOverlay.windows.add(win);
    win.on("closed", () => {
      thisOverlay.windows.delete(win);
      if (thisOverlay.windows.size > 0) return;
      if (overlay === thisOverlay) overlay = null;
      if (thisOverlay.returnFocus) returnFocusToPreviousApp();
      thisOverlay.onClosed?.();
    });
  }

  return () => {
    if (overlay === thisOverlay) closeIdleWindow();
  };
}

// Closes the overlay right away, without giving focus back.
export function closeIdleWindow(): void {
  const closing = overlay;
  overlay = null;
  if (!closing) return;
  for (const win of closing.windows) if (!win.isDestroyed()) win.close();
}

// The user is back: every display fades out, then focus returns to the app
// they were in.
export function fadeOutIdleWindow(): void {
  const fading = overlay;
  if (!fading || fading.fading) return;
  fading.fading = true;
  fading.returnFocus = !fading.keepFocus;

  for (const win of fading.windows) {
    if (win.isDestroyed()) continue;
    win.webContents.send(IPC.NUDGE_DISMISSED);
    // Windows activates the next window down once this one is gone. Without
    // this, that can be FocusGhost's main window, which is always on top.
    if (fading.returnFocus && process.platform !== "darwin" && win.isFocused())
      win.blur();
  }
  setTimeout(() => {
    if (overlay === fading) closeIdleWindow();
  }, FADE_MS);
}

// Covering the screens, and not already fading out.
export function isIdleWindowOpen(): boolean {
  return overlay !== null && !overlay.fading;
}

export function isIdleWindowSender(sender: Electron.WebContents): boolean {
  if (!overlay) return false;
  for (const win of overlay.windows)
    if (!win.isDestroyed() && win.webContents === sender) return true;
  return false;
}
