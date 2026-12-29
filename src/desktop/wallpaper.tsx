'use client';

import { motion, useMotionValue, useReducedMotionConfig, useSpring } from 'motion/react';
import { useEffect } from 'react';

const DRIFT = 9;

/** The landscape shifts by a few pixels as the pointer moves, which gives the desktop some depth. */
export function Wallpaper() {
  const x = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 40, damping: 18 });
  const reduceMotion = useReducedMotionConfig();

  useEffect(() => {
    if (reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (event: PointerEvent) => {
      x.set((0.5 - event.clientX / window.innerWidth) * DRIFT * 2);
      y.set((0.5 - event.clientY / window.innerHeight) * DRIFT * 2);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduceMotion, x, y]);

  return (
    <motion.div className="wallpaper no-print" style={{ x, y }} aria-hidden="true">
      <div className="wallpaper-image wallpaper-day" />
      <div className="wallpaper-image wallpaper-night" />
      <div className="wallpaper-mist" />
    </motion.div>
  );
}
