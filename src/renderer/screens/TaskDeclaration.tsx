import React, { useRef, useState } from 'react';
import LaunchGhostAnimation from '../components/LaunchGhostAnimation';
import { PrimaryButton, SegmentedControl, TextField } from '../components/Controls';

interface Props {
  onStart: (task: string, durationMin: number) => void;
  accent: string;
}

const DURATIONS = [15, 30, 45, 60].map((min) => ({
  value: min,
  text: `${min}m`,
  label: `${min} minutes`,
}));
const MIN_CUSTOM = 1;
const MAX_CUSTOM = 480;

export default function TaskDeclaration({ onStart, accent }: Props) {
  const [task,            setTask]           = useState('');
  const [duration,        setDuration]       = useState<number>(30);
  const [customHovered,   setCustomHovered]   = useState(false);
  const [isCustom,        setIsCustom]        = useState(false);
  const [customFocused, setCustomFocused] = useState(false);
  const [customValue,   setCustomValue]   = useState('');
  const customInputRef = useRef<HTMLInputElement>(null);

  const customMin   = parseInt(customValue, 10);
  const customValid = !isNaN(customMin) && customMin >= MIN_CUSTOM && customMin <= MAX_CUSTOM;

  const activeDuration = isCustom ? (customValid ? customMin : null) : duration;
  const canStart = task.trim().length > 0 && activeDuration !== null;

  const selectPreset = (d: number) => {
    setDuration(d);
    setIsCustom(false);
    setCustomValue('');
  };

  const handleStart = () => {
    if (!canStart) return;
    window.electronAPI.startSession({ task: task.trim(), durationMin: activeDuration! });
    onStart(task.trim(), activeDuration!);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleStart();
  };

  const handleCustomKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // only allow digits, backspace, delete, arrows
    if (!/[\d]/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === 'Enter') handleStart();
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '32px 24px 24px',
        fontFamily: "'Inter', sans-serif",
        color: '#e5e5e5',
        boxSizing: 'border-box',
        position: 'relative',
      }}
    >
      {/* Ghost */}
      <LaunchGhostAnimation accent={accent} size={56} />

      {/* Greeting */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ fontSize: 15, fontWeight: 500, color: '#e5e5e5', marginBottom: 6, letterSpacing: '-0.01em' }}>
          what are you working on?
        </div>
        <div style={{ fontSize: 11, color: '#737373' }}>i'll keep you company</div>
      </div>

      {/* Task input */}
      <TextField
        autoFocus
        aria-label="what are you working on?"
        value={task}
        onChange={(e) => setTask(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="e.g. finish calc problem set"
        style={{ marginBottom: 20 }}
      />

      {/* Duration label */}
      <div style={{ fontSize: 10, color: '#737373', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
        duration
      </div>

      {/* Preset durations */}
      <SegmentedControl
        label="duration"
        options={DURATIONS}
        value={isCustom ? null : duration}
        onChange={selectPreset}
      />

      {/* Custom pill — full width, inline editable */}
      <div
        className="fg-focus-group"
        style={{
          position: 'relative',
          marginTop: 6,
          background: isCustom ? `${accent}1e` : customHovered ? `${accent}0f` : '#1a1a1a',
          border: `0.5px solid ${isCustom ? `${accent}80` : customHovered ? `${accent}40` : 'rgba(255,255,255,0.08)'}`,
          borderRadius: 6,
          padding: '8px 0',
          cursor: 'text',
          transition: 'background 0.15s, border-color 0.15s',
          textAlign: 'center',
        }}
        onMouseEnter={() => setCustomHovered(true)}
        onMouseLeave={() => setCustomHovered(false)}
        onClick={() => { setIsCustom(true); customInputRef.current?.focus(); }}
      >
        {/* Display layer */}
        <span style={{
          fontSize: 12,
          fontFamily: customValue ? "'JetBrains Mono', monospace" : 'inherit',
          color: customValue
            ? (customValid ? accent : '#f87171')
            : isCustom ? '#737373' : customHovered ? accent : '#a3a3a3',
          pointerEvents: 'none',
          letterSpacing: customValue ? '0.02em' : undefined,
        }}>
          {!customValue && !customFocused && 'custom'}
          {customValue && customValue}
          {customFocused && (
            <span style={{
              display: 'inline-block',
              width: 1,
              height: '0.9em',
              background: customValid ? accent : customValue ? '#f87171' : '#737373',
              marginLeft: customValue ? 1 : 0,
              marginRight: customValue ? 1 : 0,
              verticalAlign: 'middle',
              animation: 'fgCursorBlink 1s step-end infinite',
            }} />
          )}
          {customValue && ' min'}
        </span>

        {/* Invisible input that captures keystrokes */}
        <input
          ref={customInputRef}
          type="text"
          aria-label="custom duration in minutes"
          inputMode="numeric"
          value={customValue}
          onChange={e => {
            const raw = e.target.value.replace(/\D/g, '').slice(0, 3);
            // On typing, not on focus, so Tab can pass through without choosing it
            setIsCustom(true);
            setCustomValue(raw);
          }}
          onKeyDown={handleCustomKey}
          onFocus={() => setCustomFocused(true)}
          onBlur={() => setCustomFocused(false)}
          style={{
            position: 'absolute', top: 0, left: 0,
            width: '100%', height: '100%',
            opacity: 0, cursor: 'text',
            border: 'none', background: 'transparent',
          }}
        />
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Start button */}
      <PrimaryButton disabled={!canStart} onClick={handleStart} style={{ marginBottom: 14 }}>
        start focus session
      </PrimaryButton>

      {/* Footer hint */}
      <div style={{ textAlign: 'center', fontSize: 10, color: '#525252' }}>⏎ to start</div>
    </div>
  );
}
