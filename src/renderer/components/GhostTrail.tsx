import { useEffect, useMemo, useState } from "react";
import type { GhostTrail as Trail } from "../../shared/ghostTrail";
import { GHOST_LOOKS } from "../nudges/ghostLooks";
import NudgeGhost from "../nudges/NudgeGhost";
import { useReducedMotion } from "../nudges/useReducedMotion";
import AppIcon from "./AppIcon";

// See Recap in DESIGN.md. The rules for stops and tags are in ghostTrail.ts, and
// the motion is in index.css.

const WIDTH = 332;
const STEP = 66.5; // between stops
const STOP_WIDTH = 66;
const TILE = 40;
const DIP = 30; // how much lower drifting stops sit

type Point = { x: number; y: number };

// A smooth curve, level at every stop
function buildPath(points: Point[]): string {
  return points
    .map(({ x, y }, i) => {
      if (i === 0) return `M ${x} ${y}`;
      const prev = points[i - 1];
      return `C ${prev.x + STEP / 2} ${prev.y} ${x - STEP / 2} ${y} ${x} ${y}`;
    })
    .join(" ");
}

function measurePath(d: string): number {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", d);
  return path.getTotalLength();
}

// The last session whose trail was drawn. Outside the component, so a visit to
// settings doesn't draw it again.
let drawnSession: number | null = null;

interface Props {
  trail: Trail; // with at least one stop
  sessionId: number;
  appIcons: Record<string, string>;
}

export default function GhostTrail({ trail, sessionId, appIcons }: Props) {
  const { shown, ghostIndex } = trail;
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(drawnSession !== sessionId);
  // For good, so turning reduced motion back off doesn't draw it again
  if (reduced && play) setPlay(false);
  useEffect(() => {
    drawnSession = sessionId;
  }, [sessionId]);

  const points = shown.map(({ isDrifting }, i) => ({
    x: WIDTH / 2 + (i - (shown.length - 1) / 2) * STEP,
    y: TILE / 2 + (isDrifting ? DIP : 0),
  }));
  const path = buildPath(points);
  const pathToGhost = buildPath(points.slice(0, ghostIndex + 1));
  const ghostAt = useMemo(() => {
    const total = measurePath(path);
    return total === 0 ? 0 : (measurePath(pathToGhost) / total) * 100;
  }, [path, pathToGhost]);

  const hasDip = shown.some((stop) => stop.isDrifting);
  const look = hasDip ? GHOST_LOOKS.concerned : GHOST_LOOKS.calm;
  const glow = (percent: number) =>
    `color-mix(in srgb, ${look.state} ${percent}%, transparent)`;

  return (
    <div
      className={play ? "fg-trail-play" : undefined}
      style={{
        position: "relative",
        width: WIDTH,
        height: hasDip ? 78 + DIP : 78,
      }}
    >
      <svg
        aria-hidden="true"
        width={WIDTH}
        height={78 + DIP}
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
          d={path}
          pathLength={1}
          stroke="var(--fg-accent)"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>

      <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
        {shown.map(({ app, isDrifting, tag }, i) => (
          <li
            key={i}
            style={{
              position: "absolute",
              left: points[i].x - STOP_WIDTH / 2,
              top: points[i].y - TILE / 2,
              width: STOP_WIDTH,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              whiteSpace: "nowrap",
            }}
          >
            <AppIcon
              app={app}
              icon={appIcons[app]}
              size="trail"
              ring={isDrifting ? "var(--fg-drifting)" : undefined}
            />
            <span
              style={{
                marginTop: 6,
                maxWidth: 64,
                overflow: "hidden",
                textOverflow: "ellipsis",
                fontSize: 12.5,
                lineHeight: "16px",
                fontWeight: 500,
                color: "var(--fg-text-strong)",
              }}
            >
              {app}
            </span>
            {/* The dip and the ring, for screen readers */}
            {isDrifting && <span className="sr-only">drifting</span>}
            <span
              style={{
                font: "var(--fg-type-label)",
                color: isDrifting ? "var(--fg-drifting)" : "var(--fg-text-muted)",
              }}
            >
              {tag}
            </span>
          </li>
        ))}
      </ol>

      <div
        className="fg-trail-ghost"
        style={{ offsetPath: `path("${path}")`, offsetDistance: `${ghostAt}%` }}
      >
        <NudgeGhost
          tint={look.tint}
          mood={look.mood}
          blush={look.blush}
          glow={`drop-shadow(0 0 3px ${glow(50)}) drop-shadow(0 0 7px ${glow(35)})`}
          size={36}
        />
      </div>
    </div>
  );
}
