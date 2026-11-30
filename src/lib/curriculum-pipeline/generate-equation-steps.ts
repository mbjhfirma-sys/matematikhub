import Anthropic from "@anthropic-ai/sdk";
import type { InteractiveExerciseContent } from "@/lib/db/schema";
import { validateInteractiveExerciseContent, type ContentValidationIssue } from "./validate";

// A harder, quality-critical, offline/batch task (unlike the real-time chat
// features' Haiku model) — can afford a stronger model since nothing here
// is on a user-facing response-time budget.
const MODEL = "claude-sonnet-5-5";
const MAX_TOKENS = 4000;
export const GENERATOR_VERSION = "equation-steps-v1";

export type GeneratedExercise = {
  titleDa: string;
  content: Extract<InteractiveExerciseContent, { kind: "equation_steps" }>;
};

export type GenerationResult =
  | { ok: true; exercises: GeneratedExercise[] }
  | { ok: false; reason: "api_error" | "parse_error" | "validation_failed"; detail: string; issues?: ContentValidationIssue[] };

function buildPrompt(lesson: {
  catalogueCode: string;
  hovedemne: string;
  underemne: string;
  laeringsmaal: string;
  manuskrift: string;
}, count: number): string {
  return `Du hjælper med at lave matematikøvelser til et dansk HF Matematik C-læringssystem.

LEKTION: ${lesson.catalogueCode} — "${lesson.underemne}" (hovedemne: ${lesson.hovedemne})

LÆRINGSMÅL:
${lesson.laeringsmaal}

MANUSKRIPT (det eleven allerede har set forklaret, brug det som grundlag — genbrug gerne de konkrete ligninger derfra, og lav ${count - 1} varianter i samme ånd):
${lesson.manuskrift}

OPGAVE: Generér præcis ${count} "equation_steps"-øvelser til denne lektion. Hver øvelse beder eleven om at løse én lineær førstegradsligning i x, trin for trin, ved at skrive hver omskrivning som sin egen linje.

Krav til hver øvelse:
- Ligningen skal være en ÆGTE lineær ligning i x (ikke andengradsligning, ikke med x i nævner på en måde der gør den ikke-lineær).
- Ligningen og metoden skal passe PRÆCIS til lektionens læringsmål ovenfor — ikke en generel ligning, men en der kræver netop den teknik lektionen handler om.
- promptDa: en kort instruktion på dansk, der beder eleven løse ligningen trin for trin og skrive hvert gyldigt regnetrin som sin egen linje, og trykke "Tjek trin" efter hver linje.
- startEquationLatex: selve ligningen, som en LaTeX-agtig streng uden mellemrum omkring lighedstegnet, fx "3x+7=22" eller "5x-1=3x+17".
- solutionX: den PRÆCISE numeriske løsning (almindeligt tal, kan være negativt eller en brøk som decimaltal hvis det bliver pænt, men løsningen SKAL være matematisk korrekt — tjek selv udregningen igennem, før du svarer).
- hintDa: ét kort hint der peger på det rigtige FØRSTE skridt, uden at afsløre hele løsningen.
- explanationDa: en kort opsummering af metoden (ikke kun facit), der vises når eleven har løst opgaven.

Svar KUN med et gyldigt JSON-array, intet andet, i nøjagtigt dette format:
[
  {
    "titleDa": "Øvelse N: kort titel",
    "content": {
      "type": "interactive_exercise",
      "kind": "equation_steps",
      "promptDa": "...",
      "startEquationLatex": "...",
      "solutionX": 0,
      "hintDa": "...",
      "explanationDa": "..."
    }
  }
]`;
}

function extractJson(text: string): unknown {
  const trimmed = text.trim();
  const start = trimmed.indexOf("[");
  const end = trimmed.lastIndexOf("]");
  if (start === -1 || end === -1 || end < start) throw new Error("no JSON array found in model output");
  return JSON.parse(trimmed.slice(start, end + 1));
}

/**
 * Generates draft equation_steps exercises for one lesson via the
 * Anthropic API, then runs every one through the SAME deterministic
 * validator real student submissions go through
 * (validateInteractiveExerciseContent, which itself re-solves the equation
 * via validateLinearEquationStep) before returning anything. The model
 * drafts; it is never the authority on whether the math is actually
 * correct — that's the point of this function existing at all.
 */
export async function generateEquationStepsExercises(
  lesson: { catalogueCode: string; hovedemne: string; underemne: string; laeringsmaal: string; manuskrift: string },
  count = 2,
): Promise<GenerationResult> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return { ok: false, reason: "api_error", detail: "ANTHROPIC_API_KEY is not configured" };
  }

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  let raw: unknown;
  try {
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "user", content: buildPrompt(lesson, count) }],
    });
    // claude-sonnet-5-5 can return a leading "thinking" block before the
    // actual text — content[0] is not reliably the text block, so find it
    // explicitly rather than assuming position.
    const block = response.content.find((b) => b.type === "text");
    const text = block?.type === "text" ? block.text : "";
    raw = extractJson(text);
  } catch (err) {
    return { ok: false, reason: "api_error", detail: err instanceof Error ? err.message : String(err) };
  }

  if (!Array.isArray(raw)) {
    return { ok: false, reason: "parse_error", detail: "model output was not a JSON array" };
  }

  const exercises: GeneratedExercise[] = [];
  const allIssues: ContentValidationIssue[] = [];
  for (const [i, item] of raw.entries()) {
    const candidate = item as { titleDa?: unknown; content?: unknown };
    if (typeof candidate.titleDa !== "string" || typeof candidate.content !== "object" || candidate.content === null) {
      allIssues.push({ field: `[${i}]`, message: "missing titleDa or content" });
      continue;
    }
    const content = candidate.content as Record<string, unknown>;
    if (
      content.type !== "interactive_exercise" ||
      content.kind !== "equation_steps" ||
      typeof content.startEquationLatex !== "string" ||
      typeof content.solutionX !== "number" ||
      typeof content.promptDa !== "string" ||
      typeof content.hintDa !== "string" ||
      typeof content.explanationDa !== "string"
    ) {
      allIssues.push({ field: `[${i}].content`, message: `malformed or missing required fields: ${JSON.stringify(content)}` });
      continue;
    }
    const typedContent = content as Extract<InteractiveExerciseContent, { kind: "equation_steps" }>;
    const check = validateInteractiveExerciseContent(typedContent);
    if (!check.valid) {
      allIssues.push(...check.issues.map((iss) => ({ field: `[${i}].${iss.field}`, message: iss.message })));
      continue;
    }
    exercises.push({ titleDa: candidate.titleDa, content: typedContent });
  }

  if (allIssues.length > 0) {
    return { ok: false, reason: "validation_failed", detail: `${allIssues.length} of ${raw.length} generated exercises failed validation`, issues: allIssues };
  }
  if (exercises.length === 0) {
    return { ok: false, reason: "parse_error", detail: "no valid exercises were produced" };
  }
  return { ok: true, exercises };
}
