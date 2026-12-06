/**
 * One-off manual seed for HF-MAT-C-18-01 and HF-MAT-C-18-02 —
 * deliberately NOT going through `runFreshLessonSeedBatch`. Both
 * lessons' own context names a related family only as a conceptual
 * neighbour, not a practice mechanism for the lesson itself: 18-01
 * teaches sketch-vs-construction conventions (the computable side/
 * vertex-naming skill it reinforces, `triangle-basics.opposite-side-
 * or-angle.v1`, is already HF-MAT-C-14-03's own lesson), and 18-02
 * teaches dynamic-geometry software TOOL USAGE (not itself a graded
 * mathematical skill). Same honest pattern as
 * HF-MAT-C-09-02/13-13/14-06/16-03/17-10.
 *
 * Direct DB check before writing this (never assumed): both lessons
 * have only a `video` block and zero completions.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter18-01-02-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CONTENT: Record<string, { workedExample: { problemDa: string; bodyDa: string }; reasoningCheck: { promptDa: string; options: { id: string; textDa: string; isCorrect: boolean }[]; explanationDa: string } }> = {
  "HF-MAT-C-18-01": {
    workedExample: {
      problemDa: "En trekant ABC skal have AB=6 cm, AC=4 cm, og vinkel A=50°. Lav en skitse, før du begynder at beregne eller konstruere.",
      bodyDa:
        "En skitse er en oversigtstegning — den viser, hvordan oplysningerne hænger sammen, men behøver ikke være tegnet i målestoksforhold. Det er noget andet end en geometrisk konstruktion, hvor målene skal passe præcist.\n\n" +
        "Vi sætter punktet A til venstre og B til højre, og tegner en linje mellem dem: AB=6 cm. AB ligger over for hjørnet C, og kan derfor også kaldes c.\n\n" +
        "Vi tegner en anden linje fra A opad mod højre og sætter punktet C på den: AC=4 cm. AC ligger over for B, og kan derfor også kaldes b.\n\n" +
        "Vinkel A er vinklen ved hjørnet A, mellem linjestykkerne AB og AC — vi tegner en lille vinkelbue ved A og skriver 50°. Til sidst forbinder vi B og C; den sidste side hedder a, fordi den ligger over for A.\n\n" +
        "Et andet eksempel: a=5 cm, b=12 cm, C=90°. Her markeres hjørnet C med en lille firkant (den rette vinkel). Siden a går mellem B og C, og siden b går mellem A og C — de er de to kateter. Den ukendte side c går mellem A og B. Havde den rette vinkel i stedet ligget ved A, ville det være en helt anden trekant, end opgaven beskriver.",
    },
    reasoningCheck: {
      promptDa: "En opgave oplyser, at en trekant ABC har en vinkel på 90° ved hjørnet B. En elev tegner en skitse og markerer i stedet den lille firkant (ret vinkel) ved hjørnet A, fordi den vinkel 'ser mest ret ud' på tegningen. Er det korrekt fremgangsmåde?",
      options: [
        {
          id: "no-mark-only-what-is-stated",
          textDa: "Nej — den lille firkant markeres KUN ved det hjørne, opgaven faktisk oplyser er 90°. Her er det B, ikke A. At markere ud fra, hvordan en skitse tilfældigvis ser ud, kan føre til en helt forkert trekant",
          isCorrect: true,
        },
        { id: "yes-visual-appearance-is-fine", textDa: "Ja, man kan godt markere den rette vinkel ud fra, hvordan den ser ud på tegningen", isCorrect: false },
        { id: "doesnt-matter-which-vertex", textDa: "Det er ligegyldigt, hvilket hjørne den rette vinkel markeres ved — det ændrer ikke på beregningen", isCorrect: false },
      ],
      explanationDa:
        "En skitse er ikke tegnet i målestoksforhold, så et hjørne kan sagtens 'se' ret ud, uden faktisk at være det — og omvendt. Man markerer udelukkende de mål, OPGAVEN selv oplyser (her: ret vinkel ved B), aldrig ud fra et visuelt indtryk af en upræcis skitse. At markere den rette vinkel ved det forkerte hjørne ville føre videre beregning (fx med Pythagoras) til at bruge de forkerte sider som kateter og hypotenuse, og dermed give et forkert resultat.",
    },
  },
  "HF-MAT-C-18-02": {
    workedExample: {
      problemDa: "Konstruér (ikke bare tegn frit) en trekant, hvor to sider har faste længder på 6 og 4 enheder, og vinklen mellem dem er 60°.",
      bodyDa:
        "En fri tegning i et dynamisk geometriprogram opfylder ikke nødvendigvis en bestemt opgaves betingelser — trækker man i et hjørne, ændrer sidelængder og vinkler sig uden begrænsning. En KONSTRUKTION bygger derimod på geometriske objekter, der er afhængige af hinanden, så programmet fastholder de givne mål, selv når figuren flyttes.\n\n" +
        "Vi begynder med punktet A. Med værktøjet til et linjestykke med given længde konstruerer vi AB med længden 6 — punkt B ligger nu PRÆCIS 6 enheder fra A, uanset hvordan figuren flyttes bagefter.\n\n" +
        "Dernæst konstrueres en vinkel på 60° ved A, med AB som det ene vinkelben — det giver en ny stråle i den rigtige retning (en stråle starter i ét punkt og fortsætter kun i én retning, modsat en uendelig linje).\n\n" +
        "Vi kender også, at AC skal være 4 — vi tegner derfor en cirkel med centrum A og radius 4. Alle punkter på denne cirkel ligger præcis 4 enheder fra A. Skæringspunktet mellem cirklen og strålen kalder vi C.\n\n" +
        "Vi forbinder B og C. Trekanten er nu konstrueret, og vi kan bruge måleværktøjet til at KONTROLLERE, at AB=6, AC=4, og vinklen ved A=60° — alle tre mål er bevaret, fordi de er indbygget i selve konstruktionen, ikke placeret på øjemål.\n\n" +
        "Hvorfor en cirkel, i stedet for bare at placere C på øjemål, der hvor afstanden 'ser ud til' at være 4? Fordi cirklen SIKRER, at afstanden fra A bliver præcis 4 — en placering på øjemål ville ikke bevare dette mål, hvis figuren senere flyttes eller drejes.",
    },
    reasoningCheck: {
      promptDa: "En elev skal konstruere et punkt C, der ligger præcis 5 enheder fra et givet punkt A. Eleven overvejer enten (1) at placere C på øjemål, der hvor afstanden ser rigtig ud, eller (2) at konstruere en cirkel med centrum A og radius 5 og vælge et punkt på den. Hvilken metode er en ægte GEOMETRISK KONSTRUKTION?",
      options: [
        {
          id: "circle-is-construction",
          textDa: "Metode 2 (cirklen) — ethvert punkt på en cirkel med centrum A og radius 5 ligger PRÆCIS 5 enheder fra A, og det mål bevares automatisk, selv hvis figuren senere flyttes eller drejes. Metode 1 (øjemål) bevarer ikke målet og er ikke en konstruktion",
          isCorrect: true,
        },
        { id: "both-equally-valid", textDa: "Begge metoder er lige gode konstruktioner, så længe det færdige billede ser rigtigt ud", isCorrect: false },
        { id: "eyeballing-is-construction", textDa: "Metode 1 (øjemål) er den rigtige konstruktion, fordi den er hurtigere", isCorrect: false },
      ],
      explanationDa:
        "En geometrisk konstruktion bygger på objekter, der er AFHÆNGIGE af hinanden, og som derfor fastholder en bestemt egenskab, uanset hvordan figuren efterfølgende flyttes eller drejes. En cirkel med centrum A og radius 5 definerer PRÆCIS den mængde af punkter, der ligger 5 enheder fra A — vælger man C på denne cirkel, er afstanden AC=5 garanteret, uanset hvad der sker med figuren bagefter. Placeres C i stedet på øjemål (uden en cirkel eller et andet afhængigt værktøj), er afstanden kun tilnærmelsesvis rigtig, og den bevares slet ikke, hvis man trækker i et af de andre punkter.",
    },
  },
};

async function seedOne(catalogueCode: string, dryRun: boolean): Promise<void> {
  const content = CONTENT[catalogueCode];
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) {
    console.error(`SKIP ${catalogueCode}: lesson not found`);
    return;
  }

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyHasWorkedExample = blocks.some((b) => b.blockType === "worked_example" || b.titleDa === "Løst eksempel");
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasWorkedExample || alreadyHasReasoningCheck) {
    console.error(`SKIP ${catalogueCode}: already has real content (workedExample=${alreadyHasWorkedExample}, reasoningCheck=${alreadyHasReasoningCheck})`);
    return;
  }

  const completions = await db
    .select()
    .from(lessonContentBlockCompletions)
    .where(inArray(lessonContentBlockCompletions.blockId, blocks.map((b) => b.id)));
  if (completions.length > 0) {
    console.error(`SKIP ${catalogueCode}: ${completions.length} existing completion(s) — refusing to touch real student history`);
    return;
  }

  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;

  if (dryRun) {
    console.log(`[dry-run] OK ${catalogueCode}: would insert 1 worked_example + 1 "Forstå hvorfor" reasoning block. No rows written.`);
    return;
  }

  await db.batch([
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "worked_example",
      titleDa: "Løst eksempel",
      content: { type: "worked_example", problemDa: content.workedExample.problemDa, bodyDa: content.workedExample.bodyDa },
      sortOrder: nextSortOrder,
      publicationStatus: "published",
    }),
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: { type: "knowledge_check", promptDa: content.reasoningCheck.promptDa, options: content.reasoningCheck.options, explanationDa: content.reasoningCheck.explanationDa },
      sortOrder: nextSortOrder + 1,
      publicationStatus: "published",
    }),
  ]);

  console.log(`  OK ${catalogueCode}: inserted worked_example + "Forstå hvorfor" reasoning block.`);
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  for (const code of ["HF-MAT-C-18-01", "HF-MAT-C-18-02"]) {
    await seedOne(code, dryRun);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
