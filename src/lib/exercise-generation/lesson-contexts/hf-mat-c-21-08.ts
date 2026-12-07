import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-08 ("Hvad er en kombination?").
 */
const hfMatC2108Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå en kombination som et valg af r forskellige elementer blandt n elementer, hvor rækkefølgen ikke har betydning. Eleven skal kunne identificere situationer, hvor kombinationer er den relevante tællemetode.",
  definitions: ["en kombination er et valg af r forskellige elementer blandt n elementer, hvor rækkefølgen ikke betyder noget", "K(n,r) betegner antallet af kombinationer, når man vælger r blandt n"],
  conceptsIntroduced: [
    "for små n kan K(n,r) findes ved systematisk optælling (hold ét element fast, kombinér med de øvrige, undgå at tælle et par to gange)",
    "elementerne skal være forskellige, og det samme element kan ikke vælges to gange",
    "K(n,r) er IKKE det rette værktøj, hvis de valgte elementer får forskellige roller (fx formand/næstformand/kasserer) — det er i stedet et ordnet valg",
  ],
  formulasTaught: [],
  notationTaught: ["K(n,r) — antal kombinationer, vælg r blandt n"],
  calculationMethodsTaught: ["tæl systematisk: hold ét element fast og kombinér med de resterende, gå videre til næste element, og læg delresultaterne sammen"],
  workedExamples: ["5 kort A-E, vælg 2: systematisk optælling giver 4+3+2+1=10=K(5,2)", "8 personer, vælg 3 med samme rolle: K(8,3)", "4 frugter, vælg 3: K(4,3)=4 (svarer til at vælge, hvilken EN frugt der IKKE kommer med)"],
  prerequisiteConcepts: ["HF-MAT-C-21-02 (systematisk optælling)", "HF-MAT-C-21-07 (rækkefølgens betydning)"],
  excludedConcepts: ["den generelle formel K(n,r)=n!/(r!(n-r)!) for større n — det er HF-MAT-C-21-09"],
  expectedAbilities: ["afgøre om en situation kalder på kombinationer, og finde K(n,r) for små n via systematisk optælling"],
  compatibleFamilyIds: ["combinatorics.combination-formula.v1"],
};

lessonContextSchema.parse(hfMatC2108Context);

export default hfMatC2108Context;
