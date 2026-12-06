import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-06 ("Søjlediagram") — content-
 * only. The platform has no bar-chart rendering widget (a genuine,
 * noted gap — see `MATHHUB_IMPLEMENTATION_LEDGER.md`'s chapter-19
 * entry): the manuscript's own skill is reading bar HEIGHTS off a
 * rendered figure, which cannot be faithfully exercised as a text-only
 * prompt the way the box-plot lessons' five-number summaries can.
 * Instead, its worked example and reasoning check present the SAME
 * manuscript data as an explicit table, which is the underlying
 * hyppighed/frekvens skill already covered computationally by
 * `statistics-basics.frequency-table.v1` (HF-MAT-C-19-03/19-04).
 */
const hfMatC1906Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-06",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne aflæse et søjlediagram korrekt: identificere aksernes enheder, aflæse hyppigheden eller frekvensen for hver søjle, og bruge aflæsningerne til at besvare spørgsmål om datasættet.",
  definitions: ["et søjlediagram viser hyppigheden eller frekvensen for hver observationsværdi som en søjles højde"],
  conceptsIntroduced: [
    "man skal altid først læse, hvad den lodrette akse viser (antal eller procent) — det afgør, om man aflæser hyppigheder eller frekvenser",
    "søjlens højde aflæses ved at følge fra toppen vandret ind til den lodrette akse, ikke ved at tælle akseinddelinger som enkeltpersoner, hvis hvert mærke repræsenterer mere end én enhed",
    "den HØJESTE søjle viser den observationsværdi, der forekommer flest gange — det er ikke det samme som at sige, at værdien selv er størst",
    "diagrammets FORM er den samme, uanset om den lodrette akse viser hyppighed eller frekvens — kun tallene på aksen ændrer sig",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["aflæs søjlehøjderne som en hyppighedstabel, og brug den samme hyppigheds-/frekvensberegning som i de foregående lektioner"],
  workedExamples: ["20 husstande, antal cykler 0/1/2/3 med søjlehøjder 4/8/6/2 — mindst 2 cykler: 6+2=8 husstande = 40%; højst 1 cykel: 4+8=12 husstande = 60%"],
  prerequisiteConcepts: ["HF-MAT-C-19-03 (hyppighed)", "HF-MAT-C-19-04 (frekvens)"],
  excludedConcepts: [],
  expectedAbilities: ["aflæse et søjlediagrams akser og søjlehøjder korrekt, og bruge aflæsningerne til hyppigheds- og frekvensberegninger"],
  compatibleFamilyIds: ["statistics-basics.frequency-table.v1"],
};

lessonContextSchema.parse(hfMatC1906Context);

export default hfMatC1906Context;
