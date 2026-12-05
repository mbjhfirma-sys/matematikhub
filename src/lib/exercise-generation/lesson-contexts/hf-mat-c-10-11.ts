import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-11 ("Tegning af lineære
 * funktioner", chapter "Lineære funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds points at `function-graph.construct.v1`
 * (HF-MAT-C-09-07), extended this session to also serve this lesson: that
 * family only computes/places a SINGLE point (this lesson's own
 * expected deliverable is drawing the whole line, which the single-point
 * widget has no way to grade directly), but computing a point from the
 * forskrift and placing it IS this lesson's own "metode 2" prerequisite
 * step, and the family's existing prompt wording is already
 * lesson-agnostic — see that family's own doc comment. The original
 * placeholder name ("linear-function.graph-from-equation.v1") was never
 * built and is not used anywhere.
 */
const context_hf_mat_c_10_11: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-11",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne tegne en lineær funktion ved hjælp af begyndelsesværdien og hældningskoefficienten eller ved at beregne to punkter. Eleven skal kunne forklare, hvorfor to forskellige punkter med forskellige x-koordinater er tilstrækkelige til at tegne linjen.",
  definitions: [],
  conceptsIntroduced: [
    "metode 1: marker b på y-aksen (punktet (0,b)), og brug hældningen a til at finde et andet punkt (fx a enheder op/ned for 1 enhed til højre)",
    "metode 2: beregn to vilkårlige punkter ved at indsætte to forskellige x-værdier i forskriften, og læg en ret linje gennem dem",
    "begge metoder giver den SAMME rette linje — to forskellige punkter med forskellige x-koordinater er tilstrækkelige til at fastlægge en lineær graf entydigt",
    "er hældningen en brøk (fx ½), kan man vælge et vandret skridt, der gør det lodrette skridt til et helt tal (fx 2 til højre og 1 op i stedet for 1 til højre og ½ op)",
  ],
  formulasTaught: ["f(x) = ax+b"],
  notationTaught: [],
  calculationMethodsTaught: [
    "markere punktet (0,b) og derefter bruge hældningstrekanten (a enheder lodret pr. 1 enhed vandret) til at finde et andet punkt på linjen",
    "beregne to punkter ved at indsætte to selvvalgte x-værdier i forskriften og tegne linjen gennem dem",
  ],
  workedExamples: [
    "f(x)=-2x+3: start ved (0,3), gå 1 til højre og 2 ned til (1,1)",
    "samme linje via værditabel: x=-1 giver f(-1)=5, x=2 giver f(2)=-1; linjen gennem (-1,5) og (2,-1) er identisk",
    "g(x)=½x-1: start ved (0,-1), gå 2 til højre og 1 op til (2,0) for at undgå en brøk-koordinat",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-02 (hældningskoefficienten a)", "HF-MAT-C-10-03 (begyndelsesværdien b)"],
  excludedConcepts: ["aflæsning af a og b fra en allerede tegnet graf — HF-MAT-C-10-05"],
  expectedAbilities: ["tegne grafen for en given lineær forskrift f(x)=ax+b, enten via b+hældningstrekant eller via to beregnede punkter"],
  compatibleFamilyIds: ["function-graph.construct.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_11);

export default context_hf_mat_c_10_11;
