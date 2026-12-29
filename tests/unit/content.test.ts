import { describe, expect, it } from 'vitest';
import { APP_IDS, isAppId } from '@/config/apps';
import { experience } from '@/content/experience';
import snapshot from '@/content/github-snapshot.json';
import { getProject, projects } from '@/content/projects';
import { skillGroups } from '@/content/skills';
import { parsePath, pathFor, titleFor } from '@/desktop/routes';
import { searchResults } from '@/desktop/spotlight-search';

describe('content', () => {
  it('has unique project slugs that do not clash with app addresses', () => {
    const slugs = projects.map(({ slug }) => slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.filter(isAppId)).toEqual([]);
  });

  it('only features repositories that exist on GitHub', () => {
    const names = new Set(snapshot.repositories.map(({ name }) => name));
    expect(projects.filter(({ repo }) => !names.has(repo))).toEqual([]);
  });

  it('links every skill and role to something real', () => {
    const roles = new Set(experience.map(({ id }) => id));
    for (const { evidence } of skillGroups.flatMap(({ skills }) => skills)) {
      for (const reference of evidence) {
        expect(
          reference.type === 'project' ? getProject(reference.slug) : roles.has(reference.id),
        ).toBeTruthy();
      }
    }
    for (const slug of experience.flatMap(({ related }) => related ?? []))
      expect(getProject(slug)).toBeDefined();
  });

  it('never mentions academic background', () => {
    const text = JSON.stringify([projects, experience, skillGroups, snapshot]);
    expect(text).not.toMatch(/college|university|institute|degree|b\.?tech|undergrad|semester/i);
  });
});

describe('routes', () => {
  it('round-trips every app and project', () => {
    for (const id of APP_IDS) expect(parsePath(pathFor(id))).toEqual({ app: id, project: null });
    for (const { slug } of projects)
      expect(parsePath(pathFor('projects', slug))).toEqual({ app: 'projects', project: slug });
  });

  it('treats unknown addresses as the desktop', () => {
    expect(parsePath('/')).toEqual({ project: null });
    expect(parsePath('/nope')).toEqual({ project: null });
    expect(parsePath('/projects/nope')).toEqual({ app: 'projects', project: null });
  });

  it('names the page after the project', () => {
    expect(titleFor('projects', 'safezone')).toBe('SafeZone | Sukhad Sahay');
  });
});

describe('search', () => {
  const items = [
    { label: 'Contact', keywords: 'email' },
    { label: 'About', keywords: 'contact details' },
    { label: 'Emergency Contact', keywords: '' },
  ];
  it('ranks names ahead of descriptions', () => {
    expect(searchResults(items, 'con').map(({ label }) => label)).toEqual([
      'Contact',
      'Emergency Contact',
      'About',
    ]);
  });
  it('returns everything for a blank query and nothing for a miss', () => {
    expect(searchResults(items, '  ')).toHaveLength(3);
    expect(searchResults(items, 'zzz')).toEqual([]);
  });
});
