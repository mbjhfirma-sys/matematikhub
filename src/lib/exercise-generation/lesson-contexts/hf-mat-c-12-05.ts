import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-12-05 ("Eksponentialligninger med
 * begyndelsesværdi", chapter "Logaritmer") — extracted from its real
 * manuscript (tools/data/hf-matematik-c-287.json, videoId ===
 * catalogueCode). reviewStatus "ai_extracted": no independent human
 * educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. The direct
 * generalization of HF-MAT-C-12-04's own a^x=c (here b=1) — covered by
 * the SAME family (`logarithm.solve-exponential-equation.v1`) as a
 * second template requiring the extra "isolate the power by dividing by
 * b first" step 12-04 never needs.
 */
const context_hf_mat_c_12_05: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-12-05",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective: "Eleven skal kunne løse ligninger af typen b·a^x=c ved først at isolere potensen og derefter anvende logaritmer. Eleven skal kunne anvende metoden til at bestemme tidspunkter i eksponentielle vækstmodeller.",
  definitions: ["b·a^x=c (b,a,c>0, a≠1) løses ved først at dividere begge sider med b, og derefter løse den resterende a^x=c/b med logaritmer: x=log(c/b)/log(a)"],
  conceptsIntroduced: [
    "potensen a^x skal stå ALENE, før man kan tage logaritmen og bruge potensreglen — man kan IKKE tage logaritmen til b·a^x=c direkte og forvente, at b og a^x hver for sig 'falder ud' korrekt uden først at dividere b væk",
    "en simpel 'procent divideret med antal år'-tankegang (fx 25 % samlet stigning divideret med 5 % pr. år) er IKKE den korrekte metode til at finde tiden, fordi den årlige vækst beregnes af det AKTUELLE (stigende) beløb, ikke af begyndelsesværdien",
    "det kontinuerte matematiske svar (fx 4,57 år) skal ofte fortolkes i den konkrete sammenhæng — rentetilskrivning sker typisk kun ved hele terminer, så det relevante svar i praksis kan være det FØRSTE hele antal terminer, der opfylder betingelsen, ikke bare en afrunding af det kontinuerte svar",
  ],
  formulasTaught: ["b·a^x = c ⇔ x = log(c/b)/log(a) (a,b,c > 0, a ≠ 1)"],
  notationTaught: [],
  calculationMethodsTaught: ["dividere begge sider af b·a^x=c med b for at isolere potensen a^x=c/b, og derefter løse som i HF-MAT-C-12-04 (x=log(c/b)/log(a))"],
  workedExamples: [
    "8.000 kr. vokser 5 %/år; hvornår når den 10.000 kr.? 8000·1,05^x=10000 ⟺ 1,05^x=1,25 ⟺ x=log(1,25)/log(1,05)≈4,57 år",
    "ved årlig rentetilskrivning (ikke kontinuert): efter 4 terminer ≈9.724,05 kr. (ikke nok), efter 5 terminer ≈10.210,25 kr. (nok) — det relevante praktiske svar er derfor 5 hele terminer, ikke en afrunding af 4,57",
  ],
  prerequisiteConcepts: ["løsning af a^x=c (HF-MAT-C-12-04)", "eksponentielle modeller med begyndelsesværdi og fremskrivningsfaktor (kapitel 11)"],
  excludedConcepts: [],
  expectedAbilities: ["isolere potensen i b·a^x=c ved division med b, og derefter løse for x med logaritmer", "fortolke et kontinuert x-svar i en konkret sammenhæng, herunder hvornår det hele-antal-terminer-svar afviger fra det kontinuerte svar"],
  compatibleFamilyIds: ["logarithm.solve-exponential-equation.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_12_05);

export default context_hf_mat_c_12_05;
