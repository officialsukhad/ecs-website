'use client';

import {
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useRef } from 'react';
import { AppIcon } from '@/components/icons/app-icon';
import { appList, type AppDefinition } from '@/config/apps';
import { cn } from '@/lib/cn';
import { AppLink } from './app-link';
import { useDesktop } from './desktop-context';
import { getWindow } from './reducer';

const REST = 52;
const PEAK = 78;
const REACH = 130;

function DockItem({ app, pointerX }: { app: AppDefinition; pointerX: MotionValue<number> }) {
  const { state, dispatch, activeId } = useDesktop();
  const slot = useRef<HTMLLIElement>(null);
  const window = getWindow(state, app.id);

  const distance = useTransform(pointerX, (x) => {
    const box = slot.current?.getBoundingClientRect();
    return box && Number.isFinite(x) ? Math.abs(x - (box.left + box.width / 2)) : REACH;
  });
  // A cosine falloff keeps neighbours moving smoothly instead of in a straight ramp.
  const target = useTransform(
    distance,
    (d) => REST + (PEAK - REST) * (d < REACH ? (1 + Math.cos((Math.PI * d) / REACH)) / 2 : 0),
  );
  const size = useSpring(target, { stiffness: 420, damping: 32, mass: 0.4 });

  return (
    <li ref={slot} className="flex flex-col items-center">
      <motion.div style={{ width: size, height: size }}>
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
          <span className="dock-label glass">{app.name}</span>
          {window ? <span className="sr-only">{window.minimized ? '(minimized)' : '(open)'}</span> : null}
        </AppLink>
      </motion.div>
      <span
        className={cn('running-dot mt-1', !window && 'opacity-0', window?.minimized && 'opacity-45')}
        aria-hidden="true"
      />
    </li>
  );
}

export function Dock() {
  const pointerX = useMotionValue(Infinity);
  const reduceMotion = useReducedMotionConfig();
  return (
    <nav
      aria-label="Dock"
      className="no-print pointer-events-none fixed inset-x-0 bottom-2 z-[5000] flex justify-center compact:hidden"
    >
      <ul
        className="glass pointer-events-auto flex h-[70px] items-end gap-2.5 rounded-[22px] px-3 pb-1"
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse' && !reduceMotion) pointerX.set(event.clientX);
        }}
        onPointerLeave={() => pointerX.set(Infinity)}
      >
        {appList.map((app) => (
          <DockItem key={app.id} app={app} pointerX={pointerX} />
        ))}
      </ul>
    </nav>
  );
}
