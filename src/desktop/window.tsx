'use client';

import { ChevronLeft, Minus, Plus, X } from 'lucide-react';
import { motion, useAnimate, useReducedMotionConfig } from 'motion/react';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { apps } from '@/config/apps';
import { moveFocus } from '@/lib/focus';
import { useDesktop } from './desktop-context';
import {
  clampRect,
  resizeRect,
  snapTarget,
  tileRect,
  type Rect,
  type ResizeEdge,
  type TileMode,
} from './geometry';
import type { WindowState } from './reducer';

const edges: Array<{ edge: ResizeEdge; className: string }> = [
  { edge: 'n', className: 'inset-x-3 -top-1 h-2 cursor-ns-resize' },
  { edge: 's', className: 'inset-x-3 -bottom-1 h-2 cursor-ns-resize' },
  { edge: 'e', className: 'inset-y-3 -right-1 w-2 cursor-ew-resize' },
  { edge: 'w', className: 'inset-y-3 -left-1 w-2 cursor-ew-resize' },
  { edge: 'nw', className: '-top-1 -left-1 size-4 cursor-nwse-resize' },
  { edge: 'se', className: '-right-1 -bottom-1 size-4 cursor-nwse-resize' },
  { edge: 'ne', className: '-top-1 -right-1 size-4 cursor-nesw-resize' },
  { edge: 'sw', className: '-bottom-1 -left-1 size-4 cursor-nesw-resize' },
];

function placement(rect: Rect): CSSProperties {
  return { transform: `translate3d(${rect.x}px, ${rect.y}px, 0)`, width: rect.w, height: rect.h };
}

/** Follows the pointer until it is released, ignoring other fingers and buttons. */
function trackPointer(
  event: PointerEvent<HTMLElement>,
  onMove: (dx: number, dy: number, event: globalThis.PointerEvent) => void,
  onEnd: (cancelled: boolean) => void,
) {
  const { pointerId, clientX, clientY } = event;
  const target: HTMLElement = event.currentTarget;
  target.setPointerCapture(pointerId);
  const controller = new AbortController();
  const listen = (
    type: 'pointermove' | 'pointerup' | 'pointercancel',
    run: (e: globalThis.PointerEvent) => void,
  ) =>
    target.addEventListener(type, (e) => e.pointerId === pointerId && run(e), { signal: controller.signal });
  const finish = (cancelled: boolean) => {
    controller.abort();
    onEnd(cancelled);
  };
  listen('pointermove', (e) => onMove(e.clientX - clientX, e.clientY - clientY, e));
  listen('pointerup', () => finish(false));
  listen('pointercancel', () => finish(true));
}

export function AppWindow({
  window: win,
  active,
  children,
}: {
  window: WindowState;
  active: boolean;
  children: ReactNode;
}) {
  const { state, dispatch, openApp, closeApp } = useDesktop();
  const { viewport, compact } = state;
  const { id, rect, minimized } = win;
  const app = apps[id];
  const inProject = id === 'projects' && Boolean(state.project);
  const outer = useRef<HTMLDivElement>(null);
  const [frame, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotionConfig();
  const [snap, setSnap] = useState<TileMode | null>(null);

  // Fold into the Dock icon, and back out of it. The app stays mounted so its state survives.
  const wasMinimized = useRef(minimized);
  useEffect(() => {
    if (wasMinimized.current === minimized) return;
    wasMinimized.current = minimized;
    const element = frame.current;
    const icon = document.querySelector(`[data-dock-app="${id}"]`)?.getBoundingClientRect();
    if (!element || !icon || compact || reduceMotion) {
      if (element) animate(element, { opacity: 1, x: 0, y: 0, scaleX: 1, scaleY: 1 }, { duration: 0 });
      return;
    }
    const box = outer.current!.getBoundingClientRect();
    const docked = {
      x: icon.left + icon.width / 2 - (box.left + box.width / 2),
      y: icon.top + icon.height / 2 - (box.top + box.height / 2),
      scaleX: icon.width / box.width,
      scaleY: icon.height / box.height,
    };
    if (minimized) {
      // Width collapses ahead of height, so the window funnels down into the Dock.
      animate(
        element,
        { ...docked, opacity: 0 },
        {
          duration: 0.42,
          ease: [0.5, 0, 0.2, 1],
          scaleX: { duration: 0.3, ease: [0.3, 0, 0.2, 1] },
          opacity: { duration: 0.14, delay: 0.27 },
        },
      );
    } else {
      animate(
        element,
        { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 },
        { type: 'spring', duration: 0.46, bounce: 0.12 },
      );
    }
  }, [minimized, id, frame, animate, compact, reduceMotion]);

  // Move focus to a window when it becomes active, unless focus is already inside it.
  const focusedOnce = useRef(false);
  useEffect(() => {
    const first = !focusedOnce.current;
    focusedOnce.current = true;
    if (!active || (first && state.nextZ <= 2)) return;
    const element = outer.current;
    if (element && !element.contains(document.activeElement)) moveFocus(element);
    // Only a change of the active window moves focus, not every state update.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || compact || !rect || !viewport) return;
    if ((event.target as Element).closest('button, a, input')) return;
    const element = outer.current!;
    let start = rect;
    let latest: Rect | null = null;
    let target: TileMode | null = null;
    // Dragging a tiled window lifts it out at its old size, under the pointer.
    if (win.mode !== 'normal' && win.restoreRect) {
      const ratio = (event.clientX - rect.x) / rect.w;
      start = { ...win.restoreRect, x: event.clientX - win.restoreRect.w * ratio, y: rect.y };
    }
    trackPointer(
      event,
      (dx, dy, move) => {
        if (!latest && Math.hypot(dx, dy) < 4) return;
        element.dataset.animate = 'false';
        latest = clampRect({ ...start, x: start.x + dx, y: start.y + dy }, viewport);
        Object.assign(element.style, {
          transform: `translate3d(${latest.x}px, ${latest.y}px, 0)`,
          width: `${latest.w}px`,
          height: `${latest.h}px`,
        });
        target = snapTarget({ x: move.clientX, y: move.clientY }, viewport);
        setSnap(target);
      },
      (cancelled) => {
        setSnap(null);
        if (!latest) return;
        dispatch({ type: 'setRect', id, rect: latest });
        if (target && !cancelled) dispatch({ type: 'tile', id, mode: target });
      },
    );
  }

  function startResize(event: PointerEvent<HTMLElement>, edge: ResizeEdge) {
    if (event.button !== 0 || !rect || !viewport) return;
    const element = outer.current!;
    let latest: Rect | null = null;
    trackPointer(
      event,
      (dx, dy) => {
        element.dataset.animate = 'false';
        latest = resizeRect(rect, edge, dx, dy, app.minSize, viewport);
        Object.assign(element.style, {
          transform: `translate3d(${latest.x}px, ${latest.y}px, 0)`,
          width: `${latest.w}px`,
          height: `${latest.h}px`,
        });
      },
      () => latest && dispatch({ type: 'setRect', id, rect: latest }),
    );
  }

  const layer = 10 + state.windows.filter((other) => other.z < win.z).length * 2;
  const style = {
    zIndex: layer,
    '--pref-w': `${app.size.w}px`,
    '--pref-h': `${app.size.h}px`,
    ...(rect ? placement(rect) : {}),
  } as CSSProperties;

  return (
    <>
      <div
        ref={outer}
        className="window outline-none"
        style={style}
        role="dialog"
        aria-modal="false"
        aria-labelledby={`${id}-title`}
        tabIndex={-1}
        inert={minimized}
        data-app={id}
        data-sidebar={Boolean(app.sidebar)}
        data-active={active}
        data-mode={win.mode}
        data-minimized={minimized}
        data-animate={win.animate}
        data-placement={rect ? 'set' : 'auto'}
        onPointerDownCapture={() => !active && dispatch({ type: 'focus', id })}
        onFocusCapture={() => !active && !minimized && dispatch({ type: 'focus', id })}
      >
        <motion.div
          className="size-full"
          initial={{ opacity: 0, scale: 0.92, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16, ease: 'easeIn' } }}
          transition={{ type: 'spring', duration: 0.42, bounce: 0.14, opacity: { duration: 0.16 } }}
        >
          <div ref={frame} className="window-frame">
            <header
              className="titlebar"
              onPointerDown={startDrag}
              onDoubleClick={(event) => {
                if (!compact && !(event.target as Element).closest('button'))
                  dispatch({ type: 'toggleMaximize', id });
              }}
            >
              <div className="traffic-group -ml-0.5 flex compact:hidden">
                <button
                  type="button"
                  className="traffic"
                  aria-label={`Close ${app.name}`}
                  onClick={() => closeApp(id)}
                >
                  <span style={{ '--dot': '#ff5f57' } as CSSProperties}>
                    <X size={8} strokeWidth={3.6} />
                  </span>
                </button>
                <button
                  type="button"
                  className="traffic"
                  aria-label={`Minimize ${app.name}`}
                  onClick={() => dispatch({ type: 'minimize', id })}
                >
                  <span style={{ '--dot': '#febc2e' } as CSSProperties}>
                    <Minus size={8} strokeWidth={3.6} />
                  </span>
                </button>
                <button
                  type="button"
                  className="traffic"
                  aria-label={`${win.mode === 'maximized' ? 'Restore' : 'Maximize'} ${app.name}`}
                  onClick={() => dispatch({ type: 'toggleMaximize', id })}
                >
                  <span style={{ '--dot': '#28c840' } as CSSProperties}>
                    <Plus size={8} strokeWidth={3.6} />
                  </span>
                </button>
              </div>
              <button
                type="button"
                className="hidden h-11 items-center gap-0.5 rounded-lg pr-3 pl-1 font-semibold text-link compact:flex"
                onClick={() => closeApp(id)}
              >
                <ChevronLeft size={22} aria-hidden="true" />
                Home
              </button>
              {inProject ? (
                <button
                  type="button"
                  className="toolbar-back compact:hidden"
                  aria-label="All projects"
                  onClick={() => openApp('projects', { project: null })}
                >
                  <ChevronLeft size={19} />
                </button>
              ) : null}
              <h2 id={`${id}-title`} className="window-title" data-back={inProject || undefined}>
                {app.title}
              </h2>
            </header>
            <div className="window-body">{children}</div>
          </div>
        </motion.div>
        {edges.map(({ edge, className }) => (
          <div
            key={edge}
            className={`resize-handle ${className}`}
            data-edge={edge}
            onPointerDown={(event) => startResize(event, edge)}
          />
        ))}
      </div>
      {snap && viewport
        ? createPortal(
            <div
              className="snap-preview"
              style={{ ...placement(tileRect(snap, viewport)), zIndex: layer - 1 }}
            />,
            document.body,
          )
        : null}
    </>
  );
}
