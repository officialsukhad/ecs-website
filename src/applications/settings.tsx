'use client';

import { Accessibility, Image as ImageIcon, Info, SunMoon, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { site } from '@/config/site';
import { useDesktop } from '@/desktop/desktop-context';
import { useHealth } from '@/hooks/use-api';
import {
  usePreferences,
  type MotionPreference,
  type ThemePreference,
  type WallpaperPreference,
} from '@/hooks/use-preferences';

function Choice<T extends string>({
  name,
  value,
  current,
  onSelect,
  label,
  preview,
}: {
  name: string;
  value: T;
  current: T;
  onSelect: (value: T) => void;
  label: string;
  preview: ReactNode;
}) {
  return (
    <label className="group block cursor-pointer text-center">
      <input
        type="radio"
        name={name}
        value={value}
        checked={current === value}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      <span className="block overflow-hidden rounded-lg shadow-[0_0_0_0.5px_var(--glass-line)] group-has-checked:shadow-[0_0_0_3px_var(--accent)] group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-4 group-has-focus-visible:outline-[var(--focus)]">
        {preview}
      </span>
      <span className="mt-2 block group-has-checked:font-semibold">{label}</span>
    </label>
  );
}

/** A tiny window on the current wallpaper, light or dark. */
function Preview({ picture, dark, half }: { picture: WallpaperPreference; dark: boolean; half?: boolean }) {
  return (
    <span
      className="relative block h-18 overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: `url('/wallpapers/${picture}-${dark ? 'night' : 'day'}-thumb.avif')` }}
      aria-hidden="true"
    >
      <span
        className="absolute top-4 h-20 w-[110%] rounded-md p-1.5"
        style={{ background: dark ? '#29292c' : '#fff', left: half ? 0 : 20 }}
      >
        {half ? null : (
          <span className="flex gap-[3px]">
            {['#ff5f57', '#febc2e', '#28c840'].map((color) => (
              <span key={color} className="size-[5px] rounded-full" style={{ background: color }} />
            ))}
          </span>
        )}
      </span>
    </span>
  );
}

const panes = [
  { id: 'appearance', label: 'Appearance', icon: SunMoon, color: '#3a3a3c' },
  { id: 'wallpaper', label: 'Wallpaper', icon: ImageIcon, color: '#0f7fb8' },
  { id: 'accessibility', label: 'Accessibility', icon: Accessibility, color: '#0069d9' },
  { id: 'about', label: 'About', icon: Info, color: '#6e6e73' },
] as const satisfies ReadonlyArray<{ id: string; label: string; icon: LucideIcon; color: string }>;

type PaneId = (typeof panes)[number]['id'];

const themes: Array<{ value: ThemePreference; label: string }> = [
  { value: 'day', label: 'Light' },
  { value: 'night', label: 'Dark' },
  { value: 'auto', label: 'Auto' },
];
const wallpapers: Array<{ value: WallpaperPreference; label: string }> = [
  { value: 'folds', label: 'Folds' },
  { value: 'terraces', label: 'Terraces' },
];
const motions: Array<{ value: MotionPreference; label: string; detail: string }> = [
  { value: 'system', label: 'Match system', detail: 'Follows your device’s reduced motion setting.' },
  { value: 'reduced', label: 'Reduce motion', detail: 'Turns off movement and most animation.' },
];

function Appearance() {
  const { theme, setTheme, wallpaper } = usePreferences();
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">Appearance</legend>
      <div className="group-box grid grid-cols-3 gap-4 p-4 [&>*]:border-0!">
        {themes.map((option) => (
          <Choice
            key={option.value}
            name="theme"
            current={theme}
            onSelect={setTheme}
            {...option}
            preview={
              option.value === 'auto' ? (
                <span className="grid grid-cols-2">
                  <Preview picture={wallpaper} dark={false} />
                  <Preview picture={wallpaper} dark half />
                </span>
              ) : (
                <Preview picture={wallpaper} dark={option.value === 'night'} />
              )
            }
          />
        ))}
      </div>
    </fieldset>
  );
}

function WallpaperPane() {
  const { wallpaper, setWallpaper, resolvedTheme } = usePreferences();
  return (
    <fieldset>
      <legend className="mb-3 font-semibold">Wallpaper</legend>
      <div className="group-box grid grid-cols-2 gap-4 p-4 [&>*]:border-0!">
        {wallpapers.map((option) => (
          <Choice
            key={option.value}
            name="wallpaper"
            current={wallpaper}
            onSelect={setWallpaper}
            {...option}
            preview={
              <span
                className="block aspect-[8/5] bg-cover bg-center"
                style={{
                  backgroundImage: `url('/wallpapers/${option.value}-${resolvedTheme}-thumb.avif')`,
                }}
              />
            }
          />
        ))}
      </div>
      <p className="mt-3 text-ink-2">
        Both were made for this site, and each has a light and a dark version.
      </p>
    </fieldset>
  );
}

function AccessibilityPane() {
  const { motion, setMotion } = usePreferences();
  const { replayWelcome } = useDesktop();
  return (
    <>
      <fieldset>
        <legend className="mb-3 font-semibold">Motion</legend>
        <div className="group-box">
          {motions.map(({ value, label, detail }) => (
            <label key={value} className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5">
              <input
                type="radio"
                name="motion"
                value={value}
                checked={motion === value}
                onChange={() => setMotion(value)}
                className="size-4 accent-[var(--accent)]"
              />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="block text-ink-2">{detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {motion === 'system' ? (
        <button type="button" className="button mt-4" onClick={replayWelcome}>
          Replay start-up
        </button>
      ) : null}
    </>
  );
}

function AboutPane() {
  const { data } = useHealth();
  const rows: Array<[string, string | undefined]> = [
    ['Version', process.env.NEXT_PUBLIC_APP_VERSION],
    ['Commit', data?.commit ?? undefined],
    ['Next.js', process.env.NEXT_PUBLIC_NEXT_VERSION],
    ['React', process.env.NEXT_PUBLIC_REACT_VERSION],
  ];
  return (
    <section>
      <h3 className="mb-3 font-semibold">About this site</h3>
      <dl className="group-box">
        {rows.map(([label, value]) =>
          value ? (
            <div key={label} className="flex justify-between gap-4 px-3.5 py-2">
              <dt>{label}</dt>
              <dd className="text-ink-2 tabular-nums">{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
      <p className="mt-4 text-ink-2">
        Designed and built by {site.name}. This is an independent project and is not affiliated with Apple.{' '}
        <a href={site.repository} target="_blank" rel="noopener noreferrer" className="link">
          Read the source
        </a>
      </p>
    </section>
  );
}

const views: Record<PaneId, () => ReactNode> = {
  appearance: Appearance,
  wallpaper: WallpaperPane,
  accessibility: AccessibilityPane,
  about: AboutPane,
};

export function Settings() {
  const [selected, setSelected] = useState<PaneId>('appearance');
  const View = views[selected];
  return (
    <div className="split">
      <div role="group" aria-label="Settings" className="sidebar">
        <div className="sidebar-list">
          {panes.map(({ id, label, icon: Icon, color }) => (
            <button
              key={id}
              type="button"
              className="sidebar-item"
              aria-pressed={id === selected}
              onClick={() => setSelected(id)}
            >
              <span
                className="grid size-5 flex-none place-items-center rounded-[5px]"
                style={{ background: color }}
              >
                <Icon size={13} className="!text-white" aria-hidden="true" />
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="pane">
        <div className="scroll-area h-full px-5 pt-1 pb-6 compact:pt-5">
          <View />
        </div>
      </div>
    </div>
  );
}
