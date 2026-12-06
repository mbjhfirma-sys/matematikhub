import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-14-03 ("Trekantens opbygning og
 * notation", chapter "Grundlæggende geometri") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet. `triangle-basics.opposite-side-or-
 * angle.v1` directly tests the manuscript's own core rule ("det
 * tilsvarende lille bogstav navngiver siden over for vinklen") in its
 * more genuinely testable direction — given two endpoint letters, name
 * the opposite vertex — rather than the near-trivial "just lowercase the
 * letter" direction.
 */
const context_hf_mat_c_14_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-14-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne identificere en trekants hjørner, vinkler og sider. Eleven skal forstå, at siden a ligger over for vinkel A, siden b over for vinkel B og siden c over for vinkel C. Eleven skal kunne tegne en skitse ud fra givne oplysninger.",
  definitions: [
    "en trekant har tre hjørner, tre sider og tre indvendige vinkler (åbningerne mellem siderne, inde i trekanten)",
    "store bogstaver (A, B, C) navngiver hjørner og de vinkler, der ligger ved dem",
    "det tilsvarende lille bogstav (a, b, c) navngiver siden, der ligger over for det hjørne/den vinkel — dvs. den ENESTE side, der ikke rører det hjørne",
  ],
  conceptsIntroduced: [
    "side a = linjestykket BC (rører ikke A), side b = AC (rører ikke B), side c = AB (rører ikke C)",
    "notationen afhænger ikke af, hvordan trekanten er drejet eller placeret på tegningen — kun af, hvilket hjørne siden ligger over for",
    "en skitse ud fra opgivne mål/vinkler må være omtrentlig i udseende, men bogstaverne og de opgivne tal skal sidde korrekt",
  ],
  formulasTaught: [],
  notationTaught: ["store bogstaver for hjørner/vinkler, tilsvarende små bogstaver for modstående sider", "en side kan også navngives ved sine to endepunkter, f.eks. er side a = BC"],
  calculationMethodsTaught: ["finde den side eller vinkel, der ligger over for et givet hjørne, ved at se på, hvilket hjørne siden IKKE rører"],
  workedExamples: [
    "trekant ABC: side a ligger over for hjørne A (så a = BC), side b over for B (b = AC), side c over for C (c = AB)",
    "skitse fra c=8 cm, b=5 cm, vinkel A=60°: tegn AB=8 (det er c), læg en vinkel på 60° ved A, afsæt AC=5 (det er b) langs det nye ben, forbind B og C (det giver a, som ikke er beregnet endnu)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-14-01 (punkt, linjestykke, notation)"],
  excludedConcepts: ["klassificering af trekanttyper — HF-MAT-C-14-04", "beregning af vinkler/sider — HF-MAT-C-14-05 og frem"],
  expectedAbilities: ["angive, hvilket hjørne/vinkel en given side (ved sine to endepunkter) ligger over for, i en trekant ABC"],
  compatibleFamilyIds: ["triangle-basics.opposite-side-or-angle.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_14_03);

export default context_hf_mat_c_14_03;
