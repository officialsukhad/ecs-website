import type { AppDefinition } from '@/config/apps';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Viewport {
  w: number;
  h: number;
}

export type TileMode = 'maximized' | 'left' | 'right';
export type ResizeEdge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

/** Must match --menubar-h and --dock-space in styles/desktop.css. */
export const MENU_BAR_HEIGHT = 32;
export const DOCK_SPACE = 92;
const GAP = 8;
/** How much of a title bar has to stay on screen so a window can always be grabbed. */
const KEEP_VISIBLE = 120;
const TITLE_BAR = 44;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

/** Centred default placement; each further window steps down and right. Mirrored in CSS for the server render. */
export function defaultRect(app: Pick<AppDefinition, 'size'>, viewport: Viewport, step = 0): Rect {
  const w = Math.min(app.size.w, viewport.w - 32);
  const h = Math.min(app.size.h, viewport.h - MENU_BAR_HEIGHT - DOCK_SPACE - 16);
  const x = Math.round((viewport.w - w) / 2);
  const y = Math.round(MENU_BAR_HEIGHT + (viewport.h - MENU_BAR_HEIGHT - DOCK_SPACE - h) / 2);
  const offset = (step % 4) * 30;
  return clampRect({ x: x + offset, y: y + offset, w, h }, viewport);
}

/** Keeps the title bar reachable: never under the menu bar, never fully off any side. */
export function clampRect(rect: Rect, viewport: Viewport): Rect {
  const w = Math.min(rect.w, viewport.w);
  const h = Math.min(rect.h, viewport.h - MENU_BAR_HEIGHT);
  const keep = Math.min(KEEP_VISIBLE, w);
  return {
    w,
    h,
    x: Math.round(clamp(rect.x, keep - w, viewport.w - keep)),
    y: Math.round(clamp(rect.y, MENU_BAR_HEIGHT, viewport.h - DOCK_SPACE - TITLE_BAR)),
  };
}

export function tileRect(mode: TileMode, viewport: Viewport): Rect {
  const y = MENU_BAR_HEIGHT + GAP;
  const h = viewport.h - MENU_BAR_HEIGHT - DOCK_SPACE - GAP;
  if (mode === 'maximized') return { x: GAP, y, w: viewport.w - GAP * 2, h };
  const w = (viewport.w - GAP * 3) / 2;
  return { x: mode === 'left' ? GAP : GAP * 2 + w, y, w, h };
}

export function centerRect(rect: Rect, viewport: Viewport): Rect {
  return clampRect(
    {
      ...rect,
      x: (viewport.w - rect.w) / 2,
      y: MENU_BAR_HEIGHT + (viewport.h - MENU_BAR_HEIGHT - DOCK_SPACE - rect.h) / 2,
    },
    viewport,
  );
}

export function resizeRect(
  start: Rect,
  edge: ResizeEdge,
  dx: number,
  dy: number,
  min: { w: number; h: number },
  viewport: Viewport,
): Rect {
  let { x, y, w, h } = start;
  const minW = Math.min(min.w, viewport.w);
  const minH = Math.min(min.h, viewport.h - MENU_BAR_HEIGHT);
  if (edge.includes('e')) w = clamp(start.w + dx, minW, viewport.w - start.x);
  if (edge.includes('s')) h = clamp(start.h + dy, minH, viewport.h - start.y);
  if (edge.includes('w')) {
    w = clamp(start.w - dx, minW, start.x + start.w);
    x = start.x + start.w - w;
  }
  if (edge.includes('n')) {
    h = clamp(start.h - dy, minH, start.y + start.h - MENU_BAR_HEIGHT);
    y = start.y + start.h - h;
  }
  return { x, y, w, h };
}

/** Which tile a drag that ends at this pointer position should snap to. */
export function snapTarget(pointer: { x: number; y: number }, viewport: Viewport): TileMode | null {
  if (pointer.x <= 6) return 'left';
  if (pointer.x >= viewport.w - 6) return 'right';
  if (pointer.y <= 6) return 'maximized';
  return null;
}
