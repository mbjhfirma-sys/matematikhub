import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-16 ("Skæringspunkt mellem to
 * lineære funktioner", chapter "Lineære funktioner") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 *
 * compatibleFamilyIds names a family that is not yet built. Related to
 * two already-built families that each test only HALF of this lesson's
 * own ask: linear-equation.graphical-solve.v1 (HF-MAT-C-05-11) finds only
 * x, and function-intersection.find-point.v1 (HF-MAT-C-09-13) finds only
 * y given x. This lesson's manuscript explicitly requires finding BOTH
 * coordinates unprompted, so a new family should ask for the full (x,y)
 * pair — reusing the shared `intersectLines` helper
 * (src/components/math-board/graph-math.ts) both of those families
 * already use, rather than re-deriving the intersection math.
 */
const context_hf_mat_c_10_16: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-16",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne bestemme skæringspunktet mellem to lineære funktioner ved at sætte forskrifterne lig med hinanden. Eleven skal kunne beregne x-koordinaten og efterfølgende y-koordinaten og forstå den grafiske betydning af løsningen.",
  definitions: ["skæringspunktet mellem to grafer er det punkt, hvor begge funktioner har samme x- og samme y-koordinat"],
  conceptsIntroduced: [
    "i skæringspunktet gælder f(x)=g(x) — man sætter de to forskrifter lig med hinanden og løser ligningen for x",
    "x-koordinaten er ikke hele svaret — man skal derefter indsætte x i én af forskrifterne (og kontrollere med den anden) for at finde y",
    "har de to linjer samme hældning men forskellig begyndelsesværdi, findes der INGEN løsning (parallelle linjer); er begge forskrifter helt ens, har de ALLE punkter til fælles",
  ],
  formulasTaught: ["f(x) = g(x)"],
  notationTaught: [],
  calculationMethodsTaught: [
    "sætte de to forskrifter lig med hinanden og løse den resulterende lineære ligning for x, derefter indsætte x i én forskrift og kontrollere med den anden for at finde y",
  ],
  workedExamples: [
    "f(x)=4x+1, g(x)=-2x+13: 4x+1=-2x+13 ⟹ 6x=12 ⟹ x=2; y=f(2)=9=g(2) ✓; skæringspunkt (2,9)",
    "f(x)=3x+1, g(x)=3x+5: samme hældning, forskellig b ⟹ ingen løsning, linjerne er parallelle",
    "y=x+2, y=5-x: 2x=3 ⟹ x=1,5; y=1,5+2=3,5; skæringspunkt (1,5; 3,5)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-05-11 (grafisk løsning af ligninger)", "HF-MAT-C-10-01 (hvad er en lineær funktion)"],
  excludedConcepts: ["nulpunkt for en enkelt funktion (skæring med x-aksen, ikke med en anden funktion) — HF-MAT-C-10-13"],
  expectedAbilities: ["bestemme det fulde skæringspunkt (x,y) mellem to givne lineære funktioner, ved at sætte forskrifterne lig med hinanden"],
  compatibleFamilyIds: ["linear-function.intersection-point.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_16);

export default context_hf_mat_c_10_16;
