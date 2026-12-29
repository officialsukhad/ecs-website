'use client';

import { Mail } from 'lucide-react';
import { GitHubMark, LinkedInMark } from '@/components/icons/brand-icons';
import { Logo } from '@/components/logo';
import { site } from '@/config/site';
import { profile } from '@/content/profile';
import { AppLink } from '@/desktop/app-link';

const links = [
  { href: site.github, label: 'GitHub', icon: <GitHubMark className="size-[18px]" />, external: true },
  { href: site.linkedin, label: 'LinkedIn', icon: <LinkedInMark className="size-[17px]" />, external: true },
  {
    href: `mailto:${site.email}`,
    label: 'Email',
    icon: <Mail size={18} aria-hidden="true" />,
    external: false,
  },
];

export function About() {
  return (
    <div className="scroll-area flex h-full flex-col @3xl/window:flex-row">
      <aside className="sidebar flex-none @max-3xl/window:border-r-0 @max-3xl/window:border-b @max-3xl/window:border-line @3xl/window:w-64">
        <div className="flex flex-col items-center gap-4 p-7 text-center @3xl/window:sticky @3xl/window:top-0">
          <div className="grid size-28 place-items-center rounded-[30px] bg-gradient-to-b from-[#24505f] to-[#0f2630] text-[#eef5f5] shadow-[0_10px_24px_rgb(var(--shadow)/0.3),inset_0_1px_0_rgb(255_255_255/0.25)]">
            <Logo className="size-17" />
          </div>
          <div>
            <h3 className="text-xl font-bold">{site.name}</h3>
            <ul className="mt-1.5 text-sm text-ink-2">
              {profile.roles.map((role) => (
                <li key={role}>{role}</li>
              ))}
            </ul>
          </div>
          <ul className="flex w-full flex-wrap justify-center gap-2 @3xl/window:flex-col">
            {links.map(({ href, label, icon, external }) => (
              <li key={label}>
                <a
                  href={href}
                  className="button w-full !justify-start"
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {icon}
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className="flex-1 space-y-9 p-6 @3xl/window:overflow-y-auto @3xl/window:p-8">
        <section>
          <h3 className="text-[1.6rem] font-bold tracking-tight">{profile.headline}</h3>
          {profile.intro.map((paragraph) => (
            <p key={paragraph} className="mt-4 max-w-[62ch] text-base text-ink-2">
              {paragraph}
            </p>
          ))}
        </section>
        <section>
          <h3 className="text-lg font-bold">What I’m working on</h3>
          <ul className="mt-3 grid gap-2.5">
            {profile.focus.map((item) => (
              <li key={item} className="flex gap-3">
                <span className="mt-2 size-1.5 flex-none rounded-full bg-lantern" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="text-lg font-bold">What I care about</h3>
          <dl className="mt-3 grid gap-x-8 gap-y-4 @xl/window:grid-cols-2">
            {profile.interests.map(({ title, detail }) => (
              <div key={title}>
                <dt className="font-semibold">{title}</dt>
                <dd className="text-ink-2">{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h3 className="text-lg font-bold">Languages and tools</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {profile.stack.map((item) => (
              <li key={item} className="tag">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-ink-2">
            <AppLink app="skills" className="link">
              See where I’ve used each one
            </AppLink>
          </p>
        </section>
      </div>
    </div>
  );
}
