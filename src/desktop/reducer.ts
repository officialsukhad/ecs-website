import { apps, type AppId } from '@/config/apps';
import {
  centerRect,
  clampRect,
  defaultRect,
  tileRect,
  type Rect,
  type TileMode,
  type Viewport,
} from './geometry';

export interface WindowState {
  id: AppId;
  /** Null until the viewport is known. CSS places the window until then. */
  rect: Rect | null;
  /** Where to return to after maximising or tiling. */
  restoreRect: Rect | null;
  mode: 'normal' | TileMode;
  minimized: boolean;
  z: number;
  /** True when the last geometry change should animate (tiling), false when it should not (dragging). */
  animate: boolean;
}

export interface DesktopState {
  windows: WindowState[];
  /** Null during the server render. */
  viewport: Viewport | null;
  /** Small screens show one full-screen app at a time. */
  compact: boolean;
  nextZ: number;
  /** Project shown in the Projects app, or null for the overview. */
  project: string | null;
}

export type DesktopAction =
  | { type: 'open'; id: AppId; project?: string | null }
  | { type: 'close'; id: AppId }
  | { type: 'focus'; id: AppId }
  | { type: 'minimize'; id: AppId }
  | { type: 'minimizeAll' }
  | { type: 'closeAll' }
  | { type: 'tile'; id: AppId; mode: TileMode }
  | { type: 'toggleMaximize'; id: AppId }
  | { type: 'center'; id: AppId }
  | { type: 'setRect'; id: AppId; rect: Rect }
  | { type: 'viewport'; viewport: Viewport; compact: boolean }
  | { type: 'project'; project: string | null };

/** Opening one more than this minimises the window used least recently. */
export const MAX_VISIBLE_WINDOWS = 4;

export function initialDesktop(app?: AppId, project: string | null = null): DesktopState {
  const windows = app ? [createWindow(app, null, 1)] : [];
  return { windows, viewport: null, compact: false, nextZ: 2, project };
}

function createWindow(id: AppId, rect: Rect | null, z: number): WindowState {
  return { id, rect, restoreRect: null, mode: 'normal', minimized: false, z, animate: false };
}

export function getWindow(state: DesktopState, id: AppId): WindowState | undefined {
  return state.windows.find((window) => window.id === id);
}

export function getActiveWindow(state: DesktopState): WindowState | undefined {
  return state.windows
    .filter((window) => !window.minimized)
    .reduce<WindowState | undefined>((top, window) => (!top || window.z > top.z ? window : top), undefined);
}

function update(
  state: DesktopState,
  id: AppId,
  change: (window: WindowState) => Partial<WindowState>,
): DesktopState {
  return {
    ...state,
    windows: state.windows.map((window) => (window.id === id ? { ...window, ...change(window) } : window)),
  };
}

function raise(state: DesktopState, id: AppId): DesktopState {
  const target = getWindow(state, id);
  if (!target) return state;
  if (!target.minimized && getActiveWindow(state)?.id === id) return state;
  const raised = update({ ...state, nextZ: state.nextZ + 1 }, id, () => ({
    minimized: false,
    z: state.nextZ,
    animate: false,
  }));
  return limitVisible(raised, id);
}

function limitVisible(state: DesktopState, keep: AppId): DesktopState {
  const limit = state.compact ? 1 : MAX_VISIBLE_WINDOWS;
  const others = state.windows
    .filter((window) => !window.minimized && window.id !== keep)
    .sort((a, b) => a.z - b.z);
  const excess = new Set(others.slice(0, Math.max(0, others.length + 1 - limit)).map((window) => window.id));
  if (excess.size === 0) return state;
  return {
    ...state,
    windows: state.windows.map((window) => (excess.has(window.id) ? { ...window, minimized: true } : window)),
  };
}

function tile(state: DesktopState, id: AppId, mode: TileMode): DesktopState {
  const { viewport } = state;
  if (!viewport) return state;
  return update(raise(state, id), id, (window) => ({
    mode,
    rect: tileRect(mode, viewport),
    restoreRect: window.mode === 'normal' ? window.rect : window.restoreRect,
    animate: true,
  }));
}

export function desktopReducer(state: DesktopState, action: DesktopAction): DesktopState {
  switch (action.type) {
    case 'open': {
      const next = action.project === undefined ? state : { ...state, project: action.project };
      if (getWindow(next, action.id)) return raise(next, action.id);
      const visible = next.windows.filter((window) => !window.minimized).length;
      const rect = next.viewport && defaultRect(apps[action.id], next.viewport, visible);
      return limitVisible(
        {
          ...next,
          windows: [...next.windows, createWindow(action.id, rect, next.nextZ)],
          nextZ: next.nextZ + 1,
        },
        action.id,
      );
    }
    case 'close':
      return {
        ...state,
        windows: state.windows.filter((window) => window.id !== action.id),
        project: action.id === 'projects' ? null : state.project,
      };
    case 'closeAll':
      return { ...state, windows: [], project: null };
    case 'focus':
      return raise(state, action.id);
    case 'minimize':
      return update(state, action.id, () => ({ minimized: true }));
    case 'minimizeAll':
      return { ...state, windows: state.windows.map((window) => ({ ...window, minimized: true })) };
    case 'tile':
      return tile(state, action.id, action.mode);
    case 'toggleMaximize': {
      const window = getWindow(state, action.id);
      if (!window || !state.viewport) return state;
      if (window.mode !== 'maximized') return tile(state, action.id, 'maximized');
      const rect = window.restoreRect ?? defaultRect(apps[action.id], state.viewport);
      return update(state, action.id, () => ({
        mode: 'normal',
        rect: clampRect(rect, state.viewport!),
        restoreRect: null,
        animate: true,
      }));
    }
    case 'center': {
      const { viewport } = state;
      if (!viewport) return state;
      return update(state, action.id, (window) => {
        const rect = window.mode === 'normal' ? window.rect : window.restoreRect;
        return {
          mode: 'normal',
          restoreRect: null,
          rect: centerRect(rect ?? defaultRect(apps[action.id], viewport), viewport),
          animate: true,
        };
      });
    }
    case 'setRect':
      return update(state, action.id, () => ({
        mode: 'normal',
        restoreRect: null,
        animate: false,
        rect: state.viewport ? clampRect(action.rect, state.viewport) : action.rect,
      }));
    case 'viewport': {
      const { viewport, compact } = action;
      const next: DesktopState = {
        ...state,
        viewport,
        compact,
        windows: state.windows.map((window, index) => ({
          ...window,
          animate: false,
          rect:
            window.mode !== 'normal'
              ? tileRect(window.mode, viewport)
              : window.rect
                ? clampRect(window.rect, viewport)
                : defaultRect(apps[window.id], viewport, index),
        })),
      };
      const active = getActiveWindow(next);
      return active ? limitVisible(next, active.id) : next;
    }
    case 'project':
      return { ...state, project: action.project };
  }
}
