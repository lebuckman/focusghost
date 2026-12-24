import { useEffect, useState, type CSSProperties } from "react";
import AppIcon from "../components/AppIcon";
import { EndSessionButton } from "../components/Controls";
import ScrollArea from "../components/ScrollArea";
import SpeechBubble from "../components/SpeechBubble";
import { GHOST_LOOKS } from "../nudges/ghostLooks";
import NudgeGhost from "../nudges/NudgeGhost";
import { useCatchUp } from "../nudges/useCatchUp";
import { useWelcomeBack } from "../nudges/useWelcomeBack";
import type { SessionUpdate, SwitchEntry } from "../../shared/ipc-contract";

// Matches Active Session in DESIGN.md

interface Props {
  task: string;
  durationMin: number;
  sessionUpdate: SessionUpdate;
  onOpenChat: () => void;
  hintSeen: boolean; // the first session bubble has had its time
  onHintSeen: () => void;
}

const MONO: CSSProperties = {
  fontFamily: "var(--fg-mono)",
  fontWeight: 500,
  fontVariantNumeric: "tabular-nums",
};

const ONE_LINE: CSSProperties = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
};

function fmtCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function fmtDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}

// Extracts sub-context from a window title, stripping app-name suffixes.
// "App.jsx — focusghost — Visual Studio Code" → "App.jsx"
// "#general — Discord" → "#general"
// Returns null when result equals the app name (nothing useful to show).
function deriveSubLabel(
  title: string | undefined,
  appName: string,
): string | null {
  if (!title) return null;
  const knownSuffixes = [
    "Visual Studio Code", "VS Code", "Discord", "Google Chrome", "Safari",
    "Firefox", "Notion", "Obsidian", "Slack", "Figma", "Spotify",
  ];
  let result = title;
  for (const suffix of [appName, ...knownSuffixes]) {
    const escaped = suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result
      .replace(new RegExp(`\\s*[\\-—|]\\s*${escaped}.*$`, "i"), "")
      .trim();
  }
  if (!result || result.toLowerCase() === appName.toLowerCase()) return null;
  return result;
}

// False while the window is collapsed or minimized
function usePageVisible(): boolean {
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return visible;
}

const HINT_DELAY_MS = 2_000;
const HINT_MS = 10_000;

// The first session bubble only counts as seen after its full time on screen.
// Anything that gets in the way makes it start over.
function useFirstSessionHint(canShow: boolean, onSeen: () => void): boolean {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!canShow) return;
    const open = setTimeout(() => setShow(true), HINT_DELAY_MS);
    const close = setTimeout(onSeen, HINT_DELAY_MS + HINT_MS);
    return () => {
      clearTimeout(open);
      clearTimeout(close);
      setShow(false);
    };
  }, [canShow, onSeen]);
  return show;
}

// Neutral rows stay unmarked until #30, because neutral time shows as focused
function getMark(row: SwitchEntry) {
  if (row.category !== "distraction") return null;
  return row.blocked ? GHOST_LOOKS.angry : GHOST_LOOKS.concerned;
}

function Total({ value, label }: { value: string | number; label: string }) {
  return (
    <span>
      <span style={{ ...MONO, color: "var(--fg-text)", marginRight: 3 }}>
        {value}
      </span>{" "}
      {label}
    </span>
  );
}

type ActivityEntry = { title: string | null; sec: number };

type ActivityGroup = {
  key: number;
  app: string;
  mark: ReturnType<typeof getMark>;
  entries: ActivityEntry[]; // newest first, one per tab, channel or file
};

// Back-to-back rows in one app share an entry, until the user starts or stops
// drifting there. Rows come newest first.
function groupRows(rows: SwitchEntry[]): ActivityGroup[] {
  const groups: ActivityGroup[] = [];
  for (const row of rows) {
    const mark = getMark(row);
    const title = deriveSubLabel(row.title, row.app);
    const sec = row.activeSec ?? 0;
    const last = groups[groups.length - 1];
    if (last?.app !== row.app || last.mark !== mark) {
      const entries = [{ title, sec }];
      groups.push({ key: row.timestamp, app: row.app, mark, entries });
      continue;
    }
    last.key = row.timestamp; // the oldest row, so it stays the same
    // Going back to a tab adds to its time instead of listing it twice
    const same = last.entries.find((entry) => entry.title === title);
    if (same) same.sec += sec;
    else last.entries.push({ title, sec });
  }
  return groups;
}

// Keeps one busy app from filling the list
const MAX_TITLES = 3;

function getLines({ app, entries }: ActivityGroup): ActivityEntry[] {
  const lines = entries
    .slice(0, MAX_TITLES)
    .map(({ title, sec }) => ({ title: title ?? app, sec }));
  const rest = entries.slice(MAX_TITLES);
  if (rest.length > 0) {
    const sec = rest.reduce((sum, entry) => sum + entry.sec, 0);
    lines.push({ title: `${rest.length} more`, sec });
  }
  return lines;
}

const TITLE: CSSProperties = {
  ...ONE_LINE,
  fontSize: 12,
  lineHeight: "17px",
  color: "var(--fg-text-muted)",
};

function RowTime({ sec, isCurrent }: { sec: number; isCurrent: boolean }) {
  return (
    <span
      style={{
        flexShrink: 0,
        font: "var(--fg-type-data)",
        fontVariantNumeric: "tabular-nums",
        color: isCurrent ? "var(--fg-text-strong)" : "var(--fg-text-muted)",
      }}
    >
      {fmtDuration(sec)}
    </span>
  );
}

function ActivityRow({
  group,
  icon,
  status,
}: {
  group: ActivityGroup;
  icon: string | undefined;
  status: "now" | "paused" | null; // null for earlier rows
}) {
  const { app, mark, entries } = group;
  const isSingle = entries.length === 1;
  const [{ title, sec }] = entries;
  const statusText = status && (
    <span
      style={{
        flexShrink: 0,
        fontSize: 12,
        lineHeight: "18px",
        fontWeight: 600,
        color: "var(--fg-text-strong)",
      }}
    >
      {status}
    </span>
  );
  return (
    <div
      style={{
        display: "flex",
        alignItems: isSingle ? "center" : "flex-start",
        gap: 12,
        padding: "7px 0",
      }}
    >
      <AppIcon app={app} icon={icon} />
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            font: "var(--fg-type-row)",
            color: "var(--fg-text-strong)",
          }}
        >
          <span style={ONE_LINE}>{app}</span>
          {mark && (
            <span
              style={{
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontSize: 12,
                fontWeight: 400,
                color: mark.state,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: mark.state,
                }}
              />
              {mark.word}
            </span>
          )}
          {!isSingle && (
            <span style={{ marginLeft: "auto", display: "flex" }}>
              {statusText}
            </span>
          )}
        </div>
        {isSingle
          ? title && <div style={TITLE}>{title}</div>
          : getLines(group).map((line, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <span style={TITLE}>{line.title}</span>
                <RowTime sec={line.sec} isCurrent={status !== null && i === 0} />
              </div>
            ))}
      </div>
      {isSingle && (
        <div
          style={{
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 1,
          }}
        >
          {statusText}
          <RowTime sec={sec} isCurrent={status !== null} />
        </div>
      )}
    </div>
  );
}

export default function ActiveSession({
  task,
  durationMin,
  sessionUpdate: latestUpdate,
  onOpenChat,
  hintSeen,
  onHintSeen,
}: Props) {
  const { shown: sessionUpdate, idleNote } = useCatchUp(latestUpdate);
  const { elapsedSec, switchCount } = sessionUpdate;
  const durationSec = durationMin * 60;
  const progress =
    Math.min(1, elapsedSec / Math.max(1, durationSec)) * 100;

  const isPaused = sessionUpdate.category === "inactive";
  const welcomeBack = useWelcomeBack(sessionUpdate.category);
  const isVisible = usePageVisible();
  const showHint = useFirstSessionHint(
    !hintSeen && isVisible && !isPaused && !welcomeBack,
    onHintSeen,
  );

  const look = GHOST_LOOKS[sessionUpdate.ghostState];
  const ghost = welcomeBack ? GHOST_LOOKS.calm : look;
  const glow = (percent: number) =>
    `color-mix(in srgb, ${ghost.state} ${percent}%, transparent)`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        fontFamily: "var(--fg-font)",
        color: "var(--fg-text)",
      }}
    >
      {/* Top card. Above the rest, because the bubble hangs over its edge. */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          flexShrink: 0,
          display: "flex",
          margin: "2px 12px 0",
          background: "var(--fg-card)",
          border: "0.5px solid var(--fg-border)",
          borderRadius: "var(--fg-radius-card)",
        }}
      >
        <button
          className="fg-session-ghost fg-focus-inside"
          onClick={onOpenChat}
          aria-label="chat with ghost"
          title="chat with ghost"
        >
          <span>
            <NudgeGhost
              tint={ghost.tint}
              mood={ghost.mood}
              blush={ghost.blush}
              glow={`drop-shadow(0 0 5px ${glow(50)}) drop-shadow(0 0 14px ${glow(35)})`}
              size={72}
            />
          </span>
          <SpeechBubble
            text={
              welcomeBack
                ? "welcome back"
                : showHint
                  ? "click me if you want to talk"
                  : null
            }
            note={welcomeBack ? idleNote : null}
          />
        </button>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            padding: "18px 18px 22px 4px",
            display: "flex",
            flexDirection: "column",
            gap: 5,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              fontSize: 12.5,
              lineHeight: "16px",
              fontWeight: 500,
              color: look.state,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: look.state,
              }}
            />
            {look.word}
          </div>
          <div
            role="timer"
            aria-label="time left"
            style={{
              font: "var(--fg-type-timer)",
              fontVariantNumeric: "tabular-nums",
              letterSpacing: "-0.03em",
              color: "var(--fg-text-strong)",
            }}
          >
            {fmtCountdown(Math.max(0, durationSec - elapsedSec))}
          </div>
          <div
            style={{
              font: "var(--fg-type-task)",
              color: "var(--fg-text-strong)",
              textWrap: "pretty",
              overflowWrap: "anywhere",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {task}
          </div>
        </div>

        {/* Its own layer, so the corners clip the line but not the bubble */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "var(--fg-radius-card)",
            overflow: "hidden",
            pointerEvents: "none",
          }}
        >
          <div
            role="progressbar"
            aria-label="session progress"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: 3,
              background: "var(--fg-fill-icon)",
            }}
          >
            <div
              className="fg-session-progress"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div
        style={{
          flexShrink: 0,
          // Equal sides keep the middle total centered, so a longer time
          // doesn't push the others
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          whiteSpace: "nowrap",
          padding: "16px 24px 0",
          font: "var(--fg-type-secondary)",
          color: "var(--fg-text-muted)",
        }}
      >
        <Total value={fmtDuration(sessionUpdate.focusSec)} label="focused" />
        <Total value={fmtDuration(sessionUpdate.driftSec)} label="drifting" />
        <span style={{ textAlign: "right" }}>
          <Total
            value={switchCount}
            label={switchCount === 1 ? "switch" : "switches"}
          />
        </span>
      </div>

      <div
        style={{
          flexShrink: 0,
          padding: "20px 24px 4px",
          font: "var(--fg-type-label)",
          color: "var(--fg-text-muted)",
        }}
      >
        recent activity
      </div>
      <ScrollArea fade={28} style={{ padding: "0 12px 28px 24px" }}>
        {groupRows(sessionUpdate.recentSwitches).map((group, i) => (
          <ActivityRow
            key={group.key}
            group={group}
            icon={sessionUpdate.appIcons?.[group.app]}
            status={i > 0 ? null : isPaused ? "paused" : "now"}
          />
        ))}
      </ScrollArea>

      <div style={{ flexShrink: 0, padding: "8px 12px 12px" }}>
        <EndSessionButton />
      </div>
    </div>
  );
}
