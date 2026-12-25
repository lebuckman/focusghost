import type {
  AppSettings,
  ChatMessagePayload,
  ChatResponsePayload,
  GhostMessagePayload,
  IPCChannel,
  NudgePayload,
  OpenGhostChatPayload,
  SaveGeminiKeyResult,
  SessionRecapPayload,
  SessionUpdate,
  StartSessionPayload,
  NudgeType,
} from "../shared/ipc-contract";
import type { SnoozeOption } from "../shared/nudge.config";

export {};
declare global {
  interface Window {
    electronAPI: {
      startSession: (payload: StartSessionPayload) => Promise<void>;
      endSession: () => Promise<void>;
      sendChat: (payload: ChatMessagePayload) => Promise<void>;
      dismissNudge: () => Promise<void>;
      debugNudge: (
        type: NudgeType,
        context?: NudgePayload["context"],
      ) => Promise<void>;
      updateSettings: (payload: Partial<AppSettings>) => Promise<void>;
      onSessionUpdate: (cb: (data: SessionUpdate) => void) => void;
      onNudge: (cb: (data: NudgePayload) => void) => void;
      onOpenGhostChat: (cb: (data: OpenGhostChatPayload) => void) => void;
      onGhostMessage: (cb: (data: GhostMessagePayload) => void) => void;
      onChatResponse: (cb: (data: ChatResponsePayload) => void) => void;
      onSessionRecap: (cb: (data: SessionRecapPayload) => void) => void;
      onNudgeDismissed: (cb: () => void) => void;
      removeAllListeners: (channel: IPCChannel) => void;
      closeWindow: () => void;
      minimizeWindow: () => void;
      collapseWindow: () => void;
      expandWindow: () => void;
      getSettings: () => Promise<AppSettings | undefined>;
      requestGhostChat: (reason?: string) => Promise<void>;
      snoozeNudge: (option: SnoozeOption) => Promise<void>;
      exemptApp: () => Promise<void>;
      setToastHover: (hovering: boolean) => void;
      setCollapsedHover: (hovering: boolean) => void;
      setCollapsedDrag: (dragging: boolean) => void;
      blockApp: (appName: string, until: number) => Promise<void>;
      classifyCorrection: (payload: unknown) => Promise<void>;
      setWindowDim: (dimmed: boolean) => Promise<void>;
      hasSavedGeminiKey: () => Promise<boolean>;
      saveGeminiKey: (key: string) => Promise<SaveGeminiKeyResult>;
      removeGeminiKey: () => Promise<void>;
      platform: string;
      uses24HourTime: boolean; // the system setting, main window only
      hidesDevTools: boolean; // HIDE_DEV_TOOLS=1, main window only
    };
  }
}
