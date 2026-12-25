import React, { useCallback, useEffect, useRef, useState } from "react";
import TaskDeclaration from "./screens/TaskDeclaration";
import ActiveSession from "./screens/ActiveSession";
import GhostChat from "./screens/GhostChat";
import SessionRecap from "./screens/SessionRecap";
import Settings from "./screens/Settings";
import TitleBar from "./components/TitleBar";
import NudgePopup from "./components/NudgePopup";
import NudgeView from "./screens/NudgeView";
import NudgePreview from "./nudges/NudgePreview";
import type {
  SessionRecapPayload,
  NudgePayload,
  SessionUpdate,
  OpenGhostChatPayload,
  AppSettings,
} from "../shared/ipc-contract";
import { IPC, DEFAULT_SETTINGS } from "../shared/ipc-contract";
import {
  isAppSettings,
  isNudgePayload,
  isSessionRecapPayload,
  isSessionUpdate,
} from "../shared/ipc-validators";
import { ACCENT } from "./theme";

const isOpenGhostChatPayload = (
  value: unknown,
): value is OpenGhostChatPayload => {
  if (typeof value !== "object" || value === null) return false;

  const payload = value as Record<string, unknown>;
  return (
    typeof payload.trigger === "string" &&
    (payload.prefillMessage === undefined ||
      typeof payload.prefillMessage === "string")
  );
};

// The payload has no id, but two sessions never log their first app at the same
// time
const isSameSession = (a: SessionRecapPayload, b: SessionRecapPayload) =>
  a.task === b.task &&
  a.switchLog.length === b.switchLog.length &&
  a.switchLog[0]?.timestamp === b.switchLog[0]?.timestamp;

const isNudgeView =
  new URLSearchParams(window.location.search).get("view") === "nudge";

const showsDevTools =
  import.meta.env.DEV && !window.electronAPI.hidesDevTools;

type Screen = "declare" | "session" | "chat" | "recap" | "settings";

export default function App() {
  const [screen, setScreen] = useState<Screen>("declare");
  const [prevScreen, setPrevScreen] = useState<Screen>("declare");
  const [recap, setRecap] = useState<SessionRecapPayload | null>(null);
  // Each update only has the icons of recent apps, and the trail needs the first
  // ones, so keep them all
  const [appIcons, setAppIcons] = useState<Record<string, string>>({});
  const [activeTask, setActiveTask] = useState("");
  const [activeMins, setActiveMins] = useState(30);
  const [nudge, setNudge] = useState<NudgePayload | null>(null);
  const [chatTrigger, setChatTrigger] = useState<string | undefined>(undefined);
  const [chatPrefill, setChatPrefill] = useState<string | undefined>(undefined);
  const [settings, setSettings] = useState<AppSettings>({
    ...DEFAULT_SETTINGS,
  });
  const [previewOpen, setPreviewOpen] = useState(false); // dev only
  const dimTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoDimRef = useRef(settings.autoDim);

  const clearDimTimer = () => {
    if (dimTimer.current) {
      clearTimeout(dimTimer.current);
      dimTimer.current = null;
    }
  };
  const startDimTimer = () => {
    clearDimTimer();
    dimTimer.current = setTimeout(() => {
      if (autoDimRef.current) window.electronAPI.setWindowDim(true);
    }, 5000);
  };
  const [sessionUpdate, setSessionUpdate] = useState<SessionUpdate>({
    currentApp: "",
    currentAppProcess: "",
    currentAppBundle: "",
    currentAppTitle: "",
    category: "unknown",
    switchCount: 0,
    elapsedSec: 0,
    remainingSec: 0,
    focusSec: 0,
    driftSec: 0,
    ghostState: "calm",
    recentSwitches: [],
  });

  // Keep ref in sync so event-handler closures always see the current value
  useEffect(() => {
    autoDimRef.current = settings.autoDim;
  }, [settings.autoDim]);

  // ── Auto-dim: make window see-through after 5s of no interaction ─────────────
  useEffect(() => {
    if (isNudgeView) return;

    const restore = () => {
      if (autoDimRef.current) window.electronAPI.setWindowDim(false);
      startDimTimer();
    };

    startDimTimer();
    window.addEventListener("mousemove", restore);
    window.addEventListener("mousedown", restore);
    window.addEventListener("keydown", restore);
    document.addEventListener("mouseenter", restore); // fires on cursor entering the window boundary
    return () => {
      clearDimTimer();
      window.removeEventListener("mousemove", restore);
      window.removeEventListener("mousedown", restore);
      window.removeEventListener("keydown", restore);
      document.removeEventListener("mouseenter", restore);
    };
  }, []);

  // When autoDim is toggled off, immediately restore the window
  useEffect(() => {
    if (isNudgeView || settings.autoDim) return;
    window.electronAPI.setWindowDim(false);
  }, [settings.autoDim]);

  // Force restore on nudge or recap; restart dim timer after
  useEffect(() => {
    if (!nudge && screen !== "recap") return;
    window.electronAPI.setWindowDim(false);
    startDimTimer();
    return () => {
      clearDimTimer();
    };
  }, [nudge, screen]);

  // ── Load persisted settings on mount ─────────────────────────────────────────
  useEffect(() => {
    if (isNudgeView) return;
    window.electronAPI.getSettings().then((s) => {
      if (!isAppSettings(s)) {
        console.warn("[electronAPI] Ignored invalid GET_SETTINGS payload");
        return;
      }

      setSettings((prev) => ({ ...prev, ...s }));
    });
  }, []);

  // ── IPC listeners ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isNudgeView) return;
    window.electronAPI.onNudge((d) => {
      if (!isNudgePayload(d)) {
        console.warn("[electronAPI] Ignored invalid TRIGGER_NUDGE payload");
        return;
      }

      setNudge(d);
    });
    window.electronAPI.onNudgeDismissed(() => setNudge(null));
    window.electronAPI.onOpenGhostChat((d) => {
      if (!isOpenGhostChatPayload(d)) {
        console.warn("[electronAPI] Ignored invalid OPEN_GHOST_CHAT payload");
        return;
      }

      const payload = d;
      setChatTrigger(payload?.trigger);
      setChatPrefill(payload?.prefillMessage);
      setScreen("chat");
    });
    window.electronAPI.onSessionUpdate((d) => {
      if (!isSessionUpdate(d)) {
        console.warn("[electronAPI] Ignored invalid SESSION_UPDATE payload");
        return;
      }

      setSessionUpdate(d);
      setAppIcons((known) => ({ ...known, ...d.appIcons }));
    });
    window.electronAPI.onSessionRecap((d) => {
      if (!isSessionRecapPayload(d)) {
        console.warn("[electronAPI] Ignored invalid SESSION_RECAP payload");
        return;
      }

      // Each recap arrives twice: first without an insight, then with it. The
      // second one can come after the user has moved on, so it never opens
      // anything.
      if (d.insight === "") {
        setRecap(d);
        setScreen("recap");
        return;
      }
      setRecap((open) => (open && isSameSession(open, d) ? d : open));
    });
    return () => {
      window.electronAPI.removeAllListeners(IPC.TRIGGER_NUDGE);
      window.electronAPI.removeAllListeners(IPC.NUDGE_DISMISSED);
      window.electronAPI.removeAllListeners(IPC.OPEN_GHOST_CHAT);
      window.electronAPI.removeAllListeners(IPC.SESSION_UPDATE);
      window.electronAPI.removeAllListeners(IPC.SESSION_RECAP);
    };
  }, []);

  // ── Auto-collapse: collapse after 30s of no user interaction with the app ────
  const autoCollapseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!settings.autoCollapse || screen !== "session") return;

    const resetTimer = () => {
      if (autoCollapseTimer.current) clearTimeout(autoCollapseTimer.current);
      autoCollapseTimer.current = setTimeout(
        () => window.electronAPI.collapseWindow(),
        30_000,
      );
    };

    resetTimer();
    window.addEventListener("mousemove", resetTimer);
    window.addEventListener("mousedown", resetTimer);
    window.addEventListener("keydown", resetTimer);
    // Start over when the window comes back from being collapsed
    document.addEventListener("visibilitychange", resetTimer);
    return () => {
      if (autoCollapseTimer.current) clearTimeout(autoCollapseTimer.current);
      window.removeEventListener("mousemove", resetTimer);
      window.removeEventListener("mousedown", resetTimer);
      window.removeEventListener("keydown", resetTimer);
      document.removeEventListener("visibilitychange", resetTimer);
    };
  }, [settings.autoCollapse, screen]);

  // ── Navigation helpers ────────────────────────────────────────────────────────
  const dismissNudge = () => {
    window.electronAPI.dismissNudge();
    setNudge(null);
  };

  const openChat = () => {
    setChatTrigger(undefined);
    setScreen("chat");
  };

  const leaveChat = () => {
    setChatTrigger(undefined);
    setChatPrefill(undefined);
    setScreen("session");
  };

  // From chat too, so expanding again opens the session
  const collapse = () => {
    leaveChat();
    window.electronAPI.collapseWindow();
  };

  // Opens settings, or goes back to the screen it was opened from
  const toggleSettings = () => {
    if (screen === "settings") {
      setScreen(prevScreen);
    } else {
      setPrevScreen(screen);
      setScreen("settings");
    }
  };

  const handleSettingsChange = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    window.electronAPI.updateSettings(patch);
  }, []);

  const markHintSeen = useCallback(
    () => handleSettingsChange({ ghostHintSeen: true }),
    [handleSettingsChange],
  );
  // However chat was opened, the user has found it
  useEffect(() => {
    if (screen === "chat" && !settings.ghostHintSeen) markHintSeen();
  }, [screen, settings.ghostHintSeen, markHintSeen]);

  const remainingSec = Math.max(0, activeMins * 60 - sessionUpdate.elapsedSec);

  // Settings keeps the title bar of the screen it was opened from, so the
  // buttons don't move
  const shownUnder = screen === "settings" ? prevScreen : screen;

  if (isNudgeView) return <NudgeView />;

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        overflow: "hidden",
        background: "#111111",
        fontFamily: "'Inter', sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <TitleBar
        pinned={settings.alwaysOnTop}
        onPinnedChange={(alwaysOnTop) => handleSettingsChange({ alwaysOnTop })}
        onCollapse={
          shownUnder === "session" || shownUnder === "chat"
            ? collapse
            : undefined
        }
        settingsOpen={screen === "settings"}
        onToggleSettings={toggleSettings}
      />
      <div
        style={{
          flex: 1,
          minHeight: 0,
          position: "relative",
          background: "#111111",
          overflow: "hidden",
        }}
      >
        {screen === "declare" && (
          <TaskDeclaration
            onStart={(task, durationMin) => {
              setActiveTask(task);
              setActiveMins(durationMin);
              setSessionUpdate({
                currentApp: "",
                currentAppProcess: "",
                currentAppBundle: "",
                currentAppTitle: "",
                category: "unknown",
                switchCount: 0,
                elapsedSec: 0,
                remainingSec: 0,
                focusSec: 0,
                driftSec: 0,
                ghostState: "calm",
                recentSwitches: [],
              });
              setScreen("session");
            }}
          />
        )}
        {screen === "session" && (
          <ActiveSession
            task={activeTask}
            durationMin={activeMins}
            sessionUpdate={sessionUpdate}
            onOpenChat={openChat}
            hintSeen={settings.ghostHintSeen}
            onHintSeen={markHintSeen}
          />
        )}
        {screen === "chat" && (
          <GhostChat
            task={activeTask}
            trigger={chatTrigger}
            prefillMessage={chatPrefill}
            ghostState={sessionUpdate.ghostState}
            onBack={leaveChat}
          />
        )}
        {screen === "recap" && recap && (
          <SessionRecap
            recap={recap}
            appIcons={appIcons}
            onNewSession={() => {
              setRecap(null);
              setScreen("declare");
            }}
          />
        )}
        {screen === "settings" && (
          <Settings
            settings={settings}
            onChange={handleSettingsChange}
          />
        )}

        {nudge && (
          <NudgePopup
            nudge={nudge}
            task={activeTask}
            investedSec={sessionUpdate.elapsedSec}
            remainingSec={remainingSec}
            onDismiss={dismissNudge}
            onStuck={() => {
              dismissNudge();
              openChat();
            }}
            onEndSession={() => {
              dismissNudge();
              window.electronAPI.endSession();
            }}
            accent={ACCENT}
          />
        )}

        {showsDevTools && !previewOpen && (
          <button
            onClick={() => setPreviewOpen(true)}
            style={{
              position: "absolute",
              right: 6,
              bottom: 6,
              zIndex: 9,
              padding: "3px 7px",
              fontSize: 9,
              fontFamily: "inherit",
              color: "#737373",
              background: "#1a1a1a",
              border: "0.5px solid rgba(255,255,255,0.08)",
              borderRadius: 5,
              cursor: "pointer",
            }}
          >
            nudges
          </button>
        )}
        {import.meta.env.DEV && previewOpen && (
          <NudgePreview onClose={() => setPreviewOpen(false)} />
        )}
      </div>
    </div>
  );
}
