import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-06 ("Beregning af
 * funktionsværdier", chapter "Eksponentielle funktioner") — extracted
 * from its real manuscript (tools/data/hf-matematik-c-287.json, videoId
 * === catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — the
 * exponential analogue of `function-values.evaluate.v1`
 * (HF-MAT-C-09-05/10), but that family's own computation is linear
 * (a*x+b); the exponent-first evaluation order and the "eksponenten betyder
 * gentagen multiplikation, ikke konstant·antal" misconception are specific
 * enough to this lesson to warrant its own small family rather than
 * forcing a different formula into that one.
 */
const context_hf_mat_c_11_06: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne funktionsværdier ved at indsætte x i en eksponentiel funktionsforskrift. Eleven skal kunne forklare betydningen af eksponenten og fortolke resultatet i en praktisk sammenhæng.",
  definitions: ["at beregne en eksponentiel funktionsværdi betyder at indsætte den kendte x-værdi som eksponent i a, beregne potensen, og gange resultatet med b"],
  conceptsIntroduced: [
    "beregningsrækkefølgen er afgørende: beregn FØRST potensen a^x, og gang DEREFTER med b — ikke b·a først og derefter opløft i x",
    "en typisk fejl er at skrive b·a·x (gange faktoren med antallet) i stedet for b·a^x (opløfte faktoren i antallet) — eksponenten betyder, at faktoren indgår gentagne gange i et PRODUKT, ikke at den ganges med antallet",
    "resultatet skal fortolkes med den rigtige enhed i en praktisk sammenhæng (fx kroner)",
  ],
  formulasTaught: ["f(x) = b·a^x"],
  notationTaught: ["f(x)"],
  calculationMethodsTaught: ["indsætte den kendte x-værdi som eksponent i forskriften, beregne potensen a^x, og gange resultatet med b"],
  workedExamples: [
    "2.000 kr. til 5 %/år rente: f(x)=2.000·1,05^x; f(3)=2.000·1,05³=2.000·1,157625=2.315,25 kr.",
    "kontrol år for år: 2.000→2.100→2.205→2.315,25 — samme resultat som forskriften",
    "en maskine til 10.000 kr. mister 10 %/år: g(x)=10.000·0,9^x; g(2)=10.000·0,9²=10.000·0,81=8.100 kr. (ikke '81 %', men selve beløbet i kr.)",
  ],
  prerequisiteConcepts: ["hvad en eksponentiel funktion er (HF-MAT-C-11-01)", "fremskrivningsfaktoren a (HF-MAT-C-11-02)"],
  excludedConcepts: ["udfyldelse af en hel værditabel — HF-MAT-C-11-07", "aflæsning af funktionsværdier på en graf — HF-MAT-C-11-08"],
  expectedAbilities: ["beregne en funktionsværdi for en given eksponentiel forskrift ved at indsætte x korrekt som eksponent", "fortolke en beregnet funktionsværdi med den rigtige enhed i en praktisk sammenhæng"],
  compatibleFamilyIds: ["exponential-function.evaluate.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_06);

export default context_hf_mat_c_11_06;
