import type Store from "electron-store";
import type {
  AppStore,
  ChatEntry,
  DriftType,
  SaveGeminiKeyResult,
  SessionRecapPayload,
} from "../../shared/ipc-contract";
import { storeGeminiKey } from "./geminiKey";
import {
  checkGeminiKey,
  geminiGenerateChat,
  geminiGenerateInsight,
  geminiGenerateNudge,
  type SessionStateForAI,
} from "./geminiService";
import {
  BACKBOARD_ENABLED,
  getBackboardContext,
  initializeBackboard,
  saveDriftMemory,
  saveSessionMemory,
  type DriftEvent,
} from "./backboardService";

const DEFAULT_DEVICE_ID = "local-device";
const FALLBACK_BACKBOARD_CONTEXT = "No long-term memory available yet.";
// The recap shows loading lines meanwhile. Backboard itself allows 30s.
const INSIGHT_LOOKUP_MS = 4000;

export async function initializeAIOrchestrator(): Promise<void> {
  if (!BACKBOARD_ENABLED) return;
  try {
    await initializeBackboard(process.env.BACKBOARD_API_KEY?.trim() ?? "");
  } catch (error) {
    console.error("[AIOrchestrator] Backboard initialization failed:", error);
  }
}

// Checks with Gemini first, so a wrong key never reaches the keychain
export async function saveGeminiKey(
  store: Store<AppStore>,
  input: string,
): Promise<SaveGeminiKeyResult> {
  const key = input.trim();
  const result = await checkGeminiKey(key);
  if (result !== "valid") return result;
  return storeGeminiKey(store, key) ? "saved" : "unavailable";
}

// Null while Backboard is off
async function getSafeBackboardContext(
  session: SessionStateForAI,
): Promise<string | null> {
  if (!BACKBOARD_ENABLED) return null;
  try {
    const context = await getBackboardContext(DEFAULT_DEVICE_ID, session.task);
    return context?.trim() ? context : FALLBACK_BACKBOARD_CONTEXT;
  } catch (error) {
    console.error("[AIOrchestrator] Failed to fetch Backboard context:", error);
    return FALLBACK_BACKBOARD_CONTEXT;
  }
}

export async function generateNudgeMessage(
  session: SessionStateForAI,
  driftType: DriftType,
): Promise<string> {
  const backboardContext = await getSafeBackboardContext(session);
  return geminiGenerateNudge(session, driftType, backboardContext);
}

export async function generateChatResponse(
  session: SessionStateForAI,
  userMessage: string,
  history: ChatEntry[],
  deviceId: string,
): Promise<string> {
  const backboardContext = await getSafeBackboardContext(session);
  return geminiGenerateChat(session, userMessage, history, backboardContext, deviceId);
}

export async function generateInsight(
  session: SessionStateForAI,
): Promise<string> {
  // Too slow is the same as failed: write the insight without long-term memory
  const backboardContext = await Promise.race([
    getSafeBackboardContext(session),
    new Promise<string>((resolve) =>
      setTimeout(() => resolve(FALLBACK_BACKBOARD_CONTEXT), INSIGHT_LOOKUP_MS),
    ),
  ]);
  return geminiGenerateInsight(session, backboardContext);
}

export async function recordSessionMemory(
  recap: SessionRecapPayload,
  chatHistory?: ChatEntry[],
): Promise<void> {
  if (!BACKBOARD_ENABLED) return;
  try {
    const chatMemories = chatHistory?.map(
      (entry) => `${entry.role === 'user' ? 'User' : 'Ghost'} said: "${entry.content}"`
    );
    await saveSessionMemory(DEFAULT_DEVICE_ID, recap, chatMemories);
  } catch (error) {
    console.error("[AIOrchestrator] Error recording session memory:", error);
  }
}

export async function recordDriftMemory(driftEvent: DriftEvent): Promise<void> {
  if (!BACKBOARD_ENABLED) return;
  try {
    await saveDriftMemory(DEFAULT_DEVICE_ID, driftEvent);
  } catch (error) {
    console.error("[AIOrchestrator] Error recording drift memory:", error);
  }
}
