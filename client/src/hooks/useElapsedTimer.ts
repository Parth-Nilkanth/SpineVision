import { useState, useEffect, useRef } from 'react';

/**
 * High-precision elapsed time counter (updates every 100ms).
 * Strictly real elapsed wall-clock time; never fake progress.
 */
export function useElapsedTimer(isActive: boolean): {
  elapsedSeconds: number;
  formattedElapsed: string;
} {
  const [elapsedMs, setElapsedMs] = useState(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive) {
      setElapsedMs(0);
      startTimeRef.current = null;
      return;
    }

    startTimeRef.current = performance.now();
    const interval = setInterval(() => {
      if (startTimeRef.current !== null) {
        setElapsedMs(performance.now() - startTimeRef.current);
      }
    }, 100);

    return () => {
      clearInterval(interval);
    };
  }, [isActive]);

  const elapsedSeconds = elapsedMs / 1000;
  const formattedElapsed = `${elapsedSeconds.toFixed(1)} s`;

  return { elapsedSeconds, formattedElapsed };
}
