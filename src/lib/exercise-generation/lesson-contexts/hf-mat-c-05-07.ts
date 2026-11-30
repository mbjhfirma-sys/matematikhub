import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-05-07 ("Ligninger med x på begge sider",
 * chapter "Lineære ligninger") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_05_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-05-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse ligninger, hvor den ubekendte optræder på begge sider af lighedstegnet. Eleven skal kunne samle de ubekendte på den ene side og konstanterne på den anden. Eleven skal eksempelvis kunne løse 5x-1=3x+17.",
  definitions: [],
  conceptsIntroduced: [
      "man kan vælge at samle x-leddene på enten venstre eller højre side — begge veje giver samme løsning, men nogle valg giver en overskuelig (ikke-negativ) koefficient",
      "hvis alle x-led forsvinder, afgør det resterende udsagn om ligningen har ingen løsning (fx 0=3) eller uendeligt mange løsninger (fx 0=0)",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "trække et x-led fra begge sider for at samle alle x-led på én side",
      "derefter samle de konstante led på den anden side med addition/subtraktion",
      "til sidst dividere med koefficienten foran x",
    ],
  workedExamples: [
      "5x−1=3x+17 → 2x−1=17 → 2x=18 → x=9",
      "2x+10=4x−2 → 10=2x−2 → 12=2x → x=6",
      "2x+3=2x+3 → 0=0 (alle reelle x er løsninger)",
      "eksempel på ingen løsning: en ligning der reducerer til 0=3",
    ],
  prerequisiteConcepts: [
      "ligninger med addition og subtraktion (HF-MAT-C-05-04)",
      "ligninger med multiplikation og division (HF-MAT-C-05-05)",
      "lineære ligninger med flere regnetrin (HF-MAT-C-05-06)",
    ],
  excludedConcepts: [
      "parenteser i ligningen — næste lektion (HF-MAT-C-05-08)",
      "brøker i ligningen — senere lektion (HF-MAT-C-05-09)",
    ],
  expectedAbilities: [
      "samle x-led på én side af en ligning hvor x forekommer på begge sider",
      "løse den resulterende ligning for x",
      "afgøre om en ligning har ingen, én eller uendeligt mange løsninger",
    ],
  compatibleFamilyIds: [
      "linear-equation.both-sides.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_05_07);

export default context_hf_mat_c_05_07;
