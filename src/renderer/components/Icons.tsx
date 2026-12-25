// The app's functional icons. See DESIGN.md, 7 Iconography. They're always
// inside a labeled button, so screen readers skip them.

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      {...stroke}
      width={16}
      height={16}
      strokeWidth={1.8}
      fill={filled ? "currentColor" : "none"}
    >
      <path d="M12 17v5" fill="none" />
      <path d="M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2V17h14v-1.8a2 2 0 0 0-1.1-1.7l-1.8-.9A2 2 0 0 1 15 10.8V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1z" />
    </svg>
  );
}

export function CollapseIcon() {
  return (
    <svg {...stroke} width={17} height={17} strokeWidth={1.7}>
      <path d="M21 10V6.5A2.5 2.5 0 0 0 18.5 4h-13A2.5 2.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20H9" />
      <rect
        x={13}
        y={13.5}
        width={8.5}
        height={7}
        rx={1.8}
        fill="currentColor"
      />
    </svg>
  );
}

// The gear, or a cross while settings is open. Both are always here, so one can
// turn into the other (see index.css).
export function SettingsIcon({ open }: { open: boolean }) {
  return (
    <svg
      {...stroke}
      className="fg-settings-icon"
      data-open={open}
      width={17}
      height={17}
    >
      <g strokeWidth={1.6}>
        <path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
        <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      </g>
      <path d="M6 6l12 12M18 6L6 18" strokeWidth={1.8} />
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg {...stroke} width={17} height={17} strokeWidth={1.8}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

export function SendIcon() {
  return (
    <svg {...stroke} width={16} height={16} strokeWidth={2.2}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </svg>
  );
}

export function InfoIcon() {
  return (
    <svg {...stroke} width={16} height={16} strokeWidth={1.8}>
      <circle cx={12} cy={12} r={9} />
      <path d="M12 11.5v5M12 7.8v.01" />
    </svg>
  );
}

// Windows only
export function MinimizeIcon() {
  return (
    <svg
      {...stroke}
      viewBox="0 0 12 12"
      width={12}
      height={12}
      strokeWidth={1.2}
    >
      <path d="M1 6h10" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      {...stroke}
      viewBox="0 0 12 12"
      width={12}
      height={12}
      strokeWidth={1.2}
    >
      <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg {...stroke} width={17} height={17} strokeWidth={2.2}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function RetryIcon() {
  return (
    <svg {...stroke} width={16} height={16} strokeWidth={2.2}>
      <path d="M20 12a8 8 0 1 1-2.4-5.7L20 8.6" />
      <path d="M20 3.8v4.8h-4.8" />
    </svg>
  );
}
