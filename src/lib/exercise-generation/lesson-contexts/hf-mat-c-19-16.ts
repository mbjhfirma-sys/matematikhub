import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-19-16 ("Outliers").
 */
const hfMatC1916Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-19-16",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne outliergrænserne (Q1−1,5·KB og Q3+1,5·KB) efter formelsamlingens regel, og afgøre, om en given observation ligger uden for dem.",
  definitions: ["en outlier er, efter formelsamlingens kriterium, en observation der ligger STRENGT under Q1−1,5·KB eller STRENGT over Q3+1,5·KB"],
  conceptsIntroduced: [
    "en observation PRÆCIS på en af grænserne er IKKE en outlier efter denne regel — kriteriet bruger 'mindre end'/'større end', ikke 'mindre end eller lig med'",
    "at en observation er en outlier betyder ikke automatisk, at den er forkert eller skal slettes — det kan være en ægte, usædvanlig observation, som kræver nærmere undersøgelse",
    "beregningen afhænger af Q1, Q3 og kvartilbredden (KB), ikke af en subjektiv vurdering af, om et tal 'ser forkert ud'",
  ],
  formulasTaught: ["nedre outliergrænse = Q1 − 1,5·KB", "øvre outliergrænse = Q3 + 1,5·KB"],
  notationTaught: [],
  calculationMethodsTaught: ["find Q1, Q3 og KB, beregn de to grænser, og sammenlign den pågældende observation med dem"],
  workedExamples: [
    "1,2,2,3,4,5,6,7,30 → Q1=2, Q3=6,5, KB=4,5 → grænser: −4,75 og 13,25 → 30 er en outlier (30>13,25), de øvrige er det ikke",
  ],
  prerequisiteConcepts: ["HF-MAT-C-19-15 (kvartilbredde)"],
  excludedConcepts: [],
  expectedAbilities: ["beregne outliergrænserne for et datasæt, og afgøre om en given observation er en outlier efter formelsamlingens regel"],
  compatibleFamilyIds: ["statistics-quartiles.outlier-classification.v1"],
};

lessonContextSchema.parse(hfMatC1916Context);

export default hfMatC1916Context;
