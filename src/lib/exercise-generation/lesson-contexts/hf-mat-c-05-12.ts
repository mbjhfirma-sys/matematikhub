import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-12 ("Ligningsløsning med CAS",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_12: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende et digitalt matematikværktøj til at løse ligninger. Eleven skal forstå, hvordan ligningen og den ubekendte angives, hvordan resultatet aflæses, og hvordan løsningen dokumenteres matematisk frem for blot at gengive et digitalt facit.",
  definitions: [
      "CAS (Computer Algebra System) er et program der kan regne med matematiske symboler og ligninger, ikke kun med tal",
      "en Solve-kommando i et CAS-værktøj løser en angivet ligning for en angivet ubekendt",
    ],
  conceptsIntroduced: [
      "man skal angive både ligningen og hvilken variabel der skal løses for",
      "et CAS-værktøj kan returnere flere løsninger (fx ved en potensligning) og man skal læse hele resultatet, ikke kun det første tal",
      "en eksakt løsning (brøk, rod) kan omregnes til en numerisk tilnærmelse, men man skal stadig være opmærksom på afrunding",
      "en korrekt dokumenteret løsning angiver ligningen, metoden (løst med CAS for x) og resultatets betydning — ikke blot et skærmbillede af et facit",
      "værktøjet kender ikke den fysiske sammenhæng (fx at en sidelængde skal være positiv) — det må eleven selv vurdere",
    ],
  formulasTaught: [],
  notationTaught: [
      "Solve(ligning, ubekendt) som eksempel på CAS-kommandosyntaks",
    ],
  calculationMethodsTaught: [
      "indtaste en ligning og angive den ubekendte i et CAS-værktøjs Solve-kommando",
      "aflæse og fortolke alle løsninger værktøjet returnerer",
      "dokumentere løsningen med ligning, metode og fortolkning i opgavens sammenhæng",
    ],
  workedExamples: [
      "3x+7=22, løst med Solve, giver x=5 (kontrolleret: 3·5+7=22)",
      "x²=16, løst med Solve, giver x=−4 og x=4",
    ],
  prerequisiteConcepts: [
      "kontrol af ligningens løsning (HF-MAT-C-05-10)",
    ],
  excludedConcepts: [
      "opstilling af ligninger ud fra en tekstopgave — næste lektion (HF-MAT-C-05-13)",
    ],
  expectedAbilities: [
      "indtaste en ligning korrekt i et CAS-værktøj og løse for den ubekendte",
      "aflæse og fortolke alle returnerede løsninger",
      "dokumentere en CAS-løsning matematisk, ikke blot gengive et skærmbillede",
    ],
  compatibleFamilyIds: [
      "linear-equation.cas-workflow.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_12);

export default context_hf_mat_c_05_12;
