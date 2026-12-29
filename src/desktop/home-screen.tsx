'use client';

import { ArrowRight, Moon, Search, Sun } from 'lucide-react';
import { AppIcon } from '@/components/icons/app-icon';
import { Logo } from '@/components/logo';
import { portfolioApps } from '@/config/apps';
import { site } from '@/config/site';
import { profile } from '@/content/profile';
import { usePreferences } from '@/hooks/use-preferences';
import { AppLink } from './app-link';
import { useDesktop } from './desktop-context';
import { ClockWidget, FocusWidget, LatestWidget, StatusWidget } from './widgets';

function MobileBar() {
  const { openSpotlight } = useDesktop();
  const { resolvedTheme, setTheme } = usePreferences();
  const button = 'glass grid size-11 place-items-center rounded-full';
  return (
    <div className="mb-10 hidden items-center justify-between compact:flex">
      <Logo className="size-9" />
      <div className="flex gap-2">
        <button
          type="button"
          className={button}
          aria-label={resolvedTheme === 'night' ? 'Switch to day' : 'Switch to night'}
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

/** The desktop itself: introduction, widgets and app icons. On phones it becomes a scrolling home screen. */
export function HomeScreen() {
  const { activeId, state } = useDesktop();
  return (
    <div
      id="home"
      className="relative z-[1] text-on-sky desk:fixed desk:inset-0 desk:flex desk:justify-between desk:gap-6 desk:px-[clamp(20px,2.6vw,48px)] desk:pt-[calc(var(--menubar-h)+clamp(20px,4.4vh,52px))] compact:mx-auto compact:max-w-lg compact:px-5 compact:pt-[calc(env(safe-area-inset-top)+16px)] compact:pb-[calc(var(--tabbar-h)+28px)]"
      // On a phone the open app covers everything here.
      inert={state.compact && Boolean(activeId)}
    >
      <div className="min-w-0 desk:max-w-[640px]">
        <MobileBar />
        <h1 className="text-[clamp(2.6rem,5vw,4.4rem)] leading-[1] font-bold tracking-[-0.035em]">
          {site.name}
        </h1>
        <p className="mt-4 max-w-[26ch] text-[clamp(1.2rem,1.7vw,1.5rem)] leading-snug font-medium text-on-sky-2">
          {profile.headline}
        </p>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <AppLink app="projects" project={null} className="button button-primary">
            See my projects
            <ArrowRight size={17} aria-hidden="true" />
          </AppLink>
          <AppLink app="contact" className="button">
            Get in touch
          </AppLink>
        </div>
        <div className="mt-9 hidden grid-cols-[156px_minmax(0,1fr)_minmax(0,1fr)] gap-3 desk:grid short:hidden">
          <ClockWidget />
          <FocusWidget />
          <StatusWidget />
        </div>
      </div>

      <nav aria-label="Apps" className="flex-none compact:mt-10">
        <ul className="grid gap-x-1 gap-y-2 desk:grid-flow-col desk:grid-rows-4 desk:[direction:rtl] compact:grid-cols-4 compact:gap-y-5">
          {portfolioApps.map((app) => (
            <li key={app.id} className="desk:[direction:ltr]">
              <AppLink
                app={app.id}
                className="group flex flex-col items-center gap-1.5 rounded-2xl p-2 transition-colors desk:w-24 desk:hover:bg-[var(--glass)] compact:p-0"
              >
                <AppIcon
                  app={app.id}
                  className="!size-14 transition-transform duration-300 ease-out-soft group-hover:-translate-y-0.5 group-active:scale-90 compact:!size-15"
                />
                <span className="rounded-md px-1.5 text-[0.8125rem] leading-5 font-semibold bg-[var(--glass)] desk:group-hover:bg-transparent">
                  {app.name}
                </span>
              </AppLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-10 hidden gap-3 compact:grid">
        <div className="reveal">
          <FocusWidget />
        </div>
        <div className="reveal">
          <LatestWidget />
        </div>
        <div className="reveal grid grid-cols-[156px_minmax(0,1fr)] gap-3">
          <ClockWidget />
          <StatusWidget />
        </div>
      </div>
    </div>
  );
}
