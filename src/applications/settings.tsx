'use client';

import type { ReactNode } from 'react';
import { site } from '@/config/site';
import { useDesktop } from '@/desktop/desktop-context';
import { useHealth } from '@/hooks/use-api';
import { usePreferences, type MotionPreference, type ThemePreference } from '@/hooks/use-preferences';

function Choice<T extends string>({
  name,
  value,
  current,
  onSelect,
  label,
  detail,
  preview,
}: {
  name: string;
  value: T;
  current: T;
  onSelect: (value: T) => void;
  label: string;
  detail?: string;
  preview?: ReactNode;
}) {
  return (
    <label className="block cursor-pointer rounded-xl p-2 shadow-[0_0_0_1px_var(--line)] transition-shadow has-checked:shadow-[0_0_0_2px_var(--lake)] has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-[var(--focus)]">
      <input
        type="radio"
        name={name}
        value={value}
        checked={current === value}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      {preview}
      <span className="block px-1.5 py-1">
        <span className="block font-semibold">{label}</span>
        {detail ? <span className="block text-sm text-ink-2">{detail}</span> : null}
      </span>
    </label>
  );
}

const swatch = 'block h-20 rounded-lg bg-cover bg-bottom';
const day = "url('/wallpapers/day-thumb.avif')";
const night = "url('/wallpapers/night-thumb.avif')";

const themes: Array<{ value: ThemePreference; label: string; preview: ReactNode }> = [
  { value: 'day', label: 'Day', preview: <span className={swatch} style={{ backgroundImage: day }} /> },
  { value: 'night', label: 'Night', preview: <span className={swatch} style={{ backgroundImage: night }} /> },
  {
    value: 'auto',
    label: 'Match system',
    preview: (
      <span className="grid grid-cols-2 overflow-hidden rounded-lg">
        <span className="h-20 bg-cover bg-left-bottom" style={{ backgroundImage: day }} />
        <span className="h-20 bg-cover bg-right-bottom" style={{ backgroundImage: night }} />
      </span>
    ),
  },
];

const motions: Array<{ value: MotionPreference; label: string; detail: string }> = [
  { value: 'system', label: 'Match system', detail: 'Follows your device’s reduced motion setting.' },
  { value: 'reduced', label: 'Reduced', detail: 'Turns off movement and most animation.' },
];

export function Settings() {
  const { theme, motion, setTheme, setMotion } = usePreferences();
  const { replayWelcome } = useDesktop();
  const { data } = useHealth();
  const about: Array<[string, string | undefined]> = [
    ['Version', process.env.NEXT_PUBLIC_APP_VERSION],
    ['Commit', data?.commit ?? undefined],
    ['Next.js', process.env.NEXT_PUBLIC_NEXT_VERSION],
    ['React', process.env.NEXT_PUBLIC_REACT_VERSION],
  ];
  return (
    <div className="scroll-area h-full space-y-8 p-6">
      <fieldset>
        <legend className="mb-3 text-lg font-bold">Appearance</legend>
        <div className="grid grid-cols-3 gap-3">
          {themes.map((option) => (
            <Choice key={option.value} name="theme" current={theme} onSelect={setTheme} {...option} />
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-lg font-bold">Motion</legend>
        <div className="grid grid-cols-2 gap-3">
          {motions.map((option) => (
            <Choice key={option.value} name="motion" current={motion} onSelect={setMotion} {...option} />
          ))}
        </div>
        {motion === 'system' ? (
          <button type="button" className="button mt-3" onClick={replayWelcome}>
            Replay welcome
          </button>
        ) : null}
      </fieldset>
      <section>
        <h3 className="text-lg font-bold">About this site</h3>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
          {about.map(([label, value]) =>
            value ? (
              <div key={label} className="contents">
                <dt className="text-ink-2">{label}</dt>
                <dd className="font-semibold tabular-nums">{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
        <p className="mt-4 text-ink-2">
          Designed and built by {site.name}.{' '}
          <a href={site.repository} target="_blank" rel="noopener noreferrer" className="link">
            Read the source
          </a>
        </p>
      </section>
    </div>
  );
}
