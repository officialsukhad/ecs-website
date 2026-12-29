'use client';

import { useCallback, useSyncExternalStore } from 'react';

export type ThemePreference = 'auto' | 'day' | 'night';
export type MotionPreference = 'system' | 'reduced';

export type WallpaperPreference = 'folds' | 'terraces';

export interface Preferences {
  theme: ThemePreference;
  resolvedTheme: 'day' | 'night';
  motion: MotionPreference;
  wallpaper: WallpaperPreference;
}

const SERVER: Preferences = { theme: 'auto', resolvedTheme: 'day', motion: 'system', wallpaper: 'folds' };
const listeners = new Set<() => void>();
let current: Preferences | undefined;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be blocked. The choice still applies until the page closes.
  }
}

function resolve(theme: ThemePreference): 'day' | 'night' {
  if (theme !== 'auto') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
}

function getSnapshot(): Preferences {
  if (!current) {
    const stored = readStorage('theme');
    const theme = stored === 'day' || stored === 'night' ? stored : 'auto';
    current = {
      theme,
      resolvedTheme: resolve(theme),
      motion: readStorage('motion') === 'reduced' ? 'reduced' : 'system',
      wallpaper: readStorage('wallpaper') === 'terraces' ? 'terraces' : 'folds',
    };
  }
  return current;
}

function apply(next: Preferences) {
  const root = document.documentElement;
  if (current && current.resolvedTheme !== next.resolvedTheme) root.dataset.bothWallpapers = '';
  root.dataset.theme = next.resolvedTheme;
  if (next.motion === 'reduced') root.dataset.motion = 'reduced';
  else delete root.dataset.motion;
  root.dataset.wallpaper = next.wallpaper;
  current = next;
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const scheme = window.matchMedia('(prefers-color-scheme: dark)');
  const onScheme = () => {
    const snapshot = getSnapshot();
    if (snapshot.theme === 'auto') apply({ ...snapshot, resolvedTheme: resolve('auto') });
  };
  scheme.addEventListener('change', onScheme);
  return () => {
    listeners.delete(listener);
    scheme.removeEventListener('change', onScheme);
  };
}

export function usePreferences() {
  const preferences = useSyncExternalStore(subscribe, getSnapshot, () => SERVER);
  const setTheme = useCallback((theme: ThemePreference) => {
    writeStorage('theme', theme);
    apply({ ...getSnapshot(), theme, resolvedTheme: resolve(theme) });
  }, []);
  const setMotion = useCallback((motion: MotionPreference) => {
    writeStorage('motion', motion);
    apply({ ...getSnapshot(), motion });
  }, []);
  const setWallpaper = useCallback((wallpaper: WallpaperPreference) => {
    writeStorage('wallpaper', wallpaper);
    apply({ ...getSnapshot(), wallpaper });
  }, []);
  return { ...preferences, setTheme, setMotion, setWallpaper };
}
