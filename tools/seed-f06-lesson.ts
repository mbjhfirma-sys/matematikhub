/**
 * Authors and publishes F06 (Eksponentiel udvikling) — the first lesson
 * behind a delprøve-2-style activity type. Like D06, there is no
 * hand-authored Practise/Demonstrate question bank: the generator template
 * below is the only question_versions row this skill ever has, and both
 * modes generate a fresh modelling_task instance from it every time (see
 * pickOrGenerateForPractise / pickOrGenerateForDemonstrate in
 * src/lib/practice/service.ts). Mirrors seed-d06-lesson.ts's structure.
 */
import { eq } from "drizzle-orm";
import { db } from "../src/lib/db";
import {
  lessons,
  skills,
  tracks,
  trackLessonMappings,
  questionVersions,
  type ModellingTaskConfig,
  type ModellingTaskAnswerKey,
  type ModellingTaskGeneratorConfig,
} from "../src/lib/db/schema";

const EXPLANATION_DA = `En eksponentiel udvikling er en udvikling, hvor den samme procentdel lægges til (eller trækkes fra) for hver tidsenhed — modsat en lineær udvikling, hvor det samme faste tal lægges til.

Forskriften for en eksponentiel funktion er:

f(x) = b · aˣ

hvor b er begyndelsesværdien (værdien ved x = 0), og a er fremskrivningsfaktoren. Fremskrivningsfaktoren hænger sammen med vækstraten r (i procent) på denne måde:

a = 1 + r/100

Hvis a > 1 (altså r > 0), er der tale om vækst. Hvis 0 < a < 1 (altså r < 0), er der tale om en aftagende udvikling.

Når man kun kender to observationer — (x₀, y₀) og (x₁, y₁) — kan man bestemme fremskrivningsfaktoren ved:

a = (y₁/y₀)^(1/(x₁−x₀))

Når a er bestemt, kan modellen bruges til at forudsige en værdi længere ude, ved at indsætte det ønskede x i f(x) = y₀ · aˣ⁻ˣ⁰.`;

const WORKED_EXAMPLE_DA = `En bys indbyggertal var i år 0 på 2.000. 8 år senere var indbyggertallet vokset til 2.700.

Trin 1: Bestem fremskrivningsfaktoren a.
a = (2.700/2.000)^(1/8) = 1,35^(0,125) ≈ 1,0383

Trin 2: Omregn til vækstrate i procent.
r = (a − 1) · 100 ≈ 3,83 %

Trin 3: Brug modellen til at forudsige indbyggertallet om yderligere 4 år (år 12).
f(12) = 2.000 · 1,0383¹² ≈ 2.000 · 1,566 ≈ 3.132

Da a > 1 (og r > 0), er der tale om vækst.`;

const EXPLORE_GEOGEBRA_CONFIG = {
  appName: "graphing",
  // b and a are both draggable — a live demonstration of how the
  // begyndelsesværdi and fremskrivningsfaktor each independently shape the
  // graph, not just true for one worked example.
  setupCommands: ["b=Slider(50,500,10)", "a=Slider(0.5,1.5,0.01)", "f(x)=b*a^x"],
  promptDa: "Træk i b og a. Se hvordan begyndelsesværdien og fremskrivningsfaktoren hver især ændrer grafen.",
};

const GENERATOR_TEMPLATE_PROMPT = "[Skabelon] Eksponentiel udvikling fra to datapunkter";
const GENERATOR_TEMPLATE: ModellingTaskGeneratorConfig = {
  kind: "modelling_task",
  ratePercentRange: [-20, 25],
  startValueRange: [80, 3000],
  periodRange: [3, 10],
  predictionAheadRange: [2, 6],
};

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, "F06")).limit(1);
  if (!lesson) {
    throw new Error("F06 not found in lessons — run `npm run db:seed:catalogue` first.");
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
  if (!skill) throw new Error("F06's skill row not found.");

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
      activityType: "modelling_task",
      config: {
        scenarioDa: "",
        variableLabel: "",
        variableUnit: "",
        dataPoints: [],
        predictionX: 0,
      } satisfies ModellingTaskConfig,
      answerKey: { growthRatePercent: 0, predictedValue: 0, isGrowth: true } satisfies ModellingTaskAnswerKey,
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
    `F06 published: lesson content; generator template ${templateAdded ? "added" : "already present"}; ` +
      `mappings published across ${publishedCount}/${allTracks.length} tracks.`,
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
