'use client';

import { Search } from 'lucide-react';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { AppIcon } from '@/components/icons/app-icon';
import { appList } from '@/config/apps';
import { AppLink } from './app-link';
import { useDesktop } from './desktop-context';

/** Every app over a blurred desktop. Type to narrow it down, Return opens the first match. */
function Panel() {
  const { setLaunchpadOpen, openApp } = useDesktop();
  const present = useIsPresent();
  const [query, setQuery] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const needle = query.trim().toLowerCase();
  const visible = appList.filter((app) => app.name.toLowerCase().includes(needle));
  const close = () => setLaunchpadOpen(false);

  useEffect(() => {
    input.current?.focus();
    return () => {
      if (document.activeElement === document.body)
        document.querySelector<HTMLElement>('[data-launchpad-toggle]')?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal={present}
      aria-label="Launchpad"
      className="launchpad no-print fixed inset-0 z-[6200] flex flex-col items-center px-8 pt-16 pb-32"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={(event) => {
        if (!(event.target as Element).closest('a, label')) close();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          close();
        } else if (event.key === 'Tab') {
          // Keep Tab between the search field and the icons.
          const stops = [...panel.current!.querySelectorAll<HTMLElement>('input, a')];
          const edge = event.shiftKey ? stops[0] : stops.at(-1);
          if (document.activeElement === edge) {
            event.preventDefault();
            (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
          }
        }
      }}
    >
      <label className="relative w-60">
        <span className="sr-only">Search apps</span>
        <Search
          size={14}
          className="absolute top-1/2 left-2.5 -translate-y-1/2 text-white/80"
          aria-hidden="true"
        />
        <input
          ref={input}
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            const first = visible[0];
            if (event.key !== 'Enter' || !first) return;
            close();
            openApp(first.id);
          }}
          placeholder="Search"
          autoComplete="off"
          spellCheck={false}
          className="h-7 w-full rounded-md border border-white/25 bg-black/30 pr-2 pl-8 text-white outline-none placeholder:text-white/80 focus:border-white/60"
        />
      </label>
      <motion.ul
        className="my-auto grid w-full max-w-4xl grid-cols-5 gap-y-10"
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        exit={{ scale: 1.08 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        {visible.map((app) => (
          <li key={app.id} className="flex justify-center">
            <AppLink
              app={app.id}
              className="flex flex-col items-center gap-2.5 rounded-2xl p-2"
              onClick={close}
            >
              <AppIcon app={app.id} className="!size-20" />
              <span className="on-wallpaper font-medium">{app.name}</span>
            </AppLink>
          </li>
        ))}
      </motion.ul>
      {visible.length === 0 ? (
        <p role="status" className="on-wallpaper mb-auto text-lg">
          No apps match “{query}”.
        </p>
      ) : null}
    </motion.div>
  );
}

export function Launchpad() {
  const { launchpadOpen } = useDesktop();
  return <AnimatePresence>{launchpadOpen ? <Panel /> : null}</AnimatePresence>;
}
