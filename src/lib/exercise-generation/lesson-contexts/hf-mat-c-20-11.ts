import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-11 ("Aflæsning af median på en
 * sumkurve").
 */
const hfMatC2011Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne finde medianen for grupperede observationer ved at aflæse (eller beregne via lineær interpolation) 50-procent-fraktilen på en sumkurve.",
  definitions: ["for grupperede observationer bestemmes medianen som 50-procent-fraktilen: den observationsværdi, der svarer til 50% kumuleret frekvens på sumkurven"],
  conceptsIntroduced: [
    "man starter altid ved den KENDTE procent (50%) på den lodrette akse, går vandret til kurven, og derefter lodret ned til den vandrette akse — ikke omvendt",
    "ligger 50% mellem to kendte punkter på kurven, bruges lineær interpolation: man går den samme ANDEL af vejen gennem x-intervallet, som 50% udgør af afstanden mellem punkternes y-værdier",
    "den aflæste median for grupperede data er en TILNÆRMELSE til den faktiske median i det oprindelige, ugrupperede datasæt",
  ],
  formulasTaught: ["lineær interpolation: x = x₁ + (p−y₁)/(y₂−y₁)·(x₂−x₁), hvor (x₁,y₁) og (x₂,y₂) er sumkurvens kendte punkter omkring p"],
  notationTaught: [],
  calculationMethodsTaught: ["find det linjestykke, hvor 50% ligger mellem de to punkters y-værdier, og brug lineær interpolation til at finde den tilsvarende x-værdi"],
  workedExamples: [
    "sumkurvens punkter (10,10%) og (20,60%) — 50% ligger 40/50 af vejen mellem dem: 10+4/5·10=18 minutter",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-10 (hvad er en sumkurve)", "HF-MAT-C-19-09 (median)"],
  excludedConcepts: ["kvartiler og generelle fraktiler — det er de følgende to lektioner"],
  expectedAbilities: ["finde medianen for grupperede observationer ved lineær interpolation på en sumkurve"],
  compatibleFamilyIds: ["grouped-stats.sumkurve-interpolate.v1"],
};

lessonContextSchema.parse(hfMatC2011Context);

export default hfMatC2011Context;
