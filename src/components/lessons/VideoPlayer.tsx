"use client";

import { useRef, useState } from "react";
import { saveVideoProgress } from "@/lib/lessons/actions";

const SAVE_INTERVAL_MS = 5000;

export function VideoPlayer({
  lessonVideoId,
  videoUrl,
  posterImageUrl,
  initialPositionSeconds,
}: {
  lessonVideoId: string;
  videoUrl: string;
  posterImageUrl?: string | null;
  initialPositionSeconds: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSavedAtRef = useRef(0);
  const hasResumedRef = useRef(false);
  const [completed, setCompleted] = useState(false);

  function persistProgress(force: boolean) {
    const el = videoRef.current;
    if (!el || !el.duration || Number.isNaN(el.duration)) return;

    const now = Date.now();
    if (!force && now - lastSavedAtRef.current < SAVE_INTERVAL_MS) return;
    lastSavedAtRef.current = now;

    saveVideoProgress({
      lessonVideoId,
      positionSeconds: el.currentTime,
      durationSeconds: el.duration,
    })
      .then((res) => {
        if (res.completed) setCompleted(true);
      })
      .catch(() => {});
  }

  return (
    <div className="flex flex-col gap-2">
      <video
        ref={videoRef}
        src={videoUrl}
        poster={posterImageUrl ?? undefined}
        controls
        className="w-full rounded-lg bg-black"
        onLoadedMetadata={() => {
          const el = videoRef.current;
          if (!el || hasResumedRef.current) return;
          hasResumedRef.current = true;
          if (initialPositionSeconds > 0 && initialPositionSeconds < el.duration - 1) {
            el.currentTime = initialPositionSeconds;
          }
        }}
        onTimeUpdate={() => persistProgress(false)}
        onPause={() => persistProgress(true)}
      />
      {completed && (
        <p className="text-sm text-green-600 dark:text-green-400">
          Video gennemført ✓
        </p>
      )}
    </div>
  );
}
