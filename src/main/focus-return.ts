import { app, BrowserWindow } from "electron";

// macOS only. isActive starts true, because the app opens in front.
let isActive = true;
let becameActiveAt = 0;
if (process.platform === "darwin") {
  app.on("did-become-active", () => {
    isActive = true;
    becameActiveAt = Date.now();
  });
  app.on("did-resign-active", () => {
    isActive = false;
  });
}

// Gives focus back to the app the user was in before a FocusGhost window took
// it. On macOS, hiding the app is the only way Electron can do that. The
// windows come straight back, without focus, and then onDone runs. Other
// platforms only call onDone.
export function returnFocusToPreviousApp(onDone?: () => void): void {
  // Another app is already in front, so did-resign-active wouldn't come and
  // the windows would stay hidden
  if (process.platform !== "darwin" || !isActive) {
    onDone?.();
    return;
  }
  const windows = BrowserWindow.getAllWindows().filter((w) => w.isVisible());
  app.once("did-resign-active", () => {
    for (const w of windows) if (!w.isDestroyed()) w.showInactive();
    onDone?.();
  });
  app.hide();
}

// On macOS 27, clicking an Electron panel still switches to FocusGhost, so
// notice when that happens and give focus back afterwards.
const CLICK_SWITCH_MS = 500;

export type ClickFocus = {
  noteClick: (pressedAt?: number) => void;
  giveBack: () => void;
  keep: () => void;
};

// For a window that shouldn't keep the focus its clicks take. Call noteClick
// once the mouse is up, because macOS switches apps on mouse down.
export function createClickFocus(): ClickFocus {
  let tookFocus = false;
  if (process.platform === "darwin") {
    app.on("did-resign-active", () => {
      tookFocus = false;
    });
  }
  return {
    // Only a press that just switched apps counts. Someone who opened
    // FocusGhost themselves should stay in it.
    noteClick: (pressedAt = Date.now()) => {
      if (becameActiveAt > pressedAt - CLICK_SWITCH_MS) tookFocus = true;
    },
    giveBack: () => {
      if (!tookFocus) return;
      tookFocus = false;
      returnFocusToPreviousApp();
    },
    // For clicks that are meant to open FocusGhost, like the toast's ghost
    keep: () => {
      tookFocus = false;
    },
  };
}
