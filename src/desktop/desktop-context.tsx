'use client';

import { createContext, use, type Dispatch } from 'react';
import type { AppId } from '@/config/apps';
import type { DesktopAction, DesktopState } from './reducer';

export interface Desktop {
  state: DesktopState;
  dispatch: Dispatch<DesktopAction>;
  activeId: AppId | undefined;
  openApp: (id: AppId, options?: { project?: string | null }) => void;
  closeApp: (id: AppId) => void;
  openSpotlight: () => void;
  launchpadOpen: boolean;
  setLaunchpadOpen: (open: boolean) => void;
  replayWelcome: () => void;
  /** Whether a resume PDF was present when the site was built. */
  resumeAvailable: boolean;
}

export const DesktopContext = createContext<Desktop | null>(null);

export function useDesktop(): Desktop {
  const desktop = use(DesktopContext);
  if (!desktop) throw new Error('useDesktop must be used inside the desktop shell');
  return desktop;
}
