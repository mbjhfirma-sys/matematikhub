import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-19 ("Udledning af fordoblings-
 * og halveringsformler", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 *
 * A proof/derivation lesson, not a numeric-drill one — directly parallel
 * to HF-MAT-C-10-07's own `linear-function.two-point-formula-proof.v1`
 * treatment: isolates the ONE algebraic step specific to this proof (b
 * and the arbitrary x cancel out of f(x+T)=2·f(x)/0,5·f(x), leaving
 * a^T=2 or a^T=0,5) as an `ExpressionField` in the single symbol a,
 * rather than re-testing HF-MAT-C-11-15/18's own already-built numeric
 * computation or inventing a step-ordering widget. compatibleFamilyIds
 * names a family that is not yet built.
 */
const context_hf_mat_c_11_19: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-19",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne følge en matematisk udledning af formlerne for fordoblings- og halveringskonstanten. Eleven skal forstå, hvordan ligningerne a^T2=2 og a^T½=0,5 opstår, og hvordan logaritmer anvendes til at isolere eksponenten. Udledningen er valgt som et relevant fagligt ræsonnement, ikke som et særskilt obligatorisk bevis i læreplanen.",
  definitions: ["en udledning er en argumentation, der viser, hvordan en formel opstår generelt — ikke kun for ét konkret eksempel"],
  conceptsIntroduced: [
    "f(x+T2)=2·f(x) bliver, når forskriften indsættes på begge sider, b·a^(x+T2)=2·b·a^x — potensreglen a^(x+T2)=a^x·a^T2 splitter eksponenten op",
    "den fælles faktor b·a^x (positiv, derfor ikke nul) kan divideres væk fra begge sider, og tilbage står KUN a^T2=2 — både b og det valgte startpunkt x er forsvundet, så T2 afhænger alene af a",
    "titalslogaritmen tages på begge sider af a^T2=2, og logaritmereglen for potenser flytter eksponenten T2 ned som en faktor foran logaritmen: T2·log(a)=log(2)",
    "udledningen for halvering er fuldstændig parallel: a^T½=0,5 giver T½·log(a)=log(0,5), og fordi begge sider nu er negative (a<1), bliver resultatet positivt",
  ],
  formulasTaught: ["a^T2 = 2", "T2·log(a) = log(2)", "a^T½ = 0,5", "T½·log(a) = log(0,5)"],
  notationTaught: ["log (titalslogaritme)"],
  calculationMethodsTaught: ["splitte eksponenten a^(x+T) op i a^x·a^T via potensreglen, dividere den fælles faktor b·a^x væk, og derefter bruge titalslogaritmen til at isolere den resterende ukendte eksponent T"],
  workedExamples: [
    "f(x)=100·2^x: fordoblingskonstanten er 1 (a=2 selv er fordoblingsfaktoren for én enhed)",
    "generelt bevis: b·a^(x+T2)=2·b·a^x ⟹ a^T2=2 ⟹ T2=log(2)/log(a)",
    "kontrol: a=2 giver log(2)/log(2)=1; a=0,5 giver log(0,5)/log(0,5)=1 (halvering efter 1 enhed, som forventet)",
  ],
  prerequisiteConcepts: ["fordoblingskonstanten (HF-MAT-C-11-13/14/15)", "halveringskonstanten (HF-MAT-C-11-16/17/18)"],
  excludedConcepts: [],
  expectedAbilities: ["gengive og forklare de enkelte trin i udledningen af fordoblings- og halveringsformlen, herunder hvorfor b og startpunktet x forsvinder"],
  compatibleFamilyIds: ["exponential-function.doubling-halving-proof.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_19);

export default context_hf_mat_c_11_19;
