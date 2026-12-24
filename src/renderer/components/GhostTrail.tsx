import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type { GhostTrail as Trail, TrailStretch } from "../../shared/ghostTrail";
import { deriveSubLabel, fmtMin, ONE_LINE } from "../activityText";
import { GHOST_LOOKS } from "../nudges/ghostLooks";
import NudgeGhost from "../nudges/NudgeGhost";
import { useReducedMotion } from "../nudges/useReducedMotion";
import AppIcon from "./AppIcon";

// See Recap in DESIGN.md. The rules for rows and tags are in ghostTrail.ts, and
// the motion is in index.css.

const TILE = 40;
const INDENT = 40; // how much further right drifting stops sit
const BEND = 56; // how far before a tile the line starts to turn
const GHOST = 36;
const GHOST_HEIGHT = 40;
const TAIL = 14; // from the last row to the ghost, when it waits at the end
const MAX_APPS = 3; // the rest become one line, as in recent activity

type Point = { x: number; y: number };

// Straight down, with a smooth turn into and out of drifting
function buildPath(points: Point[]): string {
  return points
    .map(({ x, y }, i) => {
      if (i === 0) return `M ${x} ${y}`;
      const { x: from } = points[i - 1];
      if (x === from) return `V ${y}`;
      const middle = y - BEND / 2;
      return `V ${y - BEND} C ${from} ${middle} ${x} ${middle} ${x} ${y}`;
    })
    .join(" ");
}

// The last session whose trail was drawn. Outside the component, so a visit to
// settings doesn't draw it again.
let drawnSession: number | null = null;

const LINE: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  gap: 12,
  fontSize: 12,
  lineHeight: "17px",
  color: "var(--fg-text-muted)",
};

function Time({ sec }: { sec: number | null }) {
  if (sec === null) return null; // a recap saved without times
  return (
    <span
      style={{
        flexShrink: 0,
        font: "var(--fg-type-data)",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {fmtMin(sec)}
    </span>
  );
}

function getLines({ isDrifting, apps }: TrailStretch) {
  if (isDrifting) {
    const title = deriveSubLabel(apps[0].title ?? undefined, apps[0].app);
    return title ? [{ text: title, sec: null }] : [];
  }
  if (apps.length === 1) return [];
  const lines = apps
    .slice(0, MAX_APPS)
    .map(({ app, sec }) => ({ text: app, sec }));
  const rest = apps.slice(MAX_APPS);
  if (rest.length > 0) {
    const sec = rest.some((app) => app.sec === null)
      ? null
      : rest.reduce((sum, app) => sum + (app.sec ?? 0), 0);
    lines.push({ text: `${rest.length} more`, sec });
  }
  return lines;
}

function Row({ stretch, icon }: { stretch: TrailStretch; icon?: string }) {
  const { isDrifting, tag, sec, apps } = stretch;
  return (
    <li
      style={{
        display: "flex",
        gap: 12,
        minHeight: TILE,
        paddingLeft: isDrifting ? INDENT : 0,
      }}
    >
      <AppIcon
        app={apps[0].app}
        icon={icon}
        size="trail"
        ring={isDrifting ? "var(--fg-drifting)" : undefined}
      />
      <div style={{ flex: 1, minWidth: 0, paddingTop: 2 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            font: "var(--fg-type-row)",
            color: "var(--fg-text-strong)",
          }}
        >
          <span style={ONE_LINE}>
            {apps.length > 1 ? "focused" : apps[0].app}
          </span>
          {/* The indent and the ring, for screen readers */}
          {isDrifting && <span className="sr-only">drifting</span>}
          {tag && (
            <span
              style={{
                flexShrink: 0,
                font: "var(--fg-type-label)",
                color: isDrifting
                  ? "var(--fg-drifting)"
                  : "var(--fg-text-muted)",
              }}
            >
              {tag}
            </span>
          )}
          <span style={{ marginLeft: "auto", display: "flex" }}>
            <Time sec={sec} />
          </span>
        </div>
        {getLines(stretch).map((line, i) => (
          <div key={i} style={LINE}>
            <span style={ONE_LINE}>{line.text}</span>
            <Time sec={line.sec} />
          </div>
        ))}
      </div>
    </li>
  );
}

interface Props {
  trail: Trail; // with at least one stop
  sessionId: number;
  appIcons: Record<string, string>;
}

export default function GhostTrail({ trail, sessionId, appIcons }: Props) {
  const { stretches, ghostIndex } = trail;
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(drawnSession !== sessionId);
  // For good, so turning reduced motion back off doesn't draw it again
  if (reduced && play) setPlay(false);
  useEffect(() => {
    drawnSession = sessionId;
  }, [sessionId]);

  // Rows have different heights, so the line needs to know where they ended up.
  // Before paint, so it never shows in the wrong place.
  const list = useRef<HTMLOListElement>(null);
  const [layout, setLayout] = useState({ tops: [] as number[], height: 0 });
  useLayoutEffect(() => {
    if (!list.current) return;
    const rows = Array.from(list.current.children) as HTMLElement[];
    setLayout({
      tops: rows.map((row) => row.offsetTop),
      height: list.current.offsetHeight,
    });
  }, [stretches]);

  const hasDrift = ghostIndex !== -1;
  const ghostTop = hasDrift
    ? (layout.tops[ghostIndex] ?? 0)
    : layout.height + TAIL;
  const points = layout.tops.map((top, i) => ({
    x: TILE / 2 + (stretches[i]?.isDrifting ? INDENT : 0),
    y: top + TILE / 2,
  }));
  // The line goes on to the ghost at the end
  if (!hasDrift) points.push({ x: TILE / 2, y: ghostTop });

  const look = hasDrift ? GHOST_LOOKS.concerned : GHOST_LOOKS.calm;
  const glow = (percent: number) =>
    `color-mix(in srgb, ${look.state} ${percent}%, transparent)`;

  return (
    <div
      className={play ? "fg-trail-play" : undefined}
      style={{
        position: "relative",
        paddingBottom: hasDrift ? 0 : TAIL + GHOST_HEIGHT,
      }}
    >
      <svg
        aria-hidden="true"
        width="100%"
        height="100%"
        fill="none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          overflow: "visible",
          filter: "drop-shadow(0 0 5px rgba(45,212,191,0.35))",
        }}
      >
        <path
          className="fg-trail-line"
          d={buildPath(points)}
          pathLength={1}
          stroke="var(--fg-accent)"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>

      {/* Before the rows, so it passes behind the tiles on its way down */}
      <div
        className="fg-trail-ghost"
        style={
          {
            top: ghostTop,
            left: (TILE - GHOST) / 2,
            "--fg-trail-ride": `${-ghostTop}px`,
          } as CSSProperties
        }
      >
        <NudgeGhost
          tint={look.tint}
          mood={look.mood}
          blush={look.blush}
          glow={`drop-shadow(0 0 3px ${glow(50)}) drop-shadow(0 0 7px ${glow(35)})`}
          size={GHOST}
        />
      </div>

      <ol
        ref={list}
        style={{
          position: "relative",
          margin: 0,
          padding: 0,
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {stretches.map((stretch, i) => (
          <Row key={i} stretch={stretch} icon={appIcons[stretch.apps[0].app]} />
        ))}
      </ol>
    </div>
  );
}
