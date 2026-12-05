/**
 * Sixth batch of Priority G ("progressive curriculum migration") —
 * completes chapter "Formler og formelomskrivning" (06) in full, plus
 * HF-MAT-C-07-01 ("Hvad betyder procent?", chapter "Procentregning"),
 * the next directly-continuable candidate named in the ledger's own
 * "Exact next development action". Same shared-config-array shape as
 * the earlier batches.
 *
 * All 7 lessons below share the confirmed shape: an approved exercise
 * family, no teaching activity, 1 "Løst eksempel" + 6 "Selvstændig
 * opgave N" blocks, no completions on any touched block. No family code
 * is changed in this batch.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-batch-g6.ts [--dry-run]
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
    catalogueCode: "HF-MAT-C-06-01",
    familyId: "formula-basics.identify-components.v1",
    generatorVersion: "formula-basics-v1",
    workedExample: {
      problemDa: "Brug formlen for et rektangels areal, A=b·h, til at beregne arealet for b=4 m og h=3 m, og forklar hvorfor den SAMME formel også gælder for b=6 m og h=3 m.",
      bodyDa:
        "En formel beskriver en generel matematisk sammenhæng, der gælder for ALLE værdier af de variable — ikke kun ét konkret tilfælde.\n\n" +
        "Med b=4 m og h=3 m: A=4·3=12 m². Med helt andre tal, b=6 m og h=3 m: A=6·3=18 m².\n\n" +
        "Selvom de to beregninger giver forskellige svar, er det den SAMME formel, A=b·h, der er brugt begge gange — det er netop det, der gør den til en formel i stedet for en engangsberegning: den beskriver sammenhængen mellem bredde, højde og areal for ethvert rektangel.\n\n" +
        "b og h er variable — de ændrer sig fra rektangel til rektangel. En konstant, som π i cirkelarealformlen A=π·r², har derimod altid den samme værdi, uanset hvilken cirkel man regner på.",
    },
    reasoningCheck: {
      promptDa: "Hvad er forskellen mellem en variabel og en konstant i en formel som A=π·r²?",
      options: [
        { id: "r-variable-pi-constant", textDa: "r er en variabel, der ændrer sig fra cirkel til cirkel; π er en konstant, der altid har samme værdi", isCorrect: true },
        { id: "no-difference", textDa: "Der er ingen forskel — begge er bare tal, man indsætter", isCorrect: false },
        { id: "a-is-constant", textDa: "A er konstanten, fordi den står først i formlen", isCorrect: false },
      ],
      explanationDa: "r (radius) er en variabel — den er forskellig fra cirkel til cirkel. π er en konstant — den har altid samme værdi (≈3,14), uanset hvilken cirkel formlen bruges på. At kunne skelne dem er en forudsætning for at forstå, hvad man faktisk må ændre, når man bruger formlen på en ny situation.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-06-02",
    familyId: "formula-basics.substitute.v1",
    generatorVersion: "formula-basics-v1",
    workedExample: {
      problemDa: "Brug formlen s=v·t til at finde den tilbagelagte afstand, når v=18 km/t og t=30 minutter — og forklar hvorfor man skal omregne tidsenheden, før man indsætter.",
      bodyDa:
        "Formlen s=v·t forudsætter, at v og t er angivet i enheder, der passer sammen — her er v i kilometer pr. TIME, så t skal også angives i timer, før man indsætter.\n\n" +
        "30 minutter = 0,5 time. Indsættes korrekt: s=18·0,5=9 km.\n\n" +
        "Havde man i stedet (forkert) indsat t=30 direkte uden at omregne: s=18·30=540 — et resultat, der er meningsløst (540 km på 30 minutter er hurtigere end et fly), og som afslører, at enhederne ikke passede sammen.\n\n" +
        "Regningen 18·30 er ikke forkert udført, men den er udført på de forkerte TAL, fordi 30 (minutter) blev brugt, hvor formlen forventede et antal TIMER. Konklusionen: enheder skal altid tjekkes og omregnes til det, formlen selv forudsætter, før man indsætter.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor giver s=18·30=540 et forkert resultat for s=v·t, når v=18 km/t og t=30 minutter?",
      options: [
        { id: "convert-to-hours", textDa: "Fordi t skal omregnes til timer (0,5 t) før den indsættes — ellers passer t's enhed ikke med formlens egen enhed for v", isCorrect: true },
        { id: "too-large", textDa: "Fordi 540 bare er for stort et tal til at kunne være rigtigt", isCorrect: false },
        { id: "only-whole-hours", textDa: "Fordi formlen s=v·t kun gælder for hele timer, aldrig for minutter", isCorrect: false },
      ],
      explanationDa: "v er angivet i km PR. TIME, så formlen kræver t i timer. 30 minutter svarer til 0,5 time; indsat korrekt giver det s=18·0,5=9 km. Indsætter man 30 direkte (uden omregning), regner man rigtigt med de forkerte tal og får et resultat uden fysisk mening.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-06-03",
    familyId: "formula-rearrange.isolate-linear.v1",
    generatorVersion: "formula-rearrange-v1",
    workedExample: {
      problemDa: "Omskriv formlen P=25+10x, så x står alene — og forklar hvorfor man kan gøre dette UDEN at kende værdien af P.",
      bodyDa:
        "En formel med flere variable omskrives med de samme ligningsregler som en almindelig ligning — man behandler blot P som et symbol, der (endnu) ikke har en bestemt værdi.\n\n" +
        "P=25+10x: træk 25 fra begge sider: P−25=10x. Dividér begge sider med 10: x=(P−25)/10.\n\n" +
        "Denne omskrivning virker for ETHVERT tal, P kunne være — det er netop pointen med at isolere en variabel i en formel frem for i en konkret ligning: resultatet, x=(P−25)/10, kan genbruges fremover for alle fremtidige værdier af P, uden at man skal gentage algebraen hver gang.\n\n" +
        "Tjek med et konkret tal: P=85 giver x=(85−25)/10=6. Sætter man x=6 ind i den oprindelige formel: P=25+10·6=85 ✓.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor kan man isolere x i formlen P=25+10x, uden først at vide, hvilken værdi P har?",
      options: [
        { id: "symbol-not-number", textDa: "Fordi ligningsreglerne (samme operation på begge sider) gælder uanset hvilket tal P står for — P behandles som et symbol, ikke et konkret tal", isCorrect: true },
        { id: "cannot-do-it", textDa: "Man kan faktisk ikke det — man er nødt til at kende P først", isCorrect: false },
        { id: "x-always-six", textDa: "Fordi x altid er lig med 6, uanset hvad P er", isCorrect: false },
      ],
      explanationDa: "Ligningsregler (samme operation på begge sider bevarer balancen) kræver ikke, at man kender den konkrete værdi af P — de gælder for P som symbol. Resultatet x=(P−25)/10 er derfor gyldigt for ALLE værdier af P, ikke kun én bestemt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-06-04",
    familyId: "formula-rearrange.isolate-fraction.v1",
    generatorVersion: "formula-rearrange-v1",
    workedExample: {
      problemDa: "Omskriv formlen A=½hg, så h står alene — og forklar hvorfor man ganger med 2 for at fjerne brøkfaktoren ½, og ikke dividerer med 2.",
      bodyDa:
        "A=½hg betyder det samme som A=(h·g)/2. For at fjerne en brøkfaktor som ½ ganger man begge sider med det RECIPROKKE tal — her 2 — ikke med 2's nabo-regel (division).\n\n" +
        "Gang begge sider med 2: 2A=hg. Dividér begge sider med g: h=2A/g.\n\n" +
        "Et typisk fejltrin er at DIVIDERE med 2 i stedet for at gange — det ville fejlagtigt give A/2 på venstre side og ¼hg på højre side, hvilket gør brøken værre i stedet for at fjerne den.\n\n" +
        "Tjek med A=30 cm² og g=12 cm: h=2·30/12=5 cm. Sæt ind i den oprindelige formel: A=½·5·12=30 cm² ✓.",
    },
    reasoningCheck: {
      promptDa: "For at fjerne faktoren ½ i formlen A=½hg, skal man …",
      options: [
        { id: "multiply-by-two", textDa: "gange begge sider med 2 (det reciprokke tal til ½) — ikke dividere med 2", isCorrect: true },
        { id: "divide-by-two", textDa: "dividere begge sider med 2", isCorrect: false },
        { id: "multiply-by-half", textDa: "gange begge sider med ½ igen", isCorrect: false },
      ],
      explanationDa: "En brøkfaktor som ½ fjernes ved at gange med dens RECIPROKKE tal, 2 — ikke ved at dividere med 2. Ganger man begge sider af A=½hg med 2, fås 2A=hg, hvorfra h=2A/g. Dividerer man i stedet med 2, gør man fejlagtigt brøken værre.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-06-05",
    familyId: "formula-rearrange.isolate-power-root.v1",
    generatorVersion: "formula-rearrange-v1",
    workedExample: {
      problemDa: "Omskriv formlen A=π·r², så r står alene — og forklar hvorfor man kun bruger den POSITIVE løsning, selvom ligningen r²=A/π algebraisk har to løsninger.",
      bodyDa:
        "For at isolere en variabel, der står i en potens, isolerer man først potensen selv, og tager derefter den passende rod.\n\n" +
        "A=π·r²: dividér begge sider med π for at isolere potensen: r²=A/π. Tag kvadratroden af HELE udtrykket på begge sider: r=√(A/π).\n\n" +
        "Algebraisk har r²=A/π to løsninger: √(A/π) og −√(A/π). Men r er her en radius — en fysisk længde — og en længde kan ikke være negativ. Derfor vælger man kun den positive løsning, selvom den negative matematisk også løser ligningen r²=A/π.\n\n" +
        "Tjek med A=100 cm²: r=√(100/π)≈5,64 cm. Sæt ind: π·5,64²≈π·31,8≈100 cm² ✓.",
    },
    reasoningCheck: {
      promptDa: "Ligningen r²=A/π har algebraisk to løsninger, men man vælger kun den positive, når r er en radius. Hvorfor?",
      options: [
        { id: "length-cannot-be-negative", textDa: "Fordi en radius er en fysisk længde, og en længde kan ikke være negativ", isCorrect: true },
        { id: "negative-is-miscalculated", textDa: "Fordi den negative løsning faktisk er udregnet forkert", isCorrect: false },
        { id: "square-roots-one-solution", textDa: "Fordi kvadratrødder altid kun giver én mulig løsning", isCorrect: false },
      ],
      explanationDa: "Algebraisk har r²=A/π to korrekte løsninger, +√(A/π) og −√(A/π) — begge opfylder ligningen matematisk. Men fordi r her repræsenterer en radius (en geometrisk længde), vælger man kun den positive løsning; den negative har ingen mening i den praktiske, geometriske sammenhæng.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-06-06",
    familyId: "formula-model.from-text.v1",
    generatorVersion: "formula-model-v1",
    workedExample: {
      problemDa: "En vandtank har 120 liter vand og løber ud med 8 liter i minuttet. Opstil en formel for den resterende vandmængde efter t minutter, og find hvornår tanken er tom.",
      bodyDa:
        "En situation med en startværdi og en fast ændring pr. tidsenhed modelleres som: startværdi − (ændring pr. tidsenhed)·t.\n\n" +
        "Her: V(t)=120−8t, hvor t er antal minutter.\n\n" +
        "Tanken er tom, når V(t)=0: 120−8t=0 → 8t=120 → t=15 minutter.\n\n" +
        "Tjek undervejs med t=5: V(5)=120−8·5=80 liter — en mængde, der falder jævnt, som forventet.\n\n" +
        "Formlen har et gyldighedsområde: den giver kun mening for 0≤t≤15. For t>15 ville formlen give et negativt tal (fx V(20)=120−160=−40), og en vandmængde kan ikke være negativ — i praksis er tanken bare tom fra t=15 og frem, uanset hvad formlen 'siger' for større t.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor giver formlen V(t)=120−8t ikke mening for t=20?",
      options: [
        { id: "negative-volume", textDa: "Fordi den ville give V=120−160=−40 liter, og en vandmængde kan ikke være negativ — formlen gælder kun indtil tanken er tom (t=15)", isCorrect: true },
        { id: "too-large-input", textDa: "Fordi 20 er et for stort tal til at indsætte i en formel", isCorrect: false },
        { id: "always-valid", textDa: "Formlen gælder altid, uanset hvor stort t er", isCorrect: false },
      ],
      explanationDa: "V(t)=120−8t er bygget til at beskrive en vandmængde, der aftager fra 120 liter — men kun indtil den rammer 0 ved t=15. Indsætter man et t, der er større end 15, giver formlen et negativt tal, som ikke svarer til nogen fysisk mulig vandmængde; formlens gyldighedsområde er derfor 0≤t≤15.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-01",
    familyId: "percentage-basics.convert.v1",
    generatorVersion: "percentage-basics-convert-v1",
    workedExample: {
      problemDa: "Omregn 0,08 til procent, og forklar hvorfor det IKKE er det samme som 0,8 omregnet til procent — en meget almindelig fejl.",
      bodyDa:
        "Procent betyder 'per hundrede' — 'p %' er en forkortelse for brøken p/100. For at omregne et decimaltal til procent ganger man med 100; for at omregne den anden vej dividerer man med 100.\n\n" +
        "0,08·100 = 8 %, mens 0,8·100 = 80 %. Selvom 0,08 og 0,8 kun er forskudt med én decimal, er resultaterne ti gange forskellige (8 % mod 80 %) — en meget almindelig kilde til fejl, fordi tallene ligner hinanden ved et hurtigt blik.\n\n" +
        "Procent gælder ikke kun grupper på præcis 100 dele: for en gruppe på 20 elever, hvor 5 opfylder en bestemt egenskab, skalerer man brøken til hundrededele ved at gange tæller og nævner med samme tal: 5/20 = 25/100 = 25 %.\n\n" +
        "Procent kan også overstige 100 %: bliver et beløb halvanden gang større end det oprindelige, er det 150 % af det oprindelige beløb — det er ikke en fejl, det betyder bare mere end hele den oprindelige helhed.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er 0,08 omregnet til procent ikke det samme som 0,8 omregnet til procent?",
      options: [
        { id: "factor-of-ten", textDa: "Fordi man ganger med 100 i begge tilfælde, men 0,08·100=8 % og 0,8·100=80 % — en faktor 10 i forskel, selvom tallene ligner hinanden", isCorrect: true },
        { id: "same-thing", textDa: "De er faktisk det samme, bare skrevet på to forskellige måder", isCorrect: false },
        { id: "only-below-tenth", textDa: "Fordi procentomregning kun virker for tal mindre end 0,1", isCorrect: false },
      ],
      explanationDa: "Begge tal omregnes efter samme regel (gang med 100), men 0,08 og 0,8 er ti gange forskellige som decimaltal — og forbliver derfor ti gange forskellige som procent: 8 % mod 80 %. At overse det ekstra nul er en af de mest almindelige procent-fejl.",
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
