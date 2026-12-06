import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-11 ("Dokumentation af en
 * geometrisk konstruktion") — NOT content-only: the underlying
 * arithmetic (SVS: find the third side given two sides and the
 * included angle) is identical to HF-MAT-C-18-04's own skill, already
 * served by `triangle-construction.svs-find-third-side.v1` (whose own
 * `supportedLessonCodes` includes this lesson code directly, so the
 * SAME family generates this lesson's dynamic practice instances too —
 * a real "numeric" widget, same as 18-04). This lesson's own distinct
 * teaching contribution is the WRITE-UP discipline (why a bare number,
 * or a picture without labels, doesn't document a solution) — carried
 * by its own worked example and reasoning check, not by new
 * mathematics or a separate family.
 */
const hfMatC1811Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne dokumentere en geometrisk konstruktionsopgave fuldstændigt: vise de givne mål, forklare hvert konstruktionstrin og dets begrundelse, og afslutte med en tydelig, korrekt afrundet konklusion.",
  definitions: [],
  conceptsIntroduced: [
    "en fuldstændig besvarelse viser BÅDE fremgangsmåde, figur og resultat — hverken et bart tal eller et billede uden navne og mål dokumenterer alene, hvordan resultatet blev fundet",
    "hvert konstruktionstrin forklares med, HVILKET geometrisk objekt der bruges (linjestykke, stråle, cirkel, skæringspunkt), og HVORFOR det netop sikrer det ønskede mål",
    "til sidst kontrolleres, at konstruktionen rent faktisk opfylder de oprindelige betingelser (ikke bare at et tilfældigt målt tal 'ser rigtigt ud')",
    "afrunding følger opgavens egen anvisning, og den færdige konstruktion ændres ikke for at få et pænere afrundet tal",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [],
  workedExamples: ["AB=7 cm, AC=6 cm, vinkel A (mellem AB og AC)=50° — konstruér AB, stråle fra A ved 50°, cirkel om A med radius 6; BC måles til cirka 5,57 cm"],
  prerequisiteConcepts: ["HF-MAT-C-18-04 (SVS)"],
  excludedConcepts: [],
  expectedAbilities: ["skrive en fuldstændig, velbegrundet besvarelse af en konstruktionsopgave, med figur, forklaring og konklusion"],
  compatibleFamilyIds: ["triangle-construction.svs-find-third-side.v1"],
};

lessonContextSchema.parse(hfMatC1811Context);

export default hfMatC1811Context;
