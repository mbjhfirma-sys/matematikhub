import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-20-02 ("Intervaller og
 * intervalbredde").
 */
const hfMatC2002Context: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-20-02",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne læse og anvende intervalnotation (venstrelukket, højreåbent interval), placere en given observation i det rigtige interval, og beregne intervalbredden.",
  definitions: [
    "et venstrelukket, højreåbent interval [a;b[ indeholder alle tal x, hvor a≤x<b — den nedre grænse a er med, den øvre grænse b er ikke med",
    "intervalbredden er afstanden mellem intervallets øvre og nedre grænse: bredde = b−a",
  ],
  conceptsIntroduced: [
    "hver observation skal placeres i NETOP ét interval, aldrig i flere",
    "en observation præcis på en intervalgrænse (fx 20 i [10;20[ eller [20;30[) hører til det interval, hvor grænsen ER med — her [20;30[, fordi 20 er dens NEDRE grænse",
    "nogle opgaver bruger den modsatte konvention (højrelukket, venstreåbent) — man skal altid læse, hvilken notation der faktisk er brugt",
    "intervalbredden fortæller, hvor langt intervallet strækker sig — IKKE hvor mange observationer der ligger i det (det er intervalhyppigheden, en senere lektion)",
  ],
  formulasTaught: ["intervalbredde = øvre grænse − nedre grænse"],
  notationTaught: ["[a;b[ for et venstrelukket, højreåbent interval"],
  calculationMethodsTaught: ["afgør, hvilket interval en given værdi hører til, ved at tjekke mod intervallernes grænser", "beregn intervalbredden som øvre minus nedre grænse"],
  workedExamples: [
    "intervallerne [0;10[, [10;20[, [20;30[ — tallet 7 hører til [0;10[, tallet 10 hører til [10;20[ (ikke [0;10[), tallet 19,5 hører til [10;20[, tallet 20 hører til [20;30[",
    "interval fra 10 til 25 har bredden 25−10=15",
  ],
  prerequisiteConcepts: ["HF-MAT-C-20-01 (grupperede observationer)"],
  excludedConcepts: [],
  expectedAbilities: ["afgøre, hvilket interval en given værdi hører til, og beregne intervalbredden"],
  compatibleFamilyIds: ["grouped-stats.interval-basics.v1"],
};

lessonContextSchema.parse(hfMatC2002Context);

export default hfMatC2002Context;
