import type { CSSProperties, ReactNode, Ref } from "react";
import { useElasticScroll } from "./useElasticScroll";

interface Props {
  fade: number; // px at the bottom that fade out
  style?: CSSProperties; // padding and layout of the content
  ref?: Ref<HTMLDivElement>; // the element that scrolls
  children: ReactNode;
}

// Fills the space left on a screen, and fades out at the bottom so it's clear
// there's more. Keep the bottom padding at least as tall as the fade, or the
// last item stays faded at the end. The scrollbar takes 12px on the right, so the
// right padding is 12px less than the left.
//
// Three layers, because the fade hides part of everything inside it. The focus
// ring is on the outer one, where it stays whole.
export default function ScrollArea({ fade, style, ref, children }: Props) {
  const onWheel = useElasticScroll();
  const mask = `linear-gradient(#000 calc(100% - ${fade}px), transparent)`;
  return (
    <div className="fg-scroll-area">
      <div style={{ height: "100%", overflow: "hidden", maskImage: mask }}>
        <div
          ref={ref}
          className="fg-scroll"
          // Tab scrolls controls clear of the fade, with room for their ring
          style={{ scrollPadding: `8px 0 ${fade + 8}px`, ...style }}
          onWheel={onWheel}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
