import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-07 ("Eksponentielle
 * værditabeller", chapter "Eksponentielle funktioner") — extracted from
 * its real manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — the
 * exponential analogue of `function-table.complete.v1` (HF-MAT-C-09-06),
 * but filled by MULTIPLYING/DIVIDING by a instead of adding/subtracting,
 * and testing recognition via constant RATIOS instead of constant
 * differences — different enough a computation to need its own family.
 */
const context_hf_mat_c_11_07: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-07",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne udfylde en værditabel ved at multiplicere eller dividere med fremskrivningsfaktoren. Eleven skal kunne genkende eksponentiel udvikling ved at undersøge forholdet mellem funktionsværdier for lige store x-intervaller.",
  definitions: ["i en eksponentiel værditabel med lige store x-spring er FORHOLDET (ikke forskellen) mellem efterfølgende positive funktionsværdier konstant, og lig med fremskrivningsfaktoren a"],
  conceptsIntroduced: [
    "når x stiger med én, ganges den foregående funktionsværdi med a; når x falder med én, divideres med a",
    "man kan genkende en eksponentiel udvikling fra en tabel ved at dividere efterfølgende funktionsværdier med hinanden og se, at forholdet er konstant",
    "trækker man i stedet funktionsværdierne fra hinanden (som man gør for en lineær tabel), er forskellene IKKE konstante — det er netop forskellen mellem en lineær og en eksponentiel tabel",
    "er afstanden mellem x-værdierne større end 1 (fx 2), skal man gange med a opløftet i selve afstanden (fx a² for et spring på 2), ikke bare med a",
  ],
  formulasTaught: ["f(x+1) = f(x)·a", "f(x-1) = f(x)/a"],
  notationTaught: [],
  calculationMethodsTaught: [
    "udfylde en værditabel ved at gange med a for hvert skridt til højre og dividere med a for hvert skridt til venstre, i stedet for at genberegne hele potensen fra forskriften hver gang",
    "genkende en eksponentiel udvikling i en tabel ved at bekræfte, at forholdet mellem efterfølgende funktionsværdier er konstant",
  ],
  workedExamples: [
    "f(x)=80·1,5^x: tabel for x=-1,0,1,2,3 giver f(x)≈53,33, 80, 120, 180, 270 — hver værdi er den foregående gange 1,5",
    "forholdene 120/80, 180/120 og 270/180 giver alle 1,5 — det bekræfter den eksponentielle udvikling",
    "trækker man værdierne fra hinanden i stedet (40, 60, 90), er forskellene IKKE konstante — i modsætning til en lineær tabel",
  ],
  prerequisiteConcepts: ["beregning af funktionsværdier (HF-MAT-C-11-06)"],
  excludedConcepts: ["at tegne selve grafen fra tabellen — HF-MAT-C-11-08"],
  expectedAbilities: [
    "udfylde en eksponentiel værditabel ved at gange/dividere med fremskrivningsfaktoren, i stedet for at genberegne hver celle fra forskriften",
    "genkende eksponentiel udvikling i en tabel ved at undersøge, om forholdet mellem efterfølgende funktionsværdier er konstant",
  ],
  compatibleFamilyIds: ["exponential-function.table-complete.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_07);

export default context_hf_mat_c_11_07;
