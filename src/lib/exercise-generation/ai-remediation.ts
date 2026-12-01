"use server";

import Anthropic from "@anthropic-ai/sdk";
import { and, count, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { exerciseRemediations } from "@/lib/db/schema/exercise-remediation";
import { requireUser } from "@/lib/auth/session";
import { decodePreviewInstanceId } from "./preview";
import { getInstancePromptDa } from "./instance-store";
import { pickExplanationStrategy, STRATEGY_INSTRUCTION_DA, type ExplanationStrategy } from "./explanation-strategy";

// Same cheap/fast model and per-call cost discipline as `ai-explain.ts`/
// `ai-tutor-chat.ts` — this is a third call site on the same already-
// authorized Anthropic usage, not a new paid service, and gets its own
// daily cap (counted against its own table) so this feature can't crowd
// out the other two's budgets.
const MODEL = "claude-haiku-4-5-20251001";
const MAX_TOKENS = 260;
const DAILY_CAP_PER_USER = 30;

export type MisconceptionConfidence = "specific" | "uncertain";

/**
 * Opt-in, not automatic: the deterministic misconception label + any
 * illustration are shown for free the moment a second wrong attempt is
 * detected (see `actions.ts`); this personalized paragraph is a separate,
 * explicitly requested step (a "Få en personlig forklaring" button), so
 * routine wrong-answer traffic never triggers a paid call by itself —
 * matches master prompt §19's "avoid repeated calls during debugging" and
 * §3's "use AI when additional personalized explanation is educationally
 * valuable," read as the student's own choice to ask for more.
 *
 * Each repeated request for the SAME instance gets the NEXT strategy in
 * the rotation (directive F item 1: "if a student repeatedly fails to
 * understand an explanation, change the teaching strategy rather than
 * simply paraphrasing the previous explanation") — counted from this
 * instance's own prior rows, not a client-supplied counter, so it can't
 * be reset by reloading the page.
 *
 * Never receives or can leak the correct answer — only the instance's own
 * `promptDa` (fetched server-side, ownership-checked) and the already-
 * computed misconception label are sent to the model, exactly like
 * `explainStep`'s own prompt shape.
 */
export async function requestRemediationExplanation(input: {
  instanceId: string;
  studentSubmission: string;
  misconceptionLabel: string;
  misconceptionConfidence: MisconceptionConfidence;
}): Promise<{ explanationDa: string | null; strategy: ExplanationStrategy | null }> {
  // Exercise Studio v2 preview instances are stateless and reviewer-only —
  // never spend a paid call on them (master prompt §8: administrative
  // previews must not have real-feature side effects).
  if (decodePreviewInstanceId(input.instanceId)) return { explanationDa: null, strategy: null };

  const user = await requireUser();
  if (!process.env.ANTHROPIC_API_KEY) return { explanationDa: null, strategy: null };

  // Everything below is wrapped in one broad try/catch, deliberately,
  // including the daily-cap lookup and the final insert — both read/write
  // `exercise_remediations`, and this feature must degrade to the plain
  // deterministic fallback (never a thrown application error visible to a
  // student) whether the failure is a network/API problem OR the table not
  // existing yet in whichever environment this runs against (e.g. between
  // deploying this code and running its own migration there).
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const [todayCalls] = await db
      .select({ value: count() })
      .from(exerciseRemediations)
      .where(and(eq(exerciseRemediations.userId, user.id), gte(exerciseRemediations.createdAt, startOfDay)));
    if (todayCalls.value >= DAILY_CAP_PER_USER) return { explanationDa: null, strategy: null };

    const [priorForInstance] = await db
      .select({ value: count() })
      .from(exerciseRemediations)
      .where(eq(exerciseRemediations.exerciseInstanceId, input.instanceId));
    const strategy = pickExplanationStrategy(priorForInstance.value);

    const promptDa = await getInstancePromptDa(input.instanceId, user.id); // throws if not this user's own instance

    const confidenceHint =
      input.misconceptionConfidence === "specific"
        ? `Den sandsynlige fejltype er identificeret som: "${input.misconceptionLabel}".`
        : `Fejltypen er usikker ud fra elevens svar indtil nu — giv generel vejledning om fremgangsmåden, og påstå IKKE en bestemt fejl ("${input.misconceptionLabel}" er kun den generiske tilbagemelding eleven allerede har set).`;

    const retryNote =
      priorForInstance.value > 0
        ? " Eleven har allerede fået mindst én forklaring og forstår den stadig ikke — giv IKKE den samme slags forklaring igen, brug vinklen beskrevet nedenfor."
        : "";

    const prompt = `En gymnasieelev (HF) arbejder med opgaven: "${promptDa}"
Eleven har svaret forkert mindst to gange i træk. Seneste svar: "${input.studentSubmission}".
${confidenceHint}${retryNote}

${STRATEGY_INSTRUCTION_DA[strategy]}

Forklar på dansk, i 2-4 korte sætninger, hvad eleven bør tjekke eller tænke anderledes om for at komme videre selv. Du må ALDRIG oplyse det korrekte facit eller løse opgaven for eleven — kun forklare fremgangsmåden eller begrebet generelt.`;

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: prompt }],
    });
    const block = response.content[0];
    const explanationDa = block?.type === "text" ? block.text.trim() : null;
    if (!explanationDa) return { explanationDa: null, strategy: null };

    await db.insert(exerciseRemediations).values({
      userId: user.id,
      exerciseInstanceId: input.instanceId,
      studentSubmission: input.studentSubmission,
      misconceptionLabel: input.misconceptionLabel,
      misconceptionConfidence: input.misconceptionConfidence,
      responseText: explanationDa,
      strategy,
    });
    return { explanationDa, strategy };
  } catch {
    // Reliable non-AI fallback: the caller already has the deterministic
    // misconception label and illustration to show on its own.
    return { explanationDa: null, strategy: null };
  }
}
