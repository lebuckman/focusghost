import { useState, type ComponentProps } from "react";
import NudgeGhost from "../nudges/NudgeGhost";
import { useReducedMotion } from "../nudges/useReducedMotion";

interface Props extends ComponentProps<typeof NudgeGhost> {
  disabled?: boolean;
}

// The ghost where it isn't a button. A click makes it wiggle once and does
// nothing else, so it isn't a control: no tab stop, hidden from screen readers.
export default function WiggleGhost({ disabled = false, ...ghost }: Props) {
  const reduced = useReducedMotion();
  const [wiggling, setWiggling] = useState(false);
  // Its end is never reported if reduced motion stops it halfway
  if (reduced && wiggling) setWiggling(false);

  return (
    <div
      className={wiggling ? "fg-wiggle-ghost fg-wiggle-play" : "fg-wiggle-ghost"}
      aria-hidden="true"
      onMouseDown={(e) => e.preventDefault()} // the task field keeps focus
      onClick={() => {
        if (!disabled && !reduced) setWiggling(true);
      }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setWiggling(false);
      }}
    >
      <NudgeGhost {...ghost} />
    </div>
  );
}
