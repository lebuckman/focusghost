import { useRef, type WheelEvent } from "react";
import { useReducedMotion } from "../nudges/useReducedMotion";

const MAX_PULL = 28; // px
const PULL_PER_PX = 0.3; // of wheel movement, less the further it's pulled
const FOLLOW_MS = 45; // how closely the area follows the pull
const RELEASE_MS = 110; // how fast the pull lets go
const COASTING = 0.7; // of the fastest scroll in this pull
const NEW_PULL_MS = 150; // without scrolling past the end

// Scrolling past an end pulls the area a little, then it eases back. Goes on
// the element that scrolls. It only moves that element and never cancels the
// event, so native scrolling isn't affected. Custom, because Electron's
// scrollBounce is macOS only.
export function useElasticScroll() {
  const reduced = useReducedMotion();
  const pull = useRef({ target: 0, current: 0, lastFrame: 0 });
  const push = useRef({ fastest: 0, at: 0 });

  return (e: WheelEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const room = el.scrollHeight - el.clientHeight;
    if (reduced || room < 2) return;

    // A mouse wheel can report lines instead of pixels
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    const pastTop = delta < 0 && el.scrollTop <= 0;
    const pastEnd = delta > 0 && el.scrollTop >= room - 1;
    if (!pastTop && !pastEnd) return;

    // A trackpad keeps sending events for about a second after the fingers
    // lift, each slower than the last. Skip those, or the area can't ease back.
    const last = push.current;
    if (e.timeStamp - last.at > NEW_PULL_MS) last.fastest = 0;
    last.at = e.timeStamp;
    last.fastest = Math.max(last.fastest, Math.abs(delta));
    if (Math.abs(delta) < last.fastest * COASTING) return;

    const p = pull.current;
    const give = 1 - Math.abs(p.target) / MAX_PULL;
    const next = p.target - delta * PULL_PER_PX * give;
    p.target = Math.max(-MAX_PULL, Math.min(MAX_PULL, next));
    if (p.lastFrame) return; // already moving

    // Based on time, not frames, so it's the same speed on every screen
    const step = (now: number) => {
      const elapsed = Math.min(40, Math.max(0, now - p.lastFrame));
      p.lastFrame = now;
      p.current +=
        (p.target - p.current) * (1 - Math.exp(-elapsed / FOLLOW_MS));
      p.target *= Math.exp(-elapsed / RELEASE_MS);
      if (Math.abs(p.current) < 0.2 && Math.abs(p.target) < 0.2) {
        pull.current = { target: 0, current: 0, lastFrame: 0 };
        el.style.transform = "";
        return;
      }
      el.style.transform = `translateY(${p.current.toFixed(2)}px)`;
      requestAnimationFrame(step);
    };
    p.lastFrame = performance.now();
    requestAnimationFrame(step);
  };
}
