'use client';

import { Mail } from 'lucide-react';
import { GitHubMark, LinkedInMark } from '@/components/icons/brand-icons';
import { Logo } from '@/components/logo';
import { site } from '@/config/site';
import { profile } from '@/content/profile';
import { AppLink } from '@/desktop/app-link';

const links = [
  { href: site.github, label: 'GitHub', icon: <GitHubMark className="size-4" />, external: true },
  { href: site.linkedin, label: 'LinkedIn', icon: <LinkedInMark className="size-[15px]" />, external: true },
  {
    href: `mailto:${site.email}`,
    label: 'Email',
    icon: <Mail size={16} aria-hidden="true" />,
    external: false,
  },
];

function Links({ className }: { className: string }) {
  return (
    <ul className={className}>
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
  );
}

export function About() {
  return (
    <div className="split">
      <aside className="sidebar @max-[44rem]/window:hidden">
        <div className="flex flex-col items-center gap-4 px-4 pt-2 pb-5 text-center">
          <div className="grid size-24 place-items-center rounded-full bg-gradient-to-b from-[#74c7ff] to-[#1660d8] text-white shadow-[0_4px_14px_rgb(0_0_0/0.2)]">
            <Logo className="size-15" />
          </div>
          <div>
            <h3 className="text-xl font-bold">{site.name}</h3>
            <ul className="mt-1.5 text-sm text-ink-2">
              {profile.roles.map((role) => (
                <li key={role}>{role}</li>
              ))}
            </ul>
          </div>
          <Links className="flex w-full flex-col gap-2" />
        </div>
      </aside>
      <div className="pane">
        <div className="scroll-area h-full space-y-7 px-5 pt-1 pb-8 compact:pt-5">
          <div className="hidden items-center gap-4 @max-[44rem]/window:flex">
            <span className="grid size-16 flex-none place-items-center rounded-full bg-gradient-to-b from-[#74c7ff] to-[#1660d8] text-white">
              <Logo className="size-10" />
            </span>
            <div>
              <p className="text-xl font-bold">{site.name}</p>
              <p className="text-ink-2">{profile.roles.join(', ')}</p>
            </div>
          </div>
          <Links className="hidden flex-wrap gap-2 @max-[44rem]/window:flex" />
          <section>
            <h3 className="text-2xl font-bold">{profile.headline}</h3>
            {profile.intro.map((paragraph) => (
              <p key={paragraph} className="mt-3 max-w-[64ch] text-base text-ink-2">
                {paragraph}
              </p>
            ))}
          </section>
          <section>
            <h3 className="text-lg font-bold">What I’m working on</h3>
            <ul className="mt-3 grid gap-2.5">
              {profile.focus.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-[7px] size-1.5 flex-none rounded-full bg-accent" aria-hidden="true" />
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
    </div>
  );
}
