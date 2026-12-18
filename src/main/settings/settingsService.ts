import type Store from "electron-store";
import type { BrowserWindow } from "electron";
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type AppStore,
} from "../../shared/ipc-contract";

// What may be on disk: older versions also saved an "amber" accent.
type SavedSettings = Partial<Omit<AppSettings, "accentColor">> & {
  accentColor?: AppSettings["accentColor"] | "amber";
};

export function loadSettings(store: Store<AppStore>): AppSettings {
  const saved = store.get("settings") as SavedSettings | undefined;
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    // isAppSettings rejects the whole object over one unknown value, so a
    // leftover "amber" would hide every saved setting.
    accentColor:
      saved?.accentColor === "amber"
        ? "teal"
        : (saved?.accentColor ?? DEFAULT_SETTINGS.accentColor),
  };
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
