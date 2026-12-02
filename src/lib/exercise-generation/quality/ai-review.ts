import Anthropic from "@anthropic-ai/sdk";
import { createRng } from "../rng";
import { getLessonContext } from "../lesson-contexts";
import type { ExerciseFamilyDefinition } from "../types";

/**
 * Structured AI educational review (autonomous QA directive §3). Offline/
 * batch, quality-critical, once per (family, generatorVersion, content
 * hash) rather than per student instance — the same model-choice
 * reasoning `generate-equation-steps.ts` already documents for exactly
 * this kind of task (no user-facing response-time budget, correctness of
 * the *judgment* matters more than latency).
 *
 * Explicitly NOT a mathematical-correctness re-check: `math-
 * verification.ts` is the authority there (§2) and already ran before
 * this is ever called. This reviewer is told so directly in its own
 * prompt, so it doesn't duplicate or second-guess that gate — it assesses
 * only what's genuinely a judgment call: language, alignment, pedagogy.
 */

const MODEL = "claude-sonnet-5-5";
// A thorough review (multiple findings with substantive Danish notes) ran
// out of room at 1500 and was cut off mid-JSON (empirically confirmed via
// response.stop_reason === "max_tokens") — 1500 was sized for a short
// verdict, not for how much this model actually writes when it finds real
// issues to document.
const MAX_TOKENS = 4000;

export type AiReviewFinding = { criterion: string; severity: "blocking" | "minor" | "ok"; note: string };
export type AiReviewVerdict = "approve" | "needs_changes" | "uncertain";

export type AiReviewResult = {
  verdict: AiReviewVerdict;
  findings: AiReviewFinding[];
  summary: string;
  model: string;
};

const REVIEW_SEEDS = ["ai-review-sample-1", "ai-review-sample-2", "ai-review-sample-3"] as const;

function buildExamples(family: ExerciseFamilyDefinition<unknown, unknown>, context: ReturnType<typeof getLessonContext>) {
  return REVIEW_SEEDS.map((seedTag) => {
    const seed = `${family.familyId}:${family.generatorVersion}:${seedTag}`;
    const rng = createRng(seed);
    const params = family.generateParams(rng, context);
    return {
      promptDa: family.buildPromptDa(params),
      hintsDa: family.buildHintsDa(params),
      explanationDa: family.buildExplanationDa(params),
    };
  });
}

function buildPrompt(family: ExerciseFamilyDefinition<unknown, unknown>, context: ReturnType<typeof getLessonContext>): string {
  const examples = buildExamples(family, context);
  return `Du er en uafhængig fagdidaktisk kvalitetskontrol for et dansk HF Matematik C-læringssystem. Du vurderer IKKE matematisk korrekthed — det er allerede tjekket deterministisk af et separat system, og du skal gå ud fra at tal, ligninger og facit er korrekte. Din opgave er kun at vurdere PÆDAGOGISK og SPROGLIG kvalitet.

LEKTIONENS LÆRINGSMÅL: ${context.learningObjective}
BEGREBER DENNE LEKTION INTRODUCERER: ${context.conceptsIntroduced.join(", ")}
BEGREBER DER EKSPLICIT IKKE HØRER TIL HER (må ikke forudsættes eller optræde): ${context.excludedConcepts.join(", ") || "(ingen angivet)"}
FORVENTEDE FÆRDIGHEDER: ${context.expectedAbilities.join(", ")}

OPGAVEFAMILIE: ${family.familyId} (pædagogisk type: ${family.pedagogicalPurpose.join(", ")})
Familien har ${family.buildMisconceptionFeedbackDa ? "" : "IKKE "}en specifik fejltype-genkendelse (misconception feedback) ud over den generiske tilbagemelding.

${examples.map((ex, i) => `EKSEMPEL ${i + 1}:
Opgavetekst: "${ex.promptDa}"
Hints: ${ex.hintsDa.map((h) => `"${h}"`).join(" | ")}
Forklaring efter korrekt svar: "${ex.explanationDa}"`).join("\n\n")}

Vurder disse kriterier: manuskript-sammenhæng (passer opgaven til læringsmålet og bruger den kun de angivne begreber), dansk sprogkvalitet, korrekt matematisk notation i teksten, hint-kvalitet (peger mod metoden uden at afsløre facit), forklarings-kvalitet (forklarer metoden, ikke kun facit), og generel pædagogisk værdi.

Svar KUN med et gyldigt JSON-objekt, intet andet, i nøjagtigt dette format:
{
  "verdict": "approve" | "needs_changes" | "uncertain",
  "findings": [
    { "criterion": "kort navn på kriteriet", "severity": "blocking" | "minor" | "ok", "note": "kort begrundelse på dansk" }
  ],
  "summary": "1-2 sætninger på dansk der opsummerer vurderingen"
}

Brug "needs_changes" hvis noget er en reel pædagogisk eller sproglig fejl. Brug "uncertain" hvis du er i tvivl eller ikke kan vurdere med sikkerhed ud fra det du har fået — gæt ikke dig til "approve" i tvivlstilfælde.`;
}

function extractJsonObject(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) throw new Error("no JSON object found in model output");
  return JSON.parse(text.slice(start, end + 1));
}

function isValidResult(value: unknown): value is Omit<AiReviewResult, "model"> {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (!["approve", "needs_changes", "uncertain"].includes(v.verdict as string)) return false;
  if (!Array.isArray(v.findings)) return false;
  if (typeof v.summary !== "string") return false;
  return v.findings.every(
    (f) =>
      typeof f === "object" &&
      f !== null &&
      typeof (f as Record<string, unknown>).criterion === "string" &&
      ["blocking", "minor", "ok"].includes((f as Record<string, unknown>).severity as string) &&
      typeof (f as Record<string, unknown>).note === "string",
  );
}

/**
 * Never throws — any failure (no API key, network error, malformed
 * model output) resolves to an "uncertain" verdict, per §7's "keep
 * uncertain or unresolved content unpublished until adequately reviewed."
 * The caller treats "uncertain" exactly like "needs_changes" for
 * publication purposes, just labeled honestly as unresolved rather than
 * as a confirmed defect.
 */
export async function reviewFamilyEducationalQuality(
  family: ExerciseFamilyDefinition<unknown, unknown>,
): Promise<AiReviewResult> {
  const uncertain = (summary: string): AiReviewResult => ({
    verdict: "uncertain",
    findings: [{ criterion: "ai_review_availability", severity: "blocking", note: summary }],
    summary,
    model: MODEL,
  });

  if (!process.env.ANTHROPIC_API_KEY) return uncertain("ANTHROPIC_API_KEY is not configured — AI review could not run.");

  try {
    const context = getLessonContext(family.supportedLessonCodes[0]);
    const prompt = buildPrompt(family, context);
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      // NOT `temperature: 0` — claude-sonnet-5-5 rejects it outright
      // ("`temperature` is deprecated for this model", confirmed via a
      // real 400 from the API, not assumed). This model's own sampling
      // already proved consistent enough across repeat calls on the same
      // prompt in manual testing; accepted as-is rather than fighting the
      // API for a knob it doesn't take.
      messages: [{ role: "user", content: prompt }],
    });
    // A response cut off by the token budget is truncated mid-JSON by
    // definition — treat it as unresolved rather than feed a broken
    // string to the parser and risk a confusing parse-error message.
    if (response.stop_reason === "max_tokens") {
      return uncertain(`AI review response was truncated at the ${MAX_TOKENS}-token budget before it finished.`);
    }
    // Extended thinking means content[0] is often a "thinking" block, not
    // the answer — find the actual text block rather than assuming index 0.
    const block = response.content.find((b) => b.type === "text");
    const text = block?.type === "text" ? block.text : "";
    const parsed = extractJsonObject(text);
    if (!isValidResult(parsed)) return uncertain("AI review response did not match the expected structured format.");
    return { ...parsed, model: MODEL };
  } catch (err) {
    return uncertain(`AI review call failed: ${err instanceof Error ? err.message : String(err)}`);
  }
}
