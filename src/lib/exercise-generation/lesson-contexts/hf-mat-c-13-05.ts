import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-13-05 ("Eksponentiel regression",
 * chapter "Regression og matematisk modellering") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built
 * (`regression.exponential-fit.v1`) — `src/lib/math/regression.ts`'s own
 * `exponentialRegression` (log-linearization) was built and verified
 * against this exact lesson's own manuscript numbers (a≈1,20057,
 * b≈100,13 for the cell-count data) before this context was written.
 */
const context_hf_mat_c_13_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-13-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne gennemføre eksponentiel regression med et digitalt værktøj. Eleven skal kunne bestemme a og b i modellen f(x)=b·a^x og fortolke fremskrivningsfaktoren som en procentvis ændring.",
  definitions: ["eksponentiel regression tilpasser en model f(x)=b·a^x til et datasæt, ved at finde den fremskrivningsfaktor og begyndelsesværdi, der passer bedst efter tilpasningskriteriet"],
  conceptsIntroduced: [
    "en fast PROCENTVIS ændring pr. x-enhed (ikke en fast absolut ændring) peger på, at en eksponentiel model kan være relevant — undersøgt ved at dividere observationer, der ligger én x-enhed fra hinanden, og se om forholdene ligger nogenlunde ens",
    "b er modellens begyndelsesværdi (værdien ved x=0, fordi a^0=1) — svarer ikke nødvendigvis eksakt til den første måling",
    "a er fremskrivningsfaktoren; den procentvise ændring findes ved r=(a−1)·100 %",
    "forskellige digitale værktøjer kan bruge lidt forskellige tilpasningsmetoder og derfor give lidt forskellige a/b-værdier for samme datasæt",
  ],
  formulasTaught: ["f(x) = b·a^x", "r = (a−1)·100 %"],
  notationTaught: [],
  calculationMethodsTaught: ["gennemføre eksponentiel regression på et datasæt (digitalt) for at finde a og b", "omregne den fundne fremskrivningsfaktor til en procentvis ændring"],
  workedExamples: [
    "celletal, timer 0-4: 100,121,143,174,208 → regression giver b≈100,13, a≈1,20057, altså f(x)≈100,13·1,20057^x",
    "procentvis ændring: r=(1,20057−1)·100≈20,1 % vækst pr. time",
    "fremskrivning til time 5: f(5)=b·a^5≈250 celler (et modelresultat, ikke en måling)",
  ],
  prerequisiteConcepts: ["lineær regression (HF-MAT-C-13-04)", "eksponentielle funktioner (kapitel 11)"],
  excludedConcepts: ["at VÆLGE mellem lineær og eksponentiel model ud fra data — HF-MAT-C-13-06"],
  expectedAbilities: ["bestemme a og b ved eksponentiel regression på et givet datasæt", "fortolke a som en procentvis ændring pr. x-enhed"],
  compatibleFamilyIds: ["regression.exponential-fit.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_13_05);

export default context_hf_mat_c_13_05;
