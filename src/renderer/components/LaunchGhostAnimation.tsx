import { useEffect, useState } from "react";
import { useReducedMotion } from "../nudges/useReducedMotion";
import WiggleGhost from "./WiggleGhost";

// The ghost on the task declaration screen. Once per app launch it climbs out
// of a portal. See Opening animation in DESIGN.md. The timeline is in index.css.

// Outside the component, so it outlasts visits to other screens
let hasPlayed = false;

export default function LaunchGhostAnimation() {
  const reduced = useReducedMotion();
  const [play, setPlay] = useState(!hasPlayed);
  // Not setPlay(false) at the end, because that would make the floating skip
  const [isOver, setIsOver] = useState(false);
  // For good, so turning reduced motion back off doesn't play it again
  if (reduced && play) setPlay(false);
  // Set right away, so leaving early counts as played
  useEffect(() => {
    hasPlayed = true;
  }, []);

  return (
    <div
      className={play ? "fg-opening fg-opening-play" : "fg-opening"}
      aria-hidden="true"
    >
      <div className="fg-opening-portal">
        <span className="fg-opening-disc" />
        <span className="fg-opening-ring" />
        <span className="fg-opening-ring fg-opening-ring-inner" />
      </div>
      <div className="fg-opening-crop">
        <div
          className="fg-opening-ghost"
          onAnimationEnd={(e) => {
            if (e.target === e.currentTarget) setIsOver(true);
          }}
        >
          <WiggleGhost
            disabled={play && !isOver}
            tint="var(--fg-ghost-calm)"
            mood="open"
            glow="drop-shadow(0 0 6px rgba(45,212,191,0.5)) drop-shadow(0 0 18px rgba(45,212,191,0.35))"
            size={92}
          />
        </div>
      </div>
    </div>
  );
}
