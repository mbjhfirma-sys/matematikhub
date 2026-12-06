import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-18-03 ("Tre kendte sider – SSS").
 */
const hfMatC1803Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-18-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne konstruere en trekant ud fra tre kendte sidelængder (SSS) ved hjælp af to hjælpecirkler, og kunne afgøre ud fra trekantsuligheden, om tre givne sidelængder overhovedet kan danne en trekant.",
  definitions: [
    "trekantstilfældet SSS: alle tre sidelængder i trekanten er kendt",
    "trekantsuligheden: summen af de to korteste sidelængder skal være større end den længste sidelængde, for at tre længder kan danne en trekant",
  ],
  conceptsIntroduced: [
    "konstruér først én side (grundlinjen) med fast længde",
    "det tredje hjørne findes som skæringspunktet mellem to cirkler — én med centrum i hver ende af grundlinjen, med radius lig med de to andre kendte sidelængder",
    "hvis summen af de to korteste sidelængder er MINDRE end den længste, når de to hjælpecirkler ikke hinanden, og der findes ingen sådan trekant",
    "hvis summen PRÆCIS er lig med den længste side, ligger de tre punkter på en ret linje — det er ikke en egentlig trekant (et degenereret tilfælde)",
    "SSS giver altid en entydig trekant (op til spejling) — modsat SSV (HF-MAT-C-18-07), som kan give nul, én eller to trekanter",
  ],
  formulasTaught: [],
  notationTaught: [],
  calculationMethodsTaught: ["afgør ved trekantsuligheden, om tre sidelængder kan danne en trekant"],
  workedExamples: [
    "AB=6, AC=5, BC=4 — alle tre kendte; konstruér AB, derefter cirkler med radius 5 om A og radius 4 om B, deres skæringspunkt er C",
    "sider på 2, 3 og 6 — 2+3=5 er mindre end 6, så der findes ingen sådan trekant",
    "sider på 3, 4 og 5 — giver faktisk en trekant med en ret vinkel over for siden 5",
  ],
  prerequisiteConcepts: ["HF-MAT-C-18-02 (dynamiske geometriske konstruktioner)"],
  excludedConcepts: ["beregning af vinklerne i den konstruerede trekant via cosinusrelationen — det er A-niveau stof, ikke en del af denne lektion"],
  expectedAbilities: ["afgøre, om tre givne sidelængder kan danne en trekant, ved at sammenligne summen af de to korteste med den længste"],
  compatibleFamilyIds: ["triangle-construction.sss-feasibility.v1"],
};

lessonContextSchema.parse(hfMatC1803Context);

export default hfMatC1803Context;
