import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-10-14 ("Parallelle linjer", chapter
 * "Lineære funktioner") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode).
 * reviewStatus "ai_extracted": no independent human educator review has
 * happened yet — do not change this to "human_reviewed" without that
 * review actually occurring. compatibleFamilyIds names a family that is
 * not yet built — its final arithmetic step (given a, find b from a
 * point) is the same as linear-function.intercept-from-point.v1, but the
 * prompt must foreground "parallel ⟹ same a" as the concept being
 * tested, which that family's existing wording does not do.
 */
const context_hf_mat_c_10_14: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-10-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal forstå, at to lineære funktioner med samme hældningskoefficient og forskellige begyndelsesværdier har parallelle grafer. Eleven skal kunne bestemme forskriften for en funktion, hvis graf er parallel med en kendt linje og går gennem et bestemt punkt.",
  definitions: ["to lineære grafer er parallelle, hvis de har samme hældningskoefficient a og forskellig begyndelsesværdi b"],
  conceptsIntroduced: [
    "parallelle linjer mødes aldrig, uanset hvor langt de forlænges — den lodrette forskel mellem dem er konstant for alle x",
    "for at finde en linje parallel med en kendt linje, der går gennem et givet punkt: overfør den kendte hældning a, og brug punktet til at finde den nye b",
    "har to funktioner samme a OG samme b, er forskrifterne identiske, og graferne ligger oven på hinanden — de er ikke to adskilte parallelle linjer",
  ],
  formulasTaught: ["f(x) = ax+b", "b = y1 - a·x1"],
  notationTaught: ["parallelle linjer"],
  calculationMethodsTaught: [
    "overføre hældningskoefficienten a fra den kendte linje til den nye (ufuldstændige) forskrift, og bruge det givne punkt til at beregne den nye begyndelsesværdi b",
  ],
  workedExamples: [
    "kendt linje f(x)=2x+1; ny linje parallel med f, gennem (3,10): a=2 (overført), 10=2·3+b=6+b ⟹ b=4; ny forskrift h(x)=2x+4",
    "kendt linje y=-x+6; ny linje parallel, gennem (2,3): a=-1, 3=-1·2+b=-2+b ⟹ b=5",
  ],
  prerequisiteConcepts: ["HF-MAT-C-10-02 (hældningskoefficienten a)", "HF-MAT-C-10-08 (beregning af begyndelsesværdien)"],
  excludedConcepts: ["skæringspunkt mellem to IKKE-parallelle linjer — HF-MAT-C-10-16"],
  expectedAbilities: ["bestemme forskriften for en lineær funktion, hvis graf er parallel med en given linje og går gennem et givet punkt"],
  compatibleFamilyIds: ["linear-function.parallel-line.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_10_14);

export default context_hf_mat_c_10_14;
