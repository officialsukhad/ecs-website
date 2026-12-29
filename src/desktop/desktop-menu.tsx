'use client';

import { useEffect, useRef, useState } from 'react';
import { site } from '@/config/site';
import { usePreferences } from '@/hooks/use-preferences';
import { useDesktop } from './desktop-context';
import { MenuItems, moveInMenu, type MenuEntry } from './menu';

const WIDTH = 230;
const HEIGHT = 200;

/** The menu that opens with a right click on an empty part of the desktop. */
export function DesktopMenu() {
  const { state, dispatch, openApp, setLaunchpadOpen } = useDesktop();
  const { resolvedTheme, setTheme, wallpaper, setWallpaper } = usePreferences();
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const { compact } = state;

  useEffect(() => {
    if (compact) return;
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as Element;
      // Links, widgets and windows keep the browser's own menu.
      if (!target.closest('#desktop, .wallpaper') || target.closest('a, button, .window, .widget')) return;
      event.preventDefault();
      setAt({
        x: Math.min(event.clientX, window.innerWidth - WIDTH - 8),
        y: Math.min(event.clientY, window.innerHeight - HEIGHT - 8),
      });
    };
    document.addEventListener('contextmenu', onContextMenu);
    return () => document.removeEventListener('contextmenu', onContextMenu);
  }, [compact]);

  useEffect(() => {
    if (!at) return;
    list.current?.focus({ preventScroll: true });
    const close = (event: Event) => {
      if (event.type === 'blur' || !list.current?.contains(event.target as Node)) setAt(null);
    };
    document.addEventListener('pointerdown', close, true);
    window.addEventListener('blur', close);
    return () => {
      document.removeEventListener('pointerdown', close, true);
      window.removeEventListener('blur', close);
    };
  }, [at]);

  if (!at) return null;
  const dark = resolvedTheme === 'night';
  const entries: MenuEntry[] = [
    { label: 'Show All Apps', onSelect: () => setLaunchpadOpen(true) },
    { label: `About ${site.name}`, onSelect: () => openApp('about') },
    'separator',
    {
      label: dark ? 'Use Light Appearance' : 'Use Dark Appearance',
      onSelect: () => setTheme(dark ? 'day' : 'night'),
    },
    {
      label: 'Change Wallpaper',
      onSelect: () => setWallpaper(wallpaper === 'folds' ? 'terraces' : 'folds'),
    },
    'separator',
    {
      label: 'Close All Windows',
      disabled: state.windows.length === 0,
      onSelect: () => dispatch({ type: 'closeAll' }),
    },
  ];
  return (
    <div
      ref={list}
      role="menu"
      aria-label="Desktop"
      tabIndex={-1}
      className="menu glass glass-strong no-print fixed z-[6400] outline-none"
      style={{ left: at.x, top: at.y, width: WIDTH }}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key === 'Escape' || event.key === 'Tab') setAt(null);
        else if (!moveInMenu(event, list.current)) return;
        event.preventDefault();
      }}
    >
      <MenuItems entries={entries} onChoose={() => setAt(null)} />
    </div>
  );
}
