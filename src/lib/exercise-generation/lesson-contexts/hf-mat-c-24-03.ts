import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-24-03 ("Annuitetsopsparing",
 * chapter "Supplerende stof") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const context_hf_mat_c_24_03: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-24-03",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal forstå forskellen mellem et enkelt indskud og gentagne faste indbetalinger på en opsparing. Eleven skal kunne følge udviklingen i en annuitetsopsparing og forstå, hvordan renter påvirker de enkelte indbetalingers værdi.",
  definitions: [
    "annuitetsopsparing: en opsparing med gentagne, lige store indbetalinger, hvor hver indbetaling får rente i et forskelligt antal perioder",
  ],
  conceptsIntroduced: [
    "hver indbetaling fremskrives individuelt til samme tidspunkt (slutningen af opsparingen) og lægges derefter sammen",
    "en indbetaling, der sker ved slutningen af den SIDSTE termin, har endnu ikke fået rente",
    "slutværdien af en annuitetsopsparing: y·((1+r)^n−1)/r, for indbetalinger sidst i hver termin",
    "hvis renten er nul, bliver slutbeløbet blot antal indbetalinger gange indbetalingen",
  ],
  formulasTaught: ["slutværdi = y · ((1+r)^n − 1) / r"],
  notationTaught: ["y (ydelse/indbetaling)", "r (renten pr. termin)", "n (antal indbetalinger)"],
  calculationMethodsTaught: ["fremskrive en enkelt indbetaling til et givet tidspunkt via kapitalfremskrivningsformlen", "summere alle indbetalingers fremskrevne værdi", "bruge annuitetsformlen direkte som genvej til samme resultat"],
  workedExamples: [
    "1.000 kr. indbetalt ved slutningen af hvert af 3 år, 5 % rente pr. år, ingen startkapital. Indbetaling 1 vokser 2 år til 1.102,50. Indbetaling 2 vokser 1 år til 1.050. Indbetaling 3 vokser 0 år, forbliver 1.000. Sum = 3.152,50 kr., som matcher annuitetsformlen 1.000·(1,05³−1)/0,05=3.152,50.",
  ],
  prerequisiteConcepts: ["HF-MAT-C-08 (rentesregning, kapitalfremskrivningsformlen)", "HF-MAT-C-11 (eksponentielle funktioner)"],
  excludedConcepts: ["indbetaling ved begyndelsen af hver termin (en ekstra rente-periode)", "startkapital udover indbetalingerne"],
  expectedAbilities: ["beregne annuitetsopsparingens samlede slutværdi", "beregne, hvor meget en bestemt enkelt indbetaling alene er vokset til"],
  compatibleFamilyIds: ["annuity.savings-future-value.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_24_03);

export default context_hf_mat_c_24_03;
