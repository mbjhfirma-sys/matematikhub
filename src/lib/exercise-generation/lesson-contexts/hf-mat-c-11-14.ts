import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for HF-MAT-C-11-14 ("Grafisk bestemmelse af
 * fordoblingskonstanten", chapter "Eksponentielle funktioner") —
 * extracted from its real manuscript (tools/data/hf-matematik-c-287.json,
 * videoId === catalogueCode). reviewStatus "ai_extracted": no independent
 * human educator review has happened yet — do not change this to
 * "human_reviewed" without that review actually occurring. The
 * manuscript's own method is reading two x-values off a graph where one
 * y-value is exactly double the other; no dedicated graph-reading widget
 * exists for "find where a value doubles" specifically (unlike
 * `function-graph.read-value.v1`'s simpler "read f(x) at a given x"), so
 * — matching `function-intersection.find-point.v1`'s own established
 * device of STATING an already-read value in the prompt text rather than
 * requiring a bespoke new graph interaction — this family states two
 * read-off (x,y) pairs directly and asks for the x-difference (T2),
 * reusing the plain `DecimalField`/text-input widget, not a new one.
 * compatibleFamilyIds names a family that is not yet built.
 */
const context_hf_mat_c_11_14: ExerciseLessonContext = {
  catalogueCode: "HF-MAT-C-11-14",
  sourceStatus: "manuscript_aligned",
  reviewStatus: "ai_extracted",
  learningObjective:
    "Eleven skal kunne aflæse en fordoblingskonstant ved at vælge en funktionsværdi, finde den dobbelte funktionsværdi og beregne forskellen mellem de tilhørende x-koordinater.",
  definitions: ["T2 = x2 - x1, når funktionsværdien ved x2 er netop dobbelt så stor som funktionsværdien ved x1"],
  conceptsIntroduced: [
    "man skal først sikre sig, at den anden funktionsværdi reelt ER dobbelt så stor som den første — det er FORHOLDET mellem y-værdierne, der bestemmer, hvilke to punkter man bruger, ikke en vilkårlig fast afstand på x-aksen",
    "en typisk fejl er at trække de to Y-værdierne fra hinanden i stedet for x-værdierne — det giver en ændring i mængde, ikke en tid/afstand",
    "man skal tjekke aksernes inddeling, før man aflæser — og vælge niveauer, der begge er synlige inden for det viste udsnit af grafen",
  ],
  formulasTaught: ["T2 = x2 - x1 (når y2 = 2·y1)"],
  notationTaught: ["T₂"],
  calculationMethodsTaught: ["aflæse x-koordinaten ved en valgt funktionsværdi, aflæse x-koordinaten ved den dobbelte funktionsværdi, og beregne forskellen mellem de to x-koordinater"],
  workedExamples: [
    "100 g aflæst ved x=3; 200 g (dobbelt) aflæst ved x=6: T2=6-3=3 timer",
    "kontrol et andet sted på samme graf: 200 g ved x=6, 400 g ved x=9: T2=9-6=3 timer — samme konstant igen",
    "en forkert metode: 200-100=100 (en ændring i gram, ikke en tid)",
  ],
  prerequisiteConcepts: ["hvad en fordoblingskonstant er (HF-MAT-C-11-13)"],
  excludedConcepts: ["beregning af T2 via logaritmeformlen uden en graf — HF-MAT-C-11-15"],
  expectedAbilities: ["bestemme fordoblingskonstanten ved at finde x-koordinaterne for en funktionsværdi og dens dobbelte, og beregne forskellen mellem dem"],
  compatibleFamilyIds: ["exponential-function.doubling-constant.v1"],
};

lessonContextSchema.parse(context_hf_mat_c_11_14);

export default context_hf_mat_c_11_14;
