"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type NoteRow = {
  noteId: string;
  content: string;
  updatedAt: Date;
  lessonId: string;
  lessonTitle: string;
  topicId: string;
  topicTitle: string;
  subjectTitle: string;
  gradeLevelTitle: string;
};

const ALL = "__all__";

export function NotesBrowser({ notes }: { notes: NoteRow[] }) {
  const subjectOptions = useMemo(
    () => Array.from(new Set(notes.map((n) => n.subjectTitle))),
    [notes],
  );
  const gradeOptions = useMemo(
    () => Array.from(new Set(notes.map((n) => n.gradeLevelTitle))),
    [notes],
  );
  const topicOptions = useMemo(
    () => Array.from(new Set(notes.map((n) => n.topicTitle))),
    [notes],
  );

  const [subjectFilter, setSubjectFilter] = useState(ALL);
  const [gradeFilter, setGradeFilter] = useState(ALL);
  const [topicFilter, setTopicFilter] = useState(ALL);

  const filtered = notes.filter(
    (n) =>
      (subjectFilter === ALL || n.subjectTitle === subjectFilter) &&
      (gradeFilter === ALL || n.gradeLevelTitle === gradeFilter) &&
      (topicFilter === ALL || n.topicTitle === topicFilter),
  );

  const groupedByTopic = useMemo(() => {
    const groups = new Map<string, { topicTitle: string; subjectTitle: string; gradeLevelTitle: string; notes: NoteRow[] }>();
    for (const note of filtered) {
      const existing = groups.get(note.topicId);
      if (existing) {
        existing.notes.push(note);
      } else {
        groups.set(note.topicId, {
          topicTitle: note.topicTitle,
          subjectTitle: note.subjectTitle,
          gradeLevelTitle: note.gradeLevelTitle,
          notes: [note],
        });
      }
    }
    return Array.from(groups.values());
  }, [filtered]);

  if (notes.length === 0) {
    return (
      <p className="text-neutral-500">
        Du har endnu ikke skrevet nogen noter. Dine noter fra lektionerne
        dukker op her, så snart du gemmer den første.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3 print:hidden">
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value={ALL}>Alle fag</option>
          {subjectOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value={ALL}>Alle klassetrin</option>
          {gradeOptions.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value={ALL}>Alle emner</option>
          {topicOptions.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => window.print()}
          className="ml-auto rounded-md bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
        >
          Udskriv noter
        </button>
      </div>

      {groupedByTopic.length === 0 && (
        <p className="text-neutral-500 print:hidden">
          Ingen noter matcher de valgte filtre.
        </p>
      )}

      <div className="flex flex-col gap-8">
        {groupedByTopic.map((group) => (
          <section key={group.topicTitle} className="break-inside-avoid">
            <div className="border-b border-neutral-200 pb-2 dark:border-neutral-800">
              <h2 className="text-lg font-semibold">{group.topicTitle}</h2>
              <p className="text-xs uppercase text-neutral-400">
                {group.subjectTitle} · {group.gradeLevelTitle}
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-4">
              {group.notes.map((note) => (
                <article
                  key={note.noteId}
                  className="rounded-lg border border-neutral-200 p-4 print:border-black dark:border-neutral-800"
                >
                  <div className="flex items-center justify-between print:hidden">
                    <h3 className="font-medium">{note.lessonTitle}</h3>
                    <Link
                      href={`/lessons/${note.lessonId}`}
                      className="text-sm underline"
                    >
                      Rediger i lektionen
                    </Link>
                  </div>
                  <h3 className="hidden font-medium print:block">
                    {note.lessonTitle}
                  </h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-neutral-700 print:text-black dark:text-neutral-300">
                    {note.content}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
