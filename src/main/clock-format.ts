import { execFileSync } from "child_process";
import { app, systemPreferences } from "electron";

// Whether the system shows 12 or 24 hour time. Dates formatted in the renderer
// only follow the language, so main has to read the setting.

const REGISTRY_TIMEOUT_MS = 1000;

// null when the user hasn't changed it from their region's usual format
function readMacSetting(): boolean | null {
  if (systemPreferences.getUserDefault("AppleICUForce24HourTime", "boolean"))
    return true;
  if (systemPreferences.getUserDefault("AppleICUForce12HourTime", "boolean"))
    return false;
  return null;
}

// Electron has no API for this one. The value is a format such as "h:mm tt" or
// "HH:mm", where a capital H means 24 hour.
function readWindowsSetting(): boolean | null {
  try {
    const output = execFileSync(
      "reg",
      [
        "query",
        "HKCU\\Control Panel\\International",
        "/v",
        "sShortTime",
      ],
      { encoding: "utf8", timeout: REGISTRY_TIMEOUT_MS, windowsHide: true },
    );
    const format = output.match(/sShortTime\s+REG_SZ\s+(.+)/)?.[1];
    return format ? format.includes("H") : null;
  } catch {
    return null;
  }
}

function regionUses24HourTime(): boolean {
  try {
    const { hourCycle } = new Intl.DateTimeFormat(app.getSystemLocale(), {
      hour: "numeric",
    }).resolvedOptions();
    return hourCycle === "h23" || hourCycle === "h24";
  } catch {
    return false; // a region that Intl can't read
  }
}

// Only works once the app is ready
export function uses24HourTime(): boolean {
  const setting =
    process.platform === "darwin"
      ? readMacSetting()
      : process.platform === "win32"
        ? readWindowsSetting()
        : null;
  return setting ?? regionUses24HourTime();
}
