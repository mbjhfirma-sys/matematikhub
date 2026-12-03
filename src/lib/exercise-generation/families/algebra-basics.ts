import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue, verifyByRecomputation } from "../quality/reference-checks";

/**
 * Three numeric-answer HF-MAT-C-04 families sharing this one file —
 * algebra-basics.variable-meaning.v1 (04-01), .identify-terms.v1 (04-02),
 * and .substitute-value.v1 (04-07) — the same "several related families,
 * one file" pattern `fraction-arithmetic.ts` already uses, since all
 * three generate a plain `DecimalField` and reuse
 * `GeneratedNumericExercise` unchanged; no new widget needed.
 *
 * algebra-basics.variable-meaning.v1 is deliberately scoped to this
 * lesson's SUBSTITUTION ability only (its own third `expectedAbilities`
 * item) — "opstille et simpelt algebraisk udtryk for en praktisk
 * situation" (its first ability, open-ended expression AUTHORING) would
 * need free-form answer validation this generator doesn't attempt yet,
 * documented here rather than silently skipped.
 */

// ---------------------------------------------------------------------------
// algebra-basics.variable-meaning.v1 — HF-MAT-C-04-01
// ---------------------------------------------------------------------------

export type VariableMeaningParams = { template: "price" | "proportion"; a: number; b: number; x: number };

function buildVariableMeaningCandidate(rng: Rng): VariableMeaningParams {
  const template = pick(rng, ["price", "proportion"] as const);
  const a = randInt(rng, 2, 15);
  const b = template === "price" ? randInt(rng, 5, 30) : 0;
  const x = randInt(rng, 2, 10);
  return { template, a, b, x };
}

function computeVariableMeaningValue(params: VariableMeaningParams): number {
  return params.a * params.x + params.b;
}

function validateVariableMeaningParams(params: VariableMeaningParams): string[] {
  const issues: string[] = [];
  if (params.a < 1) issues.push("a must be positive");
  if (params.template === "proportion" && params.b !== 0) issues.push("proportion template must have b = 0");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const algebraVariableMeaningFamily: ExerciseFamilyDefinition<VariableMeaningParams, DecimalField> = {
  familyId: "algebra-basics.variable-meaning.v1",
  generatorVersion: "algebra-basics-variable-meaning-v1",
  supportedLessonCodes: ["HF-MAT-C-04-01"],
  requiredConcepts: ["variabel", "indsaettelse"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): VariableMeaningParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildVariableMeaningCandidate(rng);
      if (validateVariableMeaningParams(candidate).length === 0) return candidate;
    }
    throw new Error("algebra-basics.variable-meaning.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateVariableMeaningParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.a}*${params.x}+${params.b}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    if (params.template === "price") {
      return `Et buskort koster ${params.a} kr pr. tur plus et oprettelsesgebyr på ${params.b} kr. Hvad koster ${params.x} ture i alt?`;
    }
    return `Et areal er givet ved A = ${params.a}·l. Hvad er A, når l = ${params.x}?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeVariableMeaningValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeVariableMeaningValue(params);
    if (params.template === "price") {
      return `Prisen for ${params.x} ture er ${params.a}·${params.x}+${params.b} = ${params.a * params.x}+${params.b} = ${value} kr.`;
    }
    return `A = ${params.a}·l med l=${params.x}: A = ${params.a}·${params.x} = ${value}.`;
  },

  buildHintsDa(params) {
    if (params.template === "price") return ["Indsæt den givne værdi i udtrykket, og regn det ud: pris pr. tur · antal ture + gebyr."];
    return ["Indsæt den givne værdi for l i udtrykket, og gang ud."];
  },
};

// ---------------------------------------------------------------------------
// algebra-basics.identify-terms.v1 — HF-MAT-C-04-02
// ---------------------------------------------------------------------------

export type IdentifyTermsParams = {
  quadraticCoefficient: number | null;
  linearCoefficient: number;
  constant: number;
  question: "coefficient_x" | "constant_term" | "term_count";
};

function buildIdentifyTermsCandidate(rng: Rng): IdentifyTermsParams {
  const includeQuadratic = rng() < 0.5;
  return {
    quadraticCoefficient: includeQuadratic ? pick(rng, [-3, -2, 2, 3, 4]) : null,
    linearCoefficient: pick(rng, [-7, -5, -3, -2, 2, 3, 5, 7]),
    constant: pick(rng, [-9, -6, -4, -2, 2, 4, 6, 9]),
    question: pick(rng, ["coefficient_x", "constant_term", "term_count"] as const),
  };
}

function validateIdentifyTermsParams(params: IdentifyTermsParams): string[] {
  const issues: string[] = [];
  if (params.linearCoefficient === 0) issues.push("linearCoefficient must not be 0");
  if (params.constant === 0) issues.push("constant must not be 0");
  return issues;
}

function identifyTermsExpression(params: IdentifyTermsParams): string {
  const quadraticPart = params.quadraticCoefficient !== null ? `${formatVariableCoeff(params.quadraticCoefficient, true)}x²` : "";
  const linearPart = formatVariableCoeff(params.linearCoefficient, !quadraticPart);
  const constantPart = formatSigned(params.constant);
  return `${quadraticPart}${linearPart}x${constantPart}`;
}

function formatSigned(n: number): string {
  return n >= 0 ? `+${n}` : `−${Math.abs(n)}`;
}
/** A coefficient directly in front of a variable never shows a literal
 * "1" — "x", not "1x"; "−x", not "−1x" — matching ordinary mathematical
 * convention (same rule as algebra-format.ts's formatVariableCoefficient,
 * duplicated locally since this file's constant/display conventions
 * otherwise differ, e.g. "x²" superscript vs. that module's "x^2"). */
function formatVariableCoeff(n: number, leading: boolean): string {
  const magnitude = Math.abs(n);
  const sign = n < 0 ? "−" : leading ? "" : "+";
  const digits = magnitude === 1 ? "" : `${magnitude}`;
  return `${sign}${digits}`;
}

function identifyTermsAnswer(params: IdentifyTermsParams): number {
  switch (params.question) {
    case "coefficient_x":
      return params.linearCoefficient;
    case "constant_term":
      return params.constant;
    case "term_count":
      return params.quadraticCoefficient !== null ? 3 : 2;
  }
}

export const algebraIdentifyTermsFamily: ExerciseFamilyDefinition<IdentifyTermsParams, DecimalField> = {
  familyId: "algebra-basics.identify-terms.v1",
  generatorVersion: "algebra-basics-identify-terms-v1",
  supportedLessonCodes: ["HF-MAT-C-04-02"],
  requiredConcepts: ["led", "koefficient", "konstant-led"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IdentifyTermsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildIdentifyTermsCandidate(rng);
      if (validateIdentifyTermsParams(candidate).length === 0) return candidate;
    }
    throw new Error("algebra-basics.identify-terms.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateIdentifyTermsParams,

  // Only "term_count" has any derived logic worth independently
  // re-checking — "coefficient_x"/"constant_term" are direct lookups of
  // an input param, with nothing to compute.
  referenceCheck(params, answerKey) {
    if (params.question !== "term_count") return { ok: true };
    const recomputedCount = params.quadraticCoefficient === null ? 2 : 3;
    return verifyByRecomputation(answerKey.expected, recomputedCount, 0, "algebra-basics.identify-terms term_count");
  },

  buildPromptDa(params) {
    const expr = identifyTermsExpression(params);
    if (params.question === "coefficient_x") return `Hvad er koefficienten til x i udtrykket ${expr}?`;
    if (params.question === "constant_term") return `Hvad er konstantleddet i udtrykket ${expr}?`;
    return `Hvor mange led har udtrykket ${expr}?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: identifyTermsAnswer(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const expr = identifyTermsExpression(params);
    if (params.question === "coefficient_x") return `I ${expr} er koefficienten til x det tal, der står direkte foran x, altså ${params.linearCoefficient}.`;
    if (params.question === "constant_term") return `I ${expr} er konstantleddet det led uden variabel, altså ${params.constant}.`;
    const count = identifyTermsAnswer(params);
    return `${expr} har ${count} led, adskilt af plus og minus.`;
  },

  buildHintsDa(params) {
    if (params.question === "coefficient_x") return ["Koefficienten er tallet der ganges med x — det tal der står direkte foran bogstavet."];
    if (params.question === "constant_term") return ["Det konstante led er det led, der ikke indeholder nogen variabel."];
    return ["Led er adskilt af plus- og minustegn."];
  },
};

// ---------------------------------------------------------------------------
// algebra-basics.substitute-value.v1 — HF-MAT-C-04-07
// ---------------------------------------------------------------------------

export type SubstituteValueParams = { quadraticCoefficient: number; linearCoefficient: number; constant: number; x: number };

function buildSubstituteValueCandidate(rng: Rng): SubstituteValueParams {
  return {
    quadraticCoefficient: pick(rng, [-3, -2, -1, 1, 2, 3]),
    linearCoefficient: pick(rng, [-5, -3, -2, 2, 3, 5]),
    constant: pick(rng, [-6, -4, -2, 2, 4, 6]),
    x: pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]),
  };
}

function computeSubstituteValue(params: SubstituteValueParams): number {
  return params.quadraticCoefficient * params.x * params.x + params.linearCoefficient * params.x + params.constant;
}

function validateSubstituteValueParams(params: SubstituteValueParams): string[] {
  const issues: string[] = [];
  if (params.quadraticCoefficient === 0 || params.linearCoefficient === 0) issues.push("coefficients must not be 0");
  if (params.x === 0) issues.push("x must not be 0 (trivial substitution)");
  const value = computeSubstituteValue(params);
  if (Math.abs(value) > 500) issues.push("result is too large to be a reasonable exercise");
  return issues;
}

export const algebraSubstituteValueFamily: ExerciseFamilyDefinition<SubstituteValueParams, DecimalField> = {
  familyId: "algebra-basics.substitute-value.v1",
  generatorVersion: "algebra-basics-substitute-value-v1",
  supportedLessonCodes: ["HF-MAT-C-04-07"],
  requiredConcepts: ["indsaettelse-af-tal", "negative-tal-i-parentes"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SubstituteValueParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildSubstituteValueCandidate(rng);
      if (validateSubstituteValueParams(candidate).length === 0) return candidate;
    }
    throw new Error("algebra-basics.substitute-value.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateSubstituteValueParams,

  referenceCheck(params, answerKey) {
    const expr = `${params.quadraticCoefficient}*(${params.x})^{2}+${params.linearCoefficient}*(${params.x})+${params.constant}`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    const expr = `${formatVariableCoeff(params.quadraticCoefficient, true)}x²${formatVariableCoeff(params.linearCoefficient, false)}x${formatSigned(params.constant)}`;
    return `Beregn ${expr} for x = ${params.x}.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeSubstituteValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeSubstituteValue(params);
    const xDisplay = params.x < 0 ? `(${params.x})` : `${params.x}`;
    const quadraticTerm = params.quadraticCoefficient * params.x * params.x;
    const linearTerm = params.linearCoefficient * params.x;
    // The substituted-expression display previously joined the second and
    // third terms with a hardcoded "+", so a negative linearCoefficient or
    // constant rendered as a literal "+-6" instead of "− 6" — a confirmed
    // notation bug, fixed by reusing formatSigned exactly like the
    // already-correct second half of this same string (and buildPromptDa).
    return `Sæt x=${xDisplay} ind: ${params.quadraticCoefficient}·${xDisplay}²${formatSigned(params.linearCoefficient)}·${xDisplay}${formatSigned(params.constant)} = ${quadraticTerm}${formatSigned(linearTerm)}${formatSigned(params.constant)} = ${value}.`;
  },

  buildHintsDa() {
    return ["Sæt parentes om den indsatte værdi, hvis den er negativ, og følg regningsarternes hierarki: potens, så multiplikation, så addition/subtraktion."];
  },
};
