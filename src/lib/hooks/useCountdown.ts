"use client";

import { useEffect, useState } from "react";

export function formatCountdown(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/** Counts down for real (no accelerated "test mode" exposed in any caller's
 * UI). The caller is expected to remount its own component with a fresh
 * `key` whenever it wants the countdown to restart (see OralExamPrep's
 * PrepOrExamPhase and MockExamRunner's usage), so this effect only ever
 * needs to run once per mount — no manual mid-life reset, no stale-closure
 * ref needed for onComplete. */
export function useCountdown(initialSeconds: number, onComplete: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally runs once per mount; a fresh key on the caller's remount is what re-arms it, not a dependency change
  }, []);

  return secondsLeft;
}
