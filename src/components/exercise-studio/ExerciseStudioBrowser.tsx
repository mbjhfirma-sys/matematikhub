"use client";

import { useState } from "react";
import Link from "next/link";

export type BrowserLessonRow = {
  videoId: string;
  underemne: string;
  stage: string;
  contextLabel: string;
  familyLabel: string;
  familyApproved: boolean;
};

export type BrowserChapter = {
  hovedemneNr: number;
  hovedemne: string;
  lessons: BrowserLessonRow[];
};

/** Exercise Studio v2's search/filter over the real, server-computed
 * status rows — client-side only because 287 rows of already-fetched
 * data is trivial to filter in the browser; no second data source or
 * duplicated status computation is introduced. */
export function ExerciseStudioBrowser({ chapters }: { chapters: BrowserChapter[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const filtered = chapters
    .map((chapter) => ({
      ...chapter,
      lessons: q
        ? chapter.lessons.filter(
            (l) => l.videoId.toLowerCase().includes(q) || l.underemne.toLowerCase().includes(q) || chapter.hovedemne.toLowerCase().includes(q),
          )
        : chapter.lessons,
    }))
    .filter((chapter) => chapter.lessons.length > 0);

  return (
    <div className="flex flex-col gap-3">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Søg på lektionskode, titel eller kapitelnavn…"
        className="w-full max-w-md rounded-lg border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
      />
      {q && (
        <p className="text-xs text-neutral-400">
          {filtered.reduce((sum, c) => sum + c.lessons.length, 0)} lektion(er) matcher &quot;{query}&quot;.
        </p>
      )}

      <div className="flex flex-col gap-3">
        {filtered.map((chapter) => {
          const publishedCount = chapter.lessons.filter((l) => l.stage === "published").length;
          const contextCount = chapter.lessons.filter((l) => l.contextLabel !== "ingen kontekst").length;
          const familyCount = chapter.lessons.filter((l) => l.familyLabel !== "ingen familie").length;

          return (
            <details key={chapter.hovedemneNr} className="rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900" open={contextCount > 0 || q !== ""}>
              <summary className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3 text-sm font-medium text-neutral-900 dark:text-white">
                <span>
                  {String(chapter.hovedemneNr).padStart(2, "0")} — {chapter.hovedemne}
                </span>
                <span className="flex gap-3 text-xs font-normal text-neutral-400">
                  <span>{publishedCount}/{chapter.lessons.length} statisk udgivet</span>
                  <span>{contextCount}/{chapter.lessons.length} lesson-context</span>
                  <span>{familyCount}/{chapter.lessons.length} dynamisk familie</span>
                </span>
              </summary>
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {chapter.lessons.map((lesson) => (
                  <li key={lesson.videoId}>
                    <Link
                      href={`/admin/exercise-studio/${lesson.videoId}`}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs text-neutral-400">{lesson.videoId}</span>
                        <span className="text-neutral-800 dark:text-neutral-200">{lesson.underemne}</span>
                      </span>
                      <span className="flex gap-2 text-xs">
                        <StatusPill ok={lesson.stage === "published"} label={lesson.stage === "published" ? "udgivet" : lesson.stage} />
                        <StatusPill ok={lesson.contextLabel !== "ingen kontekst"} label={lesson.contextLabel} />
                        <StatusPill ok={lesson.familyApproved} label={lesson.familyLabel} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 ${
        ok
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
          : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
      }`}
    >
      {label}
    </span>
  );
}
