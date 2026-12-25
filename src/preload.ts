import { contextBridge, ipcRenderer } from "electron";
import { IPC } from "./shared/ipc-contract";
import type {
  AppSettings,
  ChatMessagePayload,
  ChatResponsePayload,
  GhostMessagePayload,
  IPCChannel,
  NudgePayload,
  OpenGhostChatPayload,
  SessionRecapPayload,
  SessionUpdate,
  StartSessionPayload,
  NudgeType,
} from "./shared/ipc-contract";
import type { SnoozeOption } from "./shared/nudge.config";
import { CLOCK_24_HOUR_ARG, HIDE_DEV_TOOLS_ARG } from "./shared/launchArgs";
import {
  isAppSettings,
  isChatResponsePayload,
  isGhostMessagePayload,
  isNudgePayload,
  isSaveGeminiKeyResult,
  isSessionRecapPayload,
  isSessionUpdate,
} from "./shared/ipc-validators";

const warnInvalidPayload = (channel: string) => {
  console.warn(`[electronAPI] Ignored invalid ${channel} payload`);
};

const onValidatedPayload =
  <T>(
    channel: string,
    guard: (value: unknown) => value is T,
    callback: (data: T) => void,
  ) =>
  (_event: unknown, data: unknown) => {
    if (!guard(data)) {
      warnInvalidPayload(channel);
      return;
    }

    callback(data);
  };

contextBridge.exposeInMainWorld("electronAPI", {
  startSession: (payload: StartSessionPayload) =>
    ipcRenderer.invoke(IPC.START_SESSION, payload),
  endSession: () => ipcRenderer.invoke(IPC.END_SESSION),
  sendChat: (payload: ChatMessagePayload) =>
    ipcRenderer.invoke(IPC.CHAT_MESSAGE, payload),
  dismissNudge: () => ipcRenderer.invoke(IPC.DISMISS_NUDGE),
  updateSettings: (payload: Partial<AppSettings>) =>
    ipcRenderer.invoke(IPC.UPDATE_SETTINGS, payload),
  onSessionUpdate: (cb: (data: SessionUpdate) => void) =>
    ipcRenderer.on(
      IPC.SESSION_UPDATE,
      onValidatedPayload(IPC.SESSION_UPDATE, isSessionUpdate, cb),
    ),
  onNudge: (cb: (data: NudgePayload) => void) =>
    ipcRenderer.on(
      IPC.TRIGGER_NUDGE,
      onValidatedPayload(IPC.TRIGGER_NUDGE, isNudgePayload, cb),
    ),
  onOpenGhostChat: (cb: (data: OpenGhostChatPayload) => void) =>
    ipcRenderer.on(IPC.OPEN_GHOST_CHAT, (_e, data) =>
      cb(data as OpenGhostChatPayload),
    ),
  onGhostMessage: (cb: (data: GhostMessagePayload) => void) =>
    ipcRenderer.on(
      IPC.GHOST_MESSAGE,
      onValidatedPayload(IPC.GHOST_MESSAGE, isGhostMessagePayload, cb),
    ),
  onChatResponse: (cb: (data: ChatResponsePayload) => void) =>
    ipcRenderer.on(
      IPC.CHAT_RESPONSE,
      onValidatedPayload(IPC.CHAT_RESPONSE, isChatResponsePayload, cb),
    ),
  onSessionRecap: (cb: (data: SessionRecapPayload) => void) =>
    ipcRenderer.on(
      IPC.SESSION_RECAP,
      onValidatedPayload(IPC.SESSION_RECAP, isSessionRecapPayload, cb),
    ),
  onNudgeDismissed: (cb: () => void) =>
    ipcRenderer.on(IPC.NUDGE_DISMISSED, () => cb()),
  debugNudge: (type: NudgeType, context?: NudgePayload["context"]) =>
    ipcRenderer.invoke(IPC.DEBUG_NUDGE, type, context),
  removeAllListeners: (channel: IPCChannel) =>
    ipcRenderer.removeAllListeners(channel),
  closeWindow: () => ipcRenderer.send(IPC.WINDOW_CLOSE),
  minimizeWindow: () => ipcRenderer.send(IPC.WINDOW_MINIMIZE),
  collapseWindow: () => ipcRenderer.send(IPC.WINDOW_COLLAPSE),
  expandWindow: () => ipcRenderer.send(IPC.WINDOW_EXPAND),
  getSettings: () =>
    ipcRenderer.invoke(IPC.GET_SETTINGS).then((settings) => {
      if (!isAppSettings(settings)) {
        warnInvalidPayload(IPC.GET_SETTINGS);
        return undefined;
      }

      return settings;
    }),
  requestGhostChat: (reason?: string) =>
    ipcRenderer.invoke(IPC.REQUEST_GHOST_CHAT, reason),
  snoozeNudge: (option: SnoozeOption) =>
    ipcRenderer.invoke(IPC.SNOOZE_NUDGE, option),
  exemptApp: () => ipcRenderer.invoke(IPC.EXEMPT_APP),
  setToastHover: (hovering: boolean) =>
    ipcRenderer.send(IPC.TOAST_HOVER, hovering),
  setCollapsedHover: (hovering: boolean) =>
    ipcRenderer.send(IPC.COLLAPSED_HOVER, hovering),
  setCollapsedDrag: (dragging: boolean) =>
    ipcRenderer.send(IPC.COLLAPSED_DRAG, dragging),
  blockApp: (appName: string, until: number) =>
    ipcRenderer.invoke(IPC.BLOCK_APP, appName, until),
  classifyCorrection: (payload: unknown) =>
    ipcRenderer.invoke(IPC.CLASSIFY_CORRECTION, payload),
  setWindowDim: (dimmed: boolean) =>
    ipcRenderer.invoke(IPC.SET_WINDOW_DIM, dimmed),
  hasSavedGeminiKey: () =>
    ipcRenderer
      .invoke(IPC.GET_GEMINI_KEY_SAVED)
      .then((saved: unknown) => saved === true),
  saveGeminiKey: (key: string) =>
    ipcRenderer.invoke(IPC.SAVE_GEMINI_KEY, key).then((result: unknown) => {
      if (isSaveGeminiKeyResult(result)) return result;
      warnInvalidPayload(IPC.SAVE_GEMINI_KEY);
      return "unreachable";
    }),
  removeGeminiKey: () => ipcRenderer.invoke(IPC.REMOVE_GEMINI_KEY),
  platform: process.platform,
  uses24HourTime: process.argv.includes(CLOCK_24_HOUR_ARG),
  hidesDevTools: process.argv.includes(HIDE_DEV_TOOLS_ARG),
});
