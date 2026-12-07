import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-22-16 ("Kombinatorik i sandsynlighedsregning").
 */
const hfMatC2216Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-22-16",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne anvende kombinatoriske tællemetoder til at bestemme antallet af mulige og gunstige udfald. Eleven skal forstå, hvordan additionsprincippet, multiplikationsprincippet og kombinationer kan understøtte beregning af sandsynligheder.",
  definitions: [],
  conceptsIntroduced: [
    "når man trækker flere elementer uden at lægge tilbage, og rækkefølgen er ligegyldig, tæller man kombinationer (K(n,r)) for både det mulige og det gunstige antal",
    "P(hændelse) = K(gunstige)/K(mulige), så længe alle K(n,r)-par er lige sandsynlige",
    "resultatet kan kontrolleres via den betingede sandsynlighedskæde (gange sandsynligheden for første træk med sandsynligheden for andet træk, GIVET første træks resultat) — en helt anden udregningsmetode, der giver samme svar",
    "multiplikationsprincippet tæller 'én af hver' (fx én rød og én blå), mens additionsprincippet tæller 'enten denne type eller den anden' (fx to røde ELLER to blå, da de ikke overlapper)",
  ],
  formulasTaught: ["P(A) = K(gunstige, r) / K(mulige, r)", "K(n,r) = n!/(r!·(n−r)!)"],
  notationTaught: ["K(n,r) genbruges direkte fra kapitel 21 (Kombinatorik)"],
  calculationMethodsTaught: ["bruge kombinationsformlen til at tælle både det samlede antal par/udvalg og det gunstige antal"],
  workedExamples: [
    "pose med 3 røde, 3 blå kugler (6 i alt), træk 2 uden tilbagelægning: K(6,2)=15 mulige par",
    "2 røde kugler: K(3,2)=3 gunstige par → P=3/15=1/5=20%",
    "kontrol via betinget sandsynlighed: 3/6 · 2/5 = 6/30 = 1/5 (samme svar, anden metode)",
    "præcis én rød og én blå: multiplikationsprincippet giver 3·3=9 gunstige par → P=9/15=60%",
    "to røde ELLER to blå: K(3,2)+K(3,2)=3+3=6 gunstige par (additionsprincippet, disjunkte typer) → P=6/15=40%",
  ],
  prerequisiteConcepts: ["Kapitel 21 (Kombinatorik): K(n,r)-formlen, additions- og multiplikationsprincippet", "HF-MAT-C-22-09 (gunstige og mulige udfald)"],
  excludedConcepts: [],
  expectedAbilities: ["anvende K(n,r) til at tælle mulige og gunstige par/udvalg, og vælge mellem addition/multiplikation ud fra hændelsens struktur"],
  compatibleFamilyIds: ["probability.combinatorial-counting.v1"],
};

lessonContextSchema.parse(hfMatC2216Context);

export default hfMatC2216Context;
