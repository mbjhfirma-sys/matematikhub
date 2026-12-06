import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-18 ("Beregning af
 * halveringskonstanten", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names the SAME family as HF-MAT-C-11-16/11-17
 * (`exponential-function.halving-constant.v1`), the same one-family-
 * three-facets grouping used for the doubling constant.
 */
const context_hf_mat_c_11_18: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-18",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne halveringskonstanten for en aftagende eksponentiel funktion ved hjælp af T½=log(0,5)/log(a). Eleven skal forstå, hvorfor resultatet er positivt, når fremskrivningsfaktoren ligger mellem 0 og 1.",
  definitions: ["halveringskonstanten for en aftagende eksponentiel funktion (0<a<1) kan beregnes med formlen T½ = log(0,5)/log(a)"],
  conceptsIntroduced: [
    "formlen udledes som fordoblingsformlens spejlbillede: a^T½=0,5, og titalslogaritmen tages på begge sider for at isolere T½",
    "titalslogaritmen til et tal mellem 0 og 1 er negativ — både tæller (log 0,5) og nævner (log a) er derfor negative, og et negativt tal divideret med et negativt tal giver et POSITIVT resultat, som det skal for en tid fremad",
    "er a=1, sker der ingen ændring, og der findes ingen endelig halveringskonstant",
    "er a=0,5 præcis, er log(0,5)/log(0,5)=1 — halveringen sker efter netop 1 x-enhed, som forventet",
  ],
  formulasTaught: ["T½ = log(0,5)/log(a)"],
  notationTaught: ["log (titalslogaritme)"],
  calculationMethodsTaught: ["finde fremskrivningsfaktoren a, og beregne T½ = log(0,5)/log(a) med et digitalt værktøj"],
  workedExamples: [
    "en maskine til 20.000 kr. mister 15 %/år (a=0,85): T½=log(0,5)/log(0,85)≈4,27 år",
    "kontrol: efter 4 år ≈10.440 kr., efter 5 år ≈8.874 kr. — halveringen (til 10.000 kr.) sker mellem år 4 og 5, hvilket passer med 4,27",
    "a=0,5 giver T½=log(0,5)/log(0,5)=1 år præcis",
  ],
  prerequisiteConcepts: ["hvad en halveringskonstant er (HF-MAT-C-11-16)", "aflæsning af halveringskonstanten (HF-MAT-C-11-17)"],
  excludedConcepts: ["fordoblingskonstanten — HF-MAT-C-11-13/14/15"],
  expectedAbilities: ["beregne halveringskonstanten T½ for en aftagende eksponentiel funktion ved hjælp af formlen T½=log(0,5)/log(a), og forklare hvorfor resultatet bliver positivt"],
  compatibleFamilyIds: ["exponential-function.halving-constant.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_18);

export default context_hf_mat_c_11_18;
