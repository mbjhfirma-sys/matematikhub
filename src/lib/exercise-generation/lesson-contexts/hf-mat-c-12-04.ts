import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-12-04 ("Løsning af
 * eksponentialligninger", chapter "Logaritmer") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. The
 * mathematically general form of the SAME x=log(c)/log(a) computation
 * `exponential-function.doubling-constant.v1`/`.halving-constant.v1`
 * already use for the special cases c=2/c=0,5 — but this lesson's own
 * ask is a GENERAL a^x=c (any positive c, any valid grundtal a, no
 * doubling/halving framing at all), so a dedicated family (`logarithm.
 * solve-exponential-equation.v1`) is the right call rather than bolting
 * a third unrelated template onto either doubling- or halving-constant.
 * Intended to be covered together with HF-MAT-C-12-05 by that family
 * (that lesson's own b·a^x=c is the direct generalization of this
 * lesson's a^x=c, i.e. b=1).
 */
const context_hf_mat_c_12_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-12-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse ligninger af typen a^x=c ved hjælp af titalslogaritmen. Eleven skal kunne anvende x=log(c)/log(a) under forudsætning af positive a og c samt a≠1. Eleven skal kunne forklare hvert trin i løsningen.",
  definitions: ["en eksponentialligning er en ligning, hvor den ubekendte står i eksponenten", "a^x=c (a,c>0, a≠1) løses ved x=log(c)/log(a)"],
  conceptsIntroduced: [
    "x kan ikke isoleres ved division, fordi x ikke er ganget med a — x står i eksponenten, så man har brug for en logaritme",
    "metoden: tag titalslogaritmen på begge sider (gyldigt fordi to lige store positive udtryk altid har samme logaritme, og titalslogaritmen er strengt voksende, så ingen løsninger går tabt); brug derefter potensreglen for logaritmer til at flytte x ned som faktor; isoler til sidst x ved division med log(a)",
    "man bør først estimere, mellem hvilke to hele tal eksponenten ligger (ved at sammenligne med nabo-potenser af a), for at kunne tjekke, at det digitale svar er realistisk",
    "a må ikke være 1 (da 1 opløftet i noget som helst altid er 1, og log(1)=0, hvilket ville kræve division med 0); grundtallet mellem 0 og 1 giver et NEGATIVT log(a) i nævneren, hvilket stadig fungerer korrekt i formlen",
  ],
  formulasTaught: ["a^x = c ⇔ x = log(c)/log(a) (a,c > 0, a ≠ 1)"],
  notationTaught: ["eksponentialligning"],
  calculationMethodsTaught: ["tage titalslogaritmen på begge sider af a^x=c, bruge potensreglen til at flytte x ned som faktor, og isolere x ved division med log(a)"],
  workedExamples: [
    "3^x=20: estimat mellem 2 (3²=9) og 3 (3³=27); x=log(20)/log(3)≈2,727; kontrol: 3^2,727…≈20",
    "0,5^x=1/8: x=log(1/8)/log(0,5)=3 (kontrol: 0,5·0,5·0,5=1/8); begge logaritmer i brøken er negative, så kvotienten er positiv",
  ],
  prerequisiteConcepts: ["logaritmereglen for potenser (HF-MAT-C-12-03)"],
  excludedConcepts: ["ligninger med en begyndelsesværdi b forskellig fra 1, fx b·a^x=c — HF-MAT-C-12-05"],
  expectedAbilities: ["løse en eksponentialligning a^x=c for x, med forklaring af hvert trin", "estimere løsningens størrelsesorden før beregning, som et realisme-tjek"],
  compatibleFamilyIds: ["logarithm.solve-exponential-equation.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_12_04);

export default context_hf_mat_c_12_04;
