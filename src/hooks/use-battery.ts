'use client';

import { useEffect, useState } from 'react';

interface BatteryManager extends EventTarget {
  level: number;
  charging: boolean;
}

/** The visitor's real battery. Stays undefined in browsers that do not share it. */
export function useBattery() {
  const [battery, setBattery] = useState<{ level: number; charging: boolean }>();
  useEffect(() => {
    const { getBattery } = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
    if (!getBattery) return;
    let manager: BatteryManager | undefined;
    let stopped = false;
    const read = () => manager && setBattery({ level: manager.level, charging: manager.charging });
    getBattery.call(navigator).then(
      (found) => {
        if (stopped) return;
        manager = found;
        read();
        manager.addEventListener('levelchange', read);
        manager.addEventListener('chargingchange', read);
      },
      () => {},
    );
    return () => {
      stopped = true;
      manager?.removeEventListener('levelchange', read);
      manager?.removeEventListener('chargingchange', read);
    };
  }, []);
  return battery;
}
