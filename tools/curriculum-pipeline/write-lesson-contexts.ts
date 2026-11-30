/**
 * Materializes AI-extracted lesson-context data into the real, typed
 * `src/lib/exercise-generation/lesson-contexts/*.ts` records this codebase
 * already runs on — the deterministic half of the context-extraction
 * pipeline (master prompt: "build the reusable manuscript context
 * extraction pipeline"). The reasoning half — reading a lesson's real
 * manuscript and producing its learning objective, concepts, definitions,
 * formulas, worked examples, etc. — is not something this script does
 * mechanically (that would risk inventing teaching content); it is done by
 * whoever/whatever calls this tool, and handed in as a JSON array matching
 * `ExerciseLessonContext` (see any file in lesson-contexts/ for the shape).
 * This script only validates, writes, and re-registers.
 *
 * What it does, per input record:
 * 1. Confirms the catalogueCode exists in the real 287-lesson manifest
 *    (tools/data/hf-matematik-c-287.json) — refuses to create a context
 *    for a lesson that doesn't exist.
 * 2. Validates the record against `lessonContextSchema` (Zod) — refuses to
 *    write anything that wouldn't pass the same runtime check every
 *    hand-written context already goes through at module load.
 * 3. Writes `src/lib/exercise-generation/lesson-contexts/<slug>.ts`,
 *    following the exact hand-written convention (default export, a
 *    `lessonContextSchema.parse(...)` call, a doc comment naming the
 *    lesson and noting it's pipeline-extracted).
 * 4. Regenerates `lesson-contexts/index.ts` from every `.ts` file actually
 *    present in the directory (except itself) — still an explicit,
 *    git-diffable map (so a missing context still fails loudly at
 *    `getLessonContext`), just mechanically kept in sync instead of
 *    hand-edited, since hand-editing a 287-entry map does not scale.
 *
 * Idempotent: rerunning with the same catalogueCode overwrites that one
 * file and regenerates the index; it never touches any other lesson's file.
 *
 * Usage:
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/write-lesson-contexts.ts <path-to-json-array>
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { lessonContextSchema, type ExerciseLessonContext } from "../../src/lib/exercise-generation/types";

const LESSON_CONTEXTS_DIR = path.join(__dirname, "../../src/lib/exercise-generation/lesson-contexts");
const MANIFEST_PATH = path.join(__dirname, "../data/hf-matematik-c-287.json");

type ManuscriptEntry = { videoId: string; hovedemne: string; underemne: string };

function catalogueCodeToSlug(catalogueCode: string): string {
  return catalogueCode.toLowerCase();
}

function slugToCatalogueCode(slug: string): string {
  return slug.toUpperCase();
}

function tsLiteral(value: string): string {
  return JSON.stringify(value);
}

function tsArrayLiteral(values: readonly string[]): string {
  if (values.length === 0) return "[]";
  return `[\n${values.map((v) => `      ${tsLiteral(v)},`).join("\n")}\n    ]`;
}

function renderContextFile(context: ExerciseLessonContext, manuscript: ManuscriptEntry): string {
  const varName = "context_" + catalogueCodeToSlug(context.catalogueCode).replace(/-/g, "_");
  return `import { lessonContextSchema, type ExerciseLessonContext } from "../types";

/**
 * Lesson context record for ${context.catalogueCode} ("${manuscript.underemne}",
 * chapter "${manuscript.hovedemne}") — extracted from its real manuscript
 * (tools/data/hf-matematik-c-287.json, videoId === catalogueCode) by the
 * curriculum-context extraction pipeline
 * (tools/curriculum-pipeline/write-lesson-contexts.ts). reviewStatus
 * "ai_extracted": no independent human educator review has happened yet —
 * do not change this to "human_reviewed" without that review actually
 * occurring.
 */
const ${varName}: ExerciseLessonContext = {
  catalogueCode: ${tsLiteral(context.catalogueCode)},
  sourceStatus: ${tsLiteral(context.sourceStatus)},
  reviewStatus: ${tsLiteral(context.reviewStatus)},
  learningObjective: ${tsLiteral(context.learningObjective)},
  definitions: ${tsArrayLiteral(context.definitions)},
  conceptsIntroduced: ${tsArrayLiteral(context.conceptsIntroduced)},
  formulasTaught: ${tsArrayLiteral(context.formulasTaught)},
  notationTaught: ${tsArrayLiteral(context.notationTaught)},
  calculationMethodsTaught: ${tsArrayLiteral(context.calculationMethodsTaught)},
  workedExamples: ${tsArrayLiteral(context.workedExamples)},
  prerequisiteConcepts: ${tsArrayLiteral(context.prerequisiteConcepts)},
  excludedConcepts: ${tsArrayLiteral(context.excludedConcepts)},
  expectedAbilities: ${tsArrayLiteral(context.expectedAbilities)},
  compatibleFamilyIds: ${tsArrayLiteral(context.compatibleFamilyIds)},
};

lessonContextSchema.parse(${varName});

export default ${varName};
`;
}

function regenerateIndex(): void {
  const files = readdirSync(LESSON_CONTEXTS_DIR)
    .filter((f) => f.endsWith(".ts") && f !== "index.ts")
    .sort();

  const imports = files
    .map((f) => {
      const slug = f.replace(/\.ts$/, "");
      const varName = "ctx_" + slug.replace(/-/g, "_");
      return `import ${varName} from "./${slug}";`;
    })
    .join("\n");

  const entries = files
    .map((f) => {
      const slug = f.replace(/\.ts$/, "");
      const varName = "ctx_" + slug.replace(/-/g, "_");
      return `  ${tsLiteral(slugToCatalogueCode(slug))}: ${varName},`;
    })
    .join("\n");

  const content = `import type { ExerciseLessonContext } from "../types";
${imports}

/** One registered record per lesson that has a manuscript-aligned lesson
 * context built for it. Auto-generated by
 * tools/curriculum-pipeline/write-lesson-contexts.ts from every file in
 * this directory — do not hand-edit this map; add/update a context by
 * running that tool, which regenerates this file. Still an explicit map
 * (not a runtime directory scan), so a missing record fails loudly
 * (\`getLessonContext\` throws) rather than silently serving no context. */
const LESSON_CONTEXTS: Record<string, ExerciseLessonContext> = {
${entries}
};

export function getLessonContext(catalogueCode: string): ExerciseLessonContext {
  const context = LESSON_CONTEXTS[catalogueCode];
  if (!context) throw new Error(\`no lesson context record exists yet for \${catalogueCode}\`);
  return context;
}

/** Non-throwing counterpart — for call sites reached for EVERY lesson
 * (e.g. explore/page.tsx deciding whether to offer a dynamic step), where
 * "no context yet" is the normal, expected state for most of the 287
 * lessons, not a programming error. getLessonContext stays throwing for
 * call sites only ever reached once a context is already known to exist
 * (generation), where a missing one WOULD be a real bug worth failing
 * loudly on. */
export function getLessonContextOrNull(catalogueCode: string): ExerciseLessonContext | null {
  return LESSON_CONTEXTS[catalogueCode] ?? null;
}
`;

  writeFileSync(path.join(LESSON_CONTEXTS_DIR, "index.ts"), content);
}

function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error("Usage: write-lesson-contexts.ts <path-to-json-array>");
    process.exit(1);
  }

  const manifest: ManuscriptEntry[] = JSON.parse(readFileSync(MANIFEST_PATH, "utf-8"));
  const manifestByCode = new Map(manifest.map((m) => [m.videoId, m]));

  const input: unknown[] = JSON.parse(readFileSync(inputPath, "utf-8"));
  if (!Array.isArray(input) || input.length === 0) {
    console.error("input must be a non-empty JSON array");
    process.exit(1);
  }

  const errors: string[] = [];
  const toWrite: { context: ExerciseLessonContext; manuscript: ManuscriptEntry }[] = [];

  for (const [i, raw] of input.entries()) {
    const parsed = lessonContextSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(`entry ${i}: schema validation failed:\n${parsed.error.issues.map((iss) => `  - ${iss.path.join(".")}: ${iss.message}`).join("\n")}`);
      continue;
    }
    const manuscript = manifestByCode.get(parsed.data.catalogueCode);
    if (!manuscript) {
      errors.push(`entry ${i}: catalogueCode "${parsed.data.catalogueCode}" does not exist in the 287-lesson manifest`);
      continue;
    }
    toWrite.push({ context: parsed.data, manuscript });
  }

  if (errors.length > 0) {
    console.error(`${errors.length} entr${errors.length === 1 ? "y" : "ies"} rejected — writing nothing:\n`);
    console.error(errors.join("\n\n"));
    process.exit(1);
  }

  for (const { context, manuscript } of toWrite) {
    const slug = catalogueCodeToSlug(context.catalogueCode);
    const filePath = path.join(LESSON_CONTEXTS_DIR, `${slug}.ts`);
    writeFileSync(filePath, renderContextFile(context, manuscript));
    console.log(`wrote ${slug}.ts (${context.catalogueCode})`);
  }

  regenerateIndex();
  console.log(`\nregenerated index.ts — ${toWrite.length} record(s) written/updated.`);
}

main();
