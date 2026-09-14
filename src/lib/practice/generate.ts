import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  questionVersions,
  type LinearEquationGeneratorConfig,
  type ExpressionSimplifyGeneratorConfig,
  type EquationTransformConfig,
  type EquationTransformAnswerKey,
  type ExpressionSimplifyConfig,
  type ExpressionSimplifyAnswerKey,
} from "@/lib/db/schema";

// Safety valve against runaway growth, not a targeted budget — tunable.
export const MAX_GENERATED_PER_TEMPLATE = 50;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** a is picked first, then a target integer solution, then b is derived so
 * that solution is exact by construction — no search, no rejection. */
function generateLinearEquation(gen: LinearEquationGeneratorConfig) {
  let a = randInt(gen.aRange[0], gen.aRange[1]);
  if (a === 0) a = 1;
  const solutionX = randInt(gen.solutionRange[0], gen.solutionRange[1]);
  const b = randInt(-9, 9);
  const c = a * solutionX + b;

  const promptDa =
    b === 0
      ? `Løs ligningen: ${a}x = ${c}`
      : `Løs ligningen: ${a}x ${b > 0 ? `+ ${b}` : `− ${Math.abs(b)}`} = ${c}`;
  const initialEquation = b === 0 ? `${a}x=${c}` : `${a}x${b > 0 ? `+${b}` : b}=${c}`;

  return {
    promptDa,
    config: { initialEquation } satisfies EquationTransformConfig,
    answerKey: { solutionX } satisfies EquationTransformAnswerKey,
  };
}

/** outer(x + inner) + extra*x, mirroring A02's own hand-authored phrasing.
 * Resamples extra a bounded number of times to avoid the degenerate case
 * where the x-terms cancel entirely (outer + extra === 0). */
function generateExpressionSimplify(gen: ExpressionSimplifyGeneratorConfig) {
  let outer = randInt(gen.outerRange[0], gen.outerRange[1]);
  if (outer === 0) outer = 2;
  let inner = randInt(gen.innerRange[0], gen.innerRange[1]);
  if (inner === 0) inner = 1;

  let extra = randInt(gen.extraRange[0], gen.extraRange[1]);
  for (let guard = 0; (extra === 0 || outer + extra === 0) && guard < 20; guard++) {
    extra = randInt(gen.extraRange[0], gen.extraRange[1]);
  }
  if (extra === 0 || outer + extra === 0) extra = 1;

  const promptDa = `Reducer udtrykket: ${outer}(x ${inner > 0 ? `+ ${inner}` : `− ${Math.abs(inner)}`}) ${
    extra > 0 ? `+ ${extra}x` : `− ${Math.abs(extra)}x`
  }`;

  const targetCoefX = outer + extra;
  const targetConst = outer * inner;
  const targetSimplifiedLatex =
    targetConst === 0 ? `${targetCoefX}x` : `${targetCoefX}x${targetConst > 0 ? `+${targetConst}` : targetConst}`;

  return {
    promptDa,
    config: {} satisfies ExpressionSimplifyConfig,
    answerKey: { targetSimplifiedLatex } satisfies ExpressionSimplifyAnswerKey,
  };
}

/** Inserts a fresh, normal, published question_version from a template row
 * — indistinguishable from a hand-authored one to the rest of the system
 * except for generatedFromTemplateId, kept for traceability. */
export async function generateInstance(template: typeof questionVersions.$inferSelect) {
  const gen = template.generatorConfig;
  if (!gen) throw new Error("Denne opgave er ikke en skabelon.");

  const built = gen.kind === "linear_equation" ? generateLinearEquation(gen) : generateExpressionSimplify(gen);

  const [inserted] = await db
    .insert(questionVersions)
    .values({
      skillId: template.skillId,
      promptDa: built.promptDa,
      activityType: template.activityType,
      config: built.config,
      answerKey: built.answerKey,
      status: "published",
      generatedFromTemplateId: template.id,
    })
    .returning();
  return inserted;
}

export async function countGeneratedInstances(templateId: string): Promise<number> {
  const rows = await db
    .select({ id: questionVersions.id })
    .from(questionVersions)
    .where(eq(questionVersions.generatedFromTemplateId, templateId));
  return rows.length;
}
