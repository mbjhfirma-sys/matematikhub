import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-16-04 ("Beregning af hypotenusen",
 * chapter "Retvinklede trekanter og Pythagoras") — extracted from its
 * real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet.
 */
const context_hf_mat_c_16_04: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-16-04",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne beregne hypotenusens længde, når begge kateter er kendt. Eleven skal kunne anvende formlen c=√(a²+b²) og forstå, hvorfor kvadratroden er nødvendig.",
  definitions: ["c = √(a²+b²) — hypotenusen, når begge kateter a og b er kendt"],
  conceptsIntroduced: [
    "a²+b²=c² giver kun c² (et kvadrattal/areal), ikke selve længden c — man skal tage kvadratroden for at få længden selv",
    "ligningen c²=169 har algebraisk to løsninger (13 og −13), men c er en sidelængde og skal derfor være positiv — kun den positive rod bruges",
    "HELE summen a²+b² skal stå under rodtegnet FØR man tager kvadratroden — man må IKKE tage kvadratroden af a² og b² hver for sig og derefter lægge dem sammen",
    "svaret bliver ikke altid et helt tal — resultatet kan være irrationalt og skal da afrundes (markeret med ≈)",
  ],
  formulasTaught: ["c = √(a²+b²)"],
  notationTaught: ["≈ for et afrundet (tilnærmet) svar"],
  calculationMethodsTaught: ["beregne hypotenusen c, når begge kateter a og b er kendt: kvadrer begge, læg sammen, tag kvadratroden af summen"],
  workedExamples: [
    "a=5,b=12: c=√(25+144)=√169=13",
    "a=4,b=4: c=√(16+16)=√32≈5,66 (irrationalt, afrundet svar)",
    "kontrol: hypotenusen skal være længere end hver katete og kortere end deres sum (5,66 ligger mellem 4 og 8)",
  ],
  prerequisiteConcepts: ["HF-MAT-C-16-02 (a²+b²=c²)", "HF-MAT-C-03 (kvadratrod)"],
  excludedConcepts: ["beregning af en ukendt katete — HF-MAT-C-16-05"],
  expectedAbilities: ["beregne hypotenusens længde fra de to kendte kateter, inklusive når svaret skal afrundes"],
  compatibleFamilyIds: ["right-triangle.compute-hypotenuse.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_16_04);

export default context_hf_mat_c_16_04;
