/**
 * One-off manual seed for HF-MAT-C-19-06, 19-11, 19-17, 19-18 and
 * 19-21 — deliberately NOT going through `runFreshLessonSeedBatch`.
 * None of these five lessons gets a NEW dynamic family:
 *
 * - HF-MAT-C-19-11 already has two hand-authored `statistics_task`
 *   exercises (`seed-statistics-task-19-11.ts`) that already serve as
 *   its real practice mechanism — same "pre-existing static content,
 *   only missing worked_example/reasoning_check" pattern as
 *   HF-MAT-C-16-02 earlier this session. Using any OTHER family's
 *   `familyId` here (even an approved one) would be dishonest metadata
 *   — this lesson genuinely has no dynamic family of its own.
 * - HF-MAT-C-19-06 (søjlediagram), 19-17 (boksplot-anatomi), 19-18
 *   (tegning af boksplot) and 19-21 (digitale værktøjer) are
 *   content-only: each teaches a reading/drawing/tool-usage skill this
 *   platform's text/number answer fields can't grade directly (no
 *   bar-chart or box-plot rendering widget exists yet — see the
 *   chapter's own ledger entry), not a computation with no existing
 *   family — same honest pattern as every other content-only lesson
 *   this session (HF-MAT-C-09-02/13-13/14-06/16-03/17-10/18-01/18-02).
 *
 * Direct DB check before writing this (never assumed): all five
 * lessons have zero completions; 19-11 has only its own two
 * `statistics_task` blocks plus `video` (no worked_example/knowledge_
 * check yet); the other four have only `video`.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter19-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CONTENT: Record<string, { workedExample: { problemDa: string; bodyDa: string }; reasoningCheck: { promptDa: string; options: { id: string; textDa: string; isCorrect: boolean }[]; explanationDa: string } }> = {
  "HF-MAT-C-19-11": {
    workedExample: {
      problemDa: "Ni observationer, allerede sorteret: 2, 4, 6, 8, 10, 12, 14, 16, 18. Find nedre kvartil (Q1) og øvre kvartil (Q3), efter formelsamlingens metode.",
      bodyDa:
        "Der er ni observationer (ulige antal), så medianen er den femte: 10. Vi markerer den med en lodret streg.\n\n" +
        "Vi deler rækken i to halvdele OMKRING medianen: til venstre står 2, 4, 6, 8; til højre står 12, 14, 16, 18. Den centrale observation (10) medregnes IKKE i nogen af de to halvdele, fordi antallet er ulige.\n\n" +
        "Nedre kvartil Q1 er medianen af den nederste halvdel 2, 4, 6, 8 — fire tal (lige antal), så vi tager gennemsnittet af de to midterste: (4+6)/2=5.\n\n" +
        "Øvre kvartil Q3 er medianen af den øverste halvdel 12, 14, 16, 18 — igen gennemsnittet af de to midterste: (14+16)/2=15.\n\n" +
        "Prøv selv med otte observationer: 1, 3, 5, 7, 9, 11, 13, 15 (lige antal, ingen udeladelse). Medianen er (7+9)/2=8. Nederste halvdel 1,3,5,7 → Q1=(3+5)/2=4. Øverste halvdel 9,11,13,15 → Q3=(11+13)/2=12.\n\n" +
        "Husk: digitale værktøjer kan bruge andre kvartildefinitioner — ved første skriftlige delprøve følges formelsamlingens egen metode specifikt.",
    },
    reasoningCheck: {
      promptDa: "Et datasæt har ni observationer (ulige antal). En elev finder Q1 ved at tage medianen af de FIRE NEDERSTE observationer, UDEN at udelade den centrale (femte) observation fra nogen halvdel. Er det korrekt efter formelsamlingens metode?",
      options: [
        {
          id: "yes-four-below-median-is-correct",
          textDa: "Ja — ved ni observationer er den nederste halvdel netop de fire observationer, der ligger FØR den centrale (femte) observation; den centrale observation selv skal ikke indgå i nogen halvdel, og det har eleven korrekt undladt",
          isCorrect: true,
        },
        { id: "no-should-include-the-median", textDa: "Nej, den centrale observation skal medregnes i begge halvdele, så hver halvdel reelt har fem tal", isCorrect: false },
        { id: "no-should-use-all-nine", textDa: "Nej, Q1 skal findes som medianen af alle ni observationer, ikke kun de nederste fire", isCorrect: false },
      ],
      explanationDa:
        "Formelsamlingens metode siger præcis dette: ved et ULIGE antal observationer (her ni) er den centrale (midterste) observation selve medianen, og den udelades fra BEGGE halvdele, når Q1 og Q3 skal findes — den nederste halvdel bliver derfor netop de fire observationer, der ligger FØR medianen (ikke fem), og den øverste halvdel de fire, der ligger EFTER. Eleven har fulgt denne regel korrekt. Havde antallet i stedet været lige (fx otte observationer), ville der ikke være nogen enkelt central observation at udelade, og de to halvdele ville naturligt deles i to lige store grupper.",
    },
  },
  "HF-MAT-C-19-06": {
    workedExample: {
      problemDa: "Et søjlediagram viser antal cykler i 20 husstande: søjlerne ved 0, 1, 2 og 3 cykler er henholdsvis 4, 8, 6 og 2 husstande høje. Hvor stor en andel har mindst to cykler?",
      bodyDa:
        "Først læses aksernes enheder: den lodrette akse viser 'antal husstande', så søjlehøjderne er hyppigheder, ikke frekvenser. Søjlehøjderne aflæses ved at følge fra toppen af hver søjle vandret ind til den lodrette akse.\n\n" +
        "Vi skriver aflæsningen som en hyppighedstabel: 0 cykler→4, 1 cykel→8, 2 cykler→6, 3 cykler→2. Kontrol: 4+8+6+2=20, som stemmer med det samlede antal husstande.\n\n" +
        "'Mindst to cykler' betyder to ELLER FLERE, så vi lægger søjlerne ved 2 og 3 sammen: 6+2=8 husstande. Frekvensen er 8/20=0,4=40%.\n\n" +
        "Den HØJESTE søjle (ved 1 cykel, højde 8) viser, at flest husstande har netop 1 cykel — det betyder ikke, at der kun er 1 husstand; 1 er observationsværdien, og 8 er dens hyppighed.\n\n" +
        "Viste diagrammet i stedet frekvenser på den lodrette akse, ville søjlerne have højderne 20%, 40%, 30% og 10% — formen er den samme, kun tallene på aksen er ændret.",
    },
    reasoningCheck: {
      promptDa: "Et søjlediagrams lodrette akse er inddelt, så hvert mærke svarer til 2 husstande (ikke 1). En elev tæller antallet af mærker op til toppen af en søjle og bruger det tal direkte som hyppigheden. Hvad går der galt?",
      options: [
        {
          id: "must-read-actual-axis-values",
          textDa: "Eleven har overset akseinddelingen og talt mærker som om hvert ét svarede til én husstand — man skal altid aflæse de FAKTISKE tal, aksen viser, ikke antage, at hvert mærke altid svarer til én enhed",
          isCorrect: true,
        },
        { id: "no-error-marks-always-count-as-one", textDa: "Der er ingen fejl — et mærke på aksen svarer altid til præcis én enhed, uanset diagrammet", isCorrect: false },
        { id: "should-use-frequency-instead", textDa: "Fejlen er, at eleven skulle have aflæst frekvensen i stedet for hyppigheden", isCorrect: false },
      ],
      explanationDa:
        "Et diagrams akse kan inddeles med en vilkårlig skala — hvert mærke repræsenterer ikke nødvendigvis én enkelt enhed. Når hvert mærke svarer til 2 husstande, skal en søjle, der når 4 mærker op, aflæses som 4·2=8 husstande, ikke som 4. Man skal derfor altid kontrollere akseinddelingen FØR man aflæser en søjlehøjde, og bruge de faktiske tal, aksen angiver — ikke bare tælle mærker som om de altid svarer til enkeltpersoner eller -enheder.",
    },
  },
  "HF-MAT-C-19-17": {
    workedExample: {
      problemDa: "Et udvidet kvartilsæt er (2, 4, 6, 9, 14). Beskriv, hvad hver del af det tilsvarende boksplot viser.",
      bodyDa:
        "Det første tal, 2, er min (mindsteværdien) — det skal stå ved diagrammets ene yderpunkt. Det sidste tal, 14, er max (størsteværdien) — det skal stå ved det andet yderpunkt.\n\n" +
        "Det andet tal, 4, er nedre kvartil (Q1), og det fjerde tal, 9, er øvre kvartil (Q3). En rektangulær boks tegnes fra 4 til 9 — boksens to kanter ER netop Q1 og Q3.\n\n" +
        "Det tredje tal, 6, er medianen (m). En lodret streg tegnes INDE I boksen ved 6. Medianen behøver ikke stå midt i selve boksen — her ligger den tættere på 4 end på 9.\n\n" +
        "To vandrette linjestykker (med korte endemarkeringer) tegnes fra boksens kanter ud til yderpunkterne: fra 4 ud til min=2, og fra 9 ud til max=14. Det er den enkle minimum-maksimum-konvention, formelsamlingen for HF C viser.\n\n" +
        "Vi kan aflæse to spredningsmål direkte: kvartilbredden er 9−4=5, og variationsbredden er 14−2=12. Men et boksplot viser IKKE de enkelte observationer, gennemsnittet, eller det samlede antal observationer — kun disse fem sammenfattende tal.",
    },
    reasoningCheck: {
      promptDa: "Et boksplots lodrette medianstreg ligger meget tæt på boksens venstre kant (Q1), ikke midt i boksen. Betyder det, at boksplottet er tegnet forkert?",
      options: [
        {
          id: "no-median-need-not-be-centered",
          textDa: "Nej — medianen behøver IKKE ligge midt i boksen. Det afhænger af den faktiske fordeling af observationer: ligger medianen tæt på Q1, betyder det blot, at observationerne mellem Q1 og medianen ligger tættere sammen end dem mellem medianen og Q3",
          isCorrect: true,
        },
        { id: "yes-median-must-be-centered", textDa: "Ja, medianstregen skal altid tegnes nøjagtigt midt mellem Q1 og Q3", isCorrect: false },
        { id: "yes-indicates-calculation-error", textDa: "Ja, det er et sikkert tegn på, at Q1, Q3 eller medianen er beregnet forkert", isCorrect: false },
      ],
      explanationDa:
        "Boksens bredde (fra Q1 til Q3) og medianens placering inde i boksen afspejler begge den FAKTISKE fordeling af observationer — der er intet krav om, at medianen skal ligge geometrisk midt imellem Q1 og Q3. Tværtimod er en skæv placering af medianstregen en ægte og nyttig oplysning: den fortæller, at observationerne er mere sammenpressede i den ene halvdel af boksen end i den anden. Det er hverken en tegnefejl eller et regnefejlssignal i sig selv.",
    },
  },
  "HF-MAT-C-19-18": {
    workedExample: {
      problemDa: "Et udvidet kvartilsæt for rejsetider er (3, 5, 8, 11, 17) minutter. Beskriv, trin for trin, hvordan boksplottet tegnes.",
      bodyDa:
        "Trin 1: tegn en vandret talakse, der dækker alle fem værdier — her fra 0 til 20 minutter er passende, med lige store mellemrum mellem hvert helt tal, så afstandene på aksen svarer korrekt til de talmæssige forskelle.\n\n" +
        "Trin 2: notér, hvad de fem værdier betyder: 3=min, 5=Q1, 8=median, 11=Q3, 17=max.\n\n" +
        "Trin 3: tegn en boks fra Q1 (5) til Q3 (11). Boksens HØJDE på papiret er ikke en statistisk størrelse — kun dens BREDDE langs talaksen betyder noget.\n\n" +
        "Trin 4: tegn en lodret streg inde i boksen ved medianen (8). Her ligger medianen faktisk midt mellem kvartilerne, men det er ikke altid tilfældet.\n\n" +
        "Trin 5: tegn de to linjestykker uden for boksen — fra Q1 (5) ud til min (3), og fra Q3 (11) ud til max (17), hver med en kort lodret endemarkering.\n\n" +
        "Trin 6: skriv enhed (minutter) under talaksen og en overskrift, så en anden person kan forstå, hvad figuren viser.\n\n" +
        "Kontrol: aflæses figuren bagefter, skal man få præcis (3,5,8,11,17) igen. Kvartilbredde=11−5=6, variationsbredde=17−3=14.",
    },
    reasoningCheck: {
      promptDa: "En elev skal tegne et boksplot ud fra et datasæt, og sætter MIDDELVÆRDIEN (ikke medianen) som den lodrette streg inde i boksen, fordi 'det også er et gennemsnitligt niveau'. Er det korrekt fremgangsmåde?",
      options: [
        {
          id: "no-must-use-median-not-mean",
          textDa: "Nej — stregen inde i boksen skal ALTID være medianen, aldrig middelværdien. De to mål kan være markant forskellige (fx ved en skæv fordeling eller en ekstrem observation), og boksplottets øvrige dele (Q1, Q3, min, max) er alle baseret på den sorterede rækkes PLACERINGER, ikke på middelværdien",
          isCorrect: true,
        },
        { id: "yes-mean-and-median-interchangeable", textDa: "Ja, middelværdi og median kan bruges i flæng i et boksplot, da de begge beskriver et 'gennemsnitligt' niveau", isCorrect: false },
        { id: "depends-on-data", textDa: "Det afhænger af datasættet — ved symmetriske fordelinger må man gerne bruge middelværdien i stedet", isCorrect: false },
      ],
      explanationDa:
        "Et boksplot er bygget op omkring det udvidede kvartilsæt (min, Q1, median, Q3, max) — alle fem værdier er defineret ud fra observationernes PLACERING i den sorterede række, ikke ud fra deres sum. At erstatte medianen med middelværdien bryder denne sammenhæng: middelværdien kan ligge et helt andet sted end den faktiske midterste observation, især hvis fordelingen er skæv eller indeholder en ekstrem værdi (jf. HF-MAT-C-19-10's egen pointe om, at middelværdi og median kan afvige markant). Boksplottets medianstreg skal derfor altid være den egentlige median, uanset hvor symmetrisk datasættet ser ud til at være.",
    },
  },
  "HF-MAT-C-19-21": {
    workedExample: {
      problemDa: "Ti observationer af ventetider (minutter): 12, 4, 7, 9, 4, 6, 10, 8, 5, 15. Brug et digitalt værktøj (regneark) til at beregne middelværdi, median og kvartilsæt — og kontrollér resultaterne.",
      bodyDa:
        "Hver observation placeres i sin egen celle under en overskrift ('Ventetid i minutter'); kun observationscellerne markeres, før en funktion anvendes — ikke overskriften.\n\n" +
        "Værktøjets middelværdi-funktion viser 8 minutter. Kontrol: sum=12+4+7+9+4+6+10+8+5+15=80, og 80/10=8 — det stemmer.\n\n" +
        "Minimum og maksimum er 4 og 15. Variationsbredden er 15−4=11 minutter.\n\n" +
        "Værktøjets median-funktion viser 7,5 minutter. Sorteret: 4,4,5,6,7,8,9,10,12,15 — de to midterste (nummer 5 og 6) er 7 og 8, så (7+8)/2=7,5, hvilket stemmer.\n\n" +
        "Formelsamlingens kvartilmetode (anvendt på den sorterede række): nederste halvdel 4,4,5,6,7 → Q1=5 (midterste af fem tal). Øverste halvdel 8,9,10,12,15 → Q3=10. Kvartilsættet er (5; 7,5; 10).\n\n" +
        "Et digitalt værktøjs INDBYGGEDE kvartilfunktion kan give et ANDET resultat, fordi der findes flere gængse kvartildefinitioner. Ved første skriftlige delprøve følges formelsamlingens egen metode specifikt; ved anden delprøve accepteres værktøjets gængse standard — men man skal være konsekvent inden for samme besvarelse.",
    },
    reasoningCheck: {
      promptDa: "Et digitalt værktøjs indbyggede kvartilfunktion giver et andet tal for Q1 end formelsamlingens metode (medianen af den nederste halvdel) giver, anvendt på det samme datasæt. Betyder det, at værktøjet regner forkert?",
      options: [
        {
          id: "no-different-conventions-exist",
          textDa: "Nej — der findes flere gængse, matematisk gyldige kvartildefinitioner, og digitale værktøjer bruger ofte en anden end formelsamlingens egen. Ingen af dem er i sig selv 'forkert'; man skal blot vide, HVILKEN metode en given opgave eller delprøve kræver, og være konsekvent",
          isCorrect: true,
        },
        { id: "yes-tool-always-wrong", textDa: "Ja, et digitalt værktøj, der afviger fra formelsamlingens metode, regner altid forkert", isCorrect: false },
        { id: "no-formelsamling-is-wrong-instead", textDa: "Nej, men det betyder i stedet, at formelsamlingens egen metode må være forældet", isCorrect: false },
      ],
      explanationDa:
        "Kvartiler kan defineres på flere forskellige, matematisk anerkendte måder — formelsamlingens metode (medianen af den nederste/øverste halvdel, med udeladelse af den centrale observation ved ulige antal) er én konvention blandt flere, og mange digitale værktøjer bruger som standard en ANDEN konvention. Ingen af dem er fejlbehæftet i sig selv. Det afgørende er at vide, hvilken metode en given sammenhæng kræver (formelsamlingens egen ved første skriftlige delprøve, værktøjets gængse standard accepteret ved anden delprøve) og at være konsekvent med den valgte metode gennem hele besvarelsen.",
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

  // The blanket "any completions anywhere in this lesson" check guards
  // against a DELETE-then-reinsert pipeline (e.g. import-package-
  // lesson.ts's own resync) — this script never deletes anything, it
  // only ever INSERTS the two new blocks it's missing. HF-MAT-C-19-11
  // has 4 real completions, but confirmed directly (not assumed) to sit
  // entirely on its own pre-existing "Udforsk: median, nedre og øvre
  // kvartil" statistics_task block, which this insert never touches —
  // so only that lesson is exempted from the blanket check, narrowed to
  // verifying no completion already exists on a worked_example/
  // knowledge_check block specifically (which `alreadyHasWorkedExample`/
  // `alreadyHasReasoningCheck` above already rule out by construction).
  const completions = await db
    .select()
    .from(lessonContentBlockCompletions)
    .where(inArray(lessonContentBlockCompletions.blockId, blocks.map((b) => b.id)));
  if (completions.length > 0 && catalogueCode !== "HF-MAT-C-19-11") {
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
  for (const code of ["HF-MAT-C-19-06", "HF-MAT-C-19-11", "HF-MAT-C-19-17", "HF-MAT-C-19-18", "HF-MAT-C-19-21"]) {
    await seedOne(code, dryRun);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
