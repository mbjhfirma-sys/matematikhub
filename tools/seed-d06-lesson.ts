/**
 * Authors and publishes D06 (Tangentens ligning) — the lesson behind the
 * Opgaveløser page. Unlike A02/A06, there is no hand-authored Practise or
 * Demonstrate question bank here: the generator template below is the only
 * question_versions row this skill ever has. Both modes generate a fresh
 * tangent-line instance from it every time (see pickOrGenerateForPractise /
 * pickOrGenerateForDemonstrate in src/lib/practice/service.ts), by design —
 * infinite variants is the entire point of this activity type, not a gap to
 * fill in later. Mirrors seed-a02-lesson.ts's idempotent structure.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  lessons,
  skills,
  tracks,
  trackLessonMappings,
  questionVersions,
  type TangentLineConfig,
  type TangentLineAnswerKey,
  type TangentLineGeneratorConfig,
} from "../src/lib/db/schema";

const EXPLANATION_DA = `En tangent til en graf i et punkt P er den rette linje, der "rører" grafen i præcis dette punkt og har samme hældning som grafen dér.

Tangentens ligning i røringspunktet P(x₀, f(x₀)) er givet ved:

y = a · (x − x₀) + y₀

hvor a = f'(x₀) er hældningen (differentialkvotienten i x₀), og y₀ = f(x₀) er funktionsværdien i x₀.

For at bestemme tangentens ligning skal du derfor:
1. Beregne y₀ = f(x₀) — indsæt x₀ i forskriften for f.
2. Differentiere f og indsætte x₀ for at finde hældningen a = f'(x₀).
3. Indsætte a, x₀ og y₀ i tangentformlen og reducere til formen y = ax + b.`;

const WORKED_EXAMPLE_DA = `Bestem tangentens ligning til grafen for f(x) = x² − 2x − 1 i punktet med x₀ = 3.

Trin 1: Beregn y₀ = f(3).
f(3) = 3² − 2·3 − 1 = 9 − 6 − 1 = 2
Røringspunktet er altså P(3, 2).

Trin 2: Differentiér f, og find hældningen.
f'(x) = 2x − 2
a = f'(3) = 2·3 − 2 = 4

Trin 3: Indsæt a, x₀ og y₀ i tangentformlen.
y = a(x − x₀) + y₀ = 4(x − 3) + 2 = 4x − 12 + 2 = 4x − 10

Tangentens ligning er y = 4x − 10.`;

const EXPLORE_GEOGEBRA_CONFIG = {
  appName: "graphing",
  // Tangent(x_0, f) is GeoGebra's own built-in, not a manually re-derived
  // formula — t stays the true tangent for every x₀ the student drags to,
  // the same "always true, not just for the one worked example" idea A02's
  // Explore config uses.
  setupCommands: ["x_0=Slider(-2,3,0.5)", "f(x)=x^2-2x-1", "t=Tangent(x_0,f)", "P=(x_0,f(x_0))"],
  promptDa: "Træk i x₀. Tangentlinjen t opdaterer sig automatisk, så den altid rører grafen i det nye punkt P.",
};

// Practise and Demonstrate both generate every instance from this one
// template — status stays "draft" so pickNextQuestion's status='published'
// filter never serves the template row itself (same convention A02/A06
// use for their own generator templates).
const GENERATOR_TEMPLATE_PROMPT = "[Skabelon] Tangentens ligning for f(x)=ax²+bx+c";
const GENERATOR_TEMPLATE: TangentLineGeneratorConfig = {
  kind: "tangent_line",
  aRange: [-2, 2],
  bRange: [-6, 6],
  cRange: [-6, 6],
  x0Range: [-3, 4],
};

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "D06")).limit(1);
  if (!lesson) {
    throw new Error("D06 not found in lessons — run `npm run db:seed:catalogue` first.");
  }

  await db
    .update(lessons)
    .set({
      status: "published",
      explanationDa: EXPLANATION_DA,
      workedExampleDa: WORKED_EXAMPLE_DA,
      exploreGeogebraConfig: EXPLORE_GEOGEBRA_CONFIG,
    })
    .where(eq(lessons.id, lesson.id));

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) throw new Error("D06's skill row not found.");

  const [existingTemplate] = await db
    .select({ id: questionVersions.id })
    .from(questionVersions)
    .where(eq(questionVersions.promptDa, GENERATOR_TEMPLATE_PROMPT))
    .limit(1);

  let templateAdded = false;
  if (!existingTemplate) {
    await db.insert(questionVersions).values({
      skillId: skill.id,
      promptDa: GENERATOR_TEMPLATE_PROMPT,
      activityType: "tangent_line",
      config: { a: 1, b: 0, c: 0, x0: 0 } satisfies TangentLineConfig,
      answerKey: { targetSimplifiedLatex: "" } satisfies TangentLineAnswerKey,
      status: "draft",
      generatorConfig: GENERATOR_TEMPLATE,
    });
    templateAdded = true;
  }

  const allTracks = await db.select().from(tracks);
  const mappings = await db
    .select()
    .from(trackLessonMappings)
    .where(eq(trackLessonMappings.lessonId, lesson.id));
  let publishedCount = 0;
  for (const track of allTracks) {
    const mapping = mappings.find((m) => m.trackId === track.id);
    if (mapping) {
      await db
        .update(trackLessonMappings)
        .set({ publicationStatus: "published" })
        .where(eq(trackLessonMappings.id, mapping.id));
      publishedCount++;
    }
  }

  console.log(
    `D06 published: lesson content; generator template ${templateAdded ? "added" : "already present"}; ` +
      `mappings published across ${publishedCount}/${allTracks.length} tracks.`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
