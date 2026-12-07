/**
 * One-off manual seed for HF-MAT-C-20-01, 20-09, 20-10 and 20-16 —
 * deliberately NOT going through `runFreshLessonSeedBatch`. None of
 * these four lessons gets a new dynamic family: each one's own
 * distinctive skill is conceptual (what grouped observations ARE, the
 * histogram/bar-chart distinction, what a sumkurve IS, and combining
 * several already-built skills into one "investigate a claim"
 * capstone) rather than its own new computation — same honest pattern
 * as every other content-only lesson this session (HF-MAT-C-09-02/
 * 13-13/14-06/16-03/17-10/18-01/18-02/19-06/19-17/19-18/19-21).
 *
 * Direct DB check before writing this (never assumed): all four
 * lessons have only a `video` block and zero completions.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter20-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CONTENT: Record<string, { workedExample: { problemDa: string; bodyDa: string }; reasoningCheck: { promptDa: string; options: { id: string; textDa: string; isCorrect: boolean }[]; explanationDa: string } }> = {
  "HF-MAT-C-20-01": {
    workedExample: {
      problemDa: "Tolv plantehøjder i centimeter: 11, 14, 16, 18, 19, 21, 22, 25, 27, 28, 31, 34. Grupér dem i intervallerne [10;20[, [20;30[ og [30;40[, og diskutér hvad vi mister ved grupperingen.",
      bodyDa:
        "Vi tæller observationerne i hvert interval: [10;20[ indeholder 11,14,16,18,19 (5 observationer). [20;30[ indeholder 21,22,25,27,28 (5 observationer). [30;40[ indeholder 31,34 (2 observationer). Kontrol: 5+5+2=12, som stemmer med det oprindelige antal planter.\n\n" +
        "Vi har nu GRUPPEREDE observationer: i stedet for tolv konkrete tal har vi tre intervaller med hver sit antal. Vi kan eksempelvis se, at fem planter er mindst 20 cm, men mindre end 30 cm.\n\n" +
        "Hvad har vi MISTET? Ser vi kun den grupperede tabel, kan vi ikke længere se, om den mindste observation i [10;20[ er 11 eller 17 — vi ved kun, at fem observationer ligger der. Vi kan heller ikke beregne den PRÆCISE middelværdi ud fra intervalhyppighederne alene (kun en tilnærmelse, via senere lektioners metoder).\n\n" +
        "Hvorfor ikke bare bruge ÉT stort interval fra 10 til 40? Så ville vi miste næsten alle detaljer om fordelingen. Omvendt kan meget smalle intervaller gøre et diagram svært at overskue. Valget af intervaller afhænger af datamaterialet og det spørgsmål, vi vil besvare.",
    },
    reasoningCheck: {
      promptDa: "En grupperet tabel viser kun, at fem planter ligger i intervallet [20;30[. Kan man ud fra DENNE oplysning alene beregne den PRÆCISE sum af disse fem planters højder?",
      options: [
        {
          id: "no-exact-values-are-lost",
          textDa: "Nej — den grupperede tabel fortæller kun ANTALLET af observationer i intervallet, ikke deres konkrete, enkelte værdier. Den præcise sum kræver at kende de faktiske fem tal, som ikke længere fremgår, når data er grupperet",
          isCorrect: true,
        },
        { id: "yes-midpoint-gives-exact-sum", textDa: "Ja, man kan altid finde den præcise sum ved at gange antallet med intervallets midtpunkt", isCorrect: false },
        { id: "yes-width-gives-exact-sum", textDa: "Ja, man kan finde den præcise sum ud fra intervalbredden alene", isCorrect: false },
      ],
      explanationDa:
        "At gruppere data i intervaller er netop en FORENKLING, der koster præcision: man ved kun, HVOR MANGE observationer der ligger i hvert interval, ikke deres KONKRETE værdier. Den præcise sum af fem planters højder kræver at kende disse fem planters faktiske, individuelle højder — oplysninger, der ikke længere er tilgængelige, når man kun har den grupperede tabel. Et skøn (fx via intervalmidtpunktet, en senere lektion) kan give en TILNÆRMELSE til summen, men aldrig garantere den præcise værdi, medmindre man tilfældigvis kender de originale data.",
    },
  },
  "HF-MAT-C-20-09": {
    workedExample: {
      problemDa: "Et søjlediagram viser antal kæledyr (0,1,2,3) i en gruppe familier med søjlehøjder 3,5,4,2. Et histogram viser familiers transporttid grupperet i [0;10[,[10;20[,[20;30[ timer med frekvenser 20%,50%,30%. Forklar forskellen mellem de to diagrammer.",
      bodyDa:
        "Søjlediagrammet viser SÆRSKILTE observationsværdier: hver søjle står ved en bestemt værdi (0, 1, 2 eller 3 kæledyr), og der er typisk mellemrum mellem søjlerne, fordi værdierne er diskrete og adskilte. Søjlen ved 2 (højde 4) fortæller, at fire familier har PRÆCIS 2 kæledyr.\n\n" +
        "Histogrammet viser i stedet GRUPPEREDE intervaller: blokkene ligger lige ved siden af hinanden UDEN mellemrum, fordi intervallerne dækker SAMMENHÆNGENDE områder på tallinjen (det ene interval slutter netop dér, hvor det næste begynder).\n\n" +
        "Den midterste blok (50%) fortæller, at halvdelen af familierne bruger mellem 10 og 20 timer — men IKKE, hvor mange der bruger præcis 15 timer. Det er en oplysning, en grupperet tabel ikke indeholder.\n\n" +
        "Man kan IKKE afgøre diagramtypen alene ved at se, om figuren 'har søjler eller blokke' — man skal læse, hvad den VANDRETTE AKSE rent faktisk repræsenterer: særskilte, diskrete værdier (søjlediagram) eller sammenhængende intervaller (histogram).\n\n" +
        "Tommelfingerregel: registreres data som heltal (fx antal søskende), bruges et søjlediagram. Samles målinger i intervaller (fx højder grupperet i 10 cm-trin), bruges et histogram.",
    },
    reasoningCheck: {
      promptDa: "En elev ser et diagram med blokke, der ligger lige op ad hinanden uden mellemrum, og konkluderer straks: 'Det må være et histogram.' Er denne konklusion alene tilstrækkelig?",
      options: [
        {
          id: "no-must-check-what-axis-represents",
          textDa: "Ikke nødvendigvis tilstrækkeligt alene — det afgørende er, HVAD den vandrette akse repræsenterer (sammenhængende intervaller eller særskilte værdier, blot tegnet uden mellemrum), ikke kun om blokkene visuelt rører ved hinanden. Man bør altid læse aksens betydning for at være sikker",
          isCorrect: true,
        },
        { id: "yes-no-gaps-means-histogram", textDa: "Ja, fravær af mellemrum mellem blokkene er i sig selv et fuldstændigt pålideligt kendetegn for et histogram", isCorrect: false },
        { id: "no-always-bar-chart", textDa: "Nej, blokke uden mellemrum betyder altid et søjlediagram, aldrig et histogram", isCorrect: false },
      ],
      explanationDa:
        "Manuskriptet understreger netop denne pointe: 'Det er ikke nok at kigge på, om figuren har søjler eller blokke. Vi skal læse, hvad den vandrette akse repræsenterer.' Fraværet af mellemrum er typisk for et histogram (fordi intervallerne er sammenhængende), men den mest pålidelige måde at skelne de to diagramtyper på er at undersøge, om den vandrette akse viser særskilte, diskrete observationsværdier eller sammenhængende, grupperede intervaller — ikke udelukkende det visuelle indtryk af, om der er mellemrum mellem søjlerne/blokkene.",
    },
  },
  "HF-MAT-C-20-10": {
    workedExample: {
      problemDa: "En grupperet tabel over rejsetider har intervalfrekvenserne 10%, 40%, 30% og 20% ved intervallerne [0;10[, [10;20[, [20;30[ og [30;40[ minutter. Omsæt tabellen til en sumkurve.",
      bodyDa:
        "En sumkurve viser den kumulerede frekvens (hvor stor en andel af observationerne der er samlet FREM TIL en given værdi). Vi tegner et koordinatsystem med rejsetid på x-aksen og kumuleret frekvens (0-100%) på y-aksen.\n\n" +
        "Vi placerer punkter ved hver intervalgrænse: (0,0%) — ved den nederste grænse i hele opdelingen er ingen observationer endnu talt med. (10,10%) — efter første interval. (20,50%) — vi lægger 40% til de 10%, vi allerede havde. (30,80%) — vi lægger 30% til. (40,100%) — vi lægger de sidste 20% til, og når netop 100%.\n\n" +
        "Vi forbinder punkterne med RETTE linjestykker. Det svarer til en antagelse om, at observationerne fordeler sig JÆVNT inden for hvert enkelt interval — vi kender ikke de præcise observationsværdier der, så en lige linje er den simplest mulige antagelse.\n\n" +
        "Kurven kan ALDRIG gå nedad: bevæger vi os mod en større værdi, kan vi kun medtage FLERE (eller lige så mange) observationer, aldrig færre. Et interval med frekvens 0% ville give et VANDRET linjestykke; et interval med stor frekvens giver en STEJL stigning.",
    },
    reasoningCheck: {
      promptDa: "En elev tegner en sumkurve, hvor kurven falder (går nedad) et stykke, før den stiger igen. Kan dette være en korrekt sumkurve?",
      options: [
        {
          id: "no-cumulative-never-decreases",
          textDa: "Nej — en sumkurve kan ALDRIG falde. Bevæger man sig mod større observationsværdier, kan den kumulerede frekvens kun stige eller forblive uændret (et vandret stykke ved en frekvens på 0% i det pågældende interval), fordi man kun kan lægge en IKKE-NEGATIV frekvens til, aldrig trække fra",
          isCorrect: true,
        },
        { id: "yes-can-decrease-with-negative-data", textDa: "Ja, en sumkurve kan godt falde, hvis nogle observationer har negative frekvenser", isCorrect: false },
        { id: "yes-if-intervals-overlap", textDa: "Ja, en sumkurve kan falde, hvis intervallerne i den underliggende tabel overlapper hinanden", isCorrect: false },
      ],
      explanationDa:
        "En sumkurve viser den KUMULEREDE frekvens — summen af alle frekvenser FREM TIL en given værdi. Bevæger man sig mod en større observationsværdi, kan man kun TILFØJE flere observationer til den hidtidige sum (eller tilføje nul, hvis det pågældende interval har frekvens 0%) — man kan aldrig FJERNE observationer, man allerede har talt med. En frekvens er desuden altid ikke-negativ (den kan ikke være et negativt tal), så kurven er pr. definition ikke-aftagende: den kan stå stille (vandret), men aldrig falde.",
    },
  },
  "HF-MAT-C-20-16": {
    workedExample: {
      problemDa: "Et histogram og en sumkurve viser samme ventetider: intervallerne [0;10[,[10;20[,[20;30[,[30;40[ med frekvenserne 10%,40%,30%,20%. Undersøg påstanden: 'Den gennemsnitlige ventetid er præcis 20 minutter, fordi medianen er 20.'",
      bodyDa:
        "Vi aflæser først medianen på sumkurven: ved 20 minutter viser kurven 50% kumuleret frekvens, så medianen er netop 20 minutter — det stemmer.\n\n" +
        "Men påstanden handler om GENNEMSNITTET (middelværdien), ikke om medianen. Median og middelværdi er to FORSKELLIGE statistiske mål — medianen er den værdi, man aflæser ved 50% på sumkurven, mens middelværdien beregnes ud fra ALLE observationsværdier (her tilnærmet via intervalmidtpunkter, jf. HF-MAT-C-20-07).\n\n" +
        "Vi anslår middelværdien: intervalmidtpunkterne er 5, 15, 25 og 35. Vi ganger med frekvenserne (0,1; 0,4; 0,3; 0,2): 5·0,1+15·0,4+25·0,3+35·0,2=0,5+6+7,5+7=21 minutter.\n\n" +
        "Den anslåede middelværdi (21 minutter) er altså IKKE det samme som medianen (20 minutter). Påstanden om, at gennemsnittet 'må være' 20, fordi medianen er det, kan derfor IKKE begrundes på den måde — de to mål kan sagtens afvige fra hinanden (jf. HF-MAT-C-19-10's egen pointe).\n\n" +
        "En god besvarelse viser disse to separate beregninger (median via sumkurven, middelværdi via intervalmidtpunkter) og forklarer, hvorfor de ikke nødvendigvis stemmer overens — ikke blot et 'sandt' eller 'falsk'.",
    },
    reasoningCheck: {
      promptDa: "En elev skal undersøge påstanden 'gennemsnittet er 20 minutter, fordi medianen er 20' og svarer blot 'Falsk', uden yderligere forklaring. Er denne besvarelse tilstrækkelig?",
      options: [
        {
          id: "no-must-show-reasoning-and-calculation",
          textDa: "Nej — en god undersøgelse af en statistisk påstand skal vise de relevante aflæsninger og beregninger (her: medianen via sumkurven, OG den anslåede middelværdi via intervalmidtpunkter) og BEGRUNDE, hvorfor resultatet understøtter eller afkræfter påstanden, ikke kun angive et bart 'sandt' eller 'falsk'",
          isCorrect: true,
        },
        { id: "yes-bare-answer-sufficient", textDa: "Ja, et bart 'sandt' eller 'falsk' er en fuldt tilstrækkelig besvarelse af en statistisk påstand", isCorrect: false },
        { id: "no-should-say-true-instead", textDa: "Nej, men kun fordi det korrekte svar i virkeligheden er 'sandt', ikke 'falsk'", isCorrect: false },
      ],
      explanationDa:
        "Manuskriptets egen afsluttende pointe er eksplicit: 'Når vi besvarer en påstand, skriver vi ikke kun sandt eller falsk. Vi viser de relevante aflæsninger, beregner eventuelle forskelle og forklarer, hvorfor resultatet understøtter eller ikke understøtter påstanden.' Her er selve KONKLUSIONEN ('falsk') ganske vist korrekt — den anslåede middelværdi (21 minutter) stemmer ikke med medianen (20 minutter) — men uden at VISE denne beregning og forklare forskellen mellem de to statistiske mål, dokumenterer besvarelsen ikke, HVORFOR konklusionen er rigtig.",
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
  for (const code of ["HF-MAT-C-20-01", "HF-MAT-C-20-09", "HF-MAT-C-20-10", "HF-MAT-C-20-16"]) {
    await seedOne(code, dryRun);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
