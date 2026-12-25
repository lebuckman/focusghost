import {
  GoogleGenerativeAI,
  GoogleGenerativeAIFetchError,
} from "@google/generative-ai";
import { BACKBOARD_ENABLED, saveChatMemory } from './backboardService';
import { getGeminiKey } from "./geminiKey";
import type {
  ChatEntry,
  DriftType,
  WindowCategory,
} from "../../shared/ipc-contract";
import {
  buildTrail,
  type GhostTrail,
  type TrailTag,
} from "../../shared/ghostTrail";

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 10000;
const MAX_HISTORY_MESSAGES = 6;
const NO_CONTEXT_TEXT = "No historical context yet.";
const AI_COPY = {
  nudgeTone: "You are a calm, non-judgmental focus companion for a student.",
  chatTone:
    "You are FocusGhost, a calm, non-judgmental AI focus companion for a student.",
  chatToneDetail:
    "You can see their active window and session activity in real time.",
  insightTone: "You are FocusGhost, a calm and supportive study companion.",
  insightFormat:
    "Write a session recap insight in 1-2 sentences, specific and non-judgmental.",
  nudgeFormat: "Generate ONE short nudge (max 2 sentences).",
  nudgeConstraint:
    "Be specific to context. Ask a question or offer a concrete suggestion.",
  noLecture: "Never be preachy. Return only the message text.",
  chatFormat: "Keep replies to 1 to 2 short sentences.",
  chatConstraint: "Sound casual, warm, and direct like a focus buddy.",
  chatReplyConstraint:
    "Do not sound like a therapist, professor, or corporate assistant.",
  chatNoLecture:
    "Return only the message text. No extra labels, no markdown, no emojis.",
  insightConstraint: "Include one concrete suggestion for the next session.",
  insightReturn: "Return only the insight text.",
  voice:
    "Be perceptive, low-key, and honest. Say what you notice plainly, with no cheerleading and no guilt.",
  lowercase:
    "IMPORTANT: Write in lowercase, even at the start of a sentence. The only exceptions are app names and the user's own words, like the task. Keep their capitals exactly as given.",
  appNames:
    'App and site names always keep their capitals, even at the start of a sentence: "Spotify is fine", not "spotify is fine".',
  wording:
    'Say "drifting" for time spent off the task. No em dashes, and no lists of three.',
} as const;

export interface SessionStateForAI {
  task: string;
  durationMin: number;
  startTime: number;
  switchLog: Array<{
    app: string;
    category: WindowCategory;
    timestamp: number;
    activeSec?: number;
  }>;
  focusSec: number;
  driftSec: number;
  switchCount: number;
  lastApp?: string;
  lastCategory?: WindowCategory;
}

let modelCache: {
  apiKey: string;
  modelName: string;
  instance: ReturnType<GoogleGenerativeAI["getGenerativeModel"]>;
} | null = null;

function getFallbackNudge(driftType: DriftType): string {
  if (driftType === "stuck") {
    return `you look stuck on this step. want to tell me what's snagging you?`;
  }
  if (driftType === "frequency") {
    return `i noticed you switched between apps a few times. want to try a 5-minute focus sprint?`;
  }
  return `you drifted away for a bit... are you ready to jump back in?`;
}

// Doesn't pretend to have read the message
function getFallbackChat(task: string): string {
  return `i can't answer that right now, but what's the next small step on "${task}"?`;
}

function getFocusPct({ focusSec, driftSec }: SessionStateForAI): number {
  // Rounded down, so a session with any drifting never says 100%
  return Math.floor((focusSec / Math.max(1, focusSec + driftSec)) * 100);
}

function formatTime(sec: number): string {
  const s = Math.round(sec);
  return s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min`;
}

// Used without a key, and when a call fails or takes too long. Follows the
// voice rules in PRODUCT.md.
function getFallbackInsight(session: SessionStateForAI): string {
  const { stops } = buildTrail(session.switchLog);
  if (stops.length === 0) {
    return "there's no trail this time, so there's nothing to point out yet.";
  }
  const firstDrift = stops.findIndex((stop) => stop.isDrifting);
  if (firstDrift === -1) {
    return `no drifting this time. you spent ${formatTime(session.focusSec)} on "${session.task}".`;
  }

  const { app } = stops[firstDrift];
  const focused = `${getFocusPct(session)}% of the session was focused`;
  if (firstDrift === 0) {
    return `you started out drifting in ${app}, and ${focused}. next time, open what you need for "${session.task}" first.`;
  }
  const from = stops[firstDrift - 1].app;
  const drift =
    from === app ? `without leaving ${app}` : `from ${from} to ${app}`;
  // Back to the task, not to the app before, which can be FocusGhost itself
  return `you first drifted ${drift}, and ${focused}. next time you notice it, go straight back to "${session.task}".`;
}

// The trail in plain words. The tags are left out, so the model can't repeat
// them. Page titles are too, because they can be private.
function describeTrail({ stops, stretches }: GhostTrail): string[] {
  const names = stretches.map(({ apps, isDrifting, sec }) => {
    const notes = [
      ...(isDrifting ? ["drifting"] : []),
      ...(sec === null ? [] : [formatTime(sec)]),
    ].join(", ");
    const name = apps.map(({ app }) => app).join(" and ");
    return notes ? `${name} (${notes})` : name;
  });
  const describeMove = (i: number) => {
    if (i < 1) return "none";
    const from = stops[i - 1].app;
    const to = stops[i].app;
    return from === to ? `without leaving ${to}` : `from ${from} to ${to}`;
  };
  const findTag = (tag: TrailTag) => stops.findIndex((s) => s.tag === tag);
  const intoDrifting = stops.flatMap(({ tag }, i) =>
    tag === "drift chain" ? [describeMove(i)] : [],
  );
  return [
    `Session in order, with the time in each part: ${names.join(", then ") || "none"}`,
    `First went from work to drifting: ${describeMove(findTag("drift portal"))}`,
    `Went from drifting in one app straight to drifting in another: ${intoDrifting.join(", ") || "none"}`,
    `Last came back to work after drifting: ${describeMove(findTag("recovery"))}`,
  ];
}

// Several rows in a row can be the same app, one per tab or file
function getRecentApps(session: SessionStateForAI, limit = 5): string[] {
  const apps: string[] = [];
  for (const { app } of session.switchLog) {
    if (app && app !== apps[apps.length - 1]) apps.push(app);
  }
  return apps.slice(-limit);
}

// The log has a row per tab or file, but moving between focus tabs or files
// in one app isn't a switch. Same rule as switchCount in main.ts.
function countSwitchesSince(
  switchLog: SessionStateForAI["switchLog"],
  since: number,
): number {
  let count = 0;
  switchLog.forEach((entry, i) => {
    if (entry.timestamp < since) return;
    const prev = switchLog[i - 1];
    const isFocusMove =
      prev?.app === entry.app &&
      prev.category === "focus" &&
      entry.category === "focus";
    if (!isFocusMove) count += 1;
  });
  return count;
}

function getCurrentContext(session: SessionStateForAI): {
  app: string;
  category: WindowCategory;
} {
  const lastSwitch = session.switchLog[session.switchLog.length - 1];
  return {
    app: session.lastApp || lastSwitch?.app || "Unknown",
    category: session.lastCategory || lastSwitch?.category || "unknown",
  };
}

// Saved memories say "top distraction", and the model would repeat it
function replaceDistraction(text: string): string {
  return text.replace(/\bdistraction(s?)\b/gi, "drift$1");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Names that are safe to capitalize in a reply. A capital in the middle of the
// user's sentence is a name, such as "Google Docs". Session apps only count when
// they can't be plain words, so "take notes" never becomes "take Notes".
function getKnownNames(userMessage: string, apps: string[]): string[] {
  const written =
    userMessage.match(/(?<=[\w,] )[A-Z][\w']*(?: [A-Z][\w']*)*/g) ?? [];
  return [
    ...written.filter((name) => /[a-z]/.test(name) && !/^I\b/.test(name)),
    ...apps.filter((app) => /\s|[a-z][A-Z]/.test(app)),
  ];
}

// The prompt asks for this, but the model doesn't always listen. The task and
// quotes from the user's message are their own words, so those stay.
function applyVoiceRules(
  reply: string,
  task: string,
  userMessage: string,
  apps: string[],
): string {
  const ownWords = `${task}\n${userMessage}`.toLowerCase();
  const pattern = [escapeRegExp(task), '"[^"]*"'].filter(Boolean).join("|");
  const reworded = reply
    .split(new RegExp(`(${pattern})`, "i"))
    .map((part, i) => {
      // Odd parts are the ones the pattern matched
      const words = part.replace(/"/g, "").toLowerCase();
      if (i % 2 === 1 && ownWords.includes(words)) return part;
      return replaceDistraction(part)
        .replace(/\s*\u2014\s*|\s+\u2013\s+/g, " - ")
        .replace(/\bdistract(s|ed|ing)?\b/gi, "sidetrack$1");
    })
    .join("");
  return getKnownNames(userMessage, apps).reduce(
    (text, name) =>
      text.replace(
        new RegExp(`(?<!\\w)${escapeRegExp(name)}(?!\\w)`, "gi"),
        () => name,
      ),
    reworded,
  );
}

function normalizeOutput(text: string): string {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^"+|"+$/g, "")
    .replace(/^'+|'+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "";

  const sentences =
    cleaned
      .match(/[^.!?]+[.!?]?/g)
      ?.map((s) => s.trim())
      .filter(Boolean) || [];
  if (sentences.length <= 2) return cleaned;
  return `${sentences[0]} ${sentences[1]}`.trim();
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error("Gemini request timed out")),
      timeoutMs,
    );
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

function getModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

function getModel() {
  const apiKey = getGeminiKey();
  const modelName = getModelName();

  if (!apiKey) return null;

  if (
    modelCache &&
    modelCache.apiKey === apiKey &&
    modelCache.modelName === modelName
  ) {
    return modelCache.instance;
  }

  const client = new GoogleGenerativeAI(apiKey);
  const instance = client.getGenerativeModel({ model: modelName });
  modelCache = { apiKey, modelName, instance };
  return instance;
}

// One small request to the model that chat uses, so a key that passes also works
// there
export async function checkGeminiKey(
  key: string,
): Promise<"valid" | "invalid" | "unreachable"> {
  // Anything else can't be sent in a request header, and is never a key
  if (!/^[\x21-\x7e]+$/.test(key)) return "invalid";
  try {
    const model = new GoogleGenerativeAI(key).getGenerativeModel({
      model: getModelName(),
      generationConfig: { maxOutputTokens: 1 },
    });
    await model.generateContent("hi", { timeout: REQUEST_TIMEOUT_MS });
    return "valid";
  } catch (error) {
    if (!(error instanceof GoogleGenerativeAIFetchError)) return "unreachable";
    const { status, errorDetails } = error;
    if (status === 429) return "valid"; // a real key that reached its limit
    // An expired key has the same reason
    const isKeyInvalid = errorDetails?.some(
      ({ reason }) => reason === "API_KEY_INVALID",
    );
    return status === 401 || status === 403 || isKeyInvalid
      ? "invalid"
      : "unreachable";
  }
}

async function generateText(prompt: string): Promise<string> {
  const model = getModel();
  if (!model) return "";

  try {
    const result = await withTimeout(
      model.generateContent(prompt),
      REQUEST_TIMEOUT_MS,
    );
    const responseText = result.response.text() || "";
    return normalizeOutput(responseText);
  } catch {
    return "";
  }
}

// The prompt line about past sessions, or nothing while Backboard is off
function describePast(label: string, backboardContext: string | null): string[] {
  if (backboardContext === null) return [];
  return [`${label}: "${backboardContext || NO_CONTEXT_TEXT}"`];
}

export async function geminiGenerateNudge(
  session: SessionStateForAI,
  driftType: DriftType,
  backboardContext: string | null,
): Promise<string> {
  const fallback = getFallbackNudge(driftType);
  const current = getCurrentContext(session);
  const recentApps = getRecentApps(session);
  const recentSwitchCount = countSwitchesSince(
    session.switchLog,
    Date.now() - 10 * 60 * 1000,
  );

  const prompt = [
    AI_COPY.nudgeTone,
    `Current task: "${session.task}"`,
    `Active app: "${current.app}" (${current.category})`,
    `Switches in last 10 min: ${recentSwitchCount}`,
    `Recent apps: ${recentApps.join(", ") || "none"}`,
    `Drift type: "${driftType}"`,
    ...describePast(
      "Historical pattern from past sessions (used sparingly to personalize message)",
      backboardContext,
    ),
    `If the user has shared personal interests in past chats, customize chats to appeal to their interests or personality traits when relevant.`,
    `(e.g. If the user likes sports, you can say "want me to help you get the ball rolling?".)`,
    `If the user reveals their emotional state, provide empathetic encouragement specific to their state of mind.`,
    `(e.g., If the user is working on math homework and shares that they are frustrated, you can say "i know math homework can be frustrating, but i'm here to help!")`,
    AI_COPY.nudgeFormat,
    AI_COPY.nudgeConstraint,
    AI_COPY.noLecture,
    AI_COPY.voice,
    AI_COPY.lowercase,
  ].join("\n");

  const text = await generateText(prompt);
  return text || fallback;
}

export async function geminiGenerateChat(
  session: SessionStateForAI,
  userMessage: string,
  history: ChatEntry[],
  backboardContext: string | null,
  deviceId: string,
): Promise<string> {
  const fallback = getFallbackChat(session.task);
  const current = getCurrentContext(session);
  const recentApps = getRecentApps(session);
  const elapsedMin = Math.max(
    0,
    Math.floor((Date.now() - session.startTime) / 60000),
  );
  const focusMin = Math.floor(session.focusSec / 60);
  const driftMin = Math.floor(session.driftSec / 60);
  const compactHistory = history.slice(-MAX_HISTORY_MESSAGES);

  const prompt = [
    AI_COPY.chatTone,
    AI_COPY.chatToneDetail,
    "You are a small desktop ghost companion helping the user keep focus and take the next tiny step.",
    `Current task: "${session.task}"`,
    `Current app: "${current.app}" (${current.category === "distraction" ? "drifting" : "focused"})`,
    `Session: ${elapsedMin} min elapsed, ${session.switchCount} switches, ${focusMin}m focused, ${driftMin}m drifting`,
    `Recent apps: ${recentApps.join(", ") || "none"}`,
    ...describePast(
      "Historical patterns from past sessions (use sparingly to personalize responses)",
      backboardContext,
    ).map(replaceDistraction),
    `Latest user message: "${userMessage}"`,
    `Previous chat: ${JSON.stringify(compactHistory)}`,
    AI_COPY.chatFormat,
    AI_COPY.chatConstraint,
    AI_COPY.chatReplyConstraint,
    AI_COPY.chatNoLecture,
    "Avoid phrases like: 'It sounds like...', 'What aspects of...', 'How are you approaching...', 'Can you elaborate...', 'That sounds like a clear step...'.",
    "Prefer action-oriented responses over broad reflective questions.",
    "Do not shame or scold the user.",
    "Behavior pattern:",
    "- Relevant question: answer directly first, then give one tiny next step.",
    "- Stuck message: acknowledge, then give one concrete next move or ask for one specific missing detail.",
    "- Off-track harmless question: answer briefly, then gently redirect to the current task.",
    "- Clear next step from user: affirm it, then tell them what to do next.",
    "Examples:",
    "Bad: it sounds like finding a title is proving tricky. what aspects are difficult to pin down?",
    "Good: got you. send me your topic and main stance, and i'll help turn it into 3 title options.",
    "Bad: how are you approaching that calculation?",
    "Good: nice, add the numbers first. once you have the total, divide by how many values there are.",
    "Bad: what will you do with that total once you've added everyone up?",
    "Good: good. after the total, count how many values you have and divide by that count.",
    "Relevant question example:",
    "User: How do I find the mean?",
    "Good: add all the numbers, then divide by how many numbers there are. start by getting the total first.",
    "Off-track question example:",
    "User: what's the best fast food place?",
    "Good: taco bell is solid if you want cheap and quick. tiny redirect though, let's finish this focus step first.",
    "App name example:",
    "User: should i write this in Google Docs?",
    "Good: Google Docs works. start with a rough title.",
    "Stuck example:",
    "User: I'm stuck on my speech title.",
    "Good: got you. give me the topic and whether you're trying to persuade or inform, and i'll help make a few title options.",
    "Clear next step example:",
    "User: I have to add everyone up.",
    "Good: yep, that's the right move. add them carefully, then count how many people are in the list.",
    AI_COPY.wording,
    AI_COPY.voice,
    AI_COPY.lowercase,
    AI_COPY.appNames,
  ].join("\n");

  const text = applyVoiceRules(
    await generateText(prompt),
    session.task,
    userMessage,
    recentApps,
  );

  if (text && BACKBOARD_ENABLED) {
    await saveChatMemory(deviceId, {
      userMessage: userMessage,
      ghostResponse: text,
      sessionTask: session.task,
      timestamp: Date.now(),
    });
  }

  return text || fallback;
}

export async function geminiGenerateInsight(
  session: SessionStateForAI,
  backboardContext: string | null,
): Promise<string> {
  const fallback = getFallbackInsight(session);
  const recentApps = getRecentApps(session, 8);
  const trail = buildTrail(session.switchLog);
  const suggestion =
    backboardContext === null
      ? "give one concrete suggestion for next time, based on this session."
      : "give one concrete suggestion informed by the user's historical patterns from Backboard. If no history exists, suggest something based on this session's stats.";

  const prompt = [
    AI_COPY.insightTone,
    `Write a ghost trail insight in exactly 2 short sentences.`,
    `Sentence 1: describe the specific attention pattern visible in the trail, naming the actual apps. Be specific, not generic.`,
    `Sentence 2: ${suggestion}`,
    `Task: "${session.task}"`,
    // Both, because with only the target, sessions that ended early were
    // described as if they ran the whole time
    `Actual session length: ${formatTime(session.focusSec + session.driftSec)}, not counting time away. If you mention how long the session was, use this.`,
    `Planned length: ${session.durationMin} min`,
    `Focus rate: ${getFocusPct(session)}%`,
    `Switches: ${session.switchCount}`,
    `Recent apps: ${recentApps.join(", ") || "none"}`,
    ...describeTrail(trail),
    ...describePast(
      "Historical patterns from past sessions (compare against today if relevant)",
      backboardContext,
    ).map(replaceDistraction),
    AI_COPY.wording,
    `Casual tone. No preamble, no labels, no markdown. Return only the two sentences.`,
    AI_COPY.voice,
    AI_COPY.lowercase,
  ].join("\n");

  const model = getModel();
  if (!model) return fallback;

  try {
    const result = await withTimeout(
      generateText(prompt),
      6000,
    );
    const text = normalizeOutput(result || "");
    // The prompt asks for this, but the model doesn't always listen. The task is
    // the user's own words, so those can stay.
    const breaksVoice = /distract|\u2014/i.test(text.replaceAll(session.task, ""));
    return text && !breaksVoice ? text : fallback;
  } catch {
    return fallback;
  }
}
