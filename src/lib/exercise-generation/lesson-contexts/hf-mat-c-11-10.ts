import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-10 ("Beregning af
 * begyndelsesværdien", chapter "Eksponentielle funktioner") — extracted
 * from its real manuscript (tools/data/hf-matematik-c-287.json, videoId
 * === catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring.
 * compatibleFamilyIds names a family that is not yet built — the formula
 * b=y1/a^x1 is mathematically IDENTICAL to
 * `interest-formula.find-starting-capital.v1`'s own K0=K/(1+r)^n (since
 * b=K0, a=1+r), but that family's prompt is hardwired to a banking/rente
 * framing; this lesson's own manuscript states a directly as a bare
 * factor (no "rente i procent" framing at all) and uses a generic
 * point-based scenario. New family, same proven division-based method.
 */
const context_hf_mat_c_11_10: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-10",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne bestemme b, når fremskrivningsfaktoren og ét punkt på grafen er kendt. Eleven skal kunne anvende formlen b=y1/a^x1 og forstå, hvorfor man dividerer med fremskrivningsfaktoren opløftet i den kendte x-værdi.",
  definitions: ["begyndelsesværdien b kan findes ud fra et kendt punkt (x1,y1) og den kendte fremskrivningsfaktor a ved b = y1/a^x1"],
  conceptsIntroduced: [
    "fra f(x1)=b·a^x1=y1 isoleres b ved at dividere begge sider med a^x1",
    "man kan også tænke sig tilbage gennem en tabel: fra det kendte punkt divideres med a ét skridt ad gangen, tilbage til x=0",
    "metoden virker også for en aftagende model (0<a<1) — her bliver værdien STØRRE, når man går tilbage mod x=0",
  ],
  formulasTaught: ["f(x) = b·a^x", "b = y1/a^x1"],
  notationTaught: ["x1, y1 (et kendt punkts koordinater)"],
  calculationMethodsTaught: ["beregne a opløftet i den kendte x-værdi, og dividere den kendte y-værdi med dette for at finde b"],
  workedExamples: [
    "punktet (3,864) med a=1,2: a^3=1,728, b=864/1,728=500; forskrift f(x)=500·1,2^x",
    "kontrol: f(0)=500·1=500, f(3)=500·1,728=864 — stemmer",
    "tilbage gennem en tabel: 864→720→600→500 (dividere med 1,2 tre gange)",
    "en aftagende model: a=0,5, f(2)=25, giver b=25/0,5²=25/0,25=100",
  ],
  prerequisiteConcepts: ["begyndelsesværdien b (HF-MAT-C-11-03)", "fremskrivningsfaktoren a (HF-MAT-C-11-02)"],
  excludedConcepts: ["beregning af selve a ud fra to punkter — HF-MAT-C-11-09", "bestemmelse af hele forskriften ud fra to punkter — HF-MAT-C-11-11"],
  expectedAbilities: ["bestemme begyndelsesværdien b, når fremskrivningsfaktoren a og ét punkt (x1,y1) på funktionens graf er kendt"],
  compatibleFamilyIds: ["exponential-function.initial-value-from-point.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_10);

export default context_hf_mat_c_11_10;
