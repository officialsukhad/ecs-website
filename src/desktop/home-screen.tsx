'use client';

import { Moon, Search, Sun } from 'lucide-react';
import { AppIcon } from '@/components/icons/app-icon';
import { Logo } from '@/components/logo';
import { portfolioApps } from '@/config/apps';
import { usePreferences } from '@/hooks/use-preferences';
import { AppLink } from './app-link';
import { useDesktop } from './desktop-context';
import {
  CalendarWidget,
  ClockWidget,
  FocusWidget,
  LatestWidget,
  ProfileWidget,
  StatusWidget,
} from './widgets';

function MobileBar() {
  const { openSpotlight } = useDesktop();
  const { resolvedTheme, setTheme } = usePreferences();
  const button = 'glass grid size-11 text-ink place-items-center rounded-full';
  return (
    <div className="mb-6 hidden items-center justify-between compact:flex">
      <Logo className="size-8" />
      <div className="flex gap-2">
        <button
          type="button"
          className={button}
          aria-label={resolvedTheme === 'night' ? 'Use light appearance' : 'Use dark appearance'}
          onClick={() => setTheme(resolvedTheme === 'night' ? 'day' : 'night')}
        >
          {resolvedTheme === 'night' ? <Moon size={19} /> : <Sun size={19} />}
        </button>
        <button type="button" className={button} aria-label="Search" onClick={openSpotlight}>
          <Search size={19} />
        </button>
      </div>
    </div>
  );
}

/** The desktop itself: widgets on the left, apps on the right. On phones it becomes a scrolling home screen. */
export function HomeScreen() {
  const { activeId, state } = useDesktop();
  return (
    <div
      id="home"
      className="relative z-[1] text-on-sky desk:fixed desk:inset-0 desk:flex desk:justify-between desk:gap-6 desk:px-4 desk:pt-[calc(var(--menubar-h)+16px)] compact:mx-auto compact:max-w-lg compact:px-5 compact:pt-[calc(env(safe-area-inset-top)+16px)] compact:pb-[calc(var(--tabbar-h)+28px)]"
      // On a phone the open app covers everything here.
      inert={state.compact && Boolean(activeId)}
    >
      <div className="desk:grid desk:h-fit desk:w-[344px] desk:grid-cols-2 desk:gap-4">
        <MobileBar />
        <div className="col-span-2">
          <ProfileWidget />
        </div>
        <div className="hidden desk:contents">
          <div className="aspect-square">
            <ClockWidget />
          </div>
          <div className="aspect-square">
            <CalendarWidget />
          </div>
          <div className="col-span-2 grid grid-cols-2 gap-4 short:hidden">
            <FocusWidget />
            <StatusWidget />
          </div>
        </div>
      </div>

      <nav aria-label="Apps" className="flex-none compact:mt-8">
        <ul className="grid gap-y-1.5 desk:grid-flow-col desk:grid-rows-4 desk:[direction:rtl] compact:grid-cols-4 compact:gap-y-5">
          {portfolioApps.map((app) => (
            <li key={app.id} className="desk:[direction:ltr]">
              <AppLink
                app={app.id}
                className="desktop-icon group flex flex-col items-center gap-1 rounded-lg p-1.5 desk:w-24 compact:gap-1.5 compact:p-0"
              >
                <AppIcon app={app.id} className="!size-16 group-active:brightness-75 compact:!size-15" />
                <span className="on-wallpaper rounded px-1.5 text-xs leading-[1.4] font-medium">
                  {app.name}
                </span>
              </AppLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-8 hidden gap-3 compact:grid">
        <div className="reveal">
          <FocusWidget />
        </div>
        <div className="reveal">
          <LatestWidget />
        </div>
        <div className="reveal grid grid-cols-2 gap-3">
          <ClockWidget />
          <StatusWidget />
        </div>
      </div>
    </div>
  );
}
