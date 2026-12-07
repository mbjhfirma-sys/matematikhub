import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-21-12 ("Kombinatoriske problemer i
 * virkeligheden") — the chapter's own capstone, mixing every method built
 * in this chapter.
 */
const hfMatC2112Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-21-12",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende kombinatorik i situationer med eksempelvis menuer, udvalg, spillekort og grupper af personer. Eleven skal kunne vælge den passende tællemetode og formulere en konklusion, der forklarer, hvad det beregnede antal repræsenterer.",
  definitions: [],
  conceptsIntroduced: [
    "før man vælger en tællemetode, skal man spørge: hvor mange valg skal foretages? Er de i adskilte grupper? Må elementer gentages? Betyder rækkefølgen eller rollen noget?",
    "en menu med ét delvalg fra hver af flere kategorier kalder på multiplikationsprincippet",
    "et valg af ét element fra enten den ene eller den anden adskilte gruppe kalder på additionsprincippet",
    "et udvalg, hvor alle medlemmer har samme rolle, kalder på kombinationsformlen",
    "en fordeling af forskellige, navngivne roller/præmier kalder på et ordnet (multiplikationsprincip-baseret) antal",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["identificér hvilken af de fire tællemetoder (addition, multiplikation, kombination, ordnet valg) situationen kalder på, og afslut med at forklare, hvad det beregnede antal repræsenterer"],
  workedExamples: [
    "café: 4 hovedretter × 3 desserter = 12 menuer (multiplikation)",
    "klasseudvalg: K(7,2)=21 (kombination, samme rolle)",
    "medaljefordeling: 5·4=20 (ordnet valg, forskellige roller: guld/sølv)",
    "spillekort: 4 esser + 4 konger = 8 (addition, disjunkte grupper)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-21-03 (additionsprincippet)", "HF-MAT-C-21-04 (multiplikationsprincippet)", "HF-MAT-C-21-07 (rækkefølgens betydning)", "HF-MAT-C-21-09 (kombinationsformlen)"],
  excludedConcepts: [],
  expectedAbilities: ["læse en realistisk tekstopgave, vælge den korrekte tællemetode blandt flere mulige, beregne svaret, og forklare hvad tallet betyder"],
  compatibleFamilyIds: ["combinatorics.mixed-word-problems.v1"],
};

lessonContextSchema.parse(hfMatC2112Context);

export default hfMatC2112Context;
