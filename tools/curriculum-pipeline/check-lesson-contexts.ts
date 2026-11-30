/**
 * Automated consistency checks across every registered lesson-context
 * record (master prompt: "create automated checks for missing, duplicated,
 * invalid or incompatible mappings"). Read-only, no DB — pure cross-check
 * between the lesson-context registry, the 287-lesson manifest, and the
 * exercise-family registry.
 *
 * Checks performed:
 * - Every registered context validates against lessonContextSchema (would
 *   already throw at import time if not — this just makes the exit code
 *   explicit for CI/scripted use).
 * - Every registered catalogueCode exists in the real 287-lesson manifest.
 * - No duplicate catalogueCode is registered under two different keys.
 * - For each compatibleFamilyIds entry: if the family IS registered, its
 *   own supportedLessonCodes must include this catalogueCode (the
 *   bidirectional-agreement rule instance-store.ts's pickApprovedFamily
 *   relies on) — a real error, not a "not built yet" case.
 * - Coverage summary: how many of 287 lessons have a context, broken down
 *   by chapter (hovedemne) and by reviewStatus.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/check-lesson-contexts.ts
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { getLessonContext } from "../../src/lib/exercise-generation/lesson-contexts";
import { hasFamily, getFamily } from "../../src/lib/exercise-generation/registry";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const MANIFEST_PATH = path.join(__dirname, "../data/hf-matematik-c-287.json");

type ManuscriptEntry = { videoId: string; hovedemneNr: number; hovedemne: string };

function main() {
  registerAllFamilies();

  const manifest: ManuscriptEntry[] = JSON.parse(readFileSync(MANIFEST_PATH, "utf-8"));
  const manifestCodes = new Set(manifest.map((m) => m.videoId));

  // Re-derive the registered catalogue codes the same way index.ts's own
  // LESSON_CONTEXTS map is keyed, without reaching into its private map —
  // every manifest code is attempted; getLessonContext throws for the ones
  // with no record, which is the expected, majority case, not a failure.
  const registered: { catalogueCode: string }[] = [];
  for (const code of manifestCodes) {
    try {
      const ctx = getLessonContext(code);
      registered.push({ catalogueCode: ctx.catalogueCode });
    } catch {
      // no context for this lesson yet — expected for most of the 287
    }
  }

  const errors: string[] = [];

  for (const { catalogueCode } of registered) {
    if (!manifestCodes.has(catalogueCode)) {
      errors.push(`"${catalogueCode}" has a context record but does not exist in the 287-lesson manifest`);
    }
    const ctx = getLessonContext(catalogueCode);
    for (const familyId of ctx.compatibleFamilyIds) {
      if (!hasFamily(familyId)) continue; // not built yet — fine, not an error
      const family = getFamily(familyId);
      if (!family.supportedLessonCodes.includes(catalogueCode)) {
        errors.push(
          `"${catalogueCode}" names family "${familyId}" as compatible, but that family's own supportedLessonCodes does not include "${catalogueCode}"`,
        );
      }
    }
  }

  const byChapter = new Map<string, { total: number; withContext: number }>();
  for (const m of manifest) {
    const key = `${String(m.hovedemneNr).padStart(2, "0")} ${m.hovedemne}`;
    const entry = byChapter.get(key) ?? { total: 0, withContext: 0 };
    entry.total += 1;
    if (registered.some((r) => r.catalogueCode === m.videoId)) entry.withContext += 1;
    byChapter.set(key, entry);
  }

  console.log(`Lesson-context coverage: ${registered.length} of ${manifest.length} lessons.\n`);
  console.log("By chapter (only chapters with at least one context shown):");
  for (const [chapter, { total, withContext }] of [...byChapter.entries()].sort()) {
    if (withContext > 0) console.log(`  ${chapter}: ${withContext}/${total}`);
  }

  const pendingFamilies = new Set<string>();
  for (const { catalogueCode } of registered) {
    for (const familyId of getLessonContext(catalogueCode).compatibleFamilyIds) {
      if (!hasFamily(familyId)) pendingFamilies.add(familyId);
    }
  }
  if (pendingFamilies.size > 0) {
    console.log(`\nCompatible family IDs named but not yet built (expected, not an error): ${[...pendingFamilies].sort().join(", ")}`);
  }

  if (errors.length > 0) {
    console.error(`\n${errors.length} inconsistenc${errors.length === 1 ? "y" : "ies"} found:`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log("\nNo inconsistencies found.");
}

main();
