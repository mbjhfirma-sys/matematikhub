import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-15 ("Procentandel mellem to
 * værdier").
 */
const hfMatC2015Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde andelen af observationer, der ligger MELLEM to givne værdier, ved at aflæse den kumulerede frekvens ved begge grænser og trække dem fra hinanden.",
  definitions: [],
  conceptsIntroduced: [
    "man aflæser (eller interpolerer) den kumulerede frekvens ved BEGGE grænser hver for sig, præcis som i HF-MAT-C-20-14",
    "andelen MELLEM de to grænser findes ved at TRÆKKE den laveste kumulerede frekvens fra den højeste — ikke ved at lægge dem sammen",
    "lægger man i stedet de to procenter sammen, tæller man fejlagtigt observationerne under den nederste grænse med to gange",
    "falder grænserne præcis på intervalgrænser i den underliggende tabel, kan den kumulerede frekvens også findes direkte fra tabellen, uden at skulle interpolere",
  ],
  formulasTaught: ["andel mellem to værdier = kumuleret frekvens(øvre grænse) − kumuleret frekvens(nedre grænse)"],
  notationTaught: [],
  calculationMethodsTaught: ["find den kumulerede frekvens ved hver af de to grænser for sig, og træk den mindste fra den største"],
  workedExamples: ["ved 10 minutter aflæses 15%, ved 30 minutter aflæses 80% — andelen mellem 10 og 30 minutter er 80−15=65%"],
  prerequisiteConcepts: ["HF-MAT-C-20-14 (procentandele fra en sumkurve)"],
  excludedConcepts: [],
  expectedAbilities: ["finde andelen af observationer mellem to givne værdier på en sumkurve"],
  compatibleFamilyIds: ["grouped-stats.sumkurve-interpolate.v1"],
};

lessonContextSchema.parse(hfMatC2015Context);

export default hfMatC2015Context;
