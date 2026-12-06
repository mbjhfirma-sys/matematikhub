import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-12-03 ("Logaritmereglen for
 * potenser", chapter "Logaritmer") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built — intended to be a dedicated new family (`logarithm.
 * power-rule.v1`), since this lesson's own gradable ask (rewrite
 * log(a^x) as x·log(a), for a GENERAL positive grundtal a, not just 10)
 * is genuinely distinct from HF-MAT-C-12-01/02's own log(c)-for-grundtal-
 * 10-only computation.
 */
const context_hf_mat_c_12_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-12-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå og kunne anvende logaritmereglen log(a^x)=x·log(a). Eleven skal forstå, hvordan reglen gør det muligt at omskrive en ligning med en ukendt eksponent til en ligning, hvor x kan isoleres.",
  definitions: ["logaritmereglen for potenser: log(a^x) = x·log(a), gyldig for ethvert positivt grundtal a og enhver reel eksponent x"],
  conceptsIntroduced: [
    "reglen lader eksponenten x 'flytte ned' som en almindelig faktor uden for logaritmen — det er netop det, der gør det muligt senere at isolere en ukendt eksponent algebraisk",
    "reglen virker for ETHVERT positivt grundtal a, ikke kun 10 — fx log(2^3) kan beregnes direkte (log(8)≈0,903) ELLER via reglen (3·log(2)≈0,903), og begge veje giver samme resultat",
    "en typisk fejl er at flytte et tal ud af logaritmen, selv om det ikke er en eksponent — log(6) er IKKE 6·log(1); reglen gælder kun, når argumentet reelt har formen af en potens",
    "eksponenten kan også være negativ, fx log(5^-2) omskrives til -2·log(5)",
  ],
  formulasTaught: ["log(a^x) = x·log(a) (for a > 0)"],
  notationTaught: [],
  calculationMethodsTaught: ["beregne log(a^x) på to uafhængige måder — direkte (beregn a^x først, tag derefter logaritmen) og via reglen (x·log(a)) — og bekræfte at de giver samme resultat"],
  workedExamples: [
    "log(10^3): direkte giver log(1000)=3; de to operationer (potens og logaritme) ophæver hinanden, når grundtallet er 10",
    "log(2^3): direkte, 2^3=8, log(8)≈0,903; via reglen, 3·log(2)≈3·0,301≈0,903 — samme resultat",
    "log(5^-2) omskrives til -2·log(5) (en negativ eksponent flyttes ned med sit eget fortegn)",
  ],
  prerequisiteConcepts: ["hvad en logaritme er (HF-MAT-C-12-01)", "potensregler, herunder negative eksponenter (kapitel 3)"],
  excludedConcepts: ["at bruge reglen til at ISOLERE en ukendt eksponent i en ligning a^x=c — HF-MAT-C-12-04"],
  expectedAbilities: ["anvende log(a^x)=x·log(a) til at omskrive og beregne logaritmen til en potens med et vilkårligt positivt grundtal", "genkende hvornår reglen IKKE kan anvendes (argumentet er ikke en potens)"],
  compatibleFamilyIds: ["logarithm.power-rule.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_12_03);

export default context_hf_mat_c_12_03;
