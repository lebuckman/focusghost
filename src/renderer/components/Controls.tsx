import type { ComponentProps, CSSProperties, ReactNode } from "react";

// The main window's shared controls. Sizes and colors are in DESIGN.md,
// 5 Components. The styles are in index.css, because hover, disabled, and
// slider parts need selectors that inline styles don't have.

type ButtonProps = Omit<ComponentProps<"button">, "className">;

type IconButtonProps = Omit<ButtonProps, "aria-label"> & {
  label: string; // read by screen readers
  title?: string; // shown on hover, the label if left out
};

export function IconButton({ label, title = label, ...rest }: IconButtonProps) {
  return (
    <button
      {...rest}
      className="fg-icon-button"
      aria-label={label}
      title={title}
    />
  );
}

export function PrimaryButton(props: ButtonProps) {
  return <button {...props} className="fg-primary-button" />;
}

export function EndSessionButton() {
  return (
    <button
      className="fg-end-button"
      onClick={() => window.electronAPI.endSession()}
    >
      end session
    </button>
  );
}

export function TextField(props: Omit<ComponentProps<"input">, "className">) {
  return <input type="text" {...props} className="fg-text-field" />;
}

export function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      className="fg-toggle"
      role="switch"
      aria-label={label}
      aria-checked={on}
      onClick={() => onChange(!on)}
    >
      <span />
    </button>
  );
}

export function Slider({
  label,
  value,
  valueText,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  valueText: string; // with the unit, "2 min"
  min: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const filled = ((value - min) / (max - min)) * 100;
  return (
    <input
      className="fg-slider"
      type="range"
      aria-label={label}
      aria-valuetext={valueText}
      min={min}
      max={max}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ "--fg-filled": `${filled}%` } as CSSProperties}
    />
  );
}

export interface Segment<T> {
  value: T;
  text: ReactNode;
  label?: string; // when the text alone isn't clear, like "30 minutes" for 30
}

export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  disabled,
  onChange,
  children,
}: {
  label: string;
  options: readonly Segment<T>[];
  value: T | null; // null when nothing is selected
  disabled?: boolean;
  onChange: (value: T) => void;
  children?: ReactNode; // one more option, when it isn't a plain button
}) {
  return (
    <div className="fg-segmented" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button" // so it never submits a form
          aria-label={option.label}
          aria-pressed={option.value === value}
          disabled={disabled}
          onClick={() => onChange(option.value)}
          style={
            typeof option.value === "number"
              ? { fontFamily: "var(--fg-mono)" }
              : undefined
          }
        >
          {option.text}
        </button>
      ))}
      {children}
    </div>
  );
}
