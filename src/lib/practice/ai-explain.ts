"use server";

import Anthropic from "@anthropic-ai/sdk";
import { eq, and, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  aiExplanations,
  practiceSessionQuestions,
  practiceSessions,
  questionVersions,
  type EquationTransformAnswerKey,
  type ExpressionSimplifyAnswerKey,
} from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { validateExpressionSimplification } from "@/lib/validation/expression-simplify";

// Real, ongoing per-call cost — a fast/cheap model, not the platform default,
// since this is a short, low-complexity, frequently-repeated explanation
// task rather than something needing deep reasoning.
const MODEL = "claude-haiku-4-5-20251001";
const MAX_TOKENS = 220;
const DAILY_CAP_PER_USER = 30;

const CLASSIFICATION_HINT: Record<string, string> = {
  arithmetic_slip: "en regnefejl et sted i overgangen, selvom fremgangsmåden ellers er rigtig",
  invalid_transformation: "en ugyldig omskrivning — fx en operation der ikke blev udført ens på begge sider",
  valid_incomplete: "et gyldigt skridt, men opgaven er ikke færdigløst endnu",
  uncertain: "kunne ikke tolkes som et gyldigt udtryk eller en gyldig ligning",
};

/**
 * Explains one already-classified wrong step — never re-judges it. The
 * deterministic validator runs first and its result is what gets explained;
 * if the resubmitted latex actually turns out correct, there's nothing to
 * explain. This is the one place in the app that calls a paid external API,
 * so it's capped per user per day and every call is logged.
 */
export async function explainStep(input: { practiceSessionQuestionId: string; latex: string }) {
  const user = await requireUser();

  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("AI-forklaring er ikke konfigureret endnu.");
  }

  const [row] = await db
    .select()
    .from(practiceSessionQuestions)
    .where(eq(practiceSessionQuestions.id, input.practiceSessionQuestionId))
    .limit(1);
  if (!row) throw new Error("Opgaven blev ikke fundet.");

  const [session] = await db
    .select()
    .from(practiceSessions)
    .where(eq(practiceSessions.id, row.practiceSessionId))
    .limit(1);
  if (!session || session.userId !== user.id) throw new Error("Forsøget blev ikke fundet.");
  if (session.mode !== "practise") {
    throw new Error("AI-forklaring er kun tilgængelig i øvetilstand.");
  }

  const [question] = await db
    .select()
    .from(questionVersions)
    .where(eq(questionVersions.id, row.questionVersionId))
    .limit(1);
  if (!question) throw new Error("Spørgsmålet blev ikke fundet.");

  const { result } =
    question.activityType === "expression_simplify"
      ? validateExpressionSimplification({
          studentExpressionLatex: input.latex,
          targetSimplifiedLatex: (question.answerKey as ExpressionSimplifyAnswerKey).targetSimplifiedLatex,
        })
      : validateLinearEquationStep({
          studentStepLatex: input.latex,
          correctSolutionX: (question.answerKey as EquationTransformAnswerKey).solutionX,
        });

  if (result === "correct") {
    return { explanation: null };
  }

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayCalls = await db
    .select({ id: aiExplanations.id })
    .from(aiExplanations)
    .where(and(eq(aiExplanations.userId, user.id), gte(aiExplanations.createdAt, startOfDay)));
  if (todayCalls.length >= DAILY_CAP_PER_USER) {
    throw new Error("Du har nået den daglige grænse for AI-forklaringer. Prøv igen i morgen.");
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const prompt = `En gymnasieelev arbejder med opgaven: "${question.promptDa}"
Eleven skrev: "${input.latex}"
Dette er allerede korrekt klassificeret som: ${CLASSIFICATION_HINT[result] ?? result}

Forklar på dansk, i 1-2 korte sætninger, hvilken type fejl dette sandsynligvis er, og giv et kort hint til hvad eleven bør tjekke. Du må ALDRIG oplyse det korrekte facit, den korrekte værdi, eller løse opgaven for eleven — forklar kun arten af fejlen.`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  const explanation = block?.type === "text" ? block.text.trim() : "Kunne ikke generere en forklaring.";

  await db.insert(aiExplanations).values({
    userId: user.id,
    practiceSessionQuestionId: row.id,
    studentLatex: input.latex,
    responseText: explanation,
  });

  return { explanation };
}
