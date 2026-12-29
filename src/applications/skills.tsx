'use client';

import { Code2, Globe, Network, Server, Wrench, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { experience } from '@/content/experience';
import { getProject } from '@/content/projects';
import { skillGroups, type EvidenceRef } from '@/content/skills';
import { AppLink } from '@/desktop/app-link';

const icons: Record<string, LucideIcon> = {
  programming: Code2,
  web: Globe,
  infrastructure: Server,
  networking: Network,
  tools: Wrench,
};

function Evidence({ reference }: { reference: EvidenceRef }) {
  return reference.type === 'project' ? (
    <AppLink app="projects" project={reference.slug} className="link">
      {getProject(reference.slug)!.name}
    </AppLink>
  ) : (
    <AppLink app="experience" className="link">
      {experience.find((item) => item.id === reference.id)!.title}
    </AppLink>
  );
}

export function Skills() {
  const [selected, setSelected] = useState('programming');
  const group = skillGroups.find(({ id }) => id === selected)!;
  return (
    <div className="flex h-full flex-col @2xl/window:flex-row">
      <div
        role="group"
        aria-label="Skill categories"
        className="sidebar flex flex-none gap-1 overflow-x-auto p-3 @max-2xl/window:border-r-0 @max-2xl/window:border-b @max-2xl/window:border-line @2xl/window:w-56 @2xl/window:flex-col"
      >
        {skillGroups.map(({ id, name }) => {
          const Icon = icons[id]!;
          return (
            <button
              key={id}
              type="button"
              className="sidebar-item @max-2xl/window:w-auto @max-2xl/window:whitespace-nowrap"
              aria-pressed={id === selected}
              onClick={() => setSelected(id)}
            >
              <Icon size={17} aria-hidden="true" />
              {name}
            </button>
          );
        })}
      </div>
      <div
        key={group.id}
        className="scroll-area flex-1 animate-[rise-in_320ms_var(--ease-out-soft)] p-6 @2xl/window:p-8"
      >
        <h3 className="text-2xl font-bold">{group.name}</h3>
        <p className="mt-1 text-ink-2">{group.summary}</p>
        <ul className="mt-5 divide-y divide-line">
          {group.skills.map((skill) => (
            <li
              key={skill.name}
              className="grid gap-x-6 gap-y-1.5 py-4 @xl/window:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
            >
              <div>
                <h4 className="text-base font-semibold">{skill.name}</h4>
                <p className="text-ink-2">{skill.detail}</p>
              </div>
              {skill.evidence.length ? (
                <div className="text-sm">
                  <p className="text-ink-3">Used in</p>
                  <ul className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1">
                    {skill.evidence.map((reference) => (
                      <li key={reference.type === 'project' ? reference.slug : reference.id}>
                        <Evidence reference={reference} />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
