import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-17-18 ("Aflæsning af
 * trigonometriske tabelværdier") — `triangle-trig.table-value.v1`.
 * Distinct from HF-MAT-C-17-11/17-12/13/14 (which cover ANY angle via a
 * calculator): this lesson restricts the angle to the small set of
 * "textbook table" angles (30°/45°/60°) and frames the known ratio as a
 * LOOKED-UP value, not a calculator result — the manuscript's own point
 * ("Vi skal bruge tabellen til at regne uden et digitalt værktøj").
 * Combines "choose the function" (HF-MAT-C-17-11) and "apply it"
 * (HF-MAT-C-17-12/13/14) into one family, since that combination, under
 * a restricted table, is exactly this lesson's own single skill.
 */
const hfMatC1718Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-17-18",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne anvende oplyste værdier for sinus, cosinus og tangens til at beregne ukendte sidelængder uden digitale hjælpemidler. Eleven skal kunne vælge den korrekte værdi fra en tabel eller enhedscirkel og indsætte den i den relevante formel.",
  definitions: [],
  conceptsIntroduced: [
    "en lille tabel over almindelige vinkler (30°, 45°, 60°) og deres sinus/cosinus/tangens-værdier kan bruges direkte, uden lommeregner",
    "man skal vælge den kolonne (funktion), der passer til de sider, opgaven handler om — bruger man en forkert kolonne, får man en side, man ikke bad om (korrekt udregnet, men det forkerte spørgsmål besvaret)",
    "en aflæst/tabel-værdi er allerede en tilnærmelse — svar bør afrundes med samme fornuftige præcision, ikke angives med flere decimaler end aflæsningen selv retfærdiggør",
  ],
  formulasTaught: ["sin(30°)=0,5, cos(30°)≈0,866, tan(30°)≈0,577", "sin(45°)≈0,707, cos(45°)≈0,707, tan(45°)=1", "sin(60°)≈0,866, cos(60°)=0,5, tan(60°)≈1,732"],
  notationTaught: [],
  calculationMethodsTaught: ["vælge den rigtige trigonometriske funktion ud fra siderne, slå dens tabelværdi op for en given vinkel, og bruge den til at beregne en ukendt sidelængde"],
  workedExamples: ["A=30°, hypotenuse=16 cm, søger modstående → sin(30°)=0,5 → a=8 cm", "cos(vinkel)=0,6 (aflæst), hypotenuse=20 cm → hosliggende≈12 cm", "A=45°, modstående=7 m, søger hosliggende → tan(45°)=1 → b=7 m"],
  prerequisiteConcepts: ["HF-MAT-C-17-11 (valg af funktion)", "HF-MAT-C-17-12/13/14 (beregning af sidelængder)"],
  excludedConcepts: [],
  expectedAbilities: ["vælge den rigtige trigonometriske funktion og dens tabelværdi for en standardvinkel (30°/45°/60°), og bruge den til at beregne en ukendt sidelængde uden lommeregner"],
  compatibleFamilyIds: ["triangle-trig.table-value.v1"],
};

lessonContextSchema.parse(hfMatC1718Context);

export default hfMatC1718Context;
