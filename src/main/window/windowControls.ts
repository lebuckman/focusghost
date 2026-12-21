import {
  ipcMain,
  screen,
  type BrowserWindow,
  type Point,
  type Rectangle,
} from "electron";
import { IPC } from "../../shared/ipc-contract";

type Handlers = {
  onCollapse: () => void;
  onExpand: () => void;
};

export function registerWindowControls(
  getMainWindow: () => BrowserWindow | null,
  { onCollapse, onExpand }: Handlers,
) {
  ipcMain.on(IPC.WINDOW_CLOSE, () => getMainWindow()?.close());
  ipcMain.on(IPC.WINDOW_MINIMIZE, () => getMainWindow()?.minimize());
  ipcMain.on(IPC.WINDOW_COLLAPSE, onCollapse);
  ipcMain.on(IPC.WINDOW_EXPAND, onExpand);
}

const SCREEN_MARGIN = 16;

// Centers a window on a point, moved as needed to fit fully on that screen.
export function fitOnScreen(
  center: Point,
  size: { width: number; height: number },
): Rectangle {
  const { workArea } = screen.getDisplayNearestPoint(center);
  const fit = (middle: number, length: number, start: number, room: number) => {
    const fitted = Math.min(length, room - SCREEN_MARGIN * 2);
    const min = start + SCREEN_MARGIN;
    const max = start + room - SCREEN_MARGIN - fitted;
    return {
      start: Math.round(Math.max(min, Math.min(middle - fitted / 2, max))),
      length: Math.round(fitted),
    };
  };
  const x = fit(center.x, size.width, workArea.x, workArea.width);
  const y = fit(center.y, size.height, workArea.y, workArea.height);
  return { x: x.start, y: y.start, width: x.length, height: y.length };
}
