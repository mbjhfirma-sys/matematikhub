import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-08-02 ("Rentes rente",
 * chapter "Rentesregning") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_08_02: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-08-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå, at renter ved gentagne rentetilskrivninger beregnes af den aktuelle kapital, inklusive tidligere tilskrevne renter. Eleven skal kunne følge udviklingen år for år i en tabel og forstå, hvorfor kapitalen udvikler sig eksponentielt ved en fast positiv rente.",
  definitions: [
      "Rentes rente: det fænomen, at renten i en given termin beregnes af kapitalen inklusive tidligere tilskrevne renter, ikke kun af den oprindelige startkapital.",
    ],
  conceptsIntroduced: [
      "Rentes rente-effekten: hver termins rentebeløb (i kroner) er forskelligt, selv ved en fast rentesats, fordi grundlaget vokser",
      "Kontrast mellem at lade renten blive stående (eksponentiel vækst) og at hæve renten hver termin (lineær vækst, uden rentes rente-effekt)",
      "Opbygning af en år-for-år tabel som grundlag for forståelse, forud for den generelle formel",
    ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: [
      "Sekventiel år-for-år beregning: find hvert års rentebeløb og nye kapital ud fra foregående års kapital og den faste rentesats",
      "Sammenligning af samlet kapital, når renten bliver stående, versus når rentebeløbet hæves hvert år",
    ],
  workedExamples: [
      "1000 kr @10 %/år over 3 år, år for år: 1000 -> 1100 -> 1210 -> 1331 kr, med rentebeløb 100, 110, 121 kr (forskellige selv ved konstant rente)",
      "200 kr @10 %/år over 3 år: lade renten stå (200 -> 220 -> 242 -> 266,20 kr) versus hæve renten hvert år (200 + 3·20 = 260 kr), hvor forskellen på 6,20 kr er selve rentes-rente-effekten",
    ],
  prerequisiteConcepts: [
      "Begreberne startkapital, rente, rentetilskrivning, termin, slutkapital (HF-MAT-C-08-01)",
    ],
  excludedConcepts: [
      "Den generelle lukkede formel K=K_0(1+r)^n for et vilkårligt antal terminer (hører til HF-MAT-C-08-03)",
      "Den formelle udledning af formlen via gentagen multiplikation (hører til HF-MAT-C-08-04)",
    ],
  expectedAbilities: [
      "Kan opstille en år-for-år tabel over kapitalens udvikling ved en fast rentesats",
      "Kan beregne et specifikt års rentebeløb (i kroner) ud fra det foregående års kapital",
      "Kan forklare hvorfor rentebeløbene (i kroner) ikke er konstante selv ved en fast rentesats, og hvad rentes rente-effekten betyder i kroner",
    ],
  compatibleFamilyIds: [
      "interest-compound.year-by-year.v1",
    ],
};

lessonContextSchema.parse(context_hf_mat_c_08_02);

export default context_hf_mat_c_08_02;
