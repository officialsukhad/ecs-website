'use client';

import { useEffect } from 'react';

/** Must match the "compact" variant in styles/globals.css. */
export const COMPACT_QUERY = '(max-width: 767px), (max-height: 499px)';

/**
 * Reports the layout viewport and keeps --visual-h in step with the visual viewport, so
 * full-screen apps shrink when the on-screen keyboard opens instead of hiding behind it.
 */
export function useViewport(onChange: (viewport: { w: number; h: number }, compact: boolean) => void) {
  useEffect(() => {
    const root = document.documentElement;
    const compact = window.matchMedia(COMPACT_QUERY);
    const report = () => onChange({ w: root.clientWidth, h: window.innerHeight }, compact.matches);
    const visual = window.visualViewport;
    const trackKeyboard = () => {
      if (!visual) return;
      root.style.setProperty('--visual-h', `${visual.height}px`);
      const typing = document.activeElement?.matches('input, textarea') ?? false;
      const open = typing && window.innerHeight - visual.height > 120;
      if (open) root.dataset.keyboard = 'open';
      else delete root.dataset.keyboard;
    };
    report();
    trackKeyboard();
    window.addEventListener('resize', report);
    visual?.addEventListener('resize', trackKeyboard);
    return () => {
      window.removeEventListener('resize', report);
      visual?.removeEventListener('resize', trackKeyboard);
    };
  }, [onChange]);
}
