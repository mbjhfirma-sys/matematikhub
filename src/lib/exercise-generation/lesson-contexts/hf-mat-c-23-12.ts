import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-12 ("Skriftlig eksamen – delprøve 2",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_12: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende digitale værktøjer til at løse mere omfattende matematiske problemstillinger. Eleven skal kunne dokumentere regression, ligningsløsning, statistiske beregninger og geometriske konstruktioner og forklare resultaternes betydning.",
  definitions: [],
  conceptsIntroduced: [
      "ifølge vejledningen fra november 2025 varer anden delprøve halvanden time, og der forudsættes adgang til relevante digitale værktøjer inden for de gældende hjælpemiddelregler",
      "ved en modelleringsopgave: indlæs data, tegn et punktplot, vælg den modeltype opgaven angiver (f.eks. lineær regression), og dokumentér forskriften",
      "læs metodekravet nøje: står der 'benyt regression', skal regression faktisk bruges; står der 'aflæs', skal en grafisk aflæsning vises",
      "et digitalt facit uden dokumentation viser ikke nødvendigvis matematisk forståelse — vis model, metode og en fortolkning i opgavens sammenhæng",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "bruge lineær regression til at finde en model, løse en ligning digitalt, og fortolke resultatet i opgavens sammenhæng, inklusive om det er en fremskrivning",
    ],
  workedExamples: [
      "besøgstal 100,120,140,160 ved x=0,1,2,3: regression giver f(x)=20x+100; f(x)=220 ⟺ x=6 (en fremskrivning, da x=6 ligger uden for de observerede data)",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-13 (regression og matematisk modellering)",
      "HF-MAT-C-23-09 (brug af regneark)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "bruge digitale værktøjer korrekt til regression og ligningsløsning, og dokumentere model, metode og fortolkning af resultatet",
    ],
  compatibleFamilyIds: [
      "regression.linear-fit.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_12);

export default context_hf_mat_c_23_12;
