import { describe, expect, it } from 'vitest';
import { APP_IDS, apps } from '@/config/apps';
import {
  clampRect,
  defaultRect,
  DOCK_SPACE,
  MENU_BAR_HEIGHT,
  resizeRect,
  snapTarget,
  tileRect,
} from '@/desktop/geometry';
import {
  desktopReducer,
  getActiveWindow,
  getWindow,
  initialDesktop,
  MAX_VISIBLE_WINDOWS,
  type DesktopAction,
  type DesktopState,
} from '@/desktop/reducer';

const viewport = { w: 1440, h: 900 };
const run = (state: DesktopState, ...actions: DesktopAction[]) => actions.reduce(desktopReducer, state);
const desktop = (compact = false) => run(initialDesktop(), { type: 'viewport', viewport, compact });

describe('geometry', () => {
  it.each([
    { w: 1920, h: 1080 },
    { w: 1280, h: 640 },
    { w: 768, h: 1024 },
  ])('fits every app inside a $w x $h viewport by default', (size) => {
    for (const id of APP_IDS) {
      const rect = defaultRect(apps[id], size);
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.w).toBeLessThanOrEqual(size.w);
      expect(rect.y).toBeGreaterThanOrEqual(MENU_BAR_HEIGHT);
      expect(rect.y + rect.h).toBeLessThanOrEqual(size.h - DOCK_SPACE + 8);
    }
  });

  it('keeps part of the title bar on screen however far a window is thrown', () => {
    for (const [x, y] of [
      [-9999, -9999],
      [9999, 9999],
    ] as const) {
      const rect = clampRect({ x, y, w: 800, h: 500 }, viewport);
      expect(rect.x + rect.w).toBeGreaterThanOrEqual(120);
      expect(rect.x).toBeLessThanOrEqual(viewport.w - 120);
      expect(rect.y).toBeGreaterThanOrEqual(MENU_BAR_HEIGHT);
      expect(rect.y).toBeLessThan(viewport.h - DOCK_SPACE);
    }
  });

  it('keeps the opposite edge still when resizing past the minimum', () => {
    const start = { x: 200, y: 200, w: 600, h: 400 };
    const rect = resizeRect(start, 'nw', 5000, 5000, { w: 400, h: 300 }, viewport);
    expect(rect).toEqual({ x: 400, y: 300, w: 400, h: 300 });
  });

  it('does not let a resize push the title bar under the menu bar', () => {
    const rect = resizeRect({ x: 200, y: 100, w: 600, h: 400 }, 'n', 0, -5000, { w: 400, h: 300 }, viewport);
    expect(rect.y).toBe(MENU_BAR_HEIGHT);
    expect(rect.y + rect.h).toBe(500);
  });

  it('tiles two halves that do not overlap', () => {
    const left = tileRect('left', viewport);
    const right = tileRect('right', viewport);
    expect(left.x + left.w).toBeLessThan(right.x);
    expect(right.x + right.w).toBeLessThan(viewport.w);
  });

  it('snaps only at the screen edges', () => {
    expect(snapTarget({ x: 0, y: 400 }, viewport)).toBe('left');
    expect(snapTarget({ x: 1439, y: 400 }, viewport)).toBe('right');
    expect(snapTarget({ x: 700, y: 2 }, viewport)).toBe('maximized');
    expect(snapTarget({ x: 700, y: 400 }, viewport)).toBeNull();
  });
});

describe('window manager', () => {
  it('opens each app once and brings it to the front the second time', () => {
    const state = run(
      desktop(),
      { type: 'open', id: 'about' },
      { type: 'open', id: 'skills' },
      { type: 'open', id: 'about' },
    );
    expect(state.windows).toHaveLength(2);
    expect(getActiveWindow(state)?.id).toBe('about');
  });

  it('offsets new windows so they do not cover each other exactly', () => {
    const state = run(desktop(), { type: 'open', id: 'skills' }, { type: 'open', id: 'experience' });
    expect(getWindow(state, 'experience')!.rect!.y).toBeGreaterThan(getWindow(state, 'skills')!.rect!.y);
  });

  it('minimises the least recently used window beyond the limit', () => {
    const state = run(
      desktop(),
      ...APP_IDS.slice(0, MAX_VISIBLE_WINDOWS + 1).map((id): DesktopAction => ({ type: 'open', id })),
    );
    const visible = state.windows.filter((window) => !window.minimized);
    expect(visible).toHaveLength(MAX_VISIBLE_WINDOWS);
    expect(getWindow(state, APP_IDS[0])!.minimized).toBe(true);
  });

  it('activates the next window down after minimising or closing the top one', () => {
    const open = run(desktop(), { type: 'open', id: 'about' }, { type: 'open', id: 'skills' });
    expect(getActiveWindow(run(open, { type: 'minimize', id: 'skills' }))?.id).toBe('about');
    expect(getActiveWindow(run(open, { type: 'close', id: 'skills' }))?.id).toBe('about');
  });

  it('restores a minimised window where it was', () => {
    const rect = { x: 50, y: 80, w: 700, h: 400 };
    const state = run(
      desktop(),
      { type: 'open', id: 'about' },
      { type: 'setRect', id: 'about', rect },
      { type: 'minimize', id: 'about' },
      { type: 'open', id: 'about' },
    );
    expect(getActiveWindow(state)).toMatchObject({ id: 'about', minimized: false, rect });
  });

  it('returns to the original size after maximising, even through a tile', () => {
    const rect = { x: 50, y: 80, w: 700, h: 400 };
    const state = run(
      desktop(),
      { type: 'open', id: 'about' },
      { type: 'setRect', id: 'about', rect },
      { type: 'tile', id: 'about', mode: 'left' },
      { type: 'toggleMaximize', id: 'about' },
      { type: 'toggleMaximize', id: 'about' },
    );
    expect(getWindow(state, 'about')).toMatchObject({ mode: 'normal', rect });
  });

  it('brings windows back into view when the browser shrinks', () => {
    const state = run(
      desktop(),
      { type: 'open', id: 'about' },
      { type: 'setRect', id: 'about', rect: { x: 1200, y: 700, w: 700, h: 400 } },
      { type: 'viewport', viewport: { w: 800, h: 600 }, compact: false },
    );
    const { rect } = getWindow(state, 'about')!;
    expect(rect!.x).toBeLessThanOrEqual(680);
    expect(rect!.y).toBeLessThan(600 - DOCK_SPACE);
  });

  it('shows a single app at a time on small screens', () => {
    const state = run(desktop(true), { type: 'open', id: 'about' }, { type: 'open', id: 'contact' });
    expect(state.windows.filter((window) => !window.minimized).map(({ id }) => id)).toEqual(['contact']);
  });

  it('keeps the open project until Projects is closed', () => {
    const open = run(desktop(), { type: 'open', id: 'projects', project: 'safezone' });
    expect(run(open, { type: 'open', id: 'about' }, { type: 'open', id: 'projects' }).project).toBe(
      'safezone',
    );
    expect(run(open, { type: 'close', id: 'projects' }).project).toBeNull();
  });
});
