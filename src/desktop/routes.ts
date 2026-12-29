import { apps, isAppId, type AppId } from '@/config/apps';
import { site } from '@/config/site';
import { getProject } from '@/content/projects';
import { getActiveWindow, type DesktopState } from './reducer';

/** Every app has a real address: /about, /projects, /projects/safezone and so on. */
export function pathFor(app: AppId | undefined, project: string | null = null): string {
  if (!app) return '/';
  return app === 'projects' && project ? `/projects/${project}` : `/${app}`;
}

export function pathForState(state: DesktopState): string {
  return pathFor(getActiveWindow(state)?.id, state.project);
}

export function parsePath(pathname: string): { app?: AppId; project: string | null } {
  const [first = '', second] = pathname.split('/').filter(Boolean);
  if (!isAppId(first)) return { project: null };
  return { app: first, project: first === 'projects' && second && getProject(second) ? second : null };
}

export function titleFor(app: AppId | undefined, project: string | null = null): string {
  if (!app) return site.title;
  const name = app === 'projects' && project ? getProject(project)?.name : undefined;
  return `${name ?? apps[app].title} | ${site.name}`;
}
