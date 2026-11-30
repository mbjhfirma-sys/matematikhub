import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-04 ("Udledning af renteformlen",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne følge en matematisk argumentation for kapitalfremskrivningsformlen. Eleven skal forstå, hvordan gentagen multiplikation med fremskrivningsfaktoren 1+r fører til udtrykket K_0(1+r)^n. Videoen bør vise udviklingen fra første til anden og tredje rentetilskrivning, inden den generelle form præsenteres.",
  definitions: [
      "Udledningen af kapitalfremskrivningsformlen bygger på, at hver rentetilskrivning multiplicerer den aktuelle kapital med samme faktor (1+r).",
    ],
  conceptsIntroduced: [
      "Trinvis udledning: K_1 = K_0(1+r), K_2 = K_1(1+r) = K_0(1+r)^2, K_3 = K_0(1+r)^3, generaliseret til n trin ved gentaget mønster",
      "Hvorfor eksponenten er n og ikke n+1: forklaret via n=0-tilfældet, hvor K=K_0·faktor^0=K_0 (ingen rente tilskrevet endnu)",
      "Ét trins fremskrivning K_i -> K_{i+1} som den grundlæggende byggesten, formlen er den gentagne anvendelse af",
    ],
  formulasTaught: [
      "K_1 = K_0(1+r)",
      "K_2 = K_1(1+r) = K_0(1+r)^2",
      "K_n = K_0(1+r)^n (generaliseret)",
    ],
  notationTaught: [
      "Subscriptnotation K_0, K_1, K_2, ... for kapitalen efter hver enkelt termin",
    ],
  calculationMethodsTaught: [
      "Beregning af kapitalen efter ÉN termin ud fra kapitalen ved den foregående termin og renten (K_{i+1} = K_i·(1+r))",
      "Opbygning af den generelle formel ved at genkende det gentagne multiplikationsmønster over flere trin",
    ],
  workedExamples: [
      "100 kr @10 %: 110 -> 121 -> 133,10 kr, svarende til 100·1,10^3",
      "500 kr @2 % over 2 terminer -> 520,20 kr via to successive multiplikationer, generaliseret til n terminer via samme argument",
    ],
  prerequisiteConcepts: [
      "Kapitalfremskrivningsformlen K=K_0(1+r)^n (HF-MAT-C-08-03)",
    ],
  excludedConcepts: [
      "Isolering af K_0, r eller n i formlen (hører til HF-MAT-C-08-05, 08-06, 08-07)",
    ],
  expectedAbilities: [
      "Kan beregne kapitalen efter én enkelt rentetilskrivning ud fra den foregående kapital og renten",
      "Kan forklare, hvorfor gentagen multiplikation med (1+r) over n terminer giver eksponenten n, ikke n+1",
      "Kan følge og reproducere den trinvise udledning af kapitalfremskrivningsformlen",
    ],
  compatibleFamilyIds: [
      "interest-formula.one-step-rollforward.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_04);

export default context_hf_mat_c_08_04;
