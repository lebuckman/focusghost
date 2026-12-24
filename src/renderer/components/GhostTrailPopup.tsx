import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { IconButton } from "./Controls";
import { InfoIcon } from "./Icons";

// The info button across from "ghost trail" and what it opens. See Ghost Trail Popup
// in DESIGN.md. The colors match the tags on the trail.

const EDGE = 12; // to the window's edges
const GAP = 4; // to the button

const TERMS = [
  { tag: "start", text: "where the session began" },
  {
    tag: "drift portal",
    text: "the first time you drifted away from your work",
    isDrifting: true,
  },
  {
    tag: "drift chain",
    text: "drifting from one app straight into another",
    isDrifting: true,
  },
  { tag: "recovery", text: "where you came back to work after drifting" },
];

export default function GhostTrailPopup() {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(EDGE);
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);

  // Below the button, or above it when there's no room. Never past an edge.
  useLayoutEffect(() => {
    if (!open || !button.current || !popup.current) return;
    const anchor = button.current.getBoundingClientRect();
    const height = popup.current.offsetHeight;
    const lowest = window.innerHeight - EDGE - height;
    const below = anchor.bottom + GAP;
    const above = anchor.top - GAP - height;
    setTop(Math.max(EDGE, below <= lowest ? below : Math.min(above, lowest)));
    popup.current.focus({ preventScroll: true });
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") close();
    // Nothing inside takes focus, so Tab would only leave it
    if (e.key === "Tab") e.preventDefault();
  };

  return (
    <>
      <IconButton
        ref={button}
        label="how the ghost trail works"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        style={{ marginRight: -9 }} // lines the icon up with the text edge
      >
        <InfoIcon />
      </IconButton>
      {/* Outside the scroll area, which would clip it */}
      {createPortal(
        // Wheel events would bubble in React and stretch the scroll area
        <div onWheel={(e) => e.stopPropagation()}>
          {/* Takes every click outside, the info button's too. Most of the window
              drags it, and those parts never get clicks of their own. */}
          {open && (
            <div
              className="fg-trail-popup-outside"
              onMouseDown={(e) => {
                e.preventDefault(); // focus goes back to the button instead
                close();
              }}
            />
          )}
          <div
            ref={popup}
            className={open ? "fg-trail-popup fg-open" : "fg-trail-popup"}
            role="dialog"
            aria-modal="true"
            aria-labelledby="fg-trail-popup-title"
            tabIndex={-1}
            onKeyDown={handleKeyDown}
            style={{ top, left: EDGE, right: EDGE }}
          >
            <h2 id="fg-trail-popup-title">how the ghost trail works</h2>
            <p>
              your first 5 stops this session, in order. back-to-back time in one
              app counts as one stop, unless you start or stop drifting there.
            </p>
            <dl>
              {TERMS.map(({ tag, text, isDrifting }) => (
                <Fragment key={tag}>
                  <dt style={{ color: isDrifting && "var(--fg-drifting)" }}>
                    {tag}
                  </dt>
                  <dd>{text}</dd>
                </Fragment>
              ))}
            </dl>
            <p>
              the ghost marks where you first drifted, or waits in the middle if
              these stops have no drifting.
            </p>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
