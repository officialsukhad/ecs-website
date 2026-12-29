'use client';

import { Moon, Search, Sun } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { apps, portfolioApps } from '@/config/apps';
import { site } from '@/config/site';
import { usePreferences, type ThemePreference } from '@/hooks/use-preferences';
import { useNow } from '@/hooks/use-now';
import { useDesktop } from './desktop-context';
import { Menu, type MenuEntry } from './menu';
import { getWindow } from './reducer';

const themes: Array<{ value: ThemePreference; label: string }> = [
  { value: 'day', label: 'Day' },
  { value: 'night', label: 'Night' },
  { value: 'auto', label: 'Match system' },
];

const clockFormat = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});

function Clock() {
  const now = useNow();
  // The space is reserved, so nothing shifts when the visitor's local time appears.
  return (
    <time
      dateTime={now?.toISOString()}
      className="min-w-36 px-2 text-right tabular-nums"
      suppressHydrationWarning
    >
      {now ? clockFormat.format(now) : ''}
    </time>
  );
}

export function MenuBar() {
  const { state, dispatch, activeId, openApp, closeApp, openSpotlight, replayWelcome } = useDesktop();
  const { theme, resolvedTheme, setTheme } = usePreferences();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const active = activeId ? getWindow(state, activeId) : undefined;
  const noWindow = !active;

  const menus: Array<{ name: string; label?: React.ReactNode; className?: string; entries: MenuEntry[] }> = [
    {
      name: 'Site menu',
      label: <Logo className="size-[18px]" />,
      entries: [
        { label: `About ${site.name}`, onSelect: () => openApp('about') },
        { label: 'Settings', onSelect: () => openApp('settings') },
        'separator',
        { label: 'View source on GitHub', href: site.repository },
        { label: 'Replay welcome', onSelect: replayWelcome },
      ],
    },
    {
      name: 'Go',
      className: 'font-medium',
      entries: portfolioApps.map((app) => ({ label: app.name, onSelect: () => openApp(app.id) })),
    },
    {
      name: 'View',
      className: 'font-medium',
      entries: [
        ...themes.map(({ value, label }) => ({
          label,
          checked: theme === value,
          onSelect: () => setTheme(value),
        })),
        'separator',
        { label: 'Show desktop', disabled: noWindow, onSelect: () => dispatch({ type: 'minimizeAll' }) },
      ],
    },
    {
      name: 'Window',
      className: 'font-medium',
      entries: [
        {
          label: 'Minimize',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'minimize', id: active.id }),
        },
        {
          label: active?.mode === 'maximized' ? 'Restore' : 'Maximize',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'toggleMaximize', id: active.id }),
        },
        {
          label: 'Center',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'center', id: active.id }),
        },
        {
          label: 'Tile to left half',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'tile', id: active.id, mode: 'left' }),
        },
        {
          label: 'Tile to right half',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'tile', id: active.id, mode: 'right' }),
        },
        'separator',
        { label: 'Close', disabled: noWindow, onSelect: () => active && closeApp(active.id) },
        {
          label: 'Close all',
          disabled: state.windows.length === 0,
          onSelect: () => dispatch({ type: 'closeAll' }),
        },
        ...(state.windows.length ? (['separator'] as const) : []),
        ...state.windows.map((window) => ({
          label: apps[window.id].title,
          checked: window.id === activeId,
          onSelect: () => dispatch({ type: 'focus', id: window.id }),
        })),
      ],
    },
  ];

  const step = (from: string, direction: 1 | -1) => {
    const index = menus.findIndex((menu) => menu.name === from);
    setOpenMenu(menus.at((index + direction) % menus.length)!.name);
  };

  return (
    <header className="no-print fixed inset-x-0 top-0 z-[6000] flex h-[var(--menubar-h)] items-center px-2 text-sm text-on-sky compact:hidden">
      <div className="absolute inset-0 -z-10 bg-[var(--glass)] shadow-[0_0.5px_0_var(--glass-line)] backdrop-blur-xl" />
      <div className="flex h-full items-center gap-0.5 py-1">
        {menus.map((menu, index) => (
          <div key={menu.name} className="contents">
            {index === 1 ? (
              <span className="px-2.5 font-bold" aria-hidden="true">
                {activeId ? apps[activeId].name : site.name}
              </span>
            ) : null}
            <Menu
              name={menu.name}
              label={menu.label ?? menu.name}
              className={menu.className}
              entries={menu.entries}
              open={openMenu === menu.name}
              onOpenChange={(open) => setOpenMenu(open ? menu.name : null)}
              onStep={(direction) => step(menu.name, direction)}
              hoverOpens={openMenu !== null}
            />
          </div>
        ))}
      </div>
      <div className="ml-auto flex h-full items-center gap-0.5 py-1">
        <button
          type="button"
          className="grid h-full w-8 place-items-center rounded-md transition-colors hover:bg-ink/8"
          aria-label={resolvedTheme === 'night' ? 'Switch to day' : 'Switch to night'}
          onClick={() => setTheme(resolvedTheme === 'night' ? 'day' : 'night')}
        >
          {resolvedTheme === 'night' ? <Moon size={16} /> : <Sun size={16} />}
        </button>
        <button
          type="button"
          className="grid h-full w-8 place-items-center rounded-md transition-colors hover:bg-ink/8"
          aria-label="Search"
          aria-keyshortcuts="Control+K Meta+K"
          onClick={openSpotlight}
        >
          <Search size={16} />
        </button>
        <Clock />
      </div>
    </header>
  );
}
