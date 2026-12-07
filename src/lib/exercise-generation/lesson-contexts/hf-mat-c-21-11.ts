import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-11 ("Pascals trekant"). Supported
 * by formel 76 i formelsamlingen (see src/lib/formelsamling/data.ts).
 */
const hfMatC2111Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne forstå opbygningen af Pascals trekant og se sammenhængen mellem trekantens tal og kombinationer K(n,r). Eleven skal kunne aflæse simple kombinationstal.",
  definitions: ["Pascals trekant er en talfigur, hvor hver række starter og slutter med 1, og hvert andet tal er summen af de to tal, der står skråt ovenover i rækken ovenfor"],
  conceptsIntroduced: [
    "række n i Pascals trekant (talt fra 0) indeholder netop kombinationstallene K(n,0), K(n,1), …, K(n,n), i den rækkefølge",
    "additionsreglen (K(n,r)=K(n−1,r−1)+K(n−1,r)) kan begrundes direkte: opdel valget af r blandt n efter, om ét bestemt element er med eller ej",
    "yderst i enhver række står altid 1 (K(n,0)=1 og K(n,n)=1)",
  ],
  formulasTaught: ["K(n,r) = K(n−1,r−1) + K(n−1,r) (formel 76 i formelsamlingen)"],
  notationTaught: [],
  calculationMethodsTaught: ["byg næste række ved at lægge nabotal i rækken ovenfor sammen, med 1 yderst"],
  workedExamples: ["række 4: 1,4,6,4,1 (K(4,2)=6, bekræftet via formlen: 4!/(2!·2!)=6)", "række 5 (fra række 4): 1,5,10,10,5,1 — K(5,3)=10"],
  prerequisiteConcepts: ["HF-MAT-C-21-09 (kombinationsformlen)"],
  excludedConcepts: [],
  expectedAbilities: ["bygge en række i Pascals trekant ud fra rækken ovenfor, og krydstjekke et kombinationstal mod kombinationsformlen"],
  compatibleFamilyIds: ["combinatorics.pascals-triangle.v1"],
};

lessonContextSchema.parse(hfMatC2111Context);

export default hfMatC2111Context;
