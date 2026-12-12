import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-06 ("Indsamling og analyse af
 * egne data", chapter "Supplerende stof") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode) by the curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 *
 * `compatibleFamilyIds` points at the already-approved
 * `statistics-basics.describe-dataset.v1` (HF-MAT-C-19-02/07/09/14) — its
 * min/max/count/mean/median/range skill is exactly this lesson's own
 * core computational ability (the manuscript's own rejsetid dataset:
 * median 16,5, gennemsnit 20, variationsbredde 35), not a tangential
 * borrow. A genuinely new family would only duplicate this.
 */
const context_hf_mat_c_24_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne formulere en statistisk problemstilling, indsamle relevante data, organisere observationerne og vælge hensigtsmæssige statistiske deskriptorer og diagrammer. Eleven skal kunne diskutere begrænsninger ved datamaterialet.",
  definitions: [],
  conceptsIntroduced: [
    "alle deltagere skal svare på det SAMME spørgsmål, målt i den SAMME enhed, for at data kan sammenlignes",
    "median og middelværdi kan afvige væsentligt, når data indeholder en ekstremværdi (her: 45 minutter trækker gennemsnittet op over medianen)",
    "variationsbredden (største minus mindste observation) viser spredningen",
    "en undersøgelse med få, ikke nødvendigvis repræsentative deltagere kan ikke generaliseres til en større gruppe uden forbehold",
  ],
  formulasTaught: ["median = midterste værdi(er) i et sorteret datasæt", "middelværdi = sum/antal", "variationsbredde = størst − mindst"],
  notationTaught: [],
  calculationMethodsTaught: ["sortere et datasæt og finde medianen", "beregne middelværdien", "beregne variationsbredden"],
  workedExamples: [
    "Otte rejsetider i minutter: 10, 12, 15, 15, 18, 20, 25, 45. Median = (15+18)/2 = 16,5. Middelværdi = 160/8 = 20. Variationsbredde = 45−10 = 35.",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19 (ugrupperet statistik)"],
  excludedConcepts: ["grupperet statistik/interval-data (chapter 20)"],
  expectedAbilities: ["beregne min/max/antal/middelværdi/median/variationsbredde for et selv-indsamlet datasæt"],
  compatibleFamilyIds: ["statistics-basics.describe-dataset.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_06);

export default context_hf_mat_c_24_06;
