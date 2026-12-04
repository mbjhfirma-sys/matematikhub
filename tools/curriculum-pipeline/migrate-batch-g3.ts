/**
 * Third batch of Priority G ("progressive curriculum migration") —
 * completes chapter "Brøkregning" (02) by fixing its remaining lessons
 * still on the generic structured_task template. Same shared-config-array
 * shape as migrate-batch-g1.ts/migrate-batch-g2.ts.
 *
 * All 5 lessons share the confirmed shape: an approved exercise family,
 * no teaching activity (so "Udforsk"/"Guidet øvelse" are left untouched).
 * Four of the five (addition/subtraction/multiplication/division) already
 * have a `buildMisconceptionFeedbackDa` hook from earlier work — untouched
 * by this batch, so no approval can go stale.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-batch-g3.ts [--dry-run]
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
    catalogueCode: "HF-MAT-C-02-03",
    familyId: "fraction-arithmetic.addition.v1",
    generatorVersion: "fraction-arithmetic-v1",
    workedExample: {
      problemDa: "Udregn 1/2 + 1/3, og forklar hvorfor man ikke bare kan lægge tællere og nævnere sammen hver for sig.",
      bodyDa:
        "Brøker kan kun lægges direkte sammen, hvis de har SAMME nævner — så lægges tællerne sammen og nævneren bevares.\n\n" +
        "1/2 og 1/3 har forskellige nævnere, så de skal først omskrives til en FÆLLESNÆVNER (her 6): 1/2 = 3/6 og 1/3 = 2/6.\n\n" +
        "Nu kan tællerne lægges sammen: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.\n\n" +
        "Man kan IKKE bare lægge tæller med tæller og nævner med nævner sammen (1/2 + 1/3 'ville' fejlagtigt give 2/5) — det giver et forkert og for lille resultat; en fællesnævner er nødvendig først.",
    },
    reasoningCheck: {
      promptDa: "Er 1/2 + 1/3 det samme som 2/5 (lægge tæller og nævner sammen hver for sig)?",
      options: [
        { id: "no-common-denominator", textDa: "Nej — man skal først finde en fællesnævner; 1/2+1/3=3/6+2/6=5/6, ikke 2/5", isCorrect: true },
        { id: "yes-easiest", textDa: "Ja, det er den nemmeste og korrekte måde at lægge brøker sammen på", isCorrect: false },
        { id: "yes-if-equal", textDa: "Ja, men kun hvis nævnerne i forvejen er ens", isCorrect: false },
      ],
      explanationDa: "Brøker skal have samme nævner, før tællerne kan lægges sammen. 1/2+1/3 omskrives til 3/6+2/6=5/6 — IKKE 2/5, som man ville få ved fejlagtigt at lægge tæller og nævner sammen hver for sig.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-02-04",
    familyId: "fraction-arithmetic.subtraction.v1",
    generatorVersion: "fraction-arithmetic-v1",
    workedExample: {
      problemDa: "Udregn 1/4 − 3/4, og forklar hvorfor resultatet bliver negativt.",
      bodyDa:
        "Subtraktion af brøker følger samme fremgangsmåde som addition — en fællesnævner er nødvendig, men her trækkes tællerne fra hinanden i stedet for at blive lagt sammen.\n\n" +
        "1/4 og 3/4 har allerede samme nævner, så tællerne kan trækkes direkte fra hinanden: 1/4 − 3/4 = (1−3)/4 = −2/4.\n\n" +
        "Forkortet bliver det −2/4 = −1/2. Resultatet er negativt, fordi man trækker en STØRRE brøk (3/4) fra en MINDRE (1/4) — ligesom med almindelige tal, giver det et negativt resultat.\n\n" +
        "Man kan kontrollere svaret ved at lægge det til igen: −1/2 + 3/4 = −2/4 + 3/4 = 1/4 ✓ (det oprindelige tal).",
    },
    reasoningCheck: {
      promptDa: "Kan resultatet af en brøksubtraktion blive negativt?",
      options: [
        { id: "yes-just-like-numbers", textDa: "Ja — ligesom med almindelige tal bliver resultatet negativt, hvis man trækker en større brøk fra en mindre, fx 1/4−3/4=−1/2", isCorrect: true },
        { id: "no-fractions-cant", textDa: "Nej, brøker kan aldrig blive negative", isCorrect: false },
        { id: "must-swap-order", textDa: "Nej, man skal altid trække den mindste brøk fra den største for at undgå et negativt resultat", isCorrect: false },
      ],
      explanationDa: "Brøker følger de samme regler som andre tal: trækkes en større brøk fra en mindre, bliver resultatet negativt. 1/4−3/4=(1−3)/4=−2/4=−1/2, og det kan bekræftes ved at lægge resultatet til den fratrukne brøk igen: −1/2+3/4=1/4.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-02-05",
    familyId: "fraction-arithmetic.multiplication.v1",
    generatorVersion: "fraction-arithmetic-v1",
    workedExample: {
      problemDa: "Udregn 1/2 · 2/3, og forklar hvorfor man IKKE skal finde en fællesnævner ved multiplikation (i modsætning til addition og subtraktion).",
      bodyDa:
        "Multiplikation af brøker følger en helt anden regel end addition/subtraktion: man ganger blot tæller med tæller og nævner med nævner, uden at skulle finde en fællesnævner først.\n\n" +
        "1/2 · 2/3 = (1·2)/(2·3) = 2/6 = 1/3 (forkortet).\n\n" +
        "En arealmodel viser hvorfor: et rektangel delt i 2 rækker og 3 kolonner har 6 felter i alt; 1 række af 2 ud af de 2 rækker, ganget med 2 kolonner af de 3, giver netop 2 af de 6 felter — det matcher 2/6.\n\n" +
        "Til forskel fra addition/subtraktion, hvor en fællesnævner er NØDVENDIG, er den slet ikke relevant ved multiplikation — reglen a/b · c/d = (a·c)/(b·d) virker uanset om nævnerne er ens eller forskellige.",
    },
    reasoningCheck: {
      promptDa: "Skal man finde en fællesnævner, når man ganger to brøker med hinanden?",
      options: [
        { id: "no-multiply-directly", textDa: "Nej — ved multiplikation ganges tæller med tæller og nævner med nævner direkte; en fællesnævner er kun nødvendig ved addition og subtraktion", isCorrect: true },
        { id: "yes-like-addition", textDa: "Ja, man skal altid finde en fællesnævner først, ligesom ved addition", isCorrect: false },
        { id: "only-if-different", textDa: "Ja, men kun hvis nævnerne er forskellige", isCorrect: false },
      ],
      explanationDa: "Multiplikation af brøker følger reglen a/b·c/d=(a·c)/(b·d) — tæller ganges med tæller, nævner med nævner, uden nogen fællesnævner. Det er kun addition og subtraktion af brøker, der kræver en fællesnævner.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-02-06",
    familyId: "fraction-arithmetic.division.v1",
    generatorVersion: "fraction-arithmetic-v1",
    workedExample: {
      problemDa: "Udregn 2/3 ÷ 1/4, og forklar hvilken af de to brøker man vender om.",
      bodyDa:
        "Division med en brøk svarer til multiplikation med dens OMVENDTE brøk (tæller og nævner byttet om).\n\n" +
        "2/3 ÷ 1/4: den FØRSTE brøk (2/3) forbliver uændret, og kun den brøk man dividerer MED (1/4) vendes om til 4/1: 2/3 ÷ 1/4 = 2/3 · 4/1 = 8/3 (= 2 2/3).\n\n" +
        "Bemærk, at resultatet (8/3 ≈ 2,67) er STØRRE end udgangstallet 2/3 — det giver mening, fordi man spørger 'hvor mange fjerdedele er der i 2/3', og da en fjerdedel er en lille brøkdel, er der flere af dem.\n\n" +
        "Division med 0 (eller brøken 0) er ikke defineret, fordi der ikke findes nogen omvendt brøk for 0.",
    },
    reasoningCheck: {
      promptDa: "Hvilken af de to brøker skal man vende om, når man omskriver 2/3 ÷ 1/4 til en multiplikation?",
      options: [
        { id: "only-divisor", textDa: "Kun den brøk man dividerer MED (1/4 bliver til 4/1) — den første brøk (2/3) forbliver uændret", isCorrect: true },
        { id: "both", textDa: "Begge brøker skal vendes om", isCorrect: false },
        { id: "only-first", textDa: "Kun den første brøk (2/3) skal vendes om", isCorrect: false },
      ],
      explanationDa: "Division med en brøk svarer til multiplikation med dens omvendte værdi. Det er kun den brøk man dividerer MED, der vendes om: 2/3 ÷ 1/4 = 2/3 · 4/1. Den første brøk (2/3) bliver stående uændret.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-02-07",
    familyId: "fraction-algebra.simplify.v1",
    generatorVersion: "fraction-algebra-v1",
    workedExample: {
      problemDa: "Kan brøken (x+2)/x forkortes til bare 2, ved at 'fjerne' x fra tæller og nævner?",
      bodyDa:
        "En faktor er noget man GANGER med. Kun fælles faktorer i HELE tælleren og HELE nævneren kan forkortes — ikke enkelte led i en sum.\n\n" +
        "I brøken 6x/3x er både tæller (6x=6·x) og nævner (3x=3·x) PRODUKTER, så x er en fælles faktor, der kan forkortes: 6x/3x = 6/3 = 2 (gyldigt for x≠0).\n\n" +
        "I brøken (x+2)/x er tælleren x+2 derimod en SUM, ikke et produkt — x er et LED, ikke en faktor i x+2, og kan derfor IKKE forkortes væk. Et konkret tjek bekræfter det: for x=4 er (x+2)/x = 6/4 = 1,5, men den fejlagtige 'genvej' (fjerne x fra tæller og nævner) ville give 2/1=2 — 1,5 ≠ 2, så genvejen er forkert.\n\n" +
        "Til sammenligning er 6x/9 = 2x/3 en GYLDIG forkortning, fordi både 6x og 9 har den fælles faktor 3.",
    },
    reasoningCheck: {
      promptDa: "Kan brøken (x+2)/x forkortes til 2 ved at fjerne x fra tæller og nævner?",
      options: [
        { id: "no-not-a-factor", textDa: "Nej — x er ikke en fælles faktor, fordi tælleren x+2 er en SUM, ikke et produkt; for x=4 giver (x+2)/x=1,5, ikke 2", isCorrect: true },
        { id: "yes-always-cancel", textDa: "Ja, man kan altid forkorte et bogstav, der står i både tæller og nævner", isCorrect: false },
        { id: "yes-if-even", textDa: "Ja, men kun hvis x er et lige tal", isCorrect: false },
      ],
      explanationDa: "Man kan kun forkorte FÆLLES FAKTORER — noget der ganges med i hele tælleren og hele nævneren. I x+2 er x et led i en sum, ikke en faktor, og kan derfor ikke forkortes væk. Et konkret tjek bekræfter dette: ved x=4 er (x+2)/x=6/4=1,5, men den forkortede 'genvej' giver fejlagtigt 2 — de stemmer ikke, så genvejen er forkert.",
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
