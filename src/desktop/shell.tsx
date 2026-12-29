'use client';

import { AnimatePresence, MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { apps, type AppId } from '@/config/apps';
import { usePreferences } from '@/hooks/use-preferences';
import { useViewport } from '@/hooks/use-viewport';
import { AppView } from './app-view';
import { DesktopContext, type Desktop } from './desktop-context';
import { DesktopMenu } from './desktop-menu';
import { Dock } from './dock';
import { HomeScreen } from './home-screen';
import { Launchpad } from './launchpad';
import { MenuBar } from './menu-bar';
import { desktopReducer, getActiveWindow, initialDesktop } from './reducer';
import { parsePath, pathForState, titleFor } from './routes';
import { Spotlight } from './spotlight';
import { TabBar } from './tab-bar';
import { Wallpaper } from './wallpaper';
import { Welcome } from './welcome';
import { AppWindow } from './window';

interface ShellProps {
  initialApp?: AppId;
  initialProject?: string | null;
  /** The initial app, already rendered by the server page. */
  initialView?: ReactNode;
  resumeAvailable: boolean;
}

export function Shell({ initialApp, initialProject = null, initialView, resumeAvailable }: ShellProps) {
  const [state, dispatch] = useReducer(desktopReducer, null, () =>
    initialDesktop(initialApp, initialProject),
  );
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [welcomeRun, setWelcomeRun] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const { motion } = usePreferences();
  const active = getActiveWindow(state);
  const activeId = active?.id;

  useViewport(
    useCallback((viewport, compact) => dispatch({ type: 'viewport', viewport, compact }), [dispatch]),
  );

  // Keep the address bar and document title on the active app. Phones get a history entry per
  // app so the system back gesture works; on the desktop focus changes would flood the history.
  const path = pathForState(state);
  const { compact, project } = state;
  const syncedOnce = useRef(false);
  useEffect(() => {
    if (!syncedOnce.current) {
      syncedOnce.current = true;
      return;
    }
    document.title = titleFor(activeId, project);
    if (window.location.pathname === path) return;
    if (compact) window.history.pushState(null, '', path);
    else window.history.replaceState(null, '', path);
  }, [path, activeId, project, compact]);

  useEffect(() => {
    const onPopState = () => {
      const target = parsePath(window.location.pathname);
      if (target.app) dispatch({ type: 'open', id: target.app, project: target.project });
      else dispatch({ type: 'minimizeAll' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSpotlightOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openApp = useCallback<Desktop['openApp']>((id, options) => {
    setLaunchpadOpen(false);
    dispatch({ type: 'open', id, project: options?.project });
    setAnnouncement(`${apps[id].name} opened`);
  }, []);

  const closeApp = useCallback<Desktop['closeApp']>((id) => {
    dispatch({ type: 'close', id });
    setAnnouncement(`${apps[id].name} closed`);
    // Hand focus back to where the app was launched from.
    document.querySelector<HTMLElement>(`[data-dock-app="${id}"]`)?.focus({ preventScroll: true });
  }, []);

  const desktop = useMemo<Desktop>(
    () => ({
      state,
      dispatch,
      activeId,
      openApp,
      closeApp,
      openSpotlight: () => setSpotlightOpen(true),
      launchpadOpen,
      setLaunchpadOpen,
      replayWelcome: () => setWelcomeRun((run) => run + 1),
      resumeAvailable,
    }),
    [state, activeId, openApp, closeApp, launchpadOpen, resumeAvailable],
  );

  return (
    <DesktopContext value={desktop}>
      <MotionConfig reducedMotion={motion === 'reduced' ? 'always' : 'user'}>
        <a
          href="#desktop"
          className="button no-print fixed top-2 left-2 z-[10000] -translate-y-24 focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <Welcome key={welcomeRun} replay={welcomeRun > 0} />
        <Wallpaper />
        <MenuBar />
        <main id="desktop" tabIndex={-1} className="outline-none">
          <HomeScreen />
          <AnimatePresence initial={false}>
            {state.windows.map((window) => (
              <AppWindow key={window.id} window={window} active={window.id === activeId}>
                {window.id === initialApp && initialView ? initialView : <AppView id={window.id} />}
              </AppWindow>
            ))}
          </AnimatePresence>
        </main>
        <Launchpad />
        <Dock />
        <DesktopMenu />
        <TabBar />
        <Spotlight open={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </MotionConfig>
    </DesktopContext>
  );
}
