'use client';

import {
  Accessibility,
  Image as ImageIcon,
  Maximize,
  Moon,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { usePreferences } from '@/hooks/use-preferences';
import { cn } from '@/lib/cn';

function subscribeOnline(notify: () => void) {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

/** The browser's own idea of whether there is a network. */
export function useOnline() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
}

function subscribeFullscreen(notify: () => void) {
  document.addEventListener('fullscreenchange', notify);
  return () => document.removeEventListener('fullscreenchange', notify);
}

export function useFullscreen() {
  const active = useSyncExternalStore(
    subscribeFullscreen,
    () => Boolean(document.fullscreenElement),
    () => false,
  );
  const toggle = () => {
    // A browser may refuse, for example inside a frame. Then nothing changes and the switch stays off.
    const change = active ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    change?.catch(() => {});
  };
  return { active, toggle };
}

function Toggle({
  icon,
  label,
  detail,
  on,
  onToggle,
}: {
  icon: ReactNode;
  label: string;
  detail: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className="control-tile flex items-center gap-2.5 p-2.5 text-left"
    >
      <span
        className={cn(
          'grid size-7 flex-none place-items-center rounded-full transition-colors',
          on ? 'bg-accent text-on-accent' : 'bg-ink/12 text-ink',
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 leading-tight" aria-hidden="true">
        <span className="block font-semibold">{label}</span>
        <span className="block truncate text-xs text-ink-2">{detail}</span>
      </span>
    </button>
  );
}

export function ControlCenter() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { resolvedTheme, setTheme, motion: movement, setMotion, wallpaper, setWallpaper } = usePreferences();
  const online = useOnline();
  const fullscreen = useFullscreen();
  const dark = resolvedTheme === 'night';
  const reduced = movement === 'reduced';

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open]);

  return (
    <div
      ref={root}
      className="relative h-full"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        setOpen(false);
        button.current?.focus();
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="grid h-full w-8 place-items-center rounded-[5px] hover:bg-white/12 aria-expanded:bg-white/22"
        aria-label="Control Center"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <SlidersHorizontal size={15} />
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            role="group"
            aria-label="Control Center"
            className="glass absolute top-[calc(100%+6px)] right-0 grid w-80 grid-cols-2 gap-2.5 rounded-[18px] p-2.5 text-ink [text-shadow:none]"
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top right' }}
          >
            <Toggle
              icon={<Moon size={15} />}
              label="Dark Mode"
              detail={dark ? 'On' : 'Off'}
              on={dark}
              onToggle={() => setTheme(dark ? 'day' : 'night')}
            />
            <Toggle
              icon={<Maximize size={14} />}
              label="Full Screen"
              detail={fullscreen.active ? 'On' : 'Off'}
              on={fullscreen.active}
              onToggle={fullscreen.toggle}
            />
            <Toggle
              icon={<Accessibility size={15} />}
              label="Reduce Motion"
              detail={reduced ? 'On' : 'Follows system'}
              on={reduced}
              onToggle={() => setMotion(reduced ? 'system' : 'reduced')}
            />
            <Toggle
              icon={<ImageIcon size={14} />}
              label="Terraces"
              detail={wallpaper === 'terraces' ? 'Wallpaper on' : 'Wallpaper off'}
              on={wallpaper === 'terraces'}
              onToggle={() => setWallpaper(wallpaper === 'terraces' ? 'folds' : 'terraces')}
            />
            <p className="control-tile col-span-2 flex items-center gap-2.5 p-2.5">
              <span
                className={cn(
                  'grid size-7 place-items-center rounded-full',
                  online ? 'bg-accent text-on-accent' : 'bg-ink/12',
                )}
              >
                {online ? <Wifi size={15} aria-hidden="true" /> : <WifiOff size={15} aria-hidden="true" />}
              </span>
              <span className="font-semibold">{online ? 'Online' : 'Offline'}</span>
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
