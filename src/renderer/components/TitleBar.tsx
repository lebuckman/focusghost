import { IconButton } from "./Controls";
import {
  CloseIcon,
  CollapseIcon,
  MinimizeIcon,
  PinIcon,
  SettingsIcon,
} from "./Icons";

const isWindows = window.electronAPI.platform === "win32";

interface Props {
  pinned: boolean;
  onPinnedChange: (pinned: boolean) => void;
  onCollapse?: () => void; // left out when there's no session
  settingsOpen: boolean;
  onToggleSettings: () => void;
}

// macOS draws its own traffic lights on the left, so the icons go on the
// right. On Windows the icons are on the left, and we draw minimize and close.
// The empty part drags the window (see app-region in index.css).
export default function TitleBar({
  pinned,
  onPinnedChange,
  onCollapse,
  settingsOpen,
  onToggleSettings,
}: Props) {
  return (
    <div
      style={{
        height: 40,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: isWindows ? "space-between" : "flex-end",
        padding: isWindows ? "0 0 0 10px" : "0 10px 0 14px",
        background: "var(--fg-app-bg)",
      }}
    >
      <div style={{ display: "flex", gap: "var(--fg-space-icons)" }}>
        <IconButton
          label="keep on top"
          title={pinned ? "stop keeping on top" : "keep on top"}
          aria-pressed={pinned}
          onClick={() => onPinnedChange(!pinned)}
        >
          <PinIcon filled={pinned} />
        </IconButton>
        {onCollapse && (
          <IconButton label="collapse to ghost" onClick={onCollapse}>
            <CollapseIcon />
          </IconButton>
        )}
        {/* One button for both, so nothing moves and it keeps keyboard focus */}
        <IconButton
          label={settingsOpen ? "close settings" : "settings"}
          onClick={onToggleSettings}
        >
          <SettingsIcon open={settingsOpen} />
        </IconButton>
      </div>
      {isWindows && (
        <div style={{ display: "flex", alignSelf: "stretch" }}>
          <button
            className="fg-window-button"
            aria-label="minimize"
            title="minimize"
            onClick={() => window.electronAPI.minimizeWindow()}
          >
            <MinimizeIcon />
          </button>
          <button
            className="fg-window-button"
            aria-label="close"
            title="close"
            onClick={() => window.electronAPI.closeWindow()}
          >
            <CloseIcon />
          </button>
        </div>
      )}
    </div>
  );
}
