import React from 'react';
import { SegmentedControl, Slider, Toggle } from '../components/Controls';
import ScreenHeader from '../components/ScreenHeader';
import ScrollArea from '../components/ScrollArea';
import type { AppSettings } from '../../shared/ipc-contract';

interface Props {
  settings: AppSettings;
  onBack: () => void;
  onChange: (patch: Partial<AppSettings>) => void;
  accent: string;
}

// ─── Private helpers ─────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 9, color: '#737373', textTransform: 'uppercase',
      letterSpacing: '0.1em', marginBottom: 14, fontWeight: 500,
    }}>
      {children}
    </div>
  );
}

const SENSITIVITIES = [
  { value: 'gentle', text: 'gentle' },
  { value: 'balanced', text: 'balanced' },
  { value: 'strict', text: 'strict' },
] as const;

// ─── Component ───────────────────────────────────────────────────────────────

export default function Settings({ settings, onBack, onChange, accent }: Props) {
  const driftMin = Math.max(1, Math.round(settings.driftThreshold / 60));
  const inactivityMin = Math.max(1, Math.round(settings.inactivityThreshold / 60));

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      display: 'flex', flexDirection: 'column',
      fontFamily: "'Inter', sans-serif", color: '#e5e5e5', overflow: 'hidden',
    }}>
      <ScreenHeader title="settings" backLabel="back" onBack={onBack} />

      {/* Scrollable body */}
      <ScrollArea fade={24} style={{ padding: '16px 4px 24px 16px' }}>

        {/* ── APPEARANCE ─────────────────────────────────────────────────────── */}
        <SectionLabel>appearance</SectionLabel>

        {/* Always on top */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: '#e5e5e5' }}>always on top</div>
            <div style={{ fontSize: 10, color: '#737373', marginTop: 2 }}>keep the window above other apps</div>
          </div>
          <Toggle label="always on top" on={settings.alwaysOnTop} onChange={v => onChange({ alwaysOnTop: v })} />
        </div>

        {/* Auto-collapse */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: '#e5e5e5' }}>auto-collapse when idle</div>
            <div style={{ fontSize: 10, color: '#737373', marginTop: 2 }}>shrink to the ghost after 30s of inactivity</div>
          </div>
          <Toggle label="auto-collapse when idle" on={settings.autoCollapse} onChange={v => onChange({ autoCollapse: v })} />
        </div>

        {/* Always show timer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div>
            <div style={{ fontSize: 12, color: '#e5e5e5' }}>always show timer</div>
            <div style={{ fontSize: 10, color: '#737373', marginTop: 2 }}>keep the time by the collapsed ghost, not only on hover</div>
          </div>
          <Toggle label="always show timer" on={settings.alwaysShowTimer} onChange={v => onChange({ alwaysShowTimer: v })} />
        </div>

        {/* Auto-dim */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 12, color: '#e5e5e5' }}>auto-dim when idle</div>
            <div style={{ fontSize: 10, color: '#737373', marginTop: 2 }}>fade window after 5s so you can see through it</div>
          </div>
          <Toggle label="auto-dim when idle" on={settings.autoDim} onChange={v => onChange({ autoDim: v })} />
        </div>

        {/* Divider */}
        <div style={{ height: '0.5px', background: 'rgba(255,255,255,0.06)', marginBottom: 18 }} />

        {/* ── NUDGES ─────────────────────────────────────────────────────────── */}
        <SectionLabel>nudges</SectionLabel>

        {/* Sensitivity */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontSize: 12, color: '#e5e5e5', marginBottom: 3 }}>sensitivity</div>
          <div style={{ fontSize: 10, color: '#737373', marginBottom: 8 }}>how quickly the ghost speaks up when you drift</div>
          <SegmentedControl
            label="sensitivity"
            options={SENSITIVITIES}
            value={settings.nudgeSensitivity}
            onChange={nudgeSensitivity => onChange({ nudgeSensitivity })}
          />
        </div>

        {/* Drift threshold */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
            <div style={{ fontSize: 12, color: '#e5e5e5' }}>drift threshold</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: accent, fontVariantNumeric: 'tabular-nums' }}>
              {driftMin} min
            </div>
          </div>
          <div style={{ fontSize: 10, color: '#737373', marginBottom: 8 }}>how long you can be drifting before the ghost nudges you</div>
          <Slider
            label="drift threshold" min={1} max={10} value={driftMin} valueText={`${driftMin} min`}
            onChange={min => onChange({ driftThreshold: min * 60 })}
          />
        </div>
        
        {/* Inactivity timeout */}
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
            <div style={{ fontSize: 12, color: '#e5e5e5' }}>inactivity timeout</div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: accent, fontVariantNumeric: 'tabular-nums' }}>
              {inactivityMin} min
            </div>
          </div>
          <div style={{ fontSize: 10, color: '#737373', marginBottom: 8 }}>how long without mouse or keyboard input before focus time pauses</div>
          <Slider
            label="inactivity timeout" min={1} max={10} value={inactivityMin} valueText={`${inactivityMin} min`}
            onChange={min => onChange({ inactivityThreshold: min * 60 })}
          />
        </div>

        {/* Proactive insights */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 12, color: '#e5e5e5' }}>proactive insights</div>
            <div style={{ fontSize: 10, color: '#737373', marginTop: 2 }}>ghost shares patterns it notices mid-session</div>
          </div>
          <Toggle label="proactive insights" on={settings.nudgeEnabled} onChange={v => onChange({ nudgeEnabled: v })} />
        </div>
      </ScrollArea>
    </div>
  );
}
