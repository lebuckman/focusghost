import NudgeGhost from "./NudgeGhost";
import { IDLE_COPY } from "./nudgeCopy";

// The sleeping ghost and the text in the middle of the idle overlay. The
// dimming, the hint and the input live in NudgeIdleWindow. Under reduced
// motion the CSS turns off the ring, the zzz and the breathing.
export default function NudgeIdle() {
  return (
    <>
      <div
        style={{
          position: "relative",
          width: 320,
          height: 320,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* One pulse ring as the overlay comes up */}
        <div className="fg-idle-ring" />
        <div className="fg-idle-zzz" aria-hidden="true">
          <span>z</span>
          <span>z</span>
          <span>z</span>
        </div>
        <NudgeGhost tint="var(--fg-ghost-sleepy)" size={196} mood="sleepy" />
      </div>

      <div style={{ textAlign: "center", marginTop: 18 }}>
        <h1
          style={{
            fontSize: 34,
            fontWeight: 500,
            color: "var(--fg-text-strong)",
            margin: "0 0 10px",
            letterSpacing: "-0.01em",
            textWrap: "balance",
          }}
        >
          {IDLE_COPY.headline}
        </h1>
        <p
          style={{
            fontSize: 17,
            fontWeight: 400,
            color: "var(--fg-text-muted)",
            margin: 0,
            textWrap: "pretty",
          }}
        >
          {IDLE_COPY.body}
        </p>
      </div>
    </>
  );
}
