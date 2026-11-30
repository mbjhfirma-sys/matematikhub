import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-07 ("Beregning af antal terminer",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille og løse en ligning for antallet af rentetilskrivninger, når startkapitalen, slutkapitalen og renten er kendt. Eleven skal kunne anvende et digitalt værktøj eller logaritmer og forstå, hvornår resultatet skal omsættes til et helt antal terminer.",
  definitions: [
      "Når antallet af terminer n er ukendt, står n som eksponent i kapitalfremskrivningsformlen og kan findes ved at løse ligningen digitalt eller ved brug af titalslogaritmen: n = log(K/K_0)/log(1+r).",
    ],
  conceptsIntroduced: [
      "n som ubekendt eksponent, løst enten digitalt (numerisk løsning) eller via titalslogaritmen",
      "Fortolkning af et ikke-heltalligt n-resultat: renten tilskrives kun ved hele terminer, så man skal undersøge de hele terminer omkring det beregnede tal",
      "Afgørelse af om man skal runde op eller undersøge begge nærmeste hele terminer, afhængigt af hvad opgaven faktisk spørger om (f.eks. \"mindst X kr\" kræver det FØRSTE hele antal terminer, der opfylder betingelsen, ikke almindelig afrunding)",
    ],
  formulasTaught: [
      "n = log(K/K_0) / log(1+r)",
    ],
  notationTaught: [
      "Titalslogaritmen (log) anvendt til at isolere en eksponent",
    ],
  calculationMethodsTaught: [
      "Opstilling af ligningen K_0·(1+r)^n = K og løsning for n ved et digitalt værktøj",
      "Alternativ løsning via titalslogaritmen: n = log(K/K_0)/log(1+r)",
      "Fortolkning: beregning af kapitalen ved de hele terminer omkring det fundne (ikke-heltallige) n, og udvælgelse af det relevante hele antal terminer baseret på opgavens betingelse",
    ],
  workedExamples: [
      "1000 kr @10 %/år, mindst 1300 kr: ligningen 1300=1000·1,10^n løses digitalt eller via logaritmen til n≈2,75; kontrol viser 1210 kr efter 2 terminer (ikke nok) og 1331 kr efter 3 terminer (nok) -> svaret er 3 terminer",
      "500 kr @5 %/termin, mindst 600 kr: 1,05^n=1,2 løses til n≈3,74; kontrol viser 578,81 kr efter 3 terminer og 607,75 kr efter 4 terminer -> svaret er 4 terminer, med eksplicit påpegning at man ikke bare runder almindeligt, men finder det første hele antal terminer, der opfylder betingelsen",
    ],
  prerequisiteConcepts: [
      "Kapitalfremskrivningsformlen K=K_0(1+r)^n (HF-MAT-C-08-03)",
      "Grundlæggende kendskab til logaritmer eller et digitalt værktøj til numerisk ligningsløsning",
    ],
  excludedConcepts: [
      "Isolering af renten r (hører til HF-MAT-C-08-06)",
      "Kontinuerlige væksmodeller, hvor et ikke-heltalligt n er den endelige fortolkning",
    ],
  expectedAbilities: [
      "Kan opstille ligningen for antallet af terminer n og løse den digitalt eller via logaritmer",
      "Kan afgøre hvilke hele terminer der skal undersøges omkring et ikke-heltalligt beregnet n",
      "Kan fortolke resultatet korrekt ud fra opgavens konkrete betingelse (f.eks. \"mindst\" et bestemt beløb)",
    ],
  compatibleFamilyIds: [
      "interest-formula.find-periods.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_07);

export default context_hf_mat_c_08_07;
