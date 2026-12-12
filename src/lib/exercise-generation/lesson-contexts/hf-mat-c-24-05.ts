import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-05 ("Det gyldne snit", chapter
 * "Supplerende stof") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_24_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå det gyldne snit som et bestemt matematisk forhold mellem længder. Eleven skal kunne undersøge forholdet i geometriske figurer og reflektere over dets anvendelse inden for kunst, design og arkitektur.",
  definitions: [
    "det gyldne snit: en opdeling af et linjestykke i en lang del a og en kort del b, hvor (a+b)/a = a/b",
    "phi (φ): det græske bogstav, der ofte betegner det gyldne snits forholdstal, cirka 1,618",
  ],
  conceptsIntroduced: [
    "sættes den korte del til 1 og den lange del til x, bliver ligningen (x+1)/x = x/1 = x",
    "ligningen x²=x+1 er en andengradsligning med én positiv løsning, x≈1,618 (den negative løsning giver ikke mening, fordi x er en længde)",
    "et gyldent rektangel, hvorfra et kvadrat fjernes, giver et nyt rektangel med samme forholdstal (selvlignende egenskab)",
    "man skal måle og beregne forholdet for at afgøre, om en figur faktisk er gylden — det er ikke nok, at den 'ser harmonisk ud'",
  ],
  formulasTaught: ["(a+b)/a = a/b", "x² = x + 1 (med b=1, a=x)", "x = (1+√5)/2 ≈ 1,618"],
  notationTaught: ["φ (phi)"],
  calculationMethodsTaught: ["opstille og løse andengradsligningen for det gyldne snit", "vælge den positive rod, fordi x repræsenterer en længde", "kontrollere forholdet med afrundede længder"],
  workedExamples: [
    "Kort del 1, lang del x. (x+1)/x = x. Ganges med x: x+1=x². Positiv løsning x≈1,618. Kontrol: (1+1,618)/1,618≈1,618, og 1,618/1≈1,618. Gyldent rektangel med sider 1 og 1,618, minus et 1×1-kvadrat, giver et rektangel med sider 1 og 0,618 — forholdet er igen cirka 1,618.",
  ],
  prerequisiteConcepts: ["HF-MAT-C-03/05 (andengradsligninger og potenser/rødder)"],
  excludedConcepts: [],
  expectedAbilities: ["opstille og løse det gyldne snits definerende ligning for en given kort del, og finde den tilsvarende lange del"],
  compatibleFamilyIds: ["golden-ratio.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_05);

export default context_hf_mat_c_24_05;
