import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-05 ("Kumuleret frekvens").
 */
const hfMatC1905Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne den kumulerede frekvens op til og med en given observationsværdi, og bruge den til at besvare 'højst'/'mere end'-spørgsmål om datasættet.",
  definitions: ["den kumulerede frekvens ved en observationsværdi er summen af frekvenserne for alle værdier til og med den, når værdierne står i stigende rækkefølge"],
  conceptsIntroduced: [
    "kumuleret frekvens besvarer 'hvor stor en andel har HØJST denne værdi', modsat den almindelige frekvens, der besvarer 'hvor stor en andel har PRÆCIS denne værdi'",
    "den kumulerede frekvens kan aldrig falde, når man bevæger sig til en større observationsværdi — den lægger kun ikke-negative frekvenser til",
    "den kumulerede frekvens ved den største observationsværdi er altid 100%",
    "'mere end X' findes ved at trække den kumulerede frekvens ved X fra 100%",
  ],
  formulasTaught: ["kumuleret frekvens(x) = summen af frekvenserne for alle værdier ≤ x"],
  notationTaught: [],
  calculationMethodsTaught: ["læg frekvenserne sammen i stigende rækkefølge af observationsværdi, og brug 100% minus den kumulerede frekvens til 'mere end'-spørgsmål"],
  workedExamples: ["film set på en uge: 0→10%, 1→30%, 2→40%, 3→20%; kumuleret: 0→10%, 1→40%, 2→80%, 3→100%; 'mere end 1 film' = 100−40=60%"],
  prerequisiteConcepts: ["HF-MAT-C-19-04 (frekvens)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne den kumulerede frekvens op til en given værdi, og bruge den til at besvare 'højst'/'mere end'-spørgsmål"],
  compatibleFamilyIds: ["statistics-basics.frequency-table.v1"],
};

lessonContextSchema.parse(hfMatC1905Context);

export default hfMatC1905Context;
