import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-05 ("Vinkelsummen i en trekant",
 * chapter "Grundlæggende geometri") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet.
 */
const context_hf_mat_c_14_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at summen af de tre indvendige vinkler i en trekant er 180°. Eleven skal kunne beregne en ukendt vinkel, når de to øvrige vinkler er kendt.",
  definitions: ["vinkelsumreglen: A + B + C = 180°, for de tre indvendige vinkler i en hvilken som helst (almindelig, plan) trekant"],
  conceptsIntroduced: [
    "kender man to af de tre vinkler, finder man den tredje ved at lægge de to kendte sammen og trække summen fra 180°",
    "hvis to opgivne vinkler allerede summer til 180° eller mere, er der ikke plads til en positiv tredje vinkel, og en almindelig trekant med de mål kan ikke konstrueres",
    "i en retvinklet trekant giver de to spidse vinkler altid 90° tilsammen (180° minus den rette vinkel)",
  ],
  formulasTaught: ["A + B + C = 180°"],
  notationTaught: [],
  calculationMethodsTaught: ["finde den tredje, ukendte vinkel i en trekant ud fra de to andre: 180° − (kendt vinkel 1) − (kendt vinkel 2)"],
  workedExamples: [
    "A=65°, B=45° → C = 180−65−45 = 70° (kontrol: 65+45+70=180)",
    "retvinklet trekant, én spids vinkel 32° → den anden spidse vinkel = 180−90−32 = 58°",
    "A=100°, B=90° opgivet → summen er allerede 190°, så en almindelig trekant med disse vinkler findes ikke",
    "48° og 72° opgivet → tredje vinkel = 180−48−72 = 60°",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-02 (vinkler og grader)", "HF-MAT-C-14-03 (trekantens notation A, B, C)"],
  excludedConcepts: ["beviset for, hvorfor reglen gælder — HF-MAT-C-14-06"],
  expectedAbilities: ["beregne den tredje vinkel i en trekant, når de to andre er kendt", "afgøre, om to opgivne vinkler overhovedet tillader en tredje, positiv vinkel"],
  compatibleFamilyIds: ["triangle-basics.angle-sum.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_05);

export default context_hf_mat_c_14_05;
