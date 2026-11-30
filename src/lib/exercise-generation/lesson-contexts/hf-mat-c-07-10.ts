import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-07-10 ("Procent og procentpoint",
 * chapter "Procentregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_07_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-07-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå forskellen mellem en relativ procentvis ændring og en ændring målt i procentpoint. Eleven skal eksempelvis kunne forklare, at en stigning fra 20 % til 25 % er en stigning på 5 procentpoint, men en relativ stigning på 25 %. Dette er et understøttende grundbegreb i arbejdet med procentregning.",
  definitions: [
      "Et procentpoint-udtryk er den direkte forskel mellem to procentangivelser (f.eks. 25 % - 20 % = 5 procentpoint).",
      "En relativ procentvis ændring sammenligner forskellen med den oprindelige procentangivelse, ikke med helheden.",
    ],
  conceptsIntroduced: [
      "Procentpoint som direkte subtraktion af to procentangivelser",
      "Relativ procentvis ændring = (ny procent - gammel procent) / gammel procent",
      "At procentpoint og relativ procentvis ændring næsten altid giver forskellige tal for samme situation",
      "Anvendelse på konkrete antal (f.eks. 100 elever) for at vise forskellen mellem \"5 procentpoint af de 100\" og \"25 % relativ stigning af de oprindelige 20\"",
    ],
  formulasTaught: [
      "procentpoint-ændring = procent_ny - procent_gammel",
      "relativ ændring = (procent_ny - procent_gammel) / procent_gammel",
    ],
  notationTaught: [
      "Betegnelsen \"procentpoint\" som enhed, adskilt fra \"procent\"",
    ],
  calculationMethodsTaught: [
      "Direkte subtraktion af to procentangivelser for at finde procentpoint-ændringen",
      "Division af procentpoint-forskellen med den oprindelige procentangivelse for at finde den relative ændring",
    ],
  workedExamples: [
      "100 elever, cyklende andel går fra 20 % (20 elever) til 25 % (25 elever): 5 procentpoint-stigning, men en relativ stigning på (25-20)/20 = 25 %",
      "En andel går fra 50 % til 40 %: -10 procentpoint, men en relativ ændring på -20 %",
      "Busbrug går fra 40 % til 30 %: -10 procentpoint, men en relativ ændring på (30-40)/40 = -25 %",
    ],
  prerequisiteConcepts: [
      "Procent som hundrededele (HF-MAT-C-07-01)",
      "Beregning af procentandelen mellem del og helhed (HF-MAT-C-07-03)",
    ],
  excludedConcepts: [
      "Vækstrate/fremskrivningsfaktor til beregning af slutværdier (hører til HF-MAT-C-07-05 til 07-07)",
      "Gentagne procentvise ændringer (hører til HF-MAT-C-07-09)",
    ],
  expectedAbilities: [
      "Kan beregne procentpoint-ændringen mellem to procentangivelser ved direkte subtraktion",
      "Kan beregne den relative procentvise ændring mellem to procentangivelser",
      "Kan forklare hvorfor procentpoint og relativ procentvis ændring er to forskellige, ikke-ombyttelige begreber",
    ],
  compatibleFamilyIds: [
      "percentage-points.vs-relative.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_07_10);

export default context_hf_mat_c_07_10;
