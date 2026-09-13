import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic();
  }
  return client;
}

export const MODEL_ID = "claude-sonnet-5";
export const PROMPT_VERSION = "v1";

const TOOL_NAME = "generate_math_questions";

const generatedQuestionSchema = z.object({
  promptDa: z.string().min(1),
  difficulty: z.number().int().min(1).max(5),
  choices: z
    .array(z.object({ id: z.string().min(1), text: z.string().min(1) }))
    .min(3)
    .max(5),
  correctOptionId: z.string().min(1),
});

const generatedBatchSchema = z.object({
  questions: z.array(generatedQuestionSchema),
});

export type GeneratedQuestion = z.infer<typeof generatedQuestionSchema>;

export type TopicContext = {
  titleDa: string;
  descriptionDa: string | null;
  gradeDisplayNameDa: string;
  difficultyLevel: number;
};

function buildSystemPrompt(topic: TopicContext): string {
  return `Du er en erfaren dansk matematiklærer, der udarbejder quizspørgsmål til folkeskole- og gymnasieelever.

Emne: ${topic.titleDa}
Klassetrin: ${topic.gradeDisplayNameDa}
${topic.descriptionDa ? `Beskrivelse: ${topic.descriptionDa}` : ""}
Målrettet sværhedsgrad (1-5, hvor 1 er let og 5 er svært): omkring ${topic.difficultyLevel}

Regler for hvert spørgsmål:
- Spørgsmålet skal være fagligt korrekt og entydigt — der må kun være ét rigtigt svar.
- Skriv spørgsmål og svarmuligheder på dansk.
- Giv præcis 4 svarmuligheder (choices), medmindre præcis 3 giver bedre pædagogisk mening.
- Svarmulighederne skal have korte, unikke id'er (fx "a", "b", "c", "d").
- "correctOptionId" skal matche præcis ét af "choices"-id'erne.
- Fejlagtige svarmuligheder (distraktorer) skal være plausible — baseret på almindelige regnefejl, ikke åbenlyst forkerte.
- Variér spørgsmålstyper inden for emnet (regnestykker, sammenligninger, anvendte opgaver, begrebsforståelse).
- Undgå spørgsmål der ligner hinanden for meget.

Du skal altid svare ved at kalde værktøjet "${TOOL_NAME}" med det ønskede antal spørgsmål.`;
}

async function callClaude(
  systemPrompt: string,
  userMessage: string,
): Promise<unknown> {
  const response = await getClient().messages.create({
    model: MODEL_ID,
    max_tokens: 8192,
    thinking: { type: "adaptive" },
    output_config: { effort: "medium" },
    system: [
      {
        type: "text",
        text: systemPrompt,
        cache_control: { type: "ephemeral" },
      },
    ],
    tools: [
      {
        name: TOOL_NAME,
        description: "Returnér en liste af genererede matematikspørgsmål.",
        strict: true,
        input_schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  promptDa: { type: "string" },
                  difficulty: { type: "integer", minimum: 1, maximum: 5 },
                  choices: {
                    type: "array",
                    minItems: 3,
                    maxItems: 5,
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        text: { type: "string" },
                      },
                      required: ["id", "text"],
                      additionalProperties: false,
                    },
                  },
                  correctOptionId: { type: "string" },
                },
                required: [
                  "promptDa",
                  "difficulty",
                  "choices",
                  "correctOptionId",
                ],
                additionalProperties: false,
              },
            },
          },
          required: ["questions"],
          additionalProperties: false,
        },
      },
    ],
    tool_choice: { type: "tool", name: TOOL_NAME },
    messages: [{ role: "user", content: userMessage }],
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
  );
  if (!toolUse) {
    throw new Error("Claude did not return a tool_use block");
  }

  return toolUse.input;
}

function validateBatch(raw: unknown): GeneratedQuestion[] {
  const parsed = generatedBatchSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`Invalid AI output shape: ${parsed.error.message}`);
  }

  for (const q of parsed.data.questions) {
    const ids = q.choices.map((c) => c.id);
    if (new Set(ids).size !== ids.length) {
      throw new Error(`Question has duplicate choice ids: "${q.promptDa}"`);
    }
    if (!ids.includes(q.correctOptionId)) {
      throw new Error(
        `correctOptionId "${q.correctOptionId}" is not among the choices for: "${q.promptDa}"`,
      );
    }
  }

  return parsed.data.questions;
}

export async function generateQuestionsForQuiz(input: {
  count: number;
  topic: TopicContext;
  existingStems: string[];
}): Promise<GeneratedQuestion[]> {
  const systemPrompt = buildSystemPrompt(input.topic);
  const userMessage =
    `Generér ${input.count} nye, unikke spørgsmål.` +
    (input.existingStems.length > 0
      ? `\n\nUndgå at gentage eller minde for meget om disse eksisterende spørgsmål:\n` +
        input.existingStems.map((s) => `- ${s}`).join("\n")
      : "");

  async function attempt(): Promise<GeneratedQuestion[]> {
    const raw = await callClaude(systemPrompt, userMessage);
    return validateBatch(raw);
  }

  try {
    return await attempt();
  } catch {
    // At most one retry on a validation/shape failure, then surface the error.
    return await attempt();
  }
}
