import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-12-06 ("Logaritmer i praktiske
 * modeller", chapter "Logaritmer") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. The manuscript's own model
 * (f(x)=98-20·log(x), a decibel-vs-distance model explicitly drawn from
 * a real "vejledende eksamensopgave") is kept as the FIXED model
 * students work with (its own named source, not an arbitrary
 * parametrized template) — instances vary the evaluation point/target
 * decibel value, not the model's own constants. compatibleFamilyIds
 * names a family that is not yet built — a dedicated new family
 * (`logarithm.model-evaluate-and-solve.v1`), since evaluating AND
 * inverse-solving a formula where x sits inside a logarithm is a
 * genuinely distinct shape from every other family in this chapter.
 */
const context_hf_mat_c_12_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-12-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne indsætte værdier i en forelagt formel med logaritmer og løse simple ligninger digitalt. Eleven skal eksempelvis kunne arbejde med en model, der beskriver lydniveau som funktion af afstand, uden at en fuldstændig teori for logaritmefunktioner er nødvendig.",
  definitions: ["modellen f(x)=98-20·log(x) beskriver lydniveauet f(x) i decibel (dB) som funktion af afstanden x i meter til en lydkilde (x>0, da log(0) ikke er defineret)"],
  conceptsIntroduced: [
    "man behøver ikke kende hele teorien bag logaritmefunktioner for at bruge en forelagt model — det er nok at kunne indsætte værdier og regne, nøjagtig som med enhver anden forskrift",
    "at BEREGNE en funktionsværdi (indsæt x, find f(x)) og at LØSE en ligning (kend f(x), find x) er to forskellige, men begge gennemførlige, opgaver med samme model",
    "x skal altid være positiv i denne model, fordi logaritmen til 0 eller et negativt tal ikke er defineret — en afstand på 0 meter giver ingen mening i modellen uanset dette",
    "lydniveauet AFTAGER, når afstanden vokser (modsat et beløb, der vokser eksponentielt) — en konsekvens af det negative fortegn på 20·log(x) i forskriften",
  ],
  formulasTaught: ["f(x) = 98 − 20·log(x)"],
  notationTaught: ["dB (decibel)"],
  calculationMethodsTaught: [
    "beregne f(x) for en given afstand x ved direkte indsættelse i forskriften",
    "løse f(x)=målværdi for x ved at isolere log(x) algebraisk og derefter bruge 10 opløftet i den fundne værdi (eller et digitalt ligningsværktøj direkte)",
  ],
  workedExamples: [
    "f(4)=98-20·log(4)≈98-20·0,60206≈98-12,0412≈85,96 dB",
    "f(x)=80: 98-20·log(x)=80 ⟺ -20·log(x)=-18 ⟺ log(x)=0,9 ⟺ x=10^0,9≈7,94 meter",
    "f(10)=98-20·log(10)=98-20·1=78 dB (mindre end ved 4 meter, som forventet, da lydniveauet aftager med afstanden)",
  ],
  prerequisiteConcepts: ["hvad en logaritme er (HF-MAT-C-12-01)", "sammenhængen 10^x=c ⇔ x=log(c) (HF-MAT-C-12-02)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne en funktionsværdi for modellen f(x)=98-20·log(x) ved en given afstand", "løse f(x)=målværdi for afstanden x, og fortolke resultatet som en afstand i meter"],
  compatibleFamilyIds: ["logarithm.model-evaluate-and-solve.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_12_06);

export default context_hf_mat_c_12_06;
