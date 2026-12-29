'use client';

import { FileText, FolderGit2, Home, Mail, UserRound, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { appList, type AppId } from '@/config/apps';
import { cn } from '@/lib/cn';
import { AppLink } from './app-link';
import { useDesktop } from './desktop-context';

const icons: Partial<Record<AppId, LucideIcon>> = {
  about: UserRound,
  projects: FolderGit2,
  resume: FileText,
  contact: Mail,
};

const itemClass =
  'relative flex h-[58px] w-full flex-col items-center justify-center gap-0.5 text-[0.75rem] font-semibold transition-colors';

function Lamp() {
  return (
    <motion.span
      layoutId="tab-lamp"
      className="absolute top-0 h-[3px] w-8 rounded-b-full bg-lantern"
      transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
      aria-hidden="true"
    />
  );
}

/** Bottom navigation for small screens. The rest of the apps live on the home screen. */
export function TabBar() {
  const { activeId, dispatch } = useDesktop();
  return (
    <nav
      aria-label="Main"
      className="tabbar glass glass-strong no-print fixed inset-x-0 bottom-0 z-[5000] hidden pb-[env(safe-area-inset-bottom)] compact:block"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        <li>
          <button
            type="button"
            className={cn(itemClass, activeId ? 'text-ink-2' : 'text-lake')}
            aria-current={activeId ? undefined : 'page'}
            onClick={() => {
              if (activeId) dispatch({ type: 'minimizeAll' });
              else window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            {activeId ? null : <Lamp />}
            <Home size={22} aria-hidden="true" />
            Home
          </button>
        </li>
        {appList
          .filter((app) => app.mobilePrimary)
          .map((app) => {
            const Icon = icons[app.id]!;
            const current = activeId === app.id;
            return (
              <li key={app.id}>
                <AppLink
                  app={app.id}
                  project={app.id === 'projects' ? null : undefined}
                  className={cn(itemClass, current ? 'text-lake' : 'text-ink-2')}
                  aria-current={current ? 'page' : undefined}
                >
                  {current ? <Lamp /> : null}
                  <Icon size={22} aria-hidden="true" />
                  {app.name}
                </AppLink>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
