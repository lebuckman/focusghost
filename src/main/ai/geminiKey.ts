import { app, safeStorage } from "electron";
import type Store from "electron-store";
import type { AppStore } from "../../shared/ipc-contract";

// The user's own Gemini key. It's saved encrypted, and only the main process
// ever has it in plain text. On macOS, the first use of safeStorage can show a
// keychain prompt, so only use it when a key is saved or being saved.

let savedKey: string | null = null; // decrypted
let hasLoaded = false;

export function hasSavedGeminiKey(store: Store<AppStore>): boolean {
  return Boolean(store.get("geminiKey"));
}

// Once per launch. The keychain prompt blocks the main process while it's open,
// so this can't wait until a session is running. If it's denied, the saved key
// stays for the next launch.
export function loadSavedGeminiKey(store: Store<AppStore>): void {
  if (hasLoaded) return;
  hasLoaded = true;
  const encrypted = store.get("geminiKey");
  if (!encrypted) return;
  try {
    savedKey = safeStorage.decryptString(Buffer.from(encrypted, "base64"));
  } catch {
    console.warn("[GeminiKey] The saved key couldn't be read");
  }
}

// False when it can't be encrypted. It's never saved in plain text.
export function storeGeminiKey(store: Store<AppStore>, key: string): boolean {
  try {
    if (!safeStorage.isEncryptionAvailable()) return false;
    const encrypted = safeStorage.encryptString(key).toString("base64");
    store.set("geminiKey", encrypted);
  } catch {
    console.warn("[GeminiKey] The key couldn't be saved");
    return false;
  }
  savedKey = key;
  return true;
}

export function removeGeminiKey(store: Store<AppStore>): void {
  store.delete("geminiKey");
  savedKey = null;
}

// The saved key wins over .env. Packaged builds only use the saved one, so
// removing it always goes back to the built-in text.
export function getGeminiKey(): string | null {
  if (savedKey) return savedKey;
  if (app.isPackaged) return null;
  return process.env.GEMINI_API_KEY?.trim() || null;
}
