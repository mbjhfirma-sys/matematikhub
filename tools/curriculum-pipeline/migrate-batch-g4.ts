/**
 * Fourth batch of Priority G ("progressive curriculum migration") —
 * completes chapter "Algebra og bogstavregning" (04) by fixing its
 * remaining lessons still on the generic structured_task template. Same
 * shared-config-array shape as the earlier batches.
 *
 * All 5 lessons share the confirmed shape: an approved exercise family,
 * no teaching activity. No family code is changed in this batch.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-batch-g4.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

type KnowledgeCheckOption = { id: string; textDa: string; isCorrect: boolean };
type LessonFix = {
  catalogueCode: string;
  familyId: string;
  generatorVersion: string;
  workedExample: { problemDa: string; bodyDa: string };
  reasoningCheck: { promptDa: string; options: KnowledgeCheckOption[]; explanationDa: string };
};

const FIXES: LessonFix[] = [
  {
    catalogueCode: "HF-MAT-C-04-02",
    familyId: "algebra-basics.identify-terms.v1",
    generatorVersion: "algebra-basics-identify-terms-v1",
    workedExample: {
      problemDa: "Udregn værdien af 4x² − 2x + 7 for x=3, og forklar hvorfor 3x betyder 3·x og ikke 3+x.",
      bodyDa:
        "Et algebraisk udtryk er bygget af led, adskilt af plus eller minus. I 4x²−2x+7 er leddene 4x², −2x og 7.\n\n" +
        "Et gangetegn mellem et tal og en variabel udelades normalt: 3x betyder 3·x (IKKE 3+x) — koefficienten 3 fortæller, hvor mange gange vi har variablen x.\n\n" +
        "For x=3 indsættes værdien i hvert led: 4x²−2x+7 = 4·3²−2·3+7 = 4·9−6+7 = 36−6+7 = 37.\n\n" +
        "7 er et konstant led — det indeholder ingen variabel og ændrer sig ikke, uanset hvilken værdi x har.",
    },
    reasoningCheck: {
      promptDa: "Betyder 3x det samme som 3+x?",
      options: [
        { id: "no-multiplication", textDa: "Nej — 3x betyder 3·x (3 gange x), gangetegnet er bare udeladt; 3+x er en helt anden sum", isCorrect: true },
        { id: "yes-same", textDa: "Ja, de betyder det samme", isCorrect: false },
        { id: "yes-if-positive", textDa: "Ja, men kun hvis x er et positivt tal", isCorrect: false },
      ],
      explanationDa: "3x er en forkortet skrivemåde for 3·x — koefficienten 3 ganges med variablen x. 3+x er derimod en SUM af 3 og x, et helt andet udtryk. For x=5 giver 3x=15, men 3+x=8 — de er ikke ens.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-04-04",
    familyId: "algebra-expand.distribute.v1",
    generatorVersion: "algebra-expand-v1",
    workedExample: {
      problemDa: "Gang parentesen ud: −2(3x−4+1), og forklar hvorfor ALLE led i parentesen skal ganges med faktoren udenfor.",
      bodyDa:
        "Den distributive lov siger: a(b+c) = a·b + a·c — faktoren udenfor parentesen skal ganges med HVERT led inde i parentesen, ikke kun det første.\n\n" +
        "−2(3x−4+1): gang −2 med hvert af de tre led: −2·3x=−6x, −2·(−4)=8, −2·1=−2. Lægges sammen: −6x+8−2 = −6x+6.\n\n" +
        "Et typisk fejltrin er kun at gange det FØRSTE led og lade resten stå uændret — det ville fejlagtigt give −6x−4+1=−6x−3, et andet (forkert) resultat.\n\n" +
        "Tjek med x=1: det oprindelige udtryk −2(3·1−4+1)=−2·0=0; det udregnede udtryk −6·1+6=0 ✓ — de stemmer, mens den forkerte genvej ville give −6−3=−9.",
    },
    reasoningCheck: {
      promptDa: "Skal man gange faktoren udenfor parentesen med ALLE led inde i parentesen, eller kun det første?",
      options: [
        { id: "all-terms", textDa: "Alle led — hvis man kun ganger det første led og lader resten stå, bliver resultatet forkert", isCorrect: true },
        { id: "only-first", textDa: "Kun det første led", isCorrect: false },
        { id: "only-with-variable", textDa: "Kun de led, der har en variabel", isCorrect: false },
      ],
      explanationDa: "Den distributive lov kræver, at faktoren udenfor ganges med HVERT led i parentesen. −2(3x−4+1) giver −6x+6, mens den forkerte genvej (kun gange det første led) ville fejlagtigt give −6x−3 — et andet, forkert resultat.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-04-05",
    familyId: "algebra-expand.negative-sign.v1",
    generatorVersion: "algebra-expand-v1",
    workedExample: {
      problemDa: "Reducér 5x − (2x−3), og forklar hvorfor BÅDE led i parentesen skifter fortegn.",
      bodyDa:
        "Minus foran en parentes svarer til at gange hele parentesen med −1 — det betyder, at ALLE led i parentesen skifter fortegn, ikke kun det første.\n\n" +
        "5x−(2x−3) = 5x−2x+3 = 3x+3. Bemærk, at 2x (som er positivt) bliver til −2x, OG at −3 (som allerede er negativt) bliver til +3.\n\n" +
        "Et typisk fejltrin er kun at skifte fortegn på det FØRSTE led i parentesen og lade resten stå uændret — det ville fejlagtigt give 5x−2x−3=3x−3, et andet (forkert) resultat.\n\n" +
        "Tjek med x=4: det oprindelige udtryk 5·4−(2·4−3)=20−5=15; det udregnede udtryk 3·4+3=15 ✓ — mens den forkerte genvej (3x−3) ville give 12−3=9.",
    },
    reasoningCheck: {
      promptDa: "Når man fjerner en parentes med minus foran, som i 5x−(2x−3), hvad sker der med fortegnene inde i parentesen?",
      options: [
        { id: "all-flip", textDa: "ALLE led i parentesen skifter fortegn — også et led der allerede er negativt (−3 bliver til +3)", isCorrect: true },
        { id: "only-first-flips", textDa: "Kun det første led i parentesen skifter fortegn", isCorrect: false },
        { id: "only-positive-flip", textDa: "Kun de led, der i forvejen er positive, skifter fortegn", isCorrect: false },
      ],
      explanationDa: "Minus foran en parentes svarer til at gange hele parentesen med −1, så ALLE led skifter fortegn. 5x−(2x−3)=5x−2x+3=3x+3 — både det positive 2x og det negative −3 skifter fortegn, ikke kun det første led.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-04-06",
    familyId: "algebra-expand.binomial-product.v1",
    generatorVersion: "algebra-expand-v1",
    workedExample: {
      problemDa: "Gang parenteserne (x+2)(x+3) ud, og forklar hvorfor man får FIRE produkter, ikke to.",
      bodyDa:
        "(a+b)(c+d) = ac+ad+bc+bd — hvert led i den første parentes skal ganges med HVERT led i den anden parentes, hvilket giver fire produkter i alt.\n\n" +
        "(x+2)(x+3): x·x=x², x·3=3x, 2·x=2x, 2·3=6. Lægges sammen: x²+3x+2x+6 = x²+5x+6 (efter at have samlet de ens x-led).\n\n" +
        "Et typisk fejltrin er kun at gange 'første med første' og 'sidste med sidste' (x·x=x² og 2·3=6) og glemme de to KRYDS-produkter (x·3 og 2·x) — det ville fejlagtigt give kun x²+6, uden de vigtige x-led.\n\n" +
        "Tjek med x=1: det oprindelige udtryk (1+2)(1+3)=3·4=12; det udregnede udtryk 1+5+6=12 ✓ — mens den forkerte genvej (kun x²+6) ville give 1+6=7, hvilket IKKE stemmer.",
    },
    reasoningCheck: {
      promptDa: "Hvor mange produkter får man, når man ganger (x+2)(x+3) ud?",
      options: [
        { id: "four", textDa: "Fire — hvert led i den første parentes ganges med hvert led i den anden (x·x, x·3, 2·x, 2·3)", isCorrect: true },
        { id: "two", textDa: "To — kun 'første med første' og 'sidste med sidste'", isCorrect: false },
        { id: "three", textDa: "Tre, fordi et af produkterne altid er ens med et andet", isCorrect: false },
      ],
      explanationDa: "Hvert led i den første parentes skal ganges med hvert led i den anden, hvilket giver fire produkter: x·x, x·3, 2·x og 2·3. Glemmer man de to krydsprodukter (x·3 og 2·x), får man fejlagtigt kun x²+6=7 for x=1, mens det korrekte resultat er x²+5x+6=12.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-04-07",
    familyId: "algebra-basics.substitute-value.v1",
    generatorVersion: "algebra-basics-substitute-value-v1",
    workedExample: {
      problemDa: "Udregn −x² + 2x for x=−3, og forklar hvorfor det IKKE giver samme resultat som (−x)² ville.",
      bodyDa:
        "Når man indsætter en værdi for en variabel, skal man bevare udtrykkets parenteser og fortegn nøjagtigt som de står i det oprindelige udtryk.\n\n" +
        "−x²+2x med x=−3: −x² betyder −(x²), altså minus af 'x i anden' — IKKE (−x)². Udregningen bliver: −(−3)²+2·(−3) = −9+(−6) = −15.\n\n" +
        "Hvis man i stedet (forkert) satte hele det indsatte tal i anden MED fortegnet, altså (−3)²=9, ville man fejlagtigt få +9−6=3 — et helt andet og forkert svar.\n\n" +
        "−x² og (−x)² er to forskellige udtryk: −x² er altid minus kvadratet af x, mens (−x)² altid er ikke-negativt (kvadratet af −x). For x=−3 giver −x²=−9, men (−x)²=9.",
    },
    reasoningCheck: {
      promptDa: "Giver −x² og (−x)² samme resultat for x=−3?",
      options: [
        { id: "opposite", textDa: "Nej — −x²=−(−3)²=−9, men (−x)²=(−(−3))²=3²=9; de er modsatte tal", isCorrect: true },
        { id: "both-negative", textDa: "Ja, begge giver −9", isCorrect: false },
        { id: "both-positive", textDa: "Ja, begge giver 9", isCorrect: false },
      ],
      explanationDa: "−x² betyder −(x²): kvadrer x først, og sæt derefter minus for resultatet. (−x)² betyder: sæt minus for x først, og kvadrer derefter. For x=−3 giver −x²=−((−3)²)=−9, mens (−x)²=(3)²=9 — modsatte tal, fordi parentesen ændrer hvilken del af udtrykket der kvadreres.",
    },
  },
];

type VerifiedLesson = {
  lessonId: string;
  workedExample: typeof lessonContentBlocks.$inferSelect;
  toDelete: (typeof lessonContentBlocks.$inferSelect)[];
};

async function checkLesson(fix: LessonFix): Promise<{ ok: true; verified: VerifiedLesson } | { ok: false; reason: string }> {
  const familyStatus = await getFamilyApprovalStatus(fix.familyId, fix.generatorVersion);
  if (familyStatus !== "approved") {
    return { ok: false, reason: `${fix.familyId}@${fix.generatorVersion} is "${familyStatus}", not "approved"` };
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, fix.catalogueCode)).limit(1);
  if (!lesson) return { ok: false, reason: "lesson not found" };

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  const toDelete = blocks.filter((b) => /^Selvstændig opgave \d+$/.test(b.titleDa ?? ""));
  const alreadyFixed = blocks.some((b) => b.titleDa === "Forstå hvorfor");

  if (alreadyFixed) return { ok: false, reason: 'already has a "Forstå hvorfor" block — refusing to assume pre-fix shape' };
  if (!workedExample || toDelete.length !== 6) {
    return { ok: false, reason: `unexpected block shape (workedExample=${!!workedExample}, toDelete=${toDelete.length}, expected 6)` };
  }

  const touchedIds = [workedExample.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    return { ok: false, reason: `${existingCompletions.length} completion row(s) exist on touched blocks — refusing to touch real student history` };
  }

  return { ok: true, verified: { lessonId: lesson.id, workedExample, toDelete } };
}

async function processLesson(fix: LessonFix): Promise<{ ok: boolean; reason?: string }> {
  const checked = await checkLesson(fix);
  if (!checked.ok) return checked;
  const { lessonId, workedExample, toDelete } = checked.verified;

  await db
    .update(lessonContentBlocks)
    .set({
      blockType: "worked_example",
      content: { type: "worked_example", problemDa: fix.workedExample.problemDa, bodyDa: fix.workedExample.bodyDa },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: fix.reasoningCheck.promptDa,
      options: fix.reasoningCheck.options,
      explanationDa: fix.reasoningCheck.explanationDa,
    },
    sortOrder: workedExample.sortOrder + 1,
    publicationStatus: "published",
  });

  await db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, toDelete.map((b) => b.id)));

  return { ok: true };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  registerAllFamilies();

  for (const fix of FIXES) {
    if (dryRun) {
      const checked = await checkLesson(fix);
      if (checked.ok) {
        console.log(`[dry-run] OK ${fix.catalogueCode}: would convert "Løst eksempel" to worked_example, add 1 "Forstå hvorfor" reasoning block, delete 6 "Selvstændig opgave" blocks. No rows written.`);
      } else {
        console.error(`[dry-run] SKIP ${fix.catalogueCode}: ${checked.reason}`);
      }
      continue;
    }
    const result = await processLesson(fix);
    if (result.ok) {
      console.log(`  OK ${fix.catalogueCode}: worked example -> real worked_example; deleted 6 redundant blocks; added 1 reasoning block.`);
    } else {
      console.error(`  SKIP ${fix.catalogueCode}: ${result.reason}`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
