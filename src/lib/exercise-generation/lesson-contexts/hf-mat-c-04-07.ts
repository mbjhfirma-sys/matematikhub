import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-04-07 ("Indsættelse af tal i algebraiske udtryk",
 * chapter "Algebra og bogstavregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_04_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-04-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne erstatte variable med konkrete tal og beregne værdien af et algebraisk udtryk. Eleven skal kunne anvende parenteser ved indsættelse af negative tal og følge regningsarternes hierarki.",
  definitions: [
      "at indsætte en værdi betyder at erstatte hver forekomst af en variabel med et oplyst tal og derefter beregne udtrykkets værdi",
    ],
  conceptsIntroduced: [
      "når man indsætter et negativt tal for en variabel, skal man sætte parentes om tallet, så det ikke forveksles med regnetegnet",
      "udtryk som −x² og (−x)² giver forskellige resultater for samme x — parenteser og fortegn skal bevares nøjagtigt som i det oprindelige udtryk",
      "regningsarternes hierarki (potens før multiplikation, før addition/subtraktion) følges som ved almindelige tal",
    ],
  formulasTaught: [],
  notationTaught: [
      "parentes om et indsat negativt tal, fx (−2)² for at vise at hele −2 er grundtallet",
    ],
  calculationMethodsTaught: [
      "erstatte hver forekomst af variablen med den oplyste værdi, sat i parentes hvis værdien er negativ",
      "udregne resultatet ved at følge regningsarternes hierorki",
    ],
  workedExamples: [
      "2x²+3x−4 med x=−2: 2·(−2)²+3·(−2)−4 = 8−6−4 = −2",
      "2x²+3x−4 med x=2: 2·4+6−4 = 10",
      "3a+2b med a=4, b=5: 12+10=22",
      "−x²+2x med x=−3: −(−3)²+2·(−3) = −9−6 = −15 (til sammenligning: (−x)² ved samme x ville give +9)",
    ],
  prerequisiteConcepts: [
      "algebraiske udtryk (HF-MAT-C-04-02)",
      "regningsarternes hierarki (HF-MAT-C-01-05)",
      "regning med negative tal (HF-MAT-C-01-04)",
    ],
  excludedConcepts: [
      "reduktion og udgangning af parenteser forud for indsættelse — behandlet i tidligere lektioner, ikke en forudsætning for selve indsættelsen her",
    ],
  expectedAbilities: [
      "indsætte en given værdi (inkl. negative tal) for en eller flere variable i et algebraisk udtryk",
      "bevare korrekte parenteser og fortegn ved indsættelse",
      "beregne udtrykkets værdi i korrekt regnerækkefølge",
    ],
  compatibleFamilyIds: [
      "algebra-basics.substitute-value.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_04_07);

export default context_hf_mat_c_04_07;
