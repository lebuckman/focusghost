import { useMemo, type CSSProperties } from "react";
import { PrimaryButton } from "../components/Controls";
import GhostTrail from "../components/GhostTrail";
import GhostTrailPopup from "../components/GhostTrailPopup";
import ScrollArea from "../components/ScrollArea";
import TopCard from "../components/TopCard";
import WiggleGhost from "../components/WiggleGhost";
import { fmtMin } from "../activityText";
import { GHOST_LOOKS } from "../nudges/ghostLooks";
import { buildTrail } from "../../shared/ghostTrail";
import type { SessionRecapPayload } from "../../shared/ipc-contract";

// Matches Recap in DESIGN.md

interface Props {
  recap: SessionRecapPayload;
  appIcons: Record<string, string>; // app name → image data
  onNewSession: () => void;
}

const LABEL: CSSProperties = {
  margin: 0,
  font: "var(--fg-type-label)",
  color: "var(--fg-text-muted)",
};

// A number over what it counts. The label comes first for screen readers.
function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column-reverse",
        alignItems: "center",
        gap: 3,
      }}
    >
      <dt style={LABEL}>{label}</dt>
      <dd
        style={{
          margin: 0,
          font: "500 16px/20px var(--fg-mono)",
          fontVariantNumeric: "tabular-nums",
          color: "var(--fg-text-strong)",
        }}
      >
        {value}
      </dd>
    </div>
  );
}

export default function SessionRecap({ recap, appIcons, onNewSession }: Props) {
  const { switchLog, totalSwitches, nudgesReceived, insight } = recap;
  const totalSec = recap.focusSec + recap.driftSec;
  const plannedSec = Math.max(1, recap.durationMin * 60);
  const trail = useMemo(() => buildTrail(switchLog), [switchLog]);
  const { tint, mood } = GHOST_LOOKS.calm;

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
      <TopCard
        ghost={
          <div
            style={{
              flexShrink: 0,
              width: 104,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <WiggleGhost
              tint={tint}
              mood={mood}
              glow="drop-shadow(0 0 5px rgba(45,212,191,0.5)) drop-shadow(0 0 14px rgba(45,212,191,0.35))"
              size={72}
            />
          </div>
        }
        status="session complete"
        statusColor="var(--fg-text-muted)"
        time={
          <>
            {fmtMin(totalSec)}
            <span
              style={{
                marginLeft: 10,
                fontSize: 14,
                lineHeight: 1,
                letterSpacing: 0,
                color: "var(--fg-text-muted)",
              }}
            >
              of {recap.durationMin}m
            </span>
          </>
        }
        task={recap.task}
        progress={Math.min(1, totalSec / plannedSec) * 100}
        progressLabel="time completed"
      />

      <ScrollArea fade={16} style={{ padding: "0 12px 16px 24px" }}>
        <dl
          style={{
            // As wide as the top card, 8px below it
            margin: "8px -12px 0",
            padding: "13px 8px 12px",
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            background: "var(--fg-card)",
            border: "0.5px solid var(--fg-border)",
            borderRadius: "var(--fg-radius-card)",
          }}
        >
          <Stat value={fmtMin(recap.focusSec)} label="focused" />
          <Stat value={fmtMin(recap.driftSec)} label="drifting" />
          <Stat value={fmtMin(recap.idleSec)} label="idle" />
          <Stat
            value={totalSwitches}
            label={totalSwitches === 1 ? "switch" : "switches"}
          />
          <Stat
            value={nudgesReceived}
            label={nudgesReceived === 1 ? "nudge" : "nudges"}
          />
        </dl>

        <h2 style={{ ...LABEL, marginTop: 24 }}>insight</h2>
        {/* Always here, so screen readers read the insight when it arrives */}
        {/* Room for 3 lines, so the trail below doesn't jump when it does */}
        <div role="status" style={{ display: "flow-root", minHeight: 70 }}>
          {insight === "" ? (
            <div
              role="img"
              aria-label="loading the insight"
              style={{
                marginTop: 12,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              <div className="fg-insight-bar" style={{ width: "94%" }} />
              <div className="fg-insight-bar" style={{ width: "62%" }} />
            </div>
          ) : (
            <p
              style={{
                margin: "7px 0 0",
                fontSize: 13.5,
                lineHeight: "21px",
                textWrap: "pretty",
                overflowWrap: "anywhere",
              }}
            >
              {insight}
            </p>
          )}
        </div>

        {/* Nothing to draw when no app was read, for example without permission */}
        {trail.stops.length > 0 && (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: 16,
                margin: "24px 0 16px",
              }}
            >
              <h2 style={LABEL}>ghost trail</h2>
              <GhostTrailPopup />
            </div>
            <GhostTrail
              trail={trail}
              sessionId={switchLog[0].timestamp}
              appIcons={appIcons}
            />
          </>
        )}
      </ScrollArea>

      <div style={{ flexShrink: 0, padding: "8px 12px 12px" }}>
        <PrimaryButton onClick={onNewSession}>start new session</PrimaryButton>
      </div>
    </div>
  );
}
