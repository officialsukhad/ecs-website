import type { ReactNode } from 'react';
import type { AppId } from '@/config/apps';
import { cn } from '@/lib/cn';

/** Original artwork. Each icon is a flat SVG over a CSS gradient, so there are no shared gradient ids. */
const artwork: Record<AppId, { background: string; art: ReactNode }> = {
  about: {
    background: 'linear-gradient(#a9cf8f, #4e8446)',
    art: (
      <>
        <path d="M0 78h22v-8h14v-7h28v7h14v8h22v22H0Z" fill="#2f5a2f" opacity=".45" />
        <circle cx="50" cy="36" r="15" fill="#fbf7ec" />
        <path
          d="M22 82V72a4 4 0 0 1 4-4h6v-6a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v6h6a4 4 0 0 1 4 4v10Z"
          fill="#fbf7ec"
        />
      </>
    ),
  },
  projects: {
    background: 'linear-gradient(#5fb0cb, #17627a)',
    art: (
      <>
        <path d="m50 14 20 11.5v23L50 60 30 48.5v-23Z" fill="#fdf9ef" />
        <path d="m30 25.5 20 11.5v23L30 48.5Z" fill="#c9dfe4" />
        <path d="m70 25.5-20 11.5v23l20-11.5Z" fill="#9cc3cd" />
        <path d="m30 49.5 19 11v22l-19 11-19-11v-22Z" fill="#f5ac42" />
        <path d="m11 60.5 19 11v22l-19-11Z" fill="#d9851c" />
        <path d="m49 60.5-19 11v22l19-11Z" fill="#b96a0f" />
        <path d="m70 49.5 19 11v22l-19 11-19-11v-22Z" fill="#fdf9ef" />
        <path d="m51 60.5 19 11v22l-19-11Z" fill="#c9dfe4" />
        <path d="m89 60.5-19 11v22l19-11Z" fill="#9cc3cd" />
      </>
    ),
  },
  experience: {
    background: 'linear-gradient(#f3dcb4, #dba45a)',
    art: (
      <>
        <path d="M0 84h100v16H0Z" fill="#6d3f1d" />
        <path d="M0 68h78a4 4 0 0 1 4 4v12H0Z" fill="#92592a" />
        <path d="M0 52h58a4 4 0 0 1 4 4v12H0Z" fill="#b5773a" />
        <path d="M0 36h36a4 4 0 0 1 4 4v12H0Z" fill="#cf9651" />
        <path d="M24 12v24" stroke="#4b2a12" strokeWidth="4" strokeLinecap="round" />
        <path d="M26 12h21l-6 7 6 7H26Z" fill="#17627a" />
      </>
    ),
  },
  skills: {
    background: 'linear-gradient(#35616e, #143039)',
    art: (
      <>
        <rect x="19" y="19" width="28" height="28" rx="7" fill="#f5ac42" />
        <circle cx="67" cy="33" r="14" fill="#8ccbe0" />
        <path d="M33 53.5 48 81H18Z" fill="#a9cf8f" stroke="#a9cf8f" strokeWidth="4" strokeLinejoin="round" />
        <path d="M61 53h12v8h8v12h-8v8H61v-8h-8V61h8Z" fill="#fbf7ec" />
      </>
    ),
  },
  github: {
    background: 'linear-gradient(#4a5568, #1c2431)',
    art: (
      <>
        <path
          d="M32 30v40M32 58c0-14 36-8 36-24"
          fill="none"
          stroke="#dfe7ee"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="32" cy="26" r="9.5" fill="#dfe7ee" />
        <circle cx="32" cy="74" r="9.5" fill="#dfe7ee" />
        <circle cx="68" cy="30" r="9.5" fill="#a9cf8f" />
      </>
    ),
  },
  terminal: {
    background: 'linear-gradient(#26363c, #0b1214)',
    art: (
      <>
        <path
          d="m22 32 17 15-17 15"
          fill="none"
          stroke="#e7eeed"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="47" y="57" width="28" height="9" rx="2.5" fill="#f5ac42" />
      </>
    ),
  },
  resume: {
    background: 'linear-gradient(#eef4f4, #b9ccd0)',
    art: (
      <>
        <path d="M28 16h30l16 16v50a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4Z" fill="#fff" />
        <path d="M58 16v12a4 4 0 0 0 4 4h12Z" fill="#8ea9b0" />
        <rect x="32" y="28" width="16" height="16" rx="3" fill="#17627a" />
        <path d="M32 54h34M32 63h34M32 72h22" stroke="#8ea9b0" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  contact: {
    background: 'linear-gradient(#ee8d72, #bf4a39)',
    art: (
      <>
        <rect x="17" y="28" width="66" height="46" rx="7" fill="#fff6ec" />
        <path d="m20 70 22-20h16l22 20" fill="#f0d5c4" />
        <path
          d="m19 32 27 23a6 6 0 0 0 8 0l27-23"
          fill="none"
          stroke="#bf4a39"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  settings: {
    background: 'linear-gradient(#aebdc0, #66797e)',
    art: (
      <>
        <path
          d="M22 32h56M22 50h56M22 68h56"
          stroke="#33454a"
          strokeOpacity=".55"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="62" cy="32" r="9" fill="#fff" />
        <circle cx="36" cy="50" r="9" fill="#f5ac42" />
        <circle cx="56" cy="68" r="9" fill="#fff" />
      </>
    ),
  },
};

export function AppIcon({ app, className }: { app: AppId; className?: string }) {
  const { background, art } = artwork[app];
  return (
    <span className={cn('app-icon', className)} style={{ background }} aria-hidden="true">
      <svg viewBox="0 0 100 100">{art}</svg>
    </span>
  );
}
