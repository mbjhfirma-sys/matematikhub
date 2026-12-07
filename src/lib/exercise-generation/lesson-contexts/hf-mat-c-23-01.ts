import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-01 ("Matematisk symbolsprog",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne læse og anvende almindelige matematiske symboler for blandt andet lighed, ulighed, tilnærmelse, tilvækst og funktioner. Eleven skal forstå symbolernes betydning og kunne oversætte mellem almindeligt sprog og matematisk notation.",
  definitions: [
      "lighedstegn (=): udtrykkene på begge sider har samme værdi",
      "mindre end (<) / større end (>): angiver en skarp ulighed mellem to størrelser",
      "mindre end eller lig med (≤) / større end eller lig med (≥): den ekstra streg under tegnet tillader lighed",
      "tilnærmelsestegn (≈): værdierne er ikke nødvendigvis helt ens, kun tilnærmet lige store",
      "f(x): funktionsværdien af f ved inputtet x — IKKE f ganget med x",
      "Δx (delta x): ændringen i x, dvs. slutværdi minus startværdi",
    ],
  conceptsIntroduced: [
      "et lighedstegn i en ligning fortæller, at begge sider skal have samme værdi for en løsning",
      "uligheds-tegnets spids peger mod det mindre tal",
      "f(x) betyder funktionsværdien ved x, aldrig et produkt af f og x",
      "Δy/Δx bruges til at beskrive en ændring mellem to tilstande, f.eks. hældningen af en lineær funktion",
    ],
  formulasTaught: [],
  notationTaught: [
      "=",
      "<",
      ">",
      "≤",
      "≥",
      "≈",
      "f(x)",
      "Δx",
      "Δy",
    ],
  calculationMethodsTaught: [
      "oversætte et symbolsk udtryk til almindeligt sprog og omvendt",
    ],
  workedExamples: [
      "x + 3 = 7 ⟺ x = 4 (lighedstegnet bevares ved at trække 3 fra begge sider)",
      "3 < 5 læses 'tre er mindre end fem'; 5 > 3 læses 'fem er større end tre'",
      "x ≤ 10 tillader x = 10, men x < 10 gør ikke",
      "1/3 ≈ 0,33 (tilnærmelsestegn, fordi 1/3 = 0,333... afrundes)",
      "f(x) = 2x + 3, f(4) = 2·4 + 3 = 11",
      "x fra 2 til 5 giver Δx = 5 − 2 = 3; funktionsværdien fra 7 til 13 giver Δy = 6",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-05 (lineære ligninger)",
      "HF-MAT-C-09 (funktionsforståelse)",
    ],
  excludedConcepts: [
      "formel notation for mængder og logiske kvantorer — ikke del af HF C",
    ],
  expectedAbilities: [
      "læse og oversætte symboler for lighed, ulighed, tilnærmelse, funktion og tilvækst korrekt mellem notation og almindeligt sprog",
    ],
  compatibleFamilyIds: [
      "function-notation.evaluate.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_01);

export default context_hf_mat_c_23_01;
