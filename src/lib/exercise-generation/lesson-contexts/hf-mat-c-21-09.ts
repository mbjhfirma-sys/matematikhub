import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-09 ("Kombinationsformlen").
 */
const hfMatC2109Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-09",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende formlen K(n,r)=n!/(r!(n−r)!). Eleven skal forstå betydningen af n og r, kunne indsætte værdier korrekt og beregne antallet af mulige kombinationer.",
  definitions: ["kombinationsformlen: K(n,r) = n! / (r! · (n−r)!)"],
  conceptsIntroduced: [
    "n er det samlede antal elementer at vælge imellem, r er antallet, man vælger",
    "man kan forkorte fakulteterne i stedet for at udregne alle tre fuldt ud — n! deler sig op i et produkt af r faktorer gange (n−r)!, som netop går ud med nævnerens (n−r)!",
    "K(n,n)=1 og K(n,0)=1 er særlige, kontrollerbare tilfælde (begge bruger 0!=1)",
    "r skal være et helt tal fra 0 til n",
  ],
  formulasTaught: ["K(n,r) = n! / (r! · (n−r)!)"],
  notationTaught: ["K(n,r)"],
  calculationMethodsTaught: ["indsæt n og r i formlen, beregn parentesen n−r, og forkort fakulteterne hvor muligt i stedet for at udregne dem fuldt ud"],
  workedExamples: ["6 personer, vælg 3: K(6,3)=6!/(3!·3!)=120/6=20", "5 kort, vælg 2: K(5,2)=5!/(2!·3!)=20/2=10", "K(6,6)=1, K(6,0)=1"],
  prerequisiteConcepts: ["HF-MAT-C-21-06 (fakultet)", "HF-MAT-C-21-08 (hvad er en kombination)"],
  excludedConcepts: ["argumentet FOR hvorfor formlen ser sådan ud — det er HF-MAT-C-21-10"],
  expectedAbilities: ["anvende kombinationsformlen korrekt for givne n og r, inklusive randtilfældene r=0 og r=n"],
  compatibleFamilyIds: ["combinatorics.combination-formula.v1"],
};

lessonContextSchema.parse(hfMatC2109Context);

export default hfMatC2109Context;
