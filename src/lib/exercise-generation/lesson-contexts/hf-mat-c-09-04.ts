import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-09-04 ("Koordinatsystemet",
 * chapter "Funktionsforståelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_09_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-09-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå koordinatsystemets x-akse, y-akse, origo og koordinater. Eleven skal kunne placere og aflæse punkter som (3,5) og forstå betydningen af koordinaternes rækkefølge.",
  definitions: [
      "x-aksen (førsteaksen) er den vandrette akse; y-aksen (andenaksen) er den lodrette akse",
      "origo er punktet, hvor akserne mødes, og hvor begge koordinater er 0",
      "et punkts koordinater (x, y) angiver dets placering: x fortæller den vandrette afstand fra origo, y den lodrette",
    ],
  conceptsIntroduced: [
      "koordinaternes rækkefølge betyder noget — punktet (3,5) er et andet sted end (5,3)",
      "et punkt på y-aksen har x-koordinaten 0; et punkt på x-aksen har y-koordinaten 0",
      "akserne kan have andre navne og enheder end x og y (fx tid og hastighed), men rækkefølgen (vandret først) gælder stadig",
    ],
  formulasTaught: [],
  notationTaught: [
      "A(3,5) for et navngivet punkt med koordinater",
    ],
  calculationMethodsTaught: [
      "placere et punkt ved at gå x enheder vandret (højre hvis positiv, venstre hvis negativ) og derefter y enheder lodret (op hvis positiv, ned hvis negativ) fra origo",
      "aflæse et punkts koordinater ved at finde dets vandrette og lodrette afstand fra origo",
    ],
  workedExamples: [
      "A(3,5): 3 til højre, 5 op fra origo",
      "B(-2,4): 2 til venstre, 4 op",
      "C(2,-3): 2 til højre, 3 ned",
      "et punkt på y-aksen ud for 4 har koordinaterne (0,4)",
    ],
  prerequisiteConcepts: [
      "negative tal (HF-MAT-C-01-02)",
    ],
  excludedConcepts: [
      "koordinater som punkter på en funktions graf — HF-MAT-C-09-06/09-07",
    ],
  expectedAbilities: [
      "placere et punkt med givne koordinater korrekt i et koordinatsystem",
      "aflæse koordinaterne for et givet punkt, inklusive negative koordinater",
      "forklare at koordinaternes rækkefølge (x først, så y) betyder noget",
    ],
  compatibleFamilyIds: [
      "coordinate-system.plot-point.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_09_04);

export default context_hf_mat_c_09_04;
