import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-06-05 ("Formler med potenser og rødder",
 * chapter "Formler og formelomskrivning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_06_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-06-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne isolere en variabel, der indgår i en potens, ved hjælp af den relevante rod. Eleven skal eksempelvis kunne isolere radius i formlen A=πr² og forklare, hvorfor den positive løsning anvendes i en geometrisk sammenhæng.",
  definitions: [],
  conceptsIntroduced: [
      "for at isolere en variabel der står i en potens, skal man først isolere potensen selv (fjerne andre faktorer) og derefter tage den passende rod",
      "rodtegnet skal dække hele det isolerede udtryk (fx hele A/π), ikke kun en del af det",
      "selvom den algebraiske ligning kan have en negativ løsning, vælger man i en geometrisk sammenhæng (fx en radius eller kantlængde) kun den positive løsning",
      "eksponenten i den oprindelige formel afgør hvilken rod man skal bruge (kvadratrod for anden potens, kubikrod for tredje potens, osv.)",
    ],
  formulasTaught: [
      "A = πr² ⟹ r = √(A/π)",
      "V = l³ ⟹ l = ³√V",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "dividere begge sider med en konstant faktor (fx π) for at isolere potensen",
      "tage den relevante rod (kvadratrod, kubikrod osv.) på begge sider for at isolere den oprindelige variabel",
      "vælge den positive løsning når variablen repræsenterer en fysisk størrelse som en længde",
    ],
  workedExamples: [
      "A=πr², A=100 cm² → r=√(100/π)≈5,64 cm",
      "V=l³, V=64 cm³ → l=³√64=4 cm",
    ],
  prerequisiteConcepts: [
      "kvadratrødder (HF-MAT-C-03-04)",
      "kubikrødder og n'te rødder (HF-MAT-C-03-05)",
      "isolering af en variabel (HF-MAT-C-06-03)",
    ],
  excludedConcepts: [
      "opstilling af helt nye formler fra en sproglig beskrivelse — næste lektion (HF-MAT-C-06-06)",
    ],
  expectedAbilities: [
      "isolere en potens i en formel ved at fjerne andre faktorer",
      "tage den rigtige rod for at isolere den oprindelige variabel",
      "forklare hvorfor kun den positive løsning vælges i en geometrisk sammenhæng",
    ],
  compatibleFamilyIds: [
      "formula-rearrange.isolate-power-root.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_06_05);

export default context_hf_mat_c_06_05;
