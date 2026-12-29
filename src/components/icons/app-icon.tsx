import type { ReactNode } from 'react';
import type { AppId } from '@/config/apps';
import { cn } from '@/lib/cn';
import { GitHubMark } from './brand-icons';

export type IconId = AppId | 'launchpad';

const gear = Array.from({ length: 12 }, (_, tooth) => (
  <rect
    key={tooth}
    x="45.5"
    y="13"
    width="9"
    height="16"
    rx="2.5"
    fill="#f6f6f8"
    transform={`rotate(${tooth * 30} 50 50)`}
  />
));

const tiles = [
  '#ff5f57',
  '#ff9500',
  '#ffcc00',
  '#28c840',
  '#5ac8fa',
  '#0a84ff',
  '#5e5ce6',
  '#bf5af2',
  '#ff375f',
];

/** Original artwork, drawn flat over a CSS gradient so there are no shared gradient ids. */
const artwork: Record<IconId, { background: string; art: ReactNode }> = {
  launchpad: {
    background: 'linear-gradient(#fafafc, #cfd2da)',
    art: tiles.map((fill, index) => (
      <rect
        key={fill}
        x={20 + (index % 3) * 22}
        y={20 + Math.floor(index / 3) * 22}
        width="16"
        height="16"
        rx="4.5"
        fill={fill}
      />
    )),
  },
  about: {
    background: 'linear-gradient(#74c7ff, #1677f0)',
    art: (
      <>
        <circle cx="50" cy="38" r="16" fill="#fff" />
        <path d="M18 86c0-18 14-27 32-27s32 9 32 27v14H18Z" fill="#fff" />
        <path d="M18 86c0-18 14-27 32-27 5 0 9.6.7 13.7 2C50 64 43 76 43 100H18Z" fill="#dcebff" />
      </>
    ),
  },
  projects: {
    background: 'linear-gradient(#ffffff, #dfe5ee)',
    art: (
      <>
        <path d="M16 31a6 6 0 0 1 6-6h17c2 0 3.5.8 4.7 2.3L48 32h30a6 6 0 0 1 6 6v10H16Z" fill="#2b8fe8" />
        <path d="M24 36h52a3 3 0 0 1 3 3v12H21V39a3 3 0 0 1 3-3Z" fill="#fff" />
        <path d="M16 46a5 5 0 0 1 5-5h58a5 5 0 0 1 5 5v25a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6Z" fill="#5db8ff" />
        <path d="M16 46a5 5 0 0 1 5-5h58a5 5 0 0 1 5 5v2H16Z" fill="#8fd0ff" />
      </>
    ),
  },
  experience: {
    background: 'linear-gradient(#ffb64d, #f2701d)',
    art: (
      <>
        <path
          d="M38 34v-6a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v6"
          fill="none"
          stroke="#fff"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <rect x="17" y="33" width="66" height="45" rx="8" fill="#fff" />
        <path d="M17 41a8 8 0 0 1 8-8h50a8 8 0 0 1 8 8v8c-10 5-21 8-33 8s-23-3-33-8Z" fill="#ffe6cd" />
        <rect x="44" y="50" width="12" height="13" rx="3.5" fill="#f2701d" />
      </>
    ),
  },
  skills: {
    background: 'linear-gradient(#a183ff, #5135d6)',
    art: (
      <path
        d="M33 33 17 50l16 17M67 33l16 17-16 17M57 25 43 75"
        fill="none"
        stroke="#fff"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  github: {
    background: 'linear-gradient(#3b3f46, #111316)',
    art: (
      <g color="#fff" transform="translate(18 18)">
        <svg width="64" height="64">
          <GitHubMark />
        </svg>
      </g>
    ),
  },
  terminal: {
    background: 'linear-gradient(#e6e7ea, #a9acb3)',
    art: (
      <>
        <rect x="7" y="7" width="86" height="86" rx="16" fill="#1b1c1f" />
        <path
          d="m22 28 13 11-13 11"
          fill="none"
          stroke="#fff"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M42 51h19" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" />
      </>
    ),
  },
  resume: {
    background: 'linear-gradient(#ffffff, #e4e7ec)',
    art: (
      <>
        <rect x="20" y="20" width="22" height="24" rx="4" fill="#1677f0" />
        <circle cx="31" cy="29" r="4.5" fill="#fff" />
        <path d="M22.5 44c0-6 3.5-9 8.5-9s8.5 3 8.5 9Z" fill="#fff" />
        <path d="M50 25h30M50 36h22" stroke="#4b4f57" strokeWidth="5" strokeLinecap="round" />
        <path d="M22 57h56M22 68h56M22 79h34" stroke="#b9bec8" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  contact: {
    background: 'linear-gradient(#5fd0ff, #1268ea)',
    art: (
      <>
        <rect x="14" y="27" width="72" height="48" rx="8" fill="#fff" />
        <path d="m17 71 24-22h18l24 22a8 8 0 0 1-5 4H22a8 8 0 0 1-5-4Z" fill="#dceaff" />
        <path
          d="m17 32 28 24a8 8 0 0 0 10 0l28-24"
          fill="none"
          stroke="#8fbcf5"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </>
    ),
  },
  settings: {
    background: 'linear-gradient(#b9bcc4, #6c7079)',
    art: (
      <>
        {gear}
        <circle cx="50" cy="50" r="27" fill="#f6f6f8" />
        <circle cx="50" cy="50" r="19" fill="#7b7f88" />
        <path
          d="M50 50V29M50 50 32 60.5M50 50l18 10.5"
          stroke="#f6f6f8"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="50" cy="50" r="7" fill="#f6f6f8" />
      </>
    ),
  },
};

export function AppIcon({ app, className }: { app: IconId; className?: string }) {
  const { background, art } = artwork[app];
  return (
    <span className={cn('app-icon', className)} style={{ background }} aria-hidden="true">
      <svg viewBox="0 0 100 100">{art}</svg>
    </span>
  );
}
