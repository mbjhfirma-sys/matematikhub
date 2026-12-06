import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-01 ("Hvad er statistik?") —
 * content-only, an introductory/conceptual lesson (already published
 * with its own worked example and reasoning check from an earlier
 * session's representative-lesson migration). No dynamic family — the
 * computational skills it introduces conceptually are each their own
 * lesson later in this chapter.
 */
const hfMatC1901Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, hvad statistik er, og hvorfor man indsamler og beskriver data med statistiske metoder frem for blot at se på de enkelte observationer.",
  definitions: ["statistik er læren om at indsamle, beskrive og fortolke data for at drage konklusioner om en større sammenhæng"],
  conceptsIntroduced: ["en observation er én registreret værdi", "deskriptiv statistik beskriver det indsamlede datasæt selv, uden nødvendigvis at generalisere ud over det"],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: [
    "ti rejsetider til skole (minutter): 12,18,10,25,15,18,20,10,14,18 — sorteret: 10,10,12,14,15,18,18,18,20,25; sum=160, gennemsnit=16 minutter",
  ],
  prerequisiteConcepts: [],
  excludedConcepts: ["konkrete statistiske deskriptorer (middelværdi, median, kvartiler m.v.) — det dækkes i de følgende lektioner"],
  expectedAbilities: ["forklare med egne ord, hvad statistik handler om, og hvorfor det er nyttigt at beskrive et datasæt samlet"],
  compatibleFamilyIds: ["statistics-basics.describe-dataset.v1"],
};

lessonContextSchema.parse(hfMatC1901Context);

export default hfMatC1901Context;
