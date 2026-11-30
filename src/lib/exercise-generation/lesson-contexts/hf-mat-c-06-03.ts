import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-06-03 ("Isolering af en variabel",
 * chapter "Formler og formelomskrivning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_06_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-06-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne omskrive en formel, så en bestemt variabel står alene på den ene side af lighedstegnet. Eleven skal forstå, at almindelige ligningsregler også gælder for formler med flere variable. Eleven skal eksempelvis kunne isolere h i formlen A=b·h.",
  definitions: [
      "at isolere en variabel i en formel betyder at omskrive formlen så netop den variabel står alene på én side — samme ligningsregler gælder som i en almindelig ligning, selvom der nu er flere bogstaver",
    ],
  conceptsIntroduced: [
      "man behøver ikke kende de konkrete tal for at omskrive en formel — den omskrevne formel kan genbruges til mange forskellige talsæt",
      "at isolere en variabel kan kræve flere trin i rækkefølge (fx først fjerne et konstant led, derefter dividere med en koefficient), ligesom ved en almindelig ligning",
    ],
  formulasTaught: [
      "A = b·h ⟹ h = A/b (eller b = A/h)",
    ],
  notationTaught: [],
  calculationMethodsTaught: [
      "dividere begge sider af en formel med en faktor for at isolere den anden faktor",
      "anvende addition/subtraktion og derefter division i rækkefølge for at isolere en variabel i en formel med flere led",
    ],
  workedExamples: [
      "A=b·h, b=6 m, h ukendt, A=24 m² → h=A/b=4 m",
      "P=25+10x ⟹ x=(P−25)/10; P=85 → x=6",
    ],
  prerequisiteConcepts: [
      "hvad er en formel (HF-MAT-C-06-01)",
      "ligningsregler og balanceprincippet (HF-MAT-C-05-03)",
    ],
  excludedConcepts: [
      "formler med brøker i selve formlen (hvor en variabel skal flyttes ud af en nævner) — næste lektion (HF-MAT-C-06-04)",
      "formler med potenser/rødder — senere lektion (HF-MAT-C-06-05)",
    ],
  expectedAbilities: [
      "isolere en given variabel i en formel med flere bogstaver",
      "forklare at almindelige ligningsregler gælder selv når der er flere variable",
      "indsætte konkrete tal i den omskrevne formel og beregne",
    ],
  compatibleFamilyIds: [
      "formula-rearrange.isolate-linear.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_06_03);

export default context_hf_mat_c_06_03;
