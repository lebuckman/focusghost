import type Store from "electron-store";
import type { BrowserWindow } from "electron";
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type AppStore,
} from "../../shared/ipc-contract";

// The timing sliders can't go below 1 minute, so a shorter saved time is a demo
// default from an older version.
const MIN_THRESHOLD_SEC = 60;

export function loadSettings(store: Store<AppStore>): AppSettings {
  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(store.get("settings") as Partial<AppSettings> | undefined),
  };
  for (const key of ["driftThreshold", "inactivityThreshold"] as const) {
    if (settings[key] < MIN_THRESHOLD_SEC) settings[key] = DEFAULT_SETTINGS[key];
  }
  return settings;
}

export function applySettingsUpdate(
  currentSettings: AppSettings,
  store: Store<AppStore>,
  payload: Partial<AppSettings>,
  mainWindow: BrowserWindow | null,
): AppSettings {
  const nextSettings = { ...currentSettings, ...payload };
  store.set("settings", nextSettings);

  if (mainWindow && "alwaysOnTop" in payload) {
    mainWindow.setAlwaysOnTop(nextSettings.alwaysOnTop);
  }

  return nextSettings;
}

export function getSettingsSnapshot(settings: AppSettings): AppSettings {
  return { ...settings };
}
