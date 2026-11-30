"use server";

import Anthropic from "@anthropic-ai/sdk";
import { eq, and, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiTutorMessages, practiceSessionQuestions, practiceSessions, questionVersions } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";

// Same cheap/fast model and per-call cost discipline as explainStep
// (ai-explain.ts) — this is the only other place in the app that calls a
// paid external API, kept separate from its daily cap since the two
// features serve different moments (a classified wrong step vs. a free-form
// question) and shouldn't compete for the same budget.
const MODEL = "claude-haiku-4-5-20251001";
const MAX_TOKENS = 260;
const DAILY_CAP_PER_USER = 30;

/**
 * One request/response turn of free-form tutoring about the active
 * question — not a stored multi-turn conversation (no history is sent back
 * to the model), same single-shot spirit as explainStep. Practise-only,
 * mirroring explainStep's own restriction: Demonstrate is an independent
 * check, not a place to ask for help mid-attempt.
 */
export async function sendTutorMessage(input: { practiceSessionQuestionId: string; message: string }) {
  const user = await requireUser();

  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("AI-tutoren er ikke konfigureret endnu.");
  }

  const message = input.message.trim();
  if (!message) throw new Error("Skriv et spørgsmål først.");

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
    throw new Error("AI-tutoren er kun tilgængelig i øvetilstand.");
  }

  const [question] = await db
    .select()
    .from(questionVersions)
    .where(eq(questionVersions.id, row.questionVersionId))
    .limit(1);
  if (!question) throw new Error("Spørgsmålet blev ikke fundet.");

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayCalls = await db
    .select({ id: aiTutorMessages.id })
    .from(aiTutorMessages)
    .where(and(eq(aiTutorMessages.userId, user.id), gte(aiTutorMessages.createdAt, startOfDay)));
  if (todayCalls.length >= DAILY_CAP_PER_USER) {
    throw new Error("Du har nået den daglige grænse for tutor-spørgsmål. Prøv igen i morgen.");
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const prompt = `En gymnasieelev arbejder med opgaven: "${question.promptDa}"
Eleven spørger: "${message}"

Svar på dansk, i 2-4 korte sætninger, som en støttende, pædagogisk tutor. Forklar metoden eller begrebet eleven spørger om. Du må ALDRIG oplyse det konkrete facit eller den færdige løsning for denne specifikke opgave — kun forklare fremgangsmåden generelt, så eleven selv kan regne videre.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: "user", content: prompt }],
  });

  const block = response.content[0];
  const reply = block?.type === "text" ? block.text.trim() : "Kunne ikke generere et svar.";

  await db.insert(aiTutorMessages).values({
    userId: user.id,
    practiceSessionQuestionId: row.id,
    studentMessage: message,
    responseText: reply,
  });

  return { reply };
}
