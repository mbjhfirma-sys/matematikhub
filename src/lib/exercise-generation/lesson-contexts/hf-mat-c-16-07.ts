import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-16-07 ("Praktiske anvendelser af
 * Pythagoras", chapter "Retvinklede trekanter og Pythagoras") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no
 * independent human educator review has happened yet. A DEDICATED new
 * family (`right-triangle.practical-application.v1`), not a reuse of
 * HF-MAT-C-16-04/16-05's own abstract a/b/c families — the manuscript's
 * own point here is specifically TRANSLATING a real scenario (ladder,
 * plate) into a triangle, the same "real-world framing earns its own
 * family" precedent chapter 15's `similar-triangles.shadow-height.v1`
 * already established, not a generic recomputation under a different
 * name.
 */
const context_hf_mat_c_16_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-16-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne opstille en geometrisk model af en praktisk situation og anvende Pythagoras til at beregne ukendte afstande. Eleven skal eksempelvis kunne arbejde med stiger, diagonaler, bygninger og transport af lange genstande.",
  definitions: [],
  conceptsIntroduced: [
    "en stige mod en lodret væg, med gulvet vandret, danner en retvinklet trekant: stigen er hypotenusen, afstanden langs gulvet og højden op ad væggen er kateterne",
    "en rektangulær plades diagonal er hypotenusen i en retvinklet trekant med pladens to sider som kateter",
    "en matematisk beregnet diagonal/stigelængde siger noget om den IDEALISEREDE geometriske model — en virkelig genstand med bredde, eller sikkerhedskrav til en rigtig stige, kan kræve mere end den rene trekantsberegning viser",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
    "beregne en ukendt højde (katete), når stigens længde (hypotenuse) og afstanden fra væggen (den anden katete) er kendt",
    "beregne en diagonal (hypotenuse), når en rektangulær genstands to sider (kateter) er kendt",
  ],
  workedExamples: [
    "stige 5 m, afstand fra væggen 3 m: højden h=√(5²−3²)=√(25−9)=√16=4 m",
    "plade 80×150 cm: diagonal=√(80²+150²)=√(6.400+22.500)=√28.900=170 cm",
    "væg 6 m, gulvafstand 8 m: nødvendig stigelængde=√(6²+8²)=√(36+64)=√100=10 m",
  ],
  prerequisiteConcepts: ["HF-MAT-C-16-04 (c=√(a²+b²))", "HF-MAT-C-16-05 (a=√(c²−b²))"],
  excludedConcepts: [],
  expectedAbilities: ["opstille en praktisk situation (stige, plade) som en retvinklet trekant og beregne den ukendte længde med Pythagoras", "forklare, at modellen er idealiseret og ikke selv tager højde for fx genstandens bredde eller sikkerhedskrav"],
  compatibleFamilyIds: ["right-triangle.practical-application.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_16_07);

export default context_hf_mat_c_16_07;
