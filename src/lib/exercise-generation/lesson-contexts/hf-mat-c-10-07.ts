import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-07 ("Bevis for topunktsformlen",
 * chapter "Lineære funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring.
 *
 * This is a proof/derivation lesson, not a numeric-drill lesson — its own
 * expectedAbility is to follow and reproduce the algebraic derivation
 * (y1=ax1+b, y2=ax2+b, subtract, isolate a), not to compute a from
 * arbitrary numbers (that is HF-MAT-C-10-06's own, already-built family).
 * compatibleFamilyIds names a family that is not yet built; whoever
 * builds it should design a step-justification or step-ordering exercise
 * around the specific derivation below, not a generic numeric generator.
 */
const context_hf_mat_c_10_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne følge og gennemføre beviset for formlen til bestemmelse af hældningskoefficienten. Eleven skal forstå, at punkterne opfylder y1=ax1+b og y2=ax2+b. Ved at trække ligningerne fra hinanden og isolere a opnås topunktsformlen. Eleven skal kunne forklare bevisets forudsætninger og de enkelte trin.",
  definitions: [
    "et bevis er en argumentation, der viser, at en regel gælder generelt under bestemte forudsætninger — ikke kun for ét konkret eksempel",
  ],
  conceptsIntroduced: [
    "fordi begge punkter (x1,y1) og (x2,y2) ligger på grafen for den samme lineære funktion, opfylder de hver sin ligning med SAMME a og b: y1=ax1+b og y2=ax2+b",
    "trækker man den første ligning fra den anden, forsvinder b (b-b=0), fordi b er den samme i begge ligninger",
    "efter subtraktionen står y2-y1=a(x2-x1); dividerer man begge sider med (x2-x1), fås topunktsformlen a=(y2-y1)/(x2-x1)",
    "divisionen med (x2-x1) er kun gyldig, fordi det er forudsat, at x1≠x2 — ellers ville man dividere med 0",
    "b forsvinder fra beviset, fordi den er den samme i begge punkters ligning — man behøver ikke kende b for at bestemme a",
  ],
  formulasTaught: ["y1=ax1+b", "y2=ax2+b", "y2-y1 = a(x2-x1)", "a = (y2-y1)/(x2-x1)"],
  notationTaught: ["bevis", "x1", "y1", "x2", "y2"],
  calculationMethodsTaught: [
    "opstille ligningerne y1=ax1+b og y2=ax2+b for to punkter på samme linje, trække dem fra hinanden, sætte a uden for en parentes, og isolere a ved division",
  ],
  workedExamples: [
    "konkret eksempel først: P1=(2,7), P2=(5,19) giver 7=2a+b og 19=5a+b; subtraktion giver 12=3a, så a=4",
    "generelt bevis: y1=ax1+b, y2=ax2+b ⟹ y2-y1=a(x2-x1) ⟹ a=(y2-y1)/(x2-x1), gyldigt for alle x1≠x2",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-06 (beregning af hældningskoefficient ud fra to punkter)"],
  excludedConcepts: ["anvendelse af topunktsformlen på konkrete tal uden at gennemføre/forklare beviset — HF-MAT-C-10-06"],
  expectedAbilities: [
    "gengive og forklare de enkelte trin i beviset for topunktsformlen, herunder hvorfor b forsvinder og hvorfor forudsætningen x1≠x2 er nødvendig",
  ],
  compatibleFamilyIds: ["linear-function.two-point-formula-proof.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_07);

export default context_hf_mat_c_10_07;
