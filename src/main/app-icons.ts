import { realpath } from "fs/promises";
import { app, nativeImage } from "electron";

// Real app icons, read from the app on disk. Nothing is downloaded, so a site
// shows its browser's icon.

const ICON_SIZE = 28; // the trail, the larger of the two in DESIGN.md, 7 Iconography
// By app name. Null while it loads, or when it couldn't be read.
const icons = new Map<string, string | null>();

async function readIcon(appPath: string): Promise<string> {
  // app.getFileIcon gives every macOS app the same generic icon, but the
  // thumbnail of an app is its icon. A link like /Applications/Safari.app
  // only gives a blank page, so follow it first.
  const image =
    process.platform === "darwin"
      ? await nativeImage.createThumbnailFromPath(await realpath(appPath), {
          width: ICON_SIZE * 2,
          height: ICON_SIZE * 2,
        })
      : await app.getFileIcon(appPath, { size: "large" });
  if (image.isEmpty()) throw new Error("empty icon");
  // Twice the size, so it stays sharp on high-density screens
  return image.resize({ width: ICON_SIZE * 2, quality: "best" }).toDataURL();
}

// Reads an app's icon once per run. Until it's there, the tile shows a letter.
export function loadAppIcon(appName: string, appPath: string | undefined) {
  if (!appPath || icons.has(appName)) return;
  icons.set(appName, null);
  readIcon(appPath).then(
    (icon) => icons.set(appName, icon),
    (err) => console.debug("[Icons] couldn't read", appName, err),
  );
}

export function getAppIcons(appNames: string[]): Record<string, string> {
  const found: Record<string, string> = {};
  for (const name of appNames) {
    const icon = icons.get(name);
    if (icon) found[name] = icon;
  }
  return found;
}
