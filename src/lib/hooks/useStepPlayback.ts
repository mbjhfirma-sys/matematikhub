"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Extracted out of `InterestTimelineExplorer.tsx` once a second teaching
 * activity (`PowerExplorer.tsx`) needed the exact same discrete-step
 * playback state machine — master prompt §24's Play/Pause/Reset/Step
 * forward/Step backward/Adjustable speed/Reduced-motion, generalized from
 * "year" to any `0..totalSteps` sequence a teaching activity reveals one
 * step at a time. Every correctness fix already proven against
 * `InterestTimelineExplorer` (reduced-motion stopping an in-progress
 * playback when the preference changes mid-session, the Spacebar unable
 * to start playback when reduced-motion is active) lives here now, so a
 * third activity gets them for free instead of re-earning them.
 */

/** Three fixed speeds rather than a continuous slider — matches this
 * project's existing stepper-button convention (discrete steps, never a
 * free-form input) and keeps the control set small. */
export const PLAYBACK_SPEEDS = [
  { label: "Langsom", ms: 1400 },
  { label: "Normal", ms: 700 },
  { label: "Hurtig", ms: 300 },
] as const;

export function useStepPlayback(totalSteps: number, resetKey: unknown) {
  const prefersReducedMotion = useReducedMotion();
  const [revealedStep, setRevealedStep] = useState(totalSteps);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1);

  // "Adjusting state when a prop changes", the React-docs-endorsed
  // pattern of a guarded setState call made directly during render — NOT
  // inside a useEffect — whenever the caller's own `resetKey` changes
  // identity (e.g. a stepper elsewhere in the component changed the
  // underlying parameters). `totalSteps` is read from THIS render, so a
  // reset lands on the freshly recomputed step count, not a stale one.
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    setRevealedStep(totalSteps);
    setIsPlaying(false);
  }

  // Same pattern for the OS/browser-level reduced-motion preference:
  // hiding the Play button alone does not stop an in-progress auto-play
  // if the preference changes mid-playback, nor does it stop the
  // Spacebar shortcut from starting one. Both are closed by gating
  // `handlePlay` itself below (the single source of truth every entry
  // point goes through), and this guarded reset additionally stops any
  // playback already running the instant the preference flips on.
  const [prevPrefersReducedMotion, setPrevPrefersReducedMotion] = useState(prefersReducedMotion);
  if (prefersReducedMotion !== prevPrefersReducedMotion) {
    setPrevPrefersReducedMotion(prefersReducedMotion);
    if (prefersReducedMotion) setIsPlaying(false);
  }

  useEffect(() => {
    if (!isPlaying) return;
    if (revealedStep >= totalSteps) {
      // Deferred into a timeout (never a bare synchronous setState call
      // in the effect body) so this stays a subscription-style effect —
      // the same shape as the advancing branch just below.
      const timer = setTimeout(() => setIsPlaying(false), 0);
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(() => setRevealedStep((s) => Math.min(totalSteps, s + 1)), PLAYBACK_SPEEDS[speedIndex].ms);
    return () => clearTimeout(timer);
  }, [isPlaying, revealedStep, totalSteps, speedIndex]);

  function handlePlay() {
    if (prefersReducedMotion) return;
    if (revealedStep >= totalSteps) setRevealedStep(0);
    setIsPlaying(true);
  }
  function handleTogglePlay() {
    if (isPlaying) setIsPlaying(false);
    else handlePlay();
  }
  function handleStep(delta: number) {
    setIsPlaying(false);
    setRevealedStep((s) => Math.max(0, Math.min(totalSteps, s + delta)));
  }
  function handleReset() {
    setIsPlaying(false);
    setRevealedStep(0);
  }

  return {
    prefersReducedMotion,
    revealedStep,
    isPlaying,
    speedIndex,
    setSpeedIndex,
    handlePlay,
    handleTogglePlay,
    handleStep,
    handleReset,
  };
}
