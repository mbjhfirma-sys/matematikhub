import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-05 ("Kombination af additions- og
 * multiplikationsprincippet").
 */
const hfMatC2105Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse kombinatoriske problemer, hvor nogle muligheder skal multipliceres, mens forskellige grupper af muligheder skal adderes. Eleven skal kunne opdele en tekstbaseret problemstilling i passende delvalg.",
  definitions: [],
  conceptsIntroduced: [
    "et problem kan have flere disjunkte 'grene' (fx sandwichmenu ELLER suppemenu), hvor man INDEN I hver gren bruger multiplikationsprincippet, og derefter lægger grenenes resultater sammen (additionsprincippet)",
    "regningsarternes hierarki afspejler netop denne struktur: gang før man lægger sammen — fx 3·2+2·4, ikke (3+2)·(2+4)",
    "man ganger IKKE alle tal fra begge grene sammen på én gang — det ville svare til et valg, der slet ikke er stillet (fx en sandwich OG en suppe samtidig)",
  ],
  formulasTaught: ["(m₁·n₁) + (m₂·n₂) — to grene, hver med et indre multiplikationsvalg, lagt sammen"],
  notationTaught: [],
  calculationMethodsTaught: ["opdel problemet i disjunkte grene, gang delvalgenes antal sammen inden i hver gren, og læg grenenes resultater sammen"],
  workedExamples: [
    "sandwichmenu (3 sandwiches × 2 drikke = 6) eller suppemenu (2 supper × 4 brød = 8): 6+8=14",
    "kursus om formiddagen (3 hold × 2 lokaler = 6) eller om aftenen (2 hold × 3 lokaler = 6): 6+6=12",
    "tilbud 1 (4 varer × 3 farver = 12) eller tilbud 2 (5 varer, 1 farve = 5): 12+5=17",
  ],
  prerequisiteConcepts: ["HF-MAT-C-21-03 (additionsprincippet)", "HF-MAT-C-21-04 (multiplikationsprincippet)", "HF-MAT-C-04-05 (regningsarternes hierarki)"],
  excludedConcepts: [],
  expectedAbilities: ["opdele en tekstopgave i disjunkte grene, bruge multiplikationsprincippet inden i hver gren, og additionsprincippet mellem grenene"],
  compatibleFamilyIds: ["combinatorics.counting-principles.v1"],
};

lessonContextSchema.parse(hfMatC2105Context);

export default hfMatC2105Context;
