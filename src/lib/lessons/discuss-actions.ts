"use server";

import Anthropic from "@anthropic-ai/sdk";
import { eq, and, gte, asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessonDiscussionMessages, lessons } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";

// Same cheap/fast model as ai-tutor-chat.ts's explainStep/sendTutorMessage —
// this is a third place in the app that calls a paid external API, kept on
// its own daily cap bucket rather than sharing one, since Discuss (general
// lesson questions) and the practice-question tutor serve different moments
// and shouldn't compete for the same budget.
const MODEL = "claude-haiku-4-5-20251001";
const MAX_TOKENS = 260;
const DAILY_CAP_PER_USER = 30;

export async function getLessonDiscussionHistory(lessonId: string) {
  const user = await requireUser();
  return db
    .select()
    .from(lessonDiscussionMessages)
    .where(and(eq(lessonDiscussionMessages.userId, user.id), eq(lessonDiscussionMessages.lessonId, lessonId)))
    .orderBy(asc(lessonDiscussionMessages.createdAt));
}

/**
 * One request/response turn of free-form Q&A about a lesson's general
 * content — not a stored multi-turn conversation sent back to the model
 * (no history replay), same single-shot spirit as sendTutorMessage.
 */
export async function sendLessonQuestion(lessonId: string, message: string) {
  const user = await requireUser();

  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("AI-tutoren er ikke konfigureret endnu.");
  }

  const trimmed = message.trim();
  if (!trimmed) throw new Error("Skriv et spørgsmål først.");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) throw new Error("Lektionen blev ikke fundet.");

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const todayCalls = await db
    .select({ id: lessonDiscussionMessages.id })
    .from(lessonDiscussionMessages)
    .where(and(eq(lessonDiscussionMessages.userId, user.id), gte(lessonDiscussionMessages.createdAt, startOfDay)));
  if (todayCalls.length >= DAILY_CAP_PER_USER) {
    throw new Error("Du har nået den daglige grænse for spørgsmål. Prøv igen i morgen.");
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const prompt = `En gymnasieelev arbejder med lektionen "${lesson.titleDa}" (mål: ${lesson.objectiveDa}).
Eleven spørger: "${trimmed}"

Svar på dansk, i 2-4 korte sætninger, som en støttende, pædagogisk tutor. Forklar begreber og metoder, der er relevante for lektionens emne. Du må ALDRIG opgive de konkrete rigtige svar til quizspørgsmål i denne lektion — kun forklare fremgangsmåden generelt, så eleven selv kan regne videre.`;

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: "user", content: prompt }],
  });

  const block = response.content[0];
  const reply = block?.type === "text" ? block.text.trim() : "Kunne ikke generere et svar.";

  await db.insert(lessonDiscussionMessages).values({
    userId: user.id,
    lessonId,
    studentMessage: trimmed,
    responseText: reply,
  });

  return { reply };
}
