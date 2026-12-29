'use client';

import { Search, Wifi, WifiOff, Zap } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { apps, portfolioApps } from '@/config/apps';
import { site } from '@/config/site';
import { usePreferences, type ThemePreference } from '@/hooks/use-preferences';
import { useBattery } from '@/hooks/use-battery';
import { useNow } from '@/hooks/use-now';
import { ControlCenter, useFullscreen, useOnline } from './control-center';
import { useDesktop } from './desktop-context';
import { Menu, type MenuEntry } from './menu';
import { getWindow } from './reducer';

const themes: Array<{ value: ThemePreference; label: string }> = [
  { value: 'day', label: 'Light' },
  { value: 'night', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
];

const dateFormat = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

function Clock() {
  const now = useNow();
  // The space is reserved, so nothing shifts when the visitor's local time appears.
  return (
    <time
      dateTime={now?.toISOString()}
      className="flex min-w-36 justify-end gap-2.5 px-2 tabular-nums"
      suppressHydrationWarning
    >
      {now ? (
        <>
          <span>{dateFormat.format(now).replace(',', '')}</span>
          <span>{timeFormat.format(now)}</span>
        </>
      ) : null}
    </time>
  );
}

function Battery() {
  const battery = useBattery();
  if (!battery) return null;
  const percent = Math.round(battery.level * 100);
  return (
    <span
      role="img"
      aria-label={`Battery ${percent}%${battery.charging ? ', charging' : ''}`}
      className="flex items-center gap-1.5 px-1.5"
    >
      <span className="text-xs tabular-nums">{percent}%</span>
      <span className="relative flex h-3 w-6 items-center rounded-[4px] border border-current/60 p-px after:absolute after:-right-[3px] after:h-1 after:w-[1.5px] after:rounded-r after:bg-current/60">
        <span
          className={`h-full rounded-[2px] ${battery.level <= 0.2 && !battery.charging ? 'bg-danger' : 'bg-current'}`}
          style={{ width: `${percent}%` }}
        />
        {battery.charging ? (
          <Zap size={9} className="absolute inset-0 m-auto fill-live text-black/70" />
        ) : null}
      </span>
    </span>
  );
}

function Network() {
  const online = useOnline();
  const Icon = online ? Wifi : WifiOff;
  return (
    <span role="img" aria-label={online ? 'Online' : 'Offline'} className="grid w-8 place-items-center">
      <Icon size={16} />
    </span>
  );
}

export function MenuBar() {
  const { state, dispatch, activeId, openApp, closeApp, openSpotlight, replayWelcome, setLaunchpadOpen } =
    useDesktop();
  const { theme, setTheme } = usePreferences();
  const fullscreen = useFullscreen();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const active = activeId ? getWindow(state, activeId) : undefined;
  const noWindow = !active;
  const appName = activeId ? apps[activeId].name : site.name;

  const menus: Array<{ name: string; label?: React.ReactNode; className?: string; entries: MenuEntry[] }> = [
    {
      name: 'Site menu',
      label: <Logo className="size-4" />,
      entries: [
        { label: `About ${site.name}`, onSelect: () => openApp('about') },
        'separator',
        { label: 'System Settings', onSelect: () => openApp('settings') },
        { label: 'Launchpad', onSelect: () => setLaunchpadOpen(true) },
        'separator',
        { label: 'Restart', onSelect: replayWelcome },
      ],
    },
    {
      name: 'App menu',
      label: appName,
      className: 'font-bold',
      entries: [
        {
          label: `Hide ${appName}`,
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'minimize', id: active.id }),
        },
        {
          label: 'Show Desktop',
          disabled: state.windows.every((window) => window.minimized),
          onSelect: () => dispatch({ type: 'minimizeAll' }),
        },
        'separator',
        {
          label: `Quit ${appName}`,
          disabled: noWindow,
          onSelect: () => active && closeApp(active.id),
        },
      ],
    },
    {
      name: 'File',
      entries: [
        { label: 'New Message', onSelect: () => openApp('contact') },
        { label: 'Open Resume', onSelect: () => openApp('resume') },
        'separator',
        { label: 'Print', disabled: noWindow, onSelect: () => window.print() },
        { label: 'Close Window', disabled: noWindow, onSelect: () => active && closeApp(active.id) },
      ],
    },
    {
      name: 'View',
      entries: [
        ...themes.map(({ value, label }) => ({
          label,
          checked: theme === value,
          onSelect: () => setTheme(value),
        })),
        'separator',
        { label: fullscreen.active ? 'Exit Full Screen' : 'Enter Full Screen', onSelect: fullscreen.toggle },
      ],
    },
    {
      name: 'Go',
      entries: portfolioApps.map((app) => ({ label: app.name, onSelect: () => openApp(app.id) })),
    },
    {
      name: 'Window',
      entries: [
        {
          label: 'Minimize',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'minimize', id: active.id }),
        },
        {
          label: active?.mode === 'maximized' ? 'Restore' : 'Zoom',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'toggleMaximize', id: active.id }),
        },
        {
          label: 'Center',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'center', id: active.id }),
        },
        {
          label: 'Tile to Left Half',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'tile', id: active.id, mode: 'left' }),
        },
        {
          label: 'Tile to Right Half',
          disabled: noWindow,
          onSelect: () => active && dispatch({ type: 'tile', id: active.id, mode: 'right' }),
        },
        'separator',
        { label: 'Close Window', disabled: noWindow, onSelect: () => active && closeApp(active.id) },
        {
          label: 'Close All',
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
    {
      name: 'Help',
      entries: [
        { label: 'Search', hint: 'Ctrl K', onSelect: openSpotlight },
        { label: 'Terminal Commands', onSelect: () => openApp('terminal') },
        { label: 'View Source on GitHub', href: site.repository },
      ],
    },
  ];

  const step = (from: string, direction: 1 | -1) => {
    const index = menus.findIndex((menu) => menu.name === from);
    setOpenMenu(menus.at((index + direction) % menus.length)!.name);
  };

  return (
    <header className="no-print fixed inset-x-0 top-0 z-[6000] flex h-[var(--menubar-h)] items-center px-2 text-[0.8125rem] font-medium text-on-sky [text-shadow:0_0_3px_rgb(0_0_0/0.35)] compact:hidden">
      <div className="absolute inset-0 -z-10 menu-bar-tint" />
      <div className="flex h-full items-center py-[3px]">
        {menus.map((menu) => (
          <Menu
            key={menu.name}
            name={menu.name}
            label={menu.label ?? menu.name}
            className={menu.className}
            entries={menu.entries}
            open={openMenu === menu.name}
            onOpenChange={(open) => setOpenMenu(open ? menu.name : null)}
            onStep={(direction) => step(menu.name, direction)}
            hoverOpens={openMenu !== null}
          />
        ))}
      </div>
      <div className="ml-auto flex h-full items-center py-[3px]">
        <Battery />
        <Network />
        <button
          type="button"
          className="grid h-full w-8 place-items-center rounded-[5px] hover:bg-white/12"
          aria-label="Search"
          aria-keyshortcuts="Control+K Meta+K"
          onClick={openSpotlight}
        >
          <Search size={15} />
        </button>
        <ControlCenter />
        <Clock />
      </div>
    </header>
  );
}
