import { app, BrowserWindow } from "electron";

// Gives focus back to the app the user was in before a FocusGhost window took
// it. On macOS, hiding the app is the only way Electron can do that. The
// windows come straight back, without focus. Other platforms do nothing here.
export function returnFocusToPreviousApp(): void {
  if (process.platform !== "darwin") return;
  const windows = BrowserWindow.getAllWindows().filter((w) => w.isVisible());
  app.once("did-resign-active", () => {
    for (const w of windows) if (!w.isDestroyed()) w.showInactive();
  });
  app.hide();
}
