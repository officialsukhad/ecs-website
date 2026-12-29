'use client';

import { Download, Printer } from 'lucide-react';
import { RESUME_PUBLIC_PATH, site } from '@/config/site';
import { experience } from '@/content/experience';
import { profile } from '@/content/profile';
import { projects } from '@/content/projects';
import { skillGroups } from '@/content/skills';
import { useDesktop } from '@/desktop/desktop-context';

const selected = projects.filter(({ slug }) =>
  ['safezone', 'securex', 'gobblesmp', 'this-website'].includes(slug),
);

/** The page is built from the same content as the rest of the site, so it cannot drift out of date. */
export function Resume() {
  const { resumeAvailable } = useDesktop();
  return (
    <div className="flex h-full flex-col">
      <div className="no-print flex flex-none items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 py-2.5">
        <p className="text-sm text-ink-2">
          {resumeAvailable ? 'Also available as a PDF.' : 'Print this page to save it as a PDF.'}
        </p>
        <div className="flex gap-2">
          <button type="button" className="button" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" />
            Print
          </button>
          {resumeAvailable ? (
            <a href={RESUME_PUBLIC_PATH} download className="button button-primary">
              <Download size={16} aria-hidden="true" />
              Download
            </a>
          ) : null}
        </div>
      </div>
      <div className="scroll-area flex-1 bg-surface-3 @2xl/window:p-8 print:p-0!">
        <article className="mx-auto max-w-[680px] print:max-w-none print:p-0! bg-white p-7 text-[#17211f] @2xl/window:rounded-sm @2xl/window:p-12 @2xl/window:shadow-[0_4px_24px_rgb(var(--shadow)/0.2)]">
          <header className="border-b-2 border-[#17627a] pb-5">
            <h3 className="text-3xl font-bold">{site.name}</h3>
            <p className="mt-1 text-lg text-[#44524f]">
              {profile.roles.map((role, index) => (index ? role.toLowerCase() : role)).join(', ')}
            </p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {[
                [`mailto:${site.email}`, site.email],
                [site.url, 'sukhad.online'],
                [site.github, 'github.com/officialsukhad'],
                [site.linkedin, 'linkedin.com/in/sukhadsahay'],
              ].map(([href, label]) => (
                <a key={href} href={href} className="text-[#17627a] underline underline-offset-2">
                  {label}
                </a>
              ))}
            </p>
          </header>
          <section className="mt-6">
            <h4 className="text-lg font-bold text-[#17627a]">Summary</h4>
            <p className="mt-2">{profile.intro[0]}</p>
          </section>
          <section className="mt-6">
            <h4 className="text-lg font-bold text-[#17627a]">Experience</h4>
            {experience.map((role) => (
              <div key={role.id} className="mt-3 break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h5 className="font-bold">
                    {role.title}
                    <span className="font-normal text-[#44524f]">, {role.context.toLowerCase()}</span>
                  </h5>
                  <span className="text-sm text-[#44524f]">{role.period}</span>
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 marker:text-[#17627a]">
                  {role.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
          <section className="mt-6">
            <h4 className="text-lg font-bold text-[#17627a]">Projects</h4>
            {selected.map((project) => (
              <div key={project.slug} className="mt-3 break-inside-avoid">
                <h5 className="font-bold">{project.name}</h5>
                <p>{project.tagline}</p>
                <p className="text-sm text-[#44524f]">{project.technologies.join(', ')}</p>
              </div>
            ))}
          </section>
          <section className="mt-6">
            <h4 className="text-lg font-bold text-[#17627a]">Skills</h4>
            <dl className="mt-2 space-y-1.5">
              {skillGroups.map((group) => (
                <div key={group.id}>
                  <dt className="inline font-bold">{group.name}: </dt>
                  <dd className="inline">{group.skills.map(({ name }) => name).join(', ')}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>
      </div>
    </div>
  );
}
