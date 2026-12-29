'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { GitHubOverview } from '@/integrations/github-types';

export interface Resource<T> {
  data?: T;
  /** Round-trip time of the last request in milliseconds. */
  latency?: number;
  error?: boolean;
  loading: boolean;
}

export interface Health {
  status: 'ok';
  environment: string;
  version: string;
  commit: string | null;
  uptime: number;
}

/** One shared request per endpoint, however many components show the result. */
function createResource<T>(path: string) {
  const listeners = new Set<() => void>();
  const initial: Resource<T> = { loading: true };
  let state = initial;
  let started = false;

  const set = (next: Resource<T>) => {
    state = next;
    listeners.forEach((notify) => notify());
  };

  async function refresh() {
    set({ ...state, loading: true });
    const start = performance.now();
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error(String(response.status));
      const data = (await response.json()) as T;
      set({ data, latency: Math.max(1, Math.round(performance.now() - start)), loading: false });
    } catch {
      set({ data: state.data, error: true, loading: false });
    }
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!started) {
      started = true;
      void refresh();
    }
    return () => listeners.delete(listener);
  }

  return function useResource() {
    const resource = useSyncExternalStore(
      subscribe,
      () => state,
      () => initial,
    );
    return { ...resource, refresh: useCallback(() => void refresh(), []) };
  };
}

export const useGitHub = createResource<GitHubOverview>('/api/github');
export const useHealth = createResource<Health>('/api/health');
export const useContactStatus = createResource<{ enabled: boolean }>('/api/contact');
