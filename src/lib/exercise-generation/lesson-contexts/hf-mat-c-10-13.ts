import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-13 ("Nulpunkt for en lineær
 * funktion", chapter "Lineære funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — the
 * underlying algebra (solve ax+b=0) overlaps with chapter 5's linear-
 * equation families, but this lesson's own framing is specifically the
 * function's zero/x-intercept, not a generic equation drill.
 */
const context_hf_mat_c_10_13: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-13",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme nulpunktet ved at løse ligningen ax+b=0. Eleven skal forstå sammenhængen mellem løsningen x=-b/a for a≠0 og grafens skæring med x-aksen.",
  definitions: ["et nulpunkt for en funktion f er en x-værdi, hvor f(x)=0 — på grafen er det x-koordinaten, hvor linjen skærer x-aksen"],
  conceptsIntroduced: [
    "nulpunktet findes ved at sætte forskriften lig med 0 og løse ligningen ax+b=0 for x",
    "for a≠0 er løsningen x=-b/a — en lukket formel, man kan bruge direkte",
    "er a=0 (konstant funktion, ikke 0), har grafen ingen nulpunkter (den er vandret og rammer aldrig x-aksen, med undtagelse af den konstante funktion 0, hvor ALLE x er nulpunkter)",
    "et nulpunkt kan være negativt",
  ],
  formulasTaught: ["ax+b=0", "x = -b/a (for a≠0)"],
  notationTaught: ["nulpunkt"],
  calculationMethodsTaught: ["sætte forskriften f(x)=ax+b lig med 0 og isolere x (træk b fra, dividér med a) for at finde nulpunktet"],
  workedExamples: [
    "f(x)=-3x+12: -3x+12=0 ⟹ -3x=-12 ⟹ x=4; kontrol: -3·4+12=0 ✓",
    "a=2, b=6: x=-6/2=-3; kontrol: 2·(-3)+6=0 ✓",
    "en tank med 12 liter, der tappes 3 liter/minut: nulpunktet x=4 betyder, at vandet er væk efter 4 minutter",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-01 (hvad er en lineær funktion)"],
  excludedConcepts: ["skæringspunkt mellem to lineære funktioner (ikke med x-aksen) — HF-MAT-C-10-16"],
  expectedAbilities: ["bestemme nulpunktet for en lineær funktion f(x)=ax+b (a≠0) ved at løse ax+b=0"],
  compatibleFamilyIds: ["linear-function.zero.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_13);

export default context_hf_mat_c_10_13;
