import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-15 ("Undersøgelse af et punkt på
 * en graf", chapter "Lineære funktioner") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built.
 */
const context_hf_mat_c_10_15: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-15",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne undersøge, om et bestemt punkt ligger på grafen for en lineær funktion, ved at indsætte punktets x-koordinat i forskriften og sammenligne resultatet med punktets y-koordinat.",
  definitions: ["et punkt (x0,y0) ligger på grafen for f, hvis og kun hvis f(x0)=y0"],
  conceptsIntroduced: [
    "man kan ikke altid afgøre det med øjnene alene (et punkt tæt på linjen kan se ud som om det ligger på den) — forskriften giver et præcist svar",
    "man indsætter punktets x-koordinat (ikke y-koordinaten) i forskriften og sammenligner resultatet med punktets y-koordinat",
    "metoden virker også for negative x-værdier",
  ],
  formulasTaught: ["f(x) = ax+b"],
  notationTaught: ["x0", "y0"],
  calculationMethodsTaught: ["indsætte punktets x-koordinat i forskriften og undersøge, om resultatet er lig med punktets y-koordinat"],
  workedExamples: [
    "f(x)=3x-2, punkt A=(4,10): f(4)=3·4-2=10=10, A ligger på grafen",
    "f(x)=3x-2, punkt B=(2,5): f(2)=3·2-2=4≠5, B ligger IKKE på grafen (det rigtige punkt ved x=2 er (2,4))",
    "f(x)=3x-2, punkt C=(-1,-5): f(-1)=3·(-1)-2=-5=-5, C ligger på grafen",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-01 (hvad er en lineær funktion)"],
  excludedConcepts: ["bestemmelse af et skæringspunkt mellem to funktioner — HF-MAT-C-10-16"],
  expectedAbilities: ["afgøre, om et givet punkt (x0,y0) ligger på grafen for en given lineær funktion f(x)=ax+b"],
  compatibleFamilyIds: ["linear-function.point-on-graph-check.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_15);

export default context_hf_mat_c_10_15;
