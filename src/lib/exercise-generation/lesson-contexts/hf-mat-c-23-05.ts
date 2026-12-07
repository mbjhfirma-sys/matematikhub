import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-05 ("Hvad er et matematisk bevis?",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå forskellen mellem et eksempel, en matematisk påstand og et matematisk bevis. Eleven skal forstå, hvorfor enkelte eksempler ikke nødvendigvis beviser en generel regel, og hvordan et bevis bygger på definitioner, forudsætninger og logiske slutninger.",
  definitions: [
      "matematisk påstand: et udsagn, der hævdes at gælde, f.eks. for alle hele tal eller i alle retvinklede trekanter",
      "matematisk bevis: en logisk argumentation, der viser, at en påstand må gælde under dens forudsætninger, uden at afprøve hvert enkelt tilfælde",
      "modeksempel: ét eksempel, der ikke opfylder påstanden — nok til at modbevise en generel påstand",
    ],
  conceptsIntroduced: [
      "mange eksempler, der passer, er ikke nødvendigvis et bevis, fordi der findes uendeligt mange tilfælde, man ikke har afprøvet",
      "ét gyldigt modeksempel er derimod nok til at vise, at en universel påstand er falsk",
      "et bevis starter med en definition (f.eks. et lige tal kan skrives som 2k, hvor k er et helt tal), udfører en generel algebraisk omskrivning, og konkluderer, at resultatet opfylder definitionen",
    ],
  formulasTaught: [],
  notationTaught: [
      "2k for et lige tal, hvor k er et vilkårligt helt tal",
    ],
  calculationMethodsTaught: [
      "gennemføre et generelt bevis ved at indsætte en algebraisk repræsentation (f.eks. 2k og 2m) i stedet for konkrete tal",
    ],
  workedExamples: [
      "påstand: summen af to lige hele tal er altid lige. Bevis: 2k + 2m = 2(k+m), og k+m er et helt tal, så summen er 2 gange et helt tal, altså lige",
      "modeksempel til 'summen af to ulige tal er altid ulige': 3 + 5 = 8, som er lige — påstanden er dermed falsk",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-04 (algebra og bogstavregning)",
    ],
  excludedConcepts: [
      "formel logisk kvantorsprog og induktionsbeviser — ikke del af HF C",
    ],
  expectedAbilities: [
      "forklare forskellen mellem et eksempel og et bevis, genkende et modeksempel, og følge et enkelt generelt algebraisk bevis",
    ],
  compatibleFamilyIds: [
      "algebra-expand.distribute.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_05);

export default context_hf_mat_c_23_05;
