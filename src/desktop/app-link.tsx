'use client';

import type { ComponentProps, MouseEvent } from 'react';
import type { AppId } from '@/config/apps';
import { useDesktop } from './desktop-context';
import { pathFor } from './routes';

type Props = Omit<ComponentProps<'a'>, 'href'> & { app: AppId; project?: string | null };

/** A real link that opens an app in place. Works without JavaScript and with "open in new tab". */
export function AppLink({ app, project, onClick, ...props }: Props) {
  const { openApp } = useDesktop();
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    openApp(app, { project });
  }
  return <a {...props} href={pathFor(app, project)} onClick={handleClick} />;
}
