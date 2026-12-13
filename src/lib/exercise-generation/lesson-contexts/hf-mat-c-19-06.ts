import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-06 ("Søjlediagram").
 *
 * Correction (Phase 2 §4): the comment this replaced said the platform
 * had no bar-chart rendering widget, so the reading skill couldn't be
 * faithfully exercised. `StatisticalChartBoard`'s new `"bar"` kind
 * closes that gap — `statistics-bar-chart.read.v1` now renders a real
 * discrete bar chart (gaps between bars, unlike a histogram's touching
 * blocks) as the prompt's ONLY source of the five values, matching
 * every other Phase 2 chart family's "the chart is the data" rule.
 * `statistics-basics.frequency-table.v1` stays listed too — it remains
 * a genuinely compatible prerequisite skill, just no longer the only
 * option.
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
  compatibleFamilyIds: ["statistics-bar-chart.read.v1", "statistics-basics.frequency-table.v1"],
};

lessonContextSchema.parse(hfMatC1906Context);

export default hfMatC1906Context;
