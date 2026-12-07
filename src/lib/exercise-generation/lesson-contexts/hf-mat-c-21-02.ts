import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-02 ("Systematisk optælling").
 * Content-only: the skill taught here is a DRAWING/METHOD one (lists,
 * tables, tælletræer) for making sure no possibility is missed or
 * double-counted — not a new computation on top of HF-MAT-C-21-01.
 */
const hfMatC2102Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne opstille alle muligheder i simple kombinatoriske problemer ved hjælp af lister, tabeller og tælletræer. Eleven skal kunne sikre, at ingen muligheder mangler, og at ingen mulighed tælles flere gange.",
  definitions: ["et tælletræ er en forgrenet tegning, hvor hver vej fra start til et endepunkt svarer til én mulig udfaldskombination"],
  conceptsIntroduced: [
    "hold ét valg fast, mens du systematisk gennemgår de andre muligheder, for at undgå at overse eller gentage en kombination",
    "en tabel (rækker × kolonner) er særligt velegnet, når der er præcis to delvalg",
    "et tælletræ generaliserer til flere end to delvalg, og antallet af endepunkter er det samlede antal muligheder",
    "en ekstra regel (fx 'denne kombination er ikke tilladt') kræver at fjerne den specifikke celle/gren — man må IKKE bare gange det oprindelige antal delvalg sammen, hvis ikke alle kombinationer rent faktisk er mulige",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["opstil en liste, tabel eller et tælletræ systematisk ved at holde ét valg fast ad gangen"],
  workedExamples: ["2 farver × 3 former = 6 symboler, vist som liste, 2×3-tabel og tælletræ; med undtagelsen 'blå trekant ikke tilladt' bliver det 5 i stedet for 6"],
  prerequisiteConcepts: ["HF-MAT-C-21-01 (hvad er kombinatorik)"],
  excludedConcepts: ["additions-/multiplikationsprincippets formelle regel — det er HF-MAT-C-21-03/21-04"],
  expectedAbilities: ["tegne en fuldstændig, systematisk liste/tabel/tælletræ over mulighederne i et lille kombinatorisk problem, og tilpasse den til en ekstra begrænsning"],
  compatibleFamilyIds: ["combinatorics.counting-principles.v1"],
};

lessonContextSchema.parse(hfMatC2102Context);

export default hfMatC2102Context;
