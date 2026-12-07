import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-08 ("Histogram"). The platform
 * has no histogram-rendering widget yet (a genuine, noted gap — see
 * `grouped-stats.histogram-read.v1`'s own comment and the chapter's
 * ledger entry): the histogram's own table (interval:frekvens) is
 * presented as text instead of a rendered figure.
 */
const hfMatC2008Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-08",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne læse et histogram over grupperede observationer: identificere intervallerne på den vandrette akse, kontrollere den lodrette akses enhed, og aflæse intervalfrekvenser (eller -hyppigheder).",
  definitions: ["et histogram er et diagram for grupperede observationer, hvor hver blok viser et intervals frekvens (eller hyppighed), og blokkene ligger side om side uden mellemrum"],
  conceptsIntroduced: [
    "når alle intervaller har samme bredde, svarer blokkenes HØJDE direkte til intervalfrekvensen (eller -hyppigheden, afhængigt af aksens enhed)",
    "har intervallerne FORSKELLIG bredde, skal blokkenes AREAL i stedet repræsentere fordelingen — det kræver en anden fremgangsmåde, som ikke er en del af denne lektion",
    "man skal altid læse den lodrette akses enhed (antal eller procent) FØR man aflæser en blokhøjde",
    "et histogram kan ikke fortælle, hvor mange observationer der har en bestemt PRÆCIS værdi inden for et interval",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["aflæs blokhøjderne som en grupperet frekvenstabel, og brug den samme hyppigheds-/frekvensberegning som tidligere lektioner"],
  workedExamples: ["histogram over ventetider: [0;10[→10%, [10;20[→40%, [20;30[→30%, [30;40[→20% — mindst 20 minutter: 30+20=50%"],
  prerequisiteConcepts: ["HF-MAT-C-20-04 (intervalfrekvens)", "HF-MAT-C-19-06 (søjlediagram)"],
  excludedConcepts: ["histogrammer med ulige intervalbredder (areal-baseret fortolkning)"],
  expectedAbilities: ["aflæse et histograms akser og blokhøjder, og bruge aflæsningerne til frekvensberegninger"],
  compatibleFamilyIds: ["grouped-stats.histogram-read.v1"],
};

lessonContextSchema.parse(hfMatC2008Context);

export default hfMatC2008Context;
