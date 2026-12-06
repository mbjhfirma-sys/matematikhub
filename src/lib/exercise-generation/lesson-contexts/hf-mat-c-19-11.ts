import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-11 ("Nedre og øvre kvartil") —
 * already published with two hand-authored `statistics_task` exercises
 * (`tools/curriculum-pipeline/seed-statistics-task-19-11.ts`), missing
 * only the standard worked_example/reasoning_check pair — same pattern
 * as HF-MAT-C-16-02's own pre-existing legacy content this session
 * already encountered. No NEW family: the already-published static
 * `statistics_task` content is this lesson's own practice mechanism.
 * `compatibleFamilyIds` names `statistics-quartiles.quartile-set.v1`
 * (HF-MAT-C-19-12/13/15) as the closest conceptual neighbour — the same
 * Q1/Q3 method, one lesson later — not a practice mechanism for this
 * lesson itself.
 */
const hfMatC1911Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde nedre kvartil (Q1) og øvre kvartil (Q3) for et datasæt efter formelsamlingens metode: medianen af hhv. den nederste og den øverste halvdel af observationerne, omkring den samlede median.",
  definitions: [
    "nedre kvartil, Q1, er medianen af observationerne FØR den samlede median",
    "øvre kvartil, Q3, er medianen af observationerne EFTER den samlede median",
  ],
  conceptsIntroduced: [
    "ved et ULIGE antal observationer medregnes den centrale (midterste) observation IKKE i nogen af de to halvdele",
    "ved et LIGE antal observationer deles datasættet naturligt i to lige store halvdele uden udeladelse",
    "digitale værktøjer kan bruge andre kvartildefinitioner end formelsamlingens — ved første skriftlige delprøve følges formelsamlingens metode specifikt",
  ],
  formulasTaught: [],
  notationTaught: ["Q1 for nedre kvartil", "Q3 for øvre kvartil"],
  calculationMethodsTaught: ["find medianen, del datasættet i en nedre og en øvre halvdel omkring den, og find medianen af hver halvdel"],
  workedExamples: [
    "2,4,6,8,10,12,14,16,18 (9 observationer) → median=10; nedre halvdel 2,4,6,8 → Q1=5; øvre halvdel 12,14,16,18 → Q3=15",
    "1,3,5,7,9,11,13,15 (8 observationer) → median=8; Q1=4; Q3=12",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-09 (median)"],
  excludedConcepts: ["det fulde kvartilsæt og udvidede kvartilsæt — det er de følgende to lektioner"],
  expectedAbilities: ["finde Q1 og Q3 for et datasæt efter formelsamlingens metode, både ved lige og ulige antal observationer"],
  compatibleFamilyIds: ["statistics-quartiles.quartile-set.v1"],
};

lessonContextSchema.parse(hfMatC1911Context);

export default hfMatC1911Context;
