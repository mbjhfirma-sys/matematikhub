/**
 * Curriculum-composition directive §3 — a flexible curriculum-composition
 * pilot: Chapter -> Learning module -> Learning activity, implemented as
 * the smallest appropriate extension of the existing chapter/Afsnit model,
 * not a parallel curriculum engine.
 *
 * Deliberately a plain static list, not a new database table: grouping
 * which manuscript lessons belong to one coherent learning module is an
 * editorial/presentation decision with no student data behind it (unlike
 * practice_rounds, exercise_instances, notes, etc.), so it needs no
 * migration, carries zero production-deployment risk, and is trivially
 * reversible. A lesson absent from every module here keeps rendering
 * exactly as before (its own, single-lesson Afsnit) — this is additive,
 * opt-in grouping, the same "existing content keeps working untouched"
 * rule `chapters` itself was built under.
 *
 * Grouping a lesson into a module changes ONLY how its content blocks are
 * presented (concatenated under one shared accordion section instead of
 * their own); every block's own id, completion row, practice round, and
 * evidence stays scoped to its real originating lesson — see
 * getChapterWithAfsnit in chapters.ts, which keeps each AfsnitStep's own
 * `lessonId` even inside a merged module.
 */
export type LearningModuleConfig = {
  id: string;
  titleDa: string;
  objectiveDa: string;
  // In the module's intended reading order — NOT necessarily catalogue-code
  // order (a module may reorder its member lessons for pedagogical flow).
  lessonCodes: string[];
};

export const LEARNING_MODULES: LearningModuleConfig[] = [
  {
    id: "module.hf-mat-c-11.intro-exponential",
    titleDa: "Eksponentielle funktioner: fremskrivningsfaktor og begyndelsesværdi",
    objectiveDa:
      "Eleven skal forstå, hvad en eksponentiel funktion er, kunne aflæse og tolke fremskrivningsfaktoren a og begyndelsesværdien b, afgøre om en eksponentiel funktion vokser eller aftager, og omregne mellem fremskrivningsfaktoren a og vækstraten r.",
    lessonCodes: [
      "HF-MAT-C-11-01",
      "HF-MAT-C-11-02",
      "HF-MAT-C-11-03",
      "HF-MAT-C-11-04",
      "HF-MAT-C-11-05",
    ],
  },
];

export function findModuleForLessonCode(catalogueCode: string): LearningModuleConfig | null {
  return LEARNING_MODULES.find((m) => m.lessonCodes.includes(catalogueCode)) ?? null;
}
