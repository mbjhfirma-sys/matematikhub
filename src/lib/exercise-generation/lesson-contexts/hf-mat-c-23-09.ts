import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-23-09 ("Brug af regneark",
 * chapter "Matematiske metoder og eksamensforberedelse") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_23_09: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-23-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne indlæse og organisere data i et regneark, gennemføre beregninger med formler og anvende relevante statistiske og modelleringsmæssige funktioner. Eleven skal kunne arbejde med datafiler af den type, der anvendes ved den skriftlige eksamens anden delprøve.",
  definitions: [
      "celle: en adresse i regnearket, angivet ved kolonnebogstav og rækkenummer, f.eks. A1",
    ],
  conceptsIntroduced: [
      "når man importerer data, skal man kontrollere, at tallene er indlæst som tal, og at hvert par af værdier (f.eks. måned og besøgstal) stadig hører sammen",
      "en formel skrives med lighedstegn foran, f.eks. =B3-B2, og relative cellereferencer tilpasses automatisk, når formlen kopieres til andre celler",
      "et punktdiagram og en lineær tendenslinje (regression) kan vise og bekræfte en lineær sammenhæng i data",
      "en middelværdifunktion kan beregne middelværdien automatisk, men man bør kunne kontrollere resultatet ved egen beregning",
    ],
  formulasTaught: [],
  notationTaught: [
      "A1-notation for cellereferencer",
    ],
  calculationMethodsTaught: [
      "beregne forskelle mellem rækker med en formel, identificere en lineær sammenhæng, og bruge regression i et regneark",
    ],
  workedExamples: [
      "besøgstal 100, 120, 140, 160 for måned 0,1,2,3: forskel 20 hver gang → lineær model f(x)=20x+100",
      "middelværdi af 100, 120, 140, 160: (100+120+140+160)/4 = 130",
    ],
  prerequisiteConcepts: [
      "HF-MAT-C-13 (regression og matematisk modellering)",
      "HF-MAT-C-19 (ugrupperet statistik)",
    ],
  excludedConcepts: [],
  expectedAbilities: [
      "organisere data korrekt i et regneark, bruge formler og cellereferencer, og anvende regression og statistiske funktioner",
    ],
  compatibleFamilyIds: [
      "regression.linear-fit.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_23_09);

export default context_hf_mat_c_23_09;
