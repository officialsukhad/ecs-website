'use client';

import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
let now = 0;
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(listener: () => void) {
  listeners.add(listener);
  timer ??= setInterval(() => {
    now = Date.now();
    listeners.forEach((notify) => notify());
  }, 1000);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

const getSnapshot = () => (now ||= Date.now());

/** The current time, updated every second. Null on the server, where the visitor's clock is unknown. */
export function useNow(): Date | null {
  const value = useSyncExternalStore(subscribe, getSnapshot, () => 0);
  return value ? new Date(value) : null;
}
