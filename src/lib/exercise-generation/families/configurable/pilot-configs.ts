import { createLinearRelationFamily, type LinearRelationTemplateConfig } from "./linear-relation-template";

/** Danish decimal notation never uses a raw JS dot, and a fixed decimal
 * count (e.g. "tre decimaler") needs trailing zeros `formatNumberDa`
 * alone would drop (`String(1.4)` is "1.4", not "1.40"). Caught for real
 * by this project's own registry-wide `verifyFamilyMathematics` QA check,
 * which every registered family — these included — runs through
 * automatically. Matches the fixed-width `formatDecimal2`/
 * `formatSignedDecimal` helpers `exponential-function-growth-factor.ts`
 * already uses for the same reason. */
function da(value: number, decimalPlaces: number): string {
  return value.toFixed(decimalPlaces).replace(".", ",").replace("-", "−");
}

/**
 * Data-driven exercise authoring pilot §3 — five ORIGINAL question
 * configurations proving `createLinearRelationFamily` (§2) actually
 * generalizes, with zero new generation/validation/grading logic per
 * config: every file here is plain data (ranges, notation choices,
 * wording strings) plus the one existing factory call. Three reuse the
 * growth-factor relationship (a = 1 + r) the directive names explicitly;
 * two deliberately exercise the SAME engine for a contrasting existing
 * capability — linear function evaluation (y = m·x + b), the shape
 * `function-notation.evaluate.v1`/`function-values.evaluate.v1` already
 * cover by hand — to prove the "one relationship, many configurations"
 * claim isn't special-cased to growth-factor alone.
 *
 * Deliberately NOT added to any real lesson's `compatibleFamilyIds`:
 * these are an authoring-pilot proof, not a curriculum rollout (directive
 * §3's own "isolated authoring environment", §7's "no bulk migration of
 * existing exercise families"). `supportedLessonCodes` points at a real,
 * already-existing lesson context purely so `getLessonContext` and
 * Exercise Studio's own `resolvePreviewInstance` (which checks only the
 * FAMILY's own `supportedLessonCodes`, never the lesson's
 * `compatibleFamilyIds`) have something real to resolve against — no
 * real student on that lesson can ever be served one of these, because
 * that lesson's own `compatibleFamilyIds` list (real curriculum content)
 * is never touched here.
 */

// ---------------------------------------------------------------------------
// 1. Growth-factor demo — a company's revenue growing or shrinking.
// ---------------------------------------------------------------------------

const salesGrowthDemoConfig: LinearRelationTemplateConfig = {
  familyId: "exponential-function.growth-factor-demo-sales-growth.v1",
  generatorVersion: "growth-factor-template-v1",
  supportedLessonCodes: ["HF-MAT-C-11-02"],
  requiredConcepts: ["fremskrivningsfaktor-a", "a-lig-1-plus-r"],
  pedagogicalPurpose: ["guided_practice"],
  slope: 0.01,
  intercept: 1,
  domainRange: { min: -60, max: 150, exclude: [0] },
  difficultyDomainRange: {
    foundational: { min: 5, max: 40 },
    challenge: { min: -90, max: 400, exclude: [0] },
  },
  directions: [{ id: "rate_to_factor", solveForOutput: true }],
  rounding: { decimalPlaces: 2, absoluteTolerance: 0 },
  wording: {
    buildPromptDa: (view) => {
      const verb = view.x > 0 ? `vokser med ${view.x} %` : `falder med ${Math.abs(view.x)} %`;
      return `En virksomheds omsætning ${verb} hvert år. Bestem fremskrivningsfaktoren a (brug a = 1 + r).`;
    },
    buildExplanationDa: (view) => {
      const r = view.x / 100;
      const rDisplay = r >= 0 ? `+ ${da(r, 2)}` : `− ${da(Math.abs(r), 2)}`;
      const note = view.y > 1 ? "Da a er større end 1, er der tale om vækst." : "Da a er mindre end 1, er der tale om et fald.";
      return `a = 1 + r = 1 ${rDisplay} = ${da(view.y, 2)}. ${note}`;
    },
    buildHintsDa: () => ["Fremskrivningsfaktoren er a = 1 + r, hvor r er den procentvise ændring skrevet som decimaltal."],
    buildMisconceptionFeedbackDa: (view, studentValue) => {
      const r = view.x / 100;
      if (Math.abs(studentValue - r) < 1e-9) {
        return `Det ligner, du har svaret med den procentvise ændring r = ${da(r, 2)} i stedet for fremskrivningsfaktoren a = 1 + r. Husk at lægge 1 til.`;
      }
      return undefined;
    },
  },
};

// ---------------------------------------------------------------------------
// 2. Growth-factor demo, inverse direction — a declining population.
// ---------------------------------------------------------------------------

const populationDeclineDemoConfig: LinearRelationTemplateConfig = {
  familyId: "exponential-function.growth-factor-demo-population-decline.v1",
  generatorVersion: "growth-factor-template-v1",
  supportedLessonCodes: ["HF-MAT-C-11-02"],
  requiredConcepts: ["fremskrivningsfaktor-a", "a-lig-1-plus-r"],
  pedagogicalPurpose: ["guided_practice"],
  slope: 0.01,
  intercept: 1,
  domainRange: { min: -70, max: 60, exclude: [0] },
  directions: [{ id: "factor_to_rate", solveForOutput: false }],
  rounding: { decimalPlaces: 0, absoluteTolerance: 0 },
  wording: {
    buildPromptDa: (view) => `En bys befolkning udvikler sig eksponentielt med fremskrivningsfaktoren a = ${da(view.y, 2)}. Hvor mange procent vokser eller falder befolkningen pr. år? (Skriv med fortegn, hvis det er et fald.)`,
    buildExplanationDa: (view) => {
      const r = view.y - 1;
      return `r = a − 1 = ${da(view.y, 2)} − 1 = ${da(r, 2)}. Gang med 100 for at få procent: ${view.x} %. Bemærk at a under 1 betyder et fald på (1 − a)·100 procent — IKKE at der er "a·100 procent fald".`;
    },
    buildHintsDa: () => ["Find først r ved at trække 1 fra a (r = a − 1), og gang derefter med 100 for at få procent."],
    buildMisconceptionFeedbackDa: (view, studentValue) => {
      const misreadAsPercent = view.y * 100;
      if (Math.abs(studentValue - misreadAsPercent) < 1e-9) {
        return `Det ligner, du har ganget a med 100 direkte (${da(misreadAsPercent, 0)} %) i stedet for først at trække 1 fra: r = a − 1, altså ${view.x} %.`;
      }
      return undefined;
    },
  },
};

// ---------------------------------------------------------------------------
// 3. Linear-relation demo (contrasting capability) — a taxi fare.
// ---------------------------------------------------------------------------

const taxiFareDemoConfig: LinearRelationTemplateConfig = {
  familyId: "function-values.linear-relation-demo-taxi-fare.v1",
  generatorVersion: "linear-relation-template-v1",
  supportedLessonCodes: ["HF-MAT-C-09-05"],
  requiredConcepts: ["lineaer-sammenhaeng", "beregning-af-funktionsvaerdi"],
  pedagogicalPurpose: ["independent_practice", "real_world_application"],
  slope: { min: 8, max: 15 },
  intercept: { min: 30, max: 60 },
  domainRange: { min: 1, max: 20 },
  difficultyDomainRange: {
    foundational: { min: 1, max: 8 },
    challenge: { min: 15, max: 40 },
  },
  directions: [{ id: "km_to_price", solveForOutput: true }],
  rounding: { decimalPlaces: 0, absoluteTolerance: 0 },
  wording: {
    buildPromptDa: (view) => `En taxitur koster ${view.intercept} kr. i startgebyr plus ${view.slope} kr. pr. kilometer. Prisen er givet ved p(x) = ${view.slope}x + ${view.intercept}, hvor x er antal kilometer. Hvad koster en tur på ${view.x} km?`,
    buildExplanationDa: (view) => `p(${view.x}) = ${view.slope}·${view.x} + ${view.intercept} = ${view.y} kr.`,
    buildHintsDa: (view) => [`Erstat x med ${view.x} i forskriften p(x) = ${view.slope}x + ${view.intercept}, og regn ud.`],
    buildMisconceptionFeedbackDa: (view, studentValue) => {
      const forgotStartFee = view.slope * view.x;
      if (Math.abs(studentValue - forgotStartFee) < 1e-9 && forgotStartFee !== view.y) {
        return `Det ligner, du har glemt startgebyret på ${view.intercept} kr. — prisen har to led, og begge skal med: p(${view.x}) = ${view.slope}·${view.x} + ${view.intercept}.`;
      }
      return undefined;
    },
  },
};

// ---------------------------------------------------------------------------
// 4. Linear-relation demo, inverse direction — a printer rental.
// ---------------------------------------------------------------------------

const printerRentalDemoConfig: LinearRelationTemplateConfig = {
  familyId: "function-values.linear-relation-demo-printer-rental.v1",
  generatorVersion: "linear-relation-template-v1",
  supportedLessonCodes: ["HF-MAT-C-09-05"],
  requiredConcepts: ["lineaer-sammenhaeng", "beregning-af-funktionsvaerdi"],
  pedagogicalPurpose: ["independent_practice", "real_world_application"],
  slope: { min: 1, max: 3 },
  intercept: { min: 100, max: 300 },
  domainRange: { min: 10, max: 200 },
  directions: [{ id: "price_to_pages", solveForOutput: false }],
  rounding: { decimalPlaces: 0, absoluteTolerance: 0 },
  wording: {
    buildPromptDa: (view) => `En printerudlejning koster ${view.intercept} kr. i fast leje plus ${view.slope} kr. pr. side. Prisen er givet ved p(x) = ${view.slope}x + ${view.intercept}, hvor x er antal sider. En måned kostede det ${view.y} kr. i alt. Hvor mange sider blev der printet?`,
    buildExplanationDa: (view) => `x = (p − ${view.intercept}) / ${view.slope} = (${view.y} − ${view.intercept}) / ${view.slope} = ${view.x} sider.`,
    buildHintsDa: (view) => [`Træk den faste leje fra totalprisen, og del derefter med prisen pr. side: x = (${view.y} − ${view.intercept}) / ${view.slope}.`],
  },
};

// ---------------------------------------------------------------------------
// 5. Growth-factor demo, finer rounding — a bacteria culture.
// ---------------------------------------------------------------------------

const bacteriaCultureDemoConfig: LinearRelationTemplateConfig = {
  familyId: "exponential-function.growth-factor-demo-bacteria-culture.v1",
  generatorVersion: "growth-factor-template-v1",
  supportedLessonCodes: ["HF-MAT-C-11-02"],
  requiredConcepts: ["fremskrivningsfaktor-a", "a-lig-1-plus-r"],
  pedagogicalPurpose: ["guided_practice"],
  slope: 0.01,
  intercept: 1,
  domainRange: { min: -50, max: 300, exclude: [0] },
  difficultyDomainRange: {
    foundational: { min: 10, max: 60 },
    challenge: { min: -95, max: 500, exclude: [0] },
  },
  extraBoundaryBase: [-99],
  directions: [{ id: "rate_to_factor", solveForOutput: true }],
  rounding: { decimalPlaces: 3, absoluteTolerance: 0 },
  wording: {
    buildPromptDa: (view) => {
      const verb = view.x > 0 ? `vokser med ${view.x} %` : `falder med ${Math.abs(view.x)} %`;
      return `En bakteriekultur ${verb} hver time. Bestem fremskrivningsfaktoren a med tre decimaler (brug a = 1 + r).`;
    },
    buildExplanationDa: (view) => {
      const r = view.x / 100;
      const rDisplay = r >= 0 ? `+ ${da(r, 2)}` : `− ${da(Math.abs(r), 2)}`;
      return `a = 1 + r = 1 ${rDisplay} = ${da(view.y, 3)}.`;
    },
    buildHintsDa: () => ["Fremskrivningsfaktoren er a = 1 + r, hvor r er den procentvise ændring skrevet som decimaltal — husk tre decimaler i svaret."],
    buildMisconceptionFeedbackDa: (view, studentValue) => {
      const r = view.x / 100;
      if (Math.abs(studentValue - r) < 1e-9) {
        return `Det ligner, du har svaret med r = ${da(r, 2)} i stedet for a = 1 + r. Husk at lægge 1 til.`;
      }
      return undefined;
    },
  },
};

export const salesGrowthDemoFamily = createLinearRelationFamily(salesGrowthDemoConfig);
export const populationDeclineDemoFamily = createLinearRelationFamily(populationDeclineDemoConfig);
export const taxiFareDemoFamily = createLinearRelationFamily(taxiFareDemoConfig);
export const printerRentalDemoFamily = createLinearRelationFamily(printerRentalDemoConfig);
export const bacteriaCultureDemoFamily = createLinearRelationFamily(bacteriaCultureDemoConfig);

export const AUTHORING_PILOT_DEMO_FAMILIES = [
  salesGrowthDemoFamily,
  populationDeclineDemoFamily,
  taxiFareDemoFamily,
  printerRentalDemoFamily,
  bacteriaCultureDemoFamily,
];
