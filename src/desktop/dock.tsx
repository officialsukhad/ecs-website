'use client';

import {
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotionConfig,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { AppIcon } from '@/components/icons/app-icon';
import { appList, apps, type AppDefinition } from '@/config/apps';
import { cn } from '@/lib/cn';
import { AppLink } from './app-link';
import { useDesktop } from './desktop-context';
import { getWindow } from './reducer';

const REST = 52;
const PEAK = 84;
const REACH = 150;

/** One place in the Dock. It grows with the pointer and hops once when its app starts. */
function Slot({
  pointerX,
  running = false,
  dimmed = false,
  children,
}: {
  pointerX: MotionValue<number>;
  running?: boolean;
  dimmed?: boolean;
  children: ReactNode;
}) {
  const slot = useRef<HTMLLIElement>(null);
  const [icon, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotionConfig();

  const distance = useTransform(pointerX, (x) => {
    const box = slot.current?.getBoundingClientRect();
    return box && Number.isFinite(x) ? Math.abs(x - (box.left + box.width / 2)) : REACH;
  });
  // A cosine falloff keeps neighbours moving smoothly instead of in a straight ramp.
  const target = useTransform(
    distance,
    (d) => REST + (PEAK - REST) * (d < REACH ? (1 + Math.cos((Math.PI * d) / REACH)) / 2 : 0),
  );
  const size = useSpring(target, { stiffness: 480, damping: 34, mass: 0.35 });

  const wasRunning = useRef(running);
  useEffect(() => {
    if (running && !wasRunning.current && !reduceMotion && icon.current) {
      animate(
        icon.current,
        { y: [0, -20, 0] },
        { duration: 0.52, times: [0, 0.42, 1], ease: ['easeOut', 'easeIn'] },
      );
    }
    wasRunning.current = running;
  }, [running, reduceMotion, animate, icon]);

  return (
    <li ref={slot} className="flex flex-col items-center px-[3px]">
      <motion.div ref={icon} style={{ width: size, height: size }}>
        {children}
      </motion.div>
      <span
        className={cn('running-dot mt-[3px]', !running && '!opacity-0', dimmed && '!opacity-35')}
        aria-hidden="true"
      />
    </li>
  );
}

function DockApp({ app, pointerX }: { app: AppDefinition; pointerX: MotionValue<number> }) {
  const { state, dispatch, activeId } = useDesktop();
  const window = getWindow(state, app.id);
  return (
    <Slot pointerX={pointerX} running={Boolean(window)} dimmed={window?.minimized}>
      <AppLink
        app={app.id}
        className="dock-icon size-full"
        data-dock-app={app.id}
        aria-current={activeId === app.id ? 'page' : undefined}
        onClick={(event) => {
          // Clicking the active app's icon tucks it away, like a toggle.
          if (activeId === app.id && !event.metaKey && !event.ctrlKey) {
            event.preventDefault();
            dispatch({ type: 'minimize', id: app.id });
          }
        }}
      >
        <AppIcon app={app.id} />
        <span className="dock-label glass glass-strong">{app.name}</span>
        {window ? <span className="sr-only">{window.minimized ? '(minimized)' : '(open)'}</span> : null}
      </AppLink>
    </Slot>
  );
}

export function Dock() {
  const { launchpadOpen, setLaunchpadOpen } = useDesktop();
  const pointerX = useMotionValue(Infinity);
  const reduceMotion = useReducedMotionConfig();
  return (
    <nav
      aria-label="Dock"
      className="no-print pointer-events-none fixed inset-x-0 bottom-1.5 z-[6500] flex justify-center compact:hidden"
    >
      <ul
        className="dock glass pointer-events-auto flex h-[70px] items-end rounded-[20px] px-1.5 pb-[3px]"
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse' && !reduceMotion) pointerX.set(event.clientX);
        }}
        onPointerLeave={() => pointerX.set(Infinity)}
      >
        <Slot pointerX={pointerX}>
          <button
            type="button"
            className="dock-icon size-full"
            aria-expanded={launchpadOpen}
            data-launchpad-toggle=""
            onClick={() => setLaunchpadOpen(!launchpadOpen)}
          >
            <AppIcon app="launchpad" />
            <span className="dock-label glass glass-strong">Launchpad</span>
          </button>
        </Slot>
        {appList
          .filter((app) => app.id !== 'resume')
          .map((app) => (
            <DockApp key={app.id} app={app} pointerX={pointerX} />
          ))}
        <li aria-hidden="true" className="mx-1.5 mb-2.5 h-12 w-px self-end bg-ink/20" />
        <DockApp app={apps.resume} pointerX={pointerX} />
      </ul>
    </nav>
  );
}
