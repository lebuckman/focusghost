import "./main/env";

import { randomUUID } from "crypto";
import {
  app,
  BrowserWindow,
  ipcMain,
  powerMonitor,
  Menu,
  shell,
} from "electron";
// get-windows needs this too. In a packaged app, Electron only finds its unpacked
// helper once child_process has been loaded with require(), as this import is.
import { spawn } from "child_process";
import { extractTabTitle } from "./main/get-browser-tab";
import {
  classifyActivity,
  isBrowserApp,
  extractSiteName,
  extractTitleKeywords,
  DISTRACTION_SITE_KEYWORDS,
} from "./main/classification/activityClassifier";
import type {
  ActivityCategory,
  SessionCorrection,
} from "./shared/classificationTypes";
import {
  showInterruptNudge,
  closeNudgeWindow,
  isNudgeWindowSender,
} from "./main/nudge-window";
import {
  showToastWindow,
  closeToastWindow,
  isToastWindowSender,
  setToastHover,
  keepToastFocus,
} from "./main/toast-window";
import {
  showBlockingWindow,
  closeBlockingWindow,
  dismissBlockingWindow,
  isBlockingWindowSender,
  keepBlockingFocus,
} from "./main/blocking-window";
import {
  showIdleWindow,
  closeIdleWindow,
  fadeOutIdleWindow,
  isIdleWindowOpen,
  isIdleWindowSender,
} from "./main/idle-window";
import {
  showCollapsedWindow,
  closeCollapsedWindow,
  isCollapsed,
  isCollapsedWindowSender,
  getCollapsedCenter,
  sendToCollapsedWindow,
  setCollapsedAway,
  setCollapsedDrag,
  setCollapsedHover,
} from "./main/collapsed-window";
import { showTray, updateTray, closeTray } from "./main/tray";
import { returnFocusToPreviousApp, showWithoutFocus } from "./main/focus-return";
import { getAppIcons, loadAppIcon } from "./main/app-icons";
import { uses24HourTime } from "./main/clock-format";
import { CLOCK_24_HOUR_ARG, HIDE_DEV_TOOLS_ARG } from "./shared/launchArgs";
import path from "path";
import started from "electron-squirrel-startup";
import Store from "electron-store";
import {
  IPC,
  type StartSessionPayload,
  type SessionUpdate,
  type SessionRecapPayload,
  type SwitchEntry,
  type NudgeEntry,
  type ChatEntry,
  type AppSettings,
  type AppStore,
  type WindowCategory,
  type GhostMascotState,
  type NudgePayload,
  type NudgeType,
} from "./shared/ipc-contract";
import { isSnoozeOption } from "./shared/ipc-validators";
import { QUIET_PERIOD_MS, SNOOZE_MS } from "./shared/nudge.config";
import {
  fitOnScreen,
  registerWindowControls,
} from "./main/window/windowControls";
import {
  fadeInWindow,
  fadeOutWindow,
  setDimmed,
  whenDrawn,
} from "./main/window/windowMotion";
import {
  loadSettings,
  applySettingsUpdate,
  getSettingsSnapshot,
} from "./main/settings/settingsService";
import { buildRecap } from "./main/session/recapService";
import type { SessionState } from "./main/session/sessionTypes";
import { createTimeLedger, IDLE_SLICE } from "./main/session/timeLedger";
import { OLD_POPUP_TYPES, getNudgeTimings } from "./main/drift/driftConstants";
import { createDriftEngine, isBlocked } from "./main/drift/driftEngine";
import { createNudgeGate } from "./main/drift/nudgeGate";
import {
  initializeAIOrchestrator,
  generateChatResponse,
  generateInsight,
  generateNudgeMessage,
  recordSessionMemory,
  saveGeminiKey,
} from "./main/ai/aiOrchestrator";
import {
  hasSavedGeminiKey,
  loadSavedGeminiKey,
  removeGeminiKey,
} from "./main/ai/geminiKey";
import { speakNudge, stopNudgeSpeech } from "./main/voice/elevenLabsService";

if (started) app.quit();

// ── Persistent store ──────────────────────────────────────────────────────────

const store = new Store<AppStore>();
const deviceId =
  (store.get("deviceId") as string | undefined) ??
  (() => {
    const id = randomUUID();
    store.set("deviceId", id);
    return id;
  })();

// ── Category mapping ──────────────────────────────────────────────────────────

function mapActivityToWindow(ac: ActivityCategory): WindowCategory {
  switch (ac) {
    case "focus":
    case "supportive":
      return "focus";
    case "distraction":
    case "hard-distraction":
      return "distraction";
    case "neutral":
    case "needs-clarification":
    default:
      return "research";
  }
}

// ── Session state ─────────────────────────────────────────────────────────────

let session: SessionState | null = null;
let settings: AppSettings = loadSettings(store);
let mainWindow: BrowserWindow | null = null;
let titleSettleTimer: ReturnType<typeof setTimeout> | null = null;
let preCheckinHeight = 620;
let onCheckinClosed: (() => void) | null = null;

// Cache the activeWin function after first dynamic import to avoid re-importing each tick
let activeWinFn: (() => Promise<unknown>) | null = null;

async function getActiveWin(): Promise<unknown> {
  if (!activeWinFn) {
    const { activeWindow } = await import("get-windows");
    // Accessibility only adds browser URLs, which aren't used here. Since macOS
    // 27.3, granting it would give FocusGhost control of other apps.
    activeWinFn = () =>
      activeWindow({
        accessibilityPermission: false,
        screenRecordingPermission: true,
      });
  }
  return activeWinFn();
}

function deriveGhostState(
  category: WindowCategory,
  isOnBlocked: boolean,
): GhostMascotState {
  switch (category) {
    case "inactive":
      return "sleepy";
    case "distraction":
      return isOnBlocked ? "angry" : "concerned";
    // Gray waits for #30, which decides what counts as neutral. For now the
    // classifier calls every app it doesn't know neutral. Time that can't be
    // read counts as focus.
    case "research":
    case "focus":
    case "unknown":
      return "calm";
  }
}

function showCheckinNudge(
  win: BrowserWindow | null,
  payload: NudgePayload,
  onClosed?: () => void,
): void {
  if (!win || win.isDestroyed()) return;
  onCheckinClosed = onClosed ?? null;
  preCheckinHeight = win.getBounds().height;
  win.setSize(380, 300, true); // true = native macOS animate
  win.webContents.send(IPC.TRIGGER_NUDGE, payload);
}

function restoreMainWindow(win: BrowserWindow | null): void {
  if (!win || win.isDestroyed()) return;
  win.setSize(380, preCheckinHeight, true);
  win.webContents.send(IPC.NUDGE_DISMISSED);
}

function closeCheckinNudge(): void {
  restoreMainWindow(mainWindow);
  const onClosed = onCheckinClosed;
  onCheckinClosed = null;
  onClosed?.();
}

function sessionContext() {
  if (!session) return {};
  // Time away doesn't count
  const investedSec = Math.floor(session.ledger.totals().activeMs / 1000);
  const remainingSec = Math.max(0, session.durationMin * 60 - investedSec);
  return { task: session.task, investedSec, remainingSec };
}

const nudgeGate = createNudgeGate({
  now: () => Date.now(),
  getQuietPeriodMs: () => QUIET_PERIOD_MS[settings.nudgeSensitivity],
});

// Longer than Gemini's own 10s limit. Covers calls that never finish, because
// a nudge waiting for its text keeps other nudges from opening.
const NUDGE_TEXT_TIMEOUT_MS = 15 * 1000;

async function getOldPopupText(
  activeSession: SessionState,
  payload: NudgePayload,
): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<string>((resolve) => {
    timer = setTimeout(() => resolve(payload.message), NUDGE_TEXT_TIMEOUT_MS);
  });
  try {
    return await Promise.race([
      generateNudgeMessage(activeSession, payload.driftType),
      timeout,
    ]);
  } catch (err) {
    console.error("[Nudge] text failed, using the built-in message:", err);
    return payload.message;
  } finally {
    clearTimeout(timer);
  }
}

// The app or site the open toast is about. Snooze and exempt apply to it, even if
// the user has moved on since. Null for a debug toast.
let toastTarget: string | null = null;

// Bounces the Dock icon on macOS and flashes the taskbar icon on Windows.
let isDriftAlertOn = false;
function setDriftAlert(on: boolean): void {
  if (!on && !isDriftAlertOn) return;
  isDriftAlertOn = on;
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.flashFrame(on);
}

// The ghost hides while the overlay is open, and comes back as it fades.
function syncGhostWithIdleOverlay(): void {
  setCollapsedAway(isIdleWindowOpen());
}

function openIdleOverlay(onClosed?: () => void): () => void {
  const close = showIdleWindow(() => {
    syncGhostWithIdleOverlay(); // it may have closed without fading
    onClosed?.();
  });
  syncGhostWithIdleOverlay();
  return close;
}

function fadeOutIdleOverlay(): void {
  fadeOutIdleWindow();
  syncGhostWithIdleOverlay();
}

// Popups inside the main window wait while it's collapsed.
function canShowInMainWindow(): boolean {
  return mainWindow !== null && !isCollapsed();
}

async function fireNudge(payload: NudgePayload): Promise<boolean> {
  if (!session) return false;
  const isInterrupt = payload.tier === 2;
  if (!isInterrupt && !canShowInMainWindow()) return false;

  const ticket = nudgeGate.claim(payload.type);
  if (!ticket) return false;

  const activeSession = session;
  const isOldPopup = OLD_POPUP_TYPES.has(payload.type);
  const message = isOldPopup
    ? await getOldPopupText(activeSession, payload)
    : payload.message;

  // While the text was loading, a higher nudge may have taken over, the session
  // may have ended, or the main window may have closed or collapsed.
  if (
    !nudgeGate.isCurrent(ticket) ||
    session !== activeSession ||
    (!isInterrupt && !canShowInMainWindow())
  ) {
    nudgeGate.cancel(ticket);
    return false;
  }

  const finalPayload: NudgePayload = { ...payload, message };
  const onClosed = () => nudgeGate.markClosed(ticket);
  if (payload.type === "drifting") {
    toastTarget = payload.context?.appName ?? null;
    nudgeGate.markShown(ticket, showToastWindow(finalPayload, onClosed));
  } else if (payload.type === "blocking") {
    nudgeGate.markShown(ticket, showBlockingWindow(finalPayload, onClosed));
  } else if (payload.type === "idle") {
    nudgeGate.markShown(ticket, openIdleOverlay(onClosed));
  } else if (isInterrupt) {
    nudgeGate.markShown(ticket, showInterruptNudge(finalPayload, onClosed));
  } else {
    showCheckinNudge(mainWindow, finalPayload, onClosed);
    nudgeGate.markShown(ticket, closeCheckinNudge);
  }

  activeSession.nudgeLog.push({
    message: finalPayload.message,
    driftType: payload.driftType,
    timestamp: Date.now(),
  });

  console.debug("[Nudge] fired", {
    type: finalPayload.type,
    driftType: finalPayload.driftType,
    messageLen: finalPayload.message?.length ?? 0,
  });

  if (!isOldPopup) return true;

  // Audible ping to alert the user that a nudge arrived. Keep this
  // host-level so we don't duplicate pings from other places.
  try {
    shell.beep();
  } catch (e) {
    console.debug("[Voice] shell.beep failed", e);
  }

  // On macOS some systems won't make an audible beep; attempt a stronger
  // fallback by playing a short system sound if available.
  if (process.platform === "darwin") {
    try {
      // common system sounds: /System/Library/Sounds/Glass.aiff
      const soundPath = "/System/Library/Sounds/Glass.aiff";
      // spawn afplay asynchronously; don't await
      spawn("afplay", [soundPath]);
    } catch (e) {
      console.debug("[Voice] macOS afplay fallback failed", e);
    }
  }

  // Fire off TTS according to the user's settings. This returns immediately.
  void speakNudge(finalPayload.message, settings);
  return true;
}

// Off since #53, so nothing calls it. #52 decides whether it comes back. The
// poll loop called it for "needs-clarification" pages that aren't exempt.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function checkClarification(
  appName: string,
  bundleId: string,
  tabTitle: string,
) {
  if (!session) return;
  const clarifyKey = `${appName}:${tabTitle}`;
  if (session.pendingClarifications.has(clarifyKey)) return;
  const activeSession = session;

  const siteName = extractSiteName(tabTitle);
  const titleKeywords = extractTitleKeywords(tabTitle, siteName);
  const displayLabel = siteName
    ? tabTitle.replace(/\s*[-|]\s*\w[\w\s]*$/i, "").trim() || tabTitle
    : tabTitle;

  const fired = await fireNudge({
    type: "clarify",
    tier: 1,
    message: `looks like it could be related — count it as focus time?`,
    driftType: "frequency",
    context: {
      appName: displayLabel.slice(0, 45),
      clarificationPayload: {
        isBrowser: isBrowserApp(appName, bundleId),
        appName,
        siteName,
        titleKeywords,
      },
      ...sessionContext(),
    },
  });
  if (fired) activeSession.pendingClarifications.add(clarifyKey);
}

// Swaps the main window for the floating ghost. The main window stays until the
// ghost has loaded, then they crossfade.
function collapseMainWindow(): void {
  const win = mainWindow;
  if (!session || !win || win.isDestroyed() || isCollapsed()) return;
  // The popup is inside the main window, so it would be hidden too
  if (win.isMinimized() || onCheckinClosed) return;
  // Hiding a full-screen window on macOS leaves its empty screen behind
  if (win.isFullScreen()) {
    win.once("leave-full-screen", collapseMainWindow);
    win.setFullScreen(false);
    return;
  }
  // The dot gets it too, so both start out the same
  const update = buildUnreadUpdate(session);
  updateTray(update);
  showCollapsedWindow({
    update,
    alwaysShowTimer: settings.alwaysShowTimer,
    near: win.getBounds(),
    away: isIdleWindowOpen(),
    onFailed: () => expandMainWindow(),
    onShown: () => {
      if (win.isDestroyed()) return;
      fadeOutWindow(win, {
        toward: getCollapsedCenter() ?? undefined,
        onHidden: (wasFocused) => {
          // Otherwise FocusGhost stays the active app with no window to use.
          // On macOS, the ghost blinks for a frame or two while this happens.
          if (wasFocused) returnFocusToPreviousApp();
        },
      });
    },
  });
}

// Brings the main window back where the ghost was, without taking focus.
function expandMainWindow(): void {
  const center = getCollapsedCenter();
  if (!center) return;
  let after: Promise<void> | undefined;
  if (mainWindow && !mainWindow.isDestroyed()) {
    // Still visible if it was fading out, so it stays where it is
    const wasHidden = !mainWindow.isVisible();
    if (wasHidden) {
      mainWindow.setBounds(fitOnScreen(center, mainWindow.getBounds()));
      after = whenDrawn(mainWindow);
    }
    fadeInWindow(mainWindow, { from: center, after });
    if (wasHidden) showWithoutFocus(mainWindow);
  }
  closeCollapsedWindow(after); // both fade together
}

// Brings the main window forward. It may be collapsed, minimized or behind
// other apps.
function showMainWindow(): void {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  expandMainWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  app.focus({ steal: true });
}

// ── Drift detection ───────────────────────────────────────────────────────────

const driftEngine = createDriftEngine({
  getSession: () => session,
  fireNudge,
  sessionContext,
  getSystemIdleTime: () => powerMonitor.getSystemIdleTime(),
  getTimings: () => getNudgeTimings(settings),
  setDriftAlert,
});

const {
  checkFrequencyDrift,
  checkDistractionDrift,
  checkInactivity,
} = driftEngine;

// ── Poll loop ─────────────────────────────────────────────────────────────────

// Counts the time since the last tick toward what was on screen then, or
// toward idle while paused.
function creditTime(activeSession: SessionState, now: number): void {
  activeSession.ledger.credit(
    now,
    activeSession.pausedAt === null ? activeSession.slice : IDLE_SLICE,
  );
}

// Ticks are a second apart, give or take a few ms. Without this, a timer would
// sometimes repeat a second and then skip one.
const TICK_JITTER_MS = 250;

// Every timer rounds the same way, so they change together.
function toShownSec(ms: number): number {
  return Math.floor((ms + TICK_JITTER_MS) / 1000);
}

// Refreshes the totals the main window and the AI read. Returns the time that
// counts toward the session, which leaves out time away.
function refreshTotals(activeSession: SessionState): number {
  const { focusMs, driftMs, idleMs, activeMs } =
    activeSession.ledger.totals();
  activeSession.focusSec = toShownSec(focusMs);
  activeSession.driftSec = toShownSec(driftMs);
  activeSession.idleSec = toShownSec(idleMs);
  return activeMs;
}

// Pauses the session from the last input, so the minutes before the idle
// time was reached count as idle too.
function pauseSession(activeSession: SessionState, from: number): void {
  if (activeSession.pausedAt !== null) return;
  activeSession.pausedAt = from;
  activeSession.ledger.markIdleFrom(from);
  // Drifting stops while away
  activeSession.distractionStartTime = null;
  activeSession.driftingSince = null;
  setDriftAlert(false);
}

function resumeSession(activeSession: SessionState): void {
  if (activeSession.pausedAt === null) return;
  creditTime(activeSession, Date.now()); // the time away so far is idle
  activeSession.pausedAt = null;
  fadeOutIdleOverlay();
  // Each drifting clock starts over, so coming back to a drifting site
  // doesn't bring its toast right away
  activeSession.distractionStartTime = null;
  activeSession.driftingSince = null;
  // Say "welcome back" now, not on the next tick
  refreshTotals(activeSession);
  sendSessionUpdate(buildUnreadUpdate(activeSession));
}

// System idle time just after real input
const REAL_INPUT_MAX_IDLE_SEC = 1;

// Between the suspend event and the actual sleep, a tick can still run, and
// the user may have just pressed a key. Don't resume then. Limited in time,
// because a sleep that's called off may never send "resume".
const GOING_TO_SLEEP_MS = 10 * 1000;
function isGoingToSleep(activeSession: SessionState, now: number): boolean {
  return (
    activeSession.suspendedAt !== null &&
    now - activeSession.suspendedAt < GOING_TO_SLEEP_MS
  );
}

// Pauses after the idle time without input, and resumes on the first input,
// which is when the system idle time drops.
function updatePause(activeSession: SessionState, now: number): void {
  const idleSec = powerMonitor.getSystemIdleTime();
  const lastIdleSec = activeSession.lastIdleSec;
  activeSession.lastIdleSec = idleSec;
  if (activeSession.pausedAt === null) {
    if (idleSec >= getNudgeTimings(settings).idleSec)
      pauseSession(activeSession, now - idleSec * 1000);
  } else if (!isGoingToSleep(activeSession, now) && (idleSec < lastIdleSec || idleSec < 1)) {
    resumeSession(activeSession);
  }
}

// How many visits to an app the activity list goes back
const RECENT_APPS = 30;

// Where the list starts in the log. The window adds up back-to-back rows in one
// app, so it needs all of them. Cutting between two would shrink their time.
function findFirstRecentRow(switchLog: SwitchEntry[]): number {
  let first = switchLog.length;
  let apps = 0;
  while (first > 0) {
    const isNewApp = switchLog[first - 1].app !== switchLog[first]?.app;
    if (isNewApp && ++apps > RECENT_APPS) break;
    first--;
  }
  return first;
}

// The newest rows of the activity log, newest first, each with its time on
// screen. Time away doesn't count.
function buildRecentRows({ switchLog, ledger }: SessionState): SwitchEntry[] {
  const first = findFirstRecentRow(switchLog);
  return switchLog
    .slice(first)
    .map((entry, i) => {
      const end = switchLog[first + i + 1]?.timestamp ?? Infinity;
      const activeMs = ledger.activeBetween(entry.timestamp, end);
      return {
        ...entry,
        activeSec: toShownSec(activeMs),
      };
    })
    .reverse();
}

function buildSessionUpdate(
  elapsedSec: number,
  appName: string,
  bundleId: string,
  title: string,
  displayName: string,
  category: WindowCategory,
): SessionUpdate {
  if (!session) throw new Error("no session");
  return {
    currentApp: displayName,
    currentAppProcess: appName,
    currentAppBundle: bundleId,
    currentAppTitle: title,
    category,
    switchCount: session.switchCount,
    elapsedSec,
    remainingSec: Math.max(0, session.durationMin * 60 - elapsedSec),
    focusSec: session.focusSec,
    driftSec: session.driftSec,
    ghostState: deriveGhostState(category, session.isOnBlocked),
    recentSwitches: buildRecentRows(session),
  };
}

// The update for when the active window wasn't read: the last known app, with
// the current times. While paused, the times shown before the pause instead.
// The ledger has already taken back the time since the last input, and showing
// that right away would make every timer jump back. They catch up on return.
function buildUnreadUpdate(activeSession: SessionState): SessionUpdate {
  if (activeSession.pausedAt !== null && activeSession.lastActiveUpdate) {
    return {
      ...activeSession.lastActiveUpdate,
      category: "inactive",
      ghostState: deriveGhostState("inactive", false),
    };
  }
  return buildSessionUpdate(
    toShownSec(activeSession.ledger.totals().activeMs),
    activeSession.lastApp,
    "",
    "",
    activeSession.lastDisplayName,
    activeSession.pausedAt === null ? activeSession.slice.category : "inactive",
  );
}

function sendSessionUpdate(update: SessionUpdate): void {
  if (session?.pausedAt === null) session.lastActiveUpdate = update;
  if (mainWindow && !mainWindow.isDestroyed()) {
    // Only the main window shows icons. They're beside the rows, not on them,
    // so each app's icon is sent once and never ends up in the saved log.
    const appIcons = getAppIcons(update.recentSwitches.map((row) => row.app));
    mainWindow.webContents.send(IPC.SESSION_UPDATE, { ...update, appIcons });
  }
  sendToCollapsedWindow(update);
  updateTray(update);
}

async function pollActiveWindow() {
  if (!session || !mainWindow) return;
  const activeSession = session;
  const now = Date.now();

  // Timing comes first and doesn't wait for the active window, so the pause
  // and the end still work when it can't be read
  creditTime(activeSession, now);
  updatePause(activeSession, now);
  const activeMs = refreshTotals(activeSession);
  if (activeMs >= activeSession.durationMin * 60 * 1000) {
    endSession();
    return;
  }
  const elapsedSec = toShownSec(activeMs);

  if (activeSession.pausedAt !== null) {
    sendSessionUpdate(buildUnreadUpdate(activeSession));
    if (settings.nudgeEnabled) await checkInactivity(now);
    return;
  }

  try {
    const win = (await getActiveWin()) as
      | {
          owner: {
            name: string;
            path?: string;
            bundleId?: string;
            processId?: number;
          };
          title?: string;
        }
      | undefined;

    // A newer tick may have paused or ended the session while this one
    // waited. Its window and drift checks would then run on a paused session.
    if (session !== activeSession || activeSession.pausedAt !== null) return;

    if (!win) {
      // No focused window — still advance the timer so the UI doesn't freeze
      sendSessionUpdate(buildUnreadUpdate(activeSession));
      return;
    }

    // A nudge or the collapsed ghost is in front, not the main window. The user
    // is still on the app behind it, so its state, row and time carry on.
    if (
      win.owner.processId === process.pid &&
      BrowserWindow.getFocusedWindow() !== mainWindow
    ) {
      sendSessionUpdate(buildUnreadUpdate(activeSession));
      return;
    }

    const appName = win.owner.name;
    loadAppIcon(appName, win.owner.path);
    const bundleId = win.owner.bundleId ?? "";
    const title = win.title ?? "";
    const displayName = extractTabTitle(title, appName);

    // Classify using session-aware classifier
    const tabTitle = displayName !== appName ? displayName : title;
    const classification = classifyActivity({
      sessionGoal: session.task,
      appName,
      bundleId,
      windowTitle: title,
      tabTitle,
      sessionCorrections: session.sessionCorrections,
    });
    const activityCategory = classification.category;

    // Distraction tracking key: site name for browsers, app name for desktop apps.
    // The title is the last resort, because it changes on every page of a site.
    const isCurrentlyBrowser = isBrowserApp(appName, bundleId);
    const siteName = isCurrentlyBrowser
      ? (extractSiteName(tabTitle) ??
        DISTRACTION_SITE_KEYWORDS.find((site) =>
          tabTitle.toLowerCase().includes(site),
        ))
      : undefined;
    const distractionKey = isCurrentlyBrowser
      ? (siteName ?? tabTitle.slice(0, 50))
      : appName;

    // Exempt apps and sites count as focus. This is the last step of the
    // block list, so it wins over games and apps blocked this session.
    const isExempt = session.exemptApps.has(distractionKey);
    const trueCategory = isExempt
      ? "focus"
      : mapActivityToWindow(activityCategory);
    const category: WindowCategory = trueCategory;
    const isOnBlocked = isBlocked(
      session,
      appName,
      distractionKey,
      activityCategory,
      now,
    );
    // Exempt wins over the block list
    const blocked = category === "distraction" && isOnBlocked;

    // For browsers: use extracted tab title; for everything else (Discord, etc.): use raw OS title.
    // This lets us detect both browser tab switches and Discord channel switches via one comparison.
    const comparisonName = displayName !== appName ? displayName : title;

    const appChanged = appName !== session.lastApp;
    const titleChanged =
      !appChanged &&
      comparisonName !== session.lastDisplayName &&
      comparisonName.length >= 3; // ignore empty/loading states

    // Always advance the tracking name so the next tick compares against the latest value
    session.lastDisplayName = comparisonName;

    if (appChanged) {
      // Cancel any pending title-settle for the previous app
      if (titleSettleTimer) {
        clearTimeout(titleSettleTimer);
        titleSettleTimer = null;
      }
      session.switchLog.push({
        app: appName,
        category,
        timestamp: now,
        title,
        blocked,
      });
      session.stuckRollingLog.push({ app: appName, category, timestamp: now });
      session.switchCount += 1;
      session.lastApp = appName;
      session.lastCategory = category;
      session.lastSwitchTime = now;
      session.distractionStartTime = null;
      session.driftingSince = null;
    } else if (titleChanged) {
      // Debounce: wait 1.5 s for the title to settle before recording (handles "Connecting…" flicker)
      if (titleSettleTimer) clearTimeout(titleSettleTimer);
      const capturedApp = appName;
      const capturedCategory = category;
      const capturedTitle = title;
      titleSettleTimer = setTimeout(() => {
        titleSettleTimer = null;
        if (!session) return;
        // Back on the logged tab after a quick look elsewhere: nothing to add
        const lastLogged = session.switchLog[session.switchLog.length - 1];
        if (
          lastLogged?.app === capturedApp &&
          lastLogged.title === capturedTitle
        )
          return;
        const t = Date.now();
        // Every tab or file gets a row, so the log shows where you are. Moving
        // between focus tabs or files is still work, so it isn't a switch.
        const isSwitch =
          capturedCategory !== "focus" || lastLogged?.category !== "focus";
        session.switchLog.push({
          app: capturedApp,
          category: capturedCategory,
          timestamp: t,
          title: capturedTitle,
          blocked,
        });
        if (!isSwitch) return;
        session.stuckRollingLog.push({
          app: capturedApp,
          category: capturedCategory,
          timestamp: t,
        });
        session.switchCount += 1;
        session.lastSwitchTime = t;
        // Don't reset distractionStartTime here — channel switches within Discord shouldn't
        // restart the 90s distraction accumulation. checkDistractionDrift handles resets.
      }, 1500);
    }

    // The next tick counts the time until then toward this
    // The recap lists sites, not browsers. An unknown site goes under the
    // browser, so each page title doesn't get its own row.
    session.slice = {
      label: siteName ?? appName,
      exemptKey: distractionKey,
      category,
    };
    session.isOnBlocked = isOnBlocked;

    sendSessionUpdate(
      buildSessionUpdate(
        elapsedSec,
        appName,
        bundleId,
        title,
        displayName,
        category,
      ),
    );

    // Highest priority first, so the right nudge wins when two are due at once.
    // Started together, because each one claims its place before it waits for
    // text. Waiting in between would run the later checks on old data.
    if (settings.nudgeEnabled) {
      await Promise.all([
        checkInactivity(now),
        checkFrequencyDrift(now),
        // Skip FocusGhost's own windows. Otherwise closing a popup would count
        // as leaving the app behind it and coming back.
        win.owner.processId === process.pid
          ? undefined
          : checkDistractionDrift(
              appName,
              distractionKey,
              trueCategory,
              activityCategory,
              now,
            ),
      ]);
    }

    // Persist live session state so teammates can read it
    store.set("currentSession", {
      task: session.task,
      durationMin: session.durationMin,
      startTime: session.startTime,
      switchLog: session.switchLog,
      nudgeLog: session.nudgeLog,
      chatHistory: session.chatHistory,
    });
  } catch {
    // get-windows throws on permission error — still advance the timer
    if (session === activeSession)
      sendSessionUpdate(buildUnreadUpdate(activeSession));
  }
}

function endSession() {
  if (!session) return;
  const endedSession = session;
  if (endedSession.pollTimer) clearInterval(endedSession.pollTimer);
  if (titleSettleTimer) {
    clearTimeout(titleSettleTimer);
    titleSettleTimer = null;
  }
  creditTime(endedSession, Date.now());
  refreshTotals(endedSession);
  void stopNudgeSpeech();
  closeToastWindow();
  closeBlockingWindow();
  closeIdleWindow();
  if (onCheckinClosed) closeCheckinNudge(); // it would cover the recap
  expandMainWindow(); // for the recap
  closeTray();
  setDriftAlert(false);
  session = null;

  void (async () => {
    const recap = buildRecap(endedSession);

    // Open the recap right away. Its insight is empty, so it shows loading lines.
    mainWindow?.webContents.send(IPC.SESSION_RECAP, recap);

    // Fetch AI insight in the background, then push an update so the insight refreshes in place
    // With the recap's log, because it has the time on each app
    const { switchLog } = recap;
    recap.insight = await generateInsight({ ...endedSession, switchLog });
    void recordSessionMemory(recap, endedSession.chatHistory);

    const history =
      (store.get("sessionHistory") as SessionRecapPayload[] | undefined) ?? [];
    store.set("sessionHistory", [...history, recap].slice(-50));
    store.delete("currentSession");
    mainWindow?.webContents.send(IPC.SESSION_RECAP, recap);
  })();
}

// ── IPC handlers ──────────────────────────────────────────────────────────────

function registerIPC() {
  ipcMain.handle(IPC.START_SESSION, (_e, payload: StartSessionPayload) => {
    if (session) {
      if (session.pollTimer) clearInterval(session.pollTimer);
      closeToastWindow();
      closeBlockingWindow();
      closeIdleWindow();
    }
    const now = Date.now();
    session = {
      task: payload.task,
      durationMin: payload.durationMin,
      startTime: now,
      switchLog: [],
      nudgeLog: [],
      chatHistory: [],
      lastApp: "",
      lastDisplayName: "",
      lastCategory: "unknown",
      ledger: createTimeLedger(now),
      slice: { label: "", exemptKey: "", category: "unknown" },
      isOnBlocked: false,
      focusSec: 0,
      driftSec: 0,
      idleSec: 0,
      pausedAt: null,
      lastActiveUpdate: null,
      suspendedAt: null,
      lastIdleSec: 0,
      switchCount: 0,
      // Also ends the session, once the time that counts reaches its length
      pollTimer: setInterval(pollActiveWindow, 1000),
      lastSwitchTime: now,
      distractionStartTime: null,
      driftDestination: null,
      driftingSince: null,
      distractionHistory: {},
      snoozedUntil: new Map(),
      exemptApps: new Set(),
      stuckRollingLog: [],
      idleOverlayShown: false,
      blockedApps: new Map(),
      sessionCorrections: [],
      pendingClarifications: new Set(),
    };
    showTray(buildUnreadUpdate(session), showMainWindow);
    store.set("currentSession", {
      task: session.task,
      durationMin: session.durationMin,
      startTime: session.startTime,
      switchLog: [],
      nudgeLog: [],
      chatHistory: [],
    });
    // Read the first app now, not on the first tick, so its row starts together
    // with the totals
    void pollActiveWindow();
  });

  ipcMain.handle(IPC.END_SESSION, (event) => {
    // From the blocking card or the collapsed ghost, the recap should come up
    // in front
    const fromCard = isBlockingWindowSender(event.sender);
    const fromGhost = isCollapsedWindowSender(event.sender);
    if (fromCard) keepBlockingFocus();
    endSession();
    if (fromCard || fromGhost) showMainWindow();
  });

  ipcMain.handle(
    IPC.CHAT_MESSAGE,
    async (_e, payload: { message: string; chatHistory: ChatEntry[] }) => {
      if (!session) return;

      const activeSession = session;
      const userEntry: ChatEntry = {
        role: "user",
        content: payload.message,
        timestamp: Date.now(),
      };
      activeSession.chatHistory.push(userEntry);

      const incomingHistory = payload.chatHistory ?? [];
      const historyForModel =
        incomingHistory.length > 0
          ? incomingHistory
          : activeSession.chatHistory;
      const replyText = await generateChatResponse(
        activeSession,
        payload.message,
        historyForModel,
        deviceId,
      );
      const ghostEntry: ChatEntry = {
        role: "ghost",
        content: replyText,
        timestamp: Date.now(),
      };
      activeSession.chatHistory.push(ghostEntry);

      mainWindow?.webContents.send(IPC.CHAT_RESPONSE, {
        message: replyText,
        timestamp: ghostEntry.timestamp,
      });
    },
  );

  ipcMain.handle(IPC.DISMISS_NUDGE, (event) => {
    if (isIdleWindowSender(event.sender)) {
      // Input on the idle overlay. A window appearing under a still pointer
      // can send a mouse event too, so while paused only real input, which
      // resets the system idle time, brings the user back.
      if (session?.pausedAt != null) {
        if (powerMonitor.getSystemIdleTime() > REAL_INPUT_MAX_IDLE_SEC) return;
        resumeSession(session);
      }
      fadeOutIdleOverlay();
    } else if (isToastWindowSender(event.sender)) {
      closeToastWindow();
    } else if (isBlockingWindowSender(event.sender)) {
      dismissBlockingWindow();
    } else if (isNudgeWindowSender(event.sender)) {
      closeNudgeWindow();
    } else if (event.sender === mainWindow?.webContents) {
      closeCheckinNudge();
    }
  });

  ipcMain.handle(IPC.UPDATE_SETTINGS, (_e, payload: Partial<AppSettings>) => {
    settings = applySettingsUpdate(settings, store, payload, mainWindow);
  });

  ipcMain.handle(IPC.GET_SETTINGS, () => getSettingsSnapshot(settings));

  // Only for settings, in the main window. The key itself is never sent back.
  ipcMain.handle(IPC.GET_GEMINI_KEY_SAVED, () => hasSavedGeminiKey(store));

  ipcMain.handle(IPC.SAVE_GEMINI_KEY, (event, key: unknown) => {
    if (event.sender !== mainWindow?.webContents) return;
    if (typeof key !== "string") return;
    return saveGeminiKey(store, key);
  });

  ipcMain.handle(IPC.REMOVE_GEMINI_KEY, (event) => {
    if (event.sender === mainWindow?.webContents) removeGeminiKey(store);
  });

  ipcMain.handle(IPC.REQUEST_GHOST_CHAT, (event, reason?: string) => {
    if (!mainWindow) return;
    // From a ghost the user clicked, chat opens with its usual greeting.
    // Otherwise it asks what they're stuck on.
    const fromGhost =
      isToastWindowSender(event.sender) ||
      isBlockingWindowSender(event.sender) ||
      isCollapsedWindowSender(event.sender);
    mainWindow.webContents.send(IPC.OPEN_GHOST_CHAT, {
      trigger: fromGhost ? "distraction" : "stuck",
      prefillMessage: reason,
    });
    keepToastFocus();
    keepBlockingFocus();
    showMainWindow();
  });

  ipcMain.handle(IPC.SNOOZE_NUDGE, (event, option: unknown) => {
    if (!isToastWindowSender(event.sender) || !isSnoozeOption(option)) return;
    if (!session || toastTarget === null) return;
    session.snoozedUntil.set(toastTarget, Date.now() + SNOOZE_MS[option]);
    setDriftAlert(false);
  });

  ipcMain.handle(IPC.EXEMPT_APP, (event) => {
    if (!isToastWindowSender(event.sender)) return;
    if (!session || toastTarget === null) return;
    session.exemptApps.add(toastTarget);
    // Its time so far counts as focus too, and so does the time until the
    // next tick, which is credited to what's on screen now
    session.ledger.exempt(toastTarget);
    if (
      session.slice.exemptKey === toastTarget &&
      session.slice.category === "distraction"
    )
      session.slice = { ...session.slice, category: "focus" };
    refreshTotals(session);
  });

  ipcMain.on(IPC.TOAST_HOVER, (event, hovering: unknown) => {
    if (isToastWindowSender(event.sender)) setToastHover(hovering === true);
  });

  ipcMain.on(IPC.COLLAPSED_HOVER, (event, hovering: unknown) => {
    if (isCollapsedWindowSender(event.sender))
      setCollapsedHover(hovering === true);
  });

  ipcMain.on(IPC.COLLAPSED_DRAG, (event, dragging: unknown) => {
    if (isCollapsedWindowSender(event.sender))
      setCollapsedDrag(dragging === true);
  });

  ipcMain.handle(IPC.BLOCK_APP, (_e, appName: string, until: number) => {
    if (!session) return;
    session.blockedApps.set(appName, until);
    // Restart the clock, so the blocking card comes after its own delay. The
    // app no longer counts as drifting, so stop the Dock bounce.
    session.distractionStartTime = null;
    setDriftAlert(false);
  });

  ipcMain.handle(IPC.SET_WINDOW_DIM, (_e, dimmed: boolean) => {
    if (mainWindow) setDimmed(mainWindow, dimmed);
  });

  ipcMain.handle(IPC.CLASSIFY_CORRECTION, (_e, payload: SessionCorrection) => {
    if (!session) return;
    // Remove any conflicting correction for the same app/site before inserting
    session.sessionCorrections = session.sessionCorrections.filter((c) => {
      if (!payload.isBrowser && !c.isBrowser)
        return c.appName !== payload.appName;
      if (payload.isBrowser && c.isBrowser)
        return c.siteName !== payload.siteName;
      return true;
    });
    session.sessionCorrections.push(payload);
  });

  // DEBUG: Person 3 can call window.electronAPI.debugNudge('drifting') from DevTools
  // to trigger any popup type without waiting for real drift to fire.
  ipcMain.handle(IPC.DEBUG_NUDGE, (_e, type: NudgeType, context = {}) => {
    const fallbacks: Record<NudgeType, NudgePayload> = {
      "in-app": {
        type: "in-app",
        tier: 1,
        message:
          "you've been on YouTube for a bit. still working on your task?",
        driftType: "distraction",
        context: {
          appName: "YouTube",
          driftDurationSec: 45,
          ...sessionContext(),
        },
      },
      drifting: {
        type: "drifting",
        tier: 2,
        message: "drifting on twitter",
        driftType: "distraction",
        context: {
          task: "finish calc problem set",
          appName: "twitter",
          investedSec: 14 * 60,
          driftDurationSec: 192,
        },
      },
      neutral: {
        type: "neutral",
        tier: 2,
        message: "on a neutral surface",
        driftType: "distraction",
        context: {
          task: "finish calc problem set",
          driftDurationSec: 242,
        },
      },
      idle: {
        type: "idle",
        tier: 2,
        message: "still there?",
        driftType: "distraction",
        context: { ...sessionContext() },
      },
      blocking: {
        type: "blocking",
        tier: 2,
        message: "blocked: twitter",
        driftType: "distraction",
        context: {
          task: "finish calc problem set",
          appName: "twitter",
          driftDurationSec: 5,
        },
      },
      "stuck-helpful": {
        type: "stuck-helpful",
        tier: 2,
        message:
          "you've been on the same line of code for 8 minutes — but i can help if you want to talk it out.",
        driftType: "stuck",
        context: { ...sessionContext() },
      },
      "pattern-observational": {
        type: "pattern-observational",
        tier: 2,
        message: "want me to block Twitter for the rest of the session?",
        driftType: "distraction",
        context: { appName: "Twitter", occurrences: 3, ...sessionContext() },
      },
      "milestone-positive": {
        type: "milestone-positive",
        tier: 2,
        message:
          "zero switches in 25 minutes. this might be your best focus stretch this week.",
        driftType: "frequency",
        context: { ...sessionContext() },
      },
      clarify: {
        type: "clarify",
        tier: 1,
        message: "looks like it could be related — count it as focus time?",
        driftType: "frequency",
        context: {
          appName: "YouTube tutorial",
          clarificationPayload: {
            isBrowser: true,
            siteName: "youtube",
            titleKeywords: ["tutorial"],
          },
          ...sessionContext(),
        },
      },
    };
    const fallback = fallbacks[type] ?? fallbacks["in-app"];
    const payload = {
      ...fallback,
      context: { ...fallback.context, ...context },
    };

    // New nudges always open directly. They're silent, and shouldn't count as
    // a real nudge in the session.
    if (type === "drifting" || type === "neutral") {
      toastTarget = null;
      showToastWindow(payload);
      return;
    }
    if (type === "blocking") {
      showBlockingWindow(payload);
      return;
    }
    // Only the overlay. The session doesn't pause.
    if (type === "idle") {
      openIdleOverlay();
      return;
    }

    // If there's no active session, fall back to the old debug behavior that
    // directly shows the nudge window + plays sound so devs can test without
    // starting a session. If a session exists, route through fireNudge so
    // the normal pipeline (quiet period, logs, TTS) is used.
    if (!session) {
      const isInterrupt =
        payload.driftType === "distraction" || payload.driftType === "stuck";
      console.debug(
        "[DEBUG_NUDGE] no session — showing debug nudge directly",
        payload.type,
      );
      if (isInterrupt) {
        showInterruptNudge(payload);
      } else {
        if (mainWindow && !mainWindow.isDestroyed())
          showCheckinNudge(mainWindow, payload);
      }

      try {
        shell.beep();
      } catch {
        /* ignore */
      }
      if (process.platform === "darwin") {
        try {
          spawn("afplay", ["/System/Library/Sounds/Glass.aiff"]);
        } catch {
          /* ignore */
        }
      }

      // attempt speech according to current settings (may be disabled)
      void speakNudge(payload.message, settings);
      return;
    }

    // Use the same fireNudge pipeline so debug nudges honor the quiet period, TTS,
    // and logging just like real drift events when a session exists.
    void fireNudge(payload).catch((err) =>
      console.error("[DEBUG_NUDGE] failed to fire nudge:", err),
    );
  });
}

// ── Window controls ───────────────────────────────────────────────────────────

registerWindowControls(() => mainWindow, {
  onCollapse: collapseMainWindow,
  onExpand: showMainWindow,
});

// ── Window ────────────────────────────────────────────────────────────────────

// Hides the nudge tester button, for screenshots and recordings
const hidesDevTools = !app.isPackaged && process.env.HIDE_DEV_TOOLS === "1";

const createWindow = () => {
  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    width: 380,
    height: 620,
    // Same as --fg-app-bg and body in index.css. Without it, the window is white
    // until the page loads.
    backgroundColor: "#111111",
    alwaysOnTop: settings.alwaysOnTop,
    frame: process.platform === "darwin",
    titleBarStyle: process.platform === "darwin" ? "hidden" : undefined,
    trafficLightPosition:
      process.platform === "darwin" ? { x: 14, y: 13 } : undefined,
    resizable: true,
    movable: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      // Read by preload. They're fixed while the app runs, so they need no channel.
      additionalArguments: [
        ...(uses24HourTime() ? [CLOCK_24_HOUR_ARG] : []),
        ...(hidesDevTools ? [HIDE_DEV_TOOLS_ARG] : []),
      ],
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`),
    );
  }

  // After the window shows, so a keychain prompt doesn't come before the app
  mainWindow.webContents.once("did-finish-load", () =>
    loadSavedGeminiKey(store),
  );

  //mainWindow.webContents.openDevTools(); Open devtools
  mainWindow.on("closed", () => {
    mainWindow = null;
    closeCheckinNudge();
    closeToastWindow();
    closeBlockingWindow();
    closeIdleWindow();
    closeCollapsedWindow();
    closeTray(); // updates stop without the main window
  });
};

// A sleeping computer runs no ticks, so pause before it sleeps. Otherwise the
// first tick after waking would count the whole sleep toward the last app.
function registerPowerEvents() {
  powerMonitor.on("suspend", () => {
    if (!session) return;
    const now = Date.now();
    creditTime(session, now);
    pauseSession(session, now - powerMonitor.getSystemIdleTime() * 1000);
    session.suspendedAt = now;
  });

  powerMonitor.on("resume", () => {
    if (!session) return;
    session.suspendedAt = null;
    session.lastIdleSec = powerMonitor.getSystemIdleTime();
  });
}

app.on("ready", async () => {
  await initializeAIOrchestrator();
  registerIPC();
  registerPowerEvents(); // powerMonitor only works once the app is ready
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
  else if (isCollapsed()) showMainWindow(); // a click on the Dock icon
});
