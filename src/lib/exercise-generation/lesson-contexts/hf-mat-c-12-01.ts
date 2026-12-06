import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-12-01 ("Hvad er en logaritme?",
 * chapter "Logaritmer") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. Direct inverse of chapter 11's own
 * "fremskrivningsfaktor"/exponential-function work — intended to be
 * covered together with HF-MAT-C-12-02 by one family (`logarithm.
 * evaluate.v1`), since both ask for exactly the same computation
 * (log(c)), just framed as direct evaluation here vs. "solve 10^x=c"
 * there.
 */
const context_hf_mat_c_12_01: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-12-01",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå titalslogaritmen som den omvendte operation til en potens med grundtallet 10. Eleven skal eksempelvis kunne forklare, hvorfor log(100)=2, fordi 10^2=100. Eleven skal forstå, at logaritmen kun er defineret for positive argumenter i de reelle tal.",
  definitions: [
    "titalslogaritmen til et positivt tal c, skrevet log(c), er den eksponent man skal opløfte 10 i for at få c — dvs. log(c)=x netop når 10^x=c",
    "argumentet er tallet inde i parentesen (det tal, man vil ramme med en potens af 10); grundtallet for titalslogaritmen er altid 10",
  ],
  conceptsIntroduced: [
    "log(100)=2 fordi 10^2=100; log(1000)=3 fordi 10^3=1000; log(1)=0 fordi 10^0=1",
    "argumentet må gerne være mindre end 1 (fx log(0,1)=-1, fordi 10^-1=0,1) — det er RESULTATET, der kan blive negativt, ikke argumentet",
    "argumentet skal altid være positivt — potenser af 10 er altid positive, uanset hvor negativ eksponenten er, så 10^x rammer aldrig 0 eller et negativt tal, og logaritmen til 0 eller et negativt tal findes derfor ikke blandt de reelle tal",
    "eksponenten (og dermed logaritmen) behøver ikke være et helt tal — log(20)≈1,301, fordi 20 ligger mellem 10^1=10 og 10^2=100",
  ],
  formulasTaught: ["log(c) = x ⇔ 10^x = c (for c > 0)"],
  notationTaught: ["log(c) (titalslogaritme)", "argument"],
  calculationMethodsTaught: [
    "finde log(c) for c en eksakt potens af 10 (positiv eller negativ heltalseksponent) ved at genkende, hvilken eksponent der giver c",
    "finde log(c) for et c, der ikke er en eksakt potens af 10, med et digitalt værktøj",
  ],
  workedExamples: [
    "log(100)=2, log(1000)=3, log(1)=0, log(0,1)=-1",
    "log(20)≈1,301 (mellem log(10)=1 og log(100)=2, som forventet)",
    "log(10.000)=4",
  ],
  prerequisiteConcepts: ["potenser med grundtal 10 og negative/nul-eksponenter (kapitel 3)"],
  excludedConcepts: ["sammenhængen 10^x=c ⇔ x=log(c) udtrykt som en ligningsomskrivning — HF-MAT-C-12-02", "logaritmen til en potens med et andet grundtal end 10 — HF-MAT-C-12-03"],
  expectedAbilities: [
    "beregne log(c) direkte for c en eksakt (positiv eller negativ) heltalspotens af 10",
    "forklare, hvorfor logaritmen til 0 eller et negativt tal ikke er defineret",
  ],
  compatibleFamilyIds: ["logarithm.evaluate.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_12_01);

export default context_hf_mat_c_12_01;
