import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-08 ("Omregning mellem månedlig og årlig rente",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_08: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne den samlede vækstrate over flere terminer med formlen R=(1+r)^n-1. Eleven skal forstå, hvorfor en månedlig rente ikke blot kan ganges med 12, når der tages højde for rentes rente.",
  definitions: [
      "Den samlede vækstrate R over n terminer med en konstant rente r pr. termin findes som R = (1+r)^n - 1.",
    ],
  conceptsIntroduced: [
      "Omregning fra en periodisk rente (f.eks. månedlig) til en samlet rente over flere perioder (f.eks. årlig) via R=(1+r)^n-1",
      "Hvorfor en månedlig rente ikke blot må multipliceres med antallet af måneder for at få den årlige rente (rentes rente-effekten gør den samlede rente lidt højere)",
      "Omregning den anden vej: given den samlede (effektive) rente R over n terminer, find den periodiske rente r = (1+R)^(1/n) - 1",
    ],
  formulasTaught: [
      "R = (1+r)^n - 1",
      "r = (1+R)^(1/n) - 1",
    ],
  notationTaught: [
      "Stort R for den samlede/effektive vækstrate, lille r for den periodiske vækstrate",
    ],
  calculationMethodsTaught: [
      "Beregning af den samlede fremskrivningsfaktor (1+r)^n og udtræk af R ved at trække 1 fra",
      "Omvendt beregning: find den periodiske rente r ud fra en kendt samlet/effektiv rente R ved at tage den n-te rod af (1+R)",
    ],
  workedExamples: [
      "1 % månedlig rente over 12 måneder: (1,01)^12≈1,126825 -> R≈12,68 % årligt (ikke 12 %)",
      "Omvendt: en samlet årlig faktor på 1,12 med 12 ens månedlige tilskrivninger -> tolvte-rod af 1,12 - 1 ≈0,949 % pr. måned (lidt mindre end 1 %), krydskontrolleret ved at opløfte den uafrundede månedlige faktor i tolvte og få 1,12 igen, med eksplicit forklaring på hvorfor en simpel division af den effektive rente med 12 ville give et forkert (for lavt) resultat",
    ],
  prerequisiteConcepts: [
      "Kapitalfremskrivningsformlen K=K_0(1+r)^n (HF-MAT-C-08-03)",
      "Rentes rente-effekten (HF-MAT-C-08-02)",
      "Isolering af renten via n-te rod (HF-MAT-C-08-06)",
    ],
  excludedConcepts: [
      "Isolering af antallet af terminer n (hører til HF-MAT-C-08-07)",
      "Negativ rente (hører til HF-MAT-C-08-09)",
    ],
  expectedAbilities: [
      "Kan beregne den samlede vækstrate R over flere terminer ud fra en periodisk rente r",
      "Kan omregne den anden vej: finde den periodiske rente r ud fra en kendt samlet/effektiv rente R",
      "Kan forklare hvorfor en periodisk rente ikke bare kan skaleres lineært (ganges/divideres direkte med antallet af perioder) på grund af rentes rente",
    ],
  compatibleFamilyIds: [
      "interest-rate.convert-periods.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_08);

export default context_hf_mat_c_08_08;
