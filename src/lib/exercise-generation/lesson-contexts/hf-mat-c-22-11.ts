import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-11 ("Sandsynligheden for enten det ene eller det andet udfald").
 */
const hfMatC2211Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne beregne sandsynligheden for enten det ene eller det andet af to forskellige, gensidigt udelukkende udfald ved at lægge deres sandsynligheder sammen. Eleven skal forstå, hvorfor denne simple additionsregel ikke uden videre kan anvendes på hændelser, der overlapper.",
  definitions: [
    "to udfald/hændelser er gensidigt udelukkende, hvis de ikke kan indtræffe samtidig",
    "additionsregel: hvis u har sandsynligheden p, og et gensidigt udelukkende udfald v har sandsynligheden q, er P(u eller v) = p+q",
  ],
  conceptsIntroduced: [
    "når to hændelser OVERLAPPER (har fælles udfald), giver den simple sum p+q et FOR HØJT resultat, fordi det fælles udfald tælles to gange",
    "ved overlap skal man i stedet tælle de FORSKELLIGE udfald, der ligger i A ELLER B (undgå dobbelttælling), ikke blot lægge P(A) og P(B) sammen",
    "reglen generaliserer til flere end to gensidigt udelukkende udfald (læg alle deres sandsynligheder sammen)",
  ],
  formulasTaught: ["P(u eller v) = P(u) + P(v), når u og v er gensidigt udelukkende"],
  notationTaught: [],
  calculationMethodsTaught: ["lægge sandsynligheder sammen for disjunkte udfald; tælle den FAKTISKE forenede mængde af udfald, når hændelser kan overlappe"],
  workedExamples: [
    "lykkehjul: P(rød)=0,3, P(grøn)=0,2, gensidigt udelukkende → P(rød eller grøn)=0,5",
    "terning: A=lige tal (3/6), B=større end fire (2/6), de overlapper i 6 → P(A eller B) = 4/6 = 2/3 (ikke 5/6, som naiv sum ville give)",
    "terning: P(ener eller sekser) = 1/6+1/6 = 2/6 = 1/3 (gensidigt udelukkende)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-22-04 (hændelser)", "HF-MAT-C-22-05 (sandsynlighedsfelt)"],
  excludedConcepts: ["den modsatte hændelse (komplementærregel) — det er HF-MAT-C-22-12"],
  expectedAbilities: ["anvende additionsreglen korrekt for disjunkte udfald, og undgå dobbelttælling når hændelser overlapper"],
  compatibleFamilyIds: ["probability.addition-rule.v1"],
};

lessonContextSchema.parse(hfMatC2211Context);

export default hfMatC2211Context;
