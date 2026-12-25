import { useEffect, useState, type ReactNode } from "react";
import { SegmentedControl, Slider, Toggle } from "../components/Controls";
import GeminiKeyField from "../components/GeminiKeyField";
import ScreenHeader from "../components/ScreenHeader";
import ScrollArea from "../components/ScrollArea";
import type { AppSettings } from "../../shared/ipc-contract";
import { QUIET_PERIOD_MS } from "../../shared/nudge.config";

interface Props {
  settings: AppSettings;
  onChange: (patch: Partial<AppSettings>) => void;
}

const SENSITIVITIES = [
  { value: "gentle", text: "gentle" },
  { value: "balanced", text: "balanced" },
  { value: "strict", text: "strict" },
] as const;

function GroupLabel({
  first = false,
  children,
}: {
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <h2
      style={{
        margin: `${first ? 6 : 22}px 0 3px`,
        font: "var(--fg-type-label)",
        color: "var(--fg-text-muted)",
      }}
    >
      {children}
    </h2>
  );
}

function SettingText({
  name,
  description,
  value,
}: {
  name: string;
  description: string;
  value?: string; // at the right of the name
}) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          font: "500 13.5px/19px var(--fg-font)",
          color: "var(--fg-text-strong)",
        }}
      >
        {name}
        {value && (
          <span
            style={{
              font: "500 13px/19px var(--fg-mono)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {value}
          </span>
        )}
      </div>
      <div
        style={{
          marginTop: 1,
          font: "var(--fg-type-secondary)",
          color: "var(--fg-text-muted)",
        }}
      >
        {description}
      </div>
    </div>
  );
}

function ToggleSetting({
  name,
  description,
  on,
  onChange,
}: {
  name: string;
  description: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "9px 0",
      }}
    >
      <SettingText name={name} description={description} />
      <Toggle label={name} on={on} onChange={onChange} />
    </div>
  );
}

// Saved in seconds, shown in minutes
function MinutesSetting({
  name,
  description,
  seconds,
  disabled,
  onChange,
}: {
  name: string;
  description: string;
  seconds: number;
  disabled?: boolean;
  onChange: (seconds: number) => void;
}) {
  const minutes = Math.max(1, Math.round(seconds / 60));
  const valueText = `${minutes} min`;
  return (
    // Less space below, because the slider's click area already adds some
    <div style={{ padding: "9px 0 3px" }}>
      <SettingText name={name} description={description} value={valueText} />
      <div style={{ marginTop: 2 }}>
        <Slider
          label={name}
          min={1}
          max={10}
          value={minutes}
          valueText={valueText}
          disabled={disabled}
          onChange={(min) => onChange(min * 60)}
        />
      </div>
    </div>
  );
}

function GeminiKeySetting() {
  const [saved, setSaved] = useState<boolean | null>(null);
  useEffect(() => {
    window.electronAPI.hasSavedGeminiKey().then(setSaved);
  }, []);

  return (
    <div style={{ padding: "9px 0" }}>
      <SettingText
        name="Gemini key"
        description={`for real ghost chat replies and recap insights. ${
          saved
            ? "without it, they use built-in text"
            : "get a key at aistudio.google.com"
        }`}
      />
      <div style={{ marginTop: 9 }}>
        <GeminiKeyField saved={saved} onSavedChange={setSaved} />
      </div>
      {window.electronAPI.platform === "darwin" && (
        <div
          className="fg-key-note"
          style={{
            marginTop: 9,
            font: "var(--fg-type-secondary)",
            color: "var(--fg-text-muted)",
            opacity: saved === false ? 1 : 0,
            visibility: saved === false ? "visible" : "hidden",
          }}
        >
          macOS may ask to let FocusGhost use the keychain. choose "Always
          Allow" and it won't ask again.
        </div>
      )}
    </div>
  );
}

export default function Settings({ settings, onChange }: Props) {
  const nudgesOff = !settings.nudgeEnabled;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <ScreenHeader title="settings" />

      <ScrollArea fade={24} style={{ padding: "0 12px 24px 24px" }}>
        <GroupLabel first>nudges</GroupLabel>
        <ToggleSetting
          name="all nudges"
          description="turn off to stop every kind of nudge"
          on={settings.nudgeEnabled}
          onChange={(nudgeEnabled) => onChange({ nudgeEnabled })}
        />
        {/* These only affect nudges, so they're disabled with them. They keep
            their values for when nudges are back on. */}
        <div style={{ opacity: nudgesOff ? 0.65 : 1 }}>
          <div style={{ padding: "9px 0" }}>
            <SettingText
              name="time between nudges"
              description="idle and blocked nudges don't wait"
              value={`${QUIET_PERIOD_MS[settings.nudgeSensitivity] / 1000}s`}
            />
            <div style={{ marginTop: 9 }}>
              <SegmentedControl
                label="time between nudges"
                options={SENSITIVITIES}
                value={settings.nudgeSensitivity}
                disabled={nudgesOff}
                onChange={(nudgeSensitivity) => onChange({ nudgeSensitivity })}
              />
            </div>
          </div>
          <MinutesSetting
            name="drift threshold"
            description="how long you can drift before the ghost nudges you"
            seconds={settings.driftThreshold}
            disabled={nudgesOff}
            onChange={(driftThreshold) => onChange({ driftThreshold })}
          />
        </div>

        <GroupLabel>session timer</GroupLabel>
        {/* Stays on without nudges, because it also pauses the session */}
        <MinutesSetting
          name="inactivity timeout"
          description="how long without mouse or keyboard input before the session pauses"
          seconds={settings.inactivityThreshold}
          onChange={(inactivityThreshold) => onChange({ inactivityThreshold })}
        />
        <ToggleSetting
          name="always show timer"
          description="keep the time by the collapsed ghost, not only on hover"
          on={settings.alwaysShowTimer}
          onChange={(alwaysShowTimer) => onChange({ alwaysShowTimer })}
        />

        <GroupLabel>window</GroupLabel>
        <ToggleSetting
          name="always on top"
          description="keep the window above other apps"
          on={settings.alwaysOnTop}
          onChange={(alwaysOnTop) => onChange({ alwaysOnTop })}
        />
        <ToggleSetting
          name="auto-collapse when idle"
          description="during a session, shrink to the ghost after 30s without using this window"
          on={settings.autoCollapse}
          onChange={(autoCollapse) => onChange({ autoCollapse })}
        />
        <ToggleSetting
          name="auto-dim when idle"
          description="fade after 5s without using this window"
          on={settings.autoDim}
          onChange={(autoDim) => onChange({ autoDim })}
        />

        <GroupLabel>ai</GroupLabel>
        <GeminiKeySetting />
      </ScrollArea>
    </div>
  );
}
