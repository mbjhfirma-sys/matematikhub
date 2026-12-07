/**
 * Chapter 23's own worked examples and reasoning checks, for the 2
 * lessons whose dedicated families were built and approved this session:
 * HF-MAT-C-23-14 (methods.instruction-verb-classification.v1) and
 * HF-MAT-C-23-15 (methods.spot-the-error.v1). The other 14 chapter-23
 * lessons are content-only and seeded separately via
 * `seed-chapter23-manual.ts`.
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (dumped to scratchpad/ch23-manuscripts.txt from
 * the curriculum package this session), not invented.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter23-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-23-14",
    familyId: "methods.instruction-verb-classification.v1",
    generatorVersion: "methods-instruction-verb-classification-v1",
    workedExample: {
      problemDa:
        "Funktionen er f(x) = 2x + 3. Opgaven stiller fire forskellige spørgsmål om den samme funktion: 'Beregn f(4)', 'Aflæs f(4) på grafen', 'Forklar betydningen af tallet 2', og 'Bevis topunktsformlen'. Forklar, hvorfor de kræver forskellig dokumentation.",
      bodyDa:
        "'Beregn f(4)' kræver en BEREGNING: vi indsætter 4 i forskriften, 2·4+3=8+3=11, og viser udtrykket og resultatet.\n\n" +
        "'Aflæs f(4) på grafen' kræver i stedet en GRAFISK AFLÆSNING: vi starter ved 4 på x-aksen, går op til grafen, og hen til y-aksen, og aflæser 11. Svaret er det samme (11), men dokumentationen viser en helt anden metode — en aflæsning, ikke en beregning.\n\n" +
        "'Forklar betydningen af tallet 2' kræver ikke et nyt tal, men en FORKLARING i ord: 2 er hældningskoefficienten — for hver gang x øges med 1, øges funktionsværdien med 2.\n\n" +
        "'Bevis topunktsformlen' kræver generelle, logiske trin for ALLE tilfælde: vi skal vise, hvordan formlen følger af to punkters ligninger for en lineær funktion — ikke blot regne igennem med ét konkret taleksempel som f(4).\n\n" +
        "Det samme udgangspunkt (funktionen f) giver altså FIRE helt forskellige krav til besvarelsen, fordi handlingsordet i hvert spørgsmål angiver en anden type dokumentation.",
    },
    reasoningCheck: {
      promptDa:
        "En opgave siger: 'Bestem f(4).' En anden opgave siger: 'Bestem f(4) ved aflæsning.' Hvad er forskellen mellem de to formuleringer?",
      options: [
        {
          id: "bestem-alone-leaves-method-open",
          textDa: "'Bestem f(4)' angiver KUN, hvad man skal finde, uden at fastlægge metoden (man kan selv vælge beregning eller aflæsning) — men 'bestem ved aflæsning' kræver specifikt en grafisk aflæsning, ikke en beregning",
          isCorrect: true,
        },
        { id: "bestem-always-means-calculation", textDa: "'Bestem' betyder altid en beregning, uanset om der tilføjes 'ved aflæsning' eller ikke", isCorrect: false },
        { id: "no-difference-same-requirement", textDa: "Der er ingen forskel — begge formuleringer kræver nøjagtig den samme dokumentation", isCorrect: false },
      ],
      explanationDa:
        "Ordet 'bestem' er bredere end 'beregn' eller 'aflæs': det fortæller, HVAD man skal finde, men ikke nødvendigvis HVORDAN. Når opgaven blot siger 'bestem f(4)', kan eleven selv vælge en passende metode (beregning eller aflæsning, afhængig af hvad der er til rådighed). Men når der tilføjes et metodekrav ('ved beregning' eller 'ved aflæsning'), er metoden FASTLAGT, og man skal bruge netop den angivne metode i sin dokumentation, selv hvis en anden metode også ville give det rigtige facit.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-23-15",
    familyId: "methods.spot-the-error.v1",
    generatorVersion: "methods-spot-the-error-v1",
    workedExample: {
      problemDa:
        "På tavlen står beregningen: 5 − (−3) = 2. Find fejlen, ret den, og forklar hvorfor den oprindelige beregning var forkert.",
      bodyDa:
        "Når vi trækker et NEGATIVT tal fra, svarer det til at LÆGGE det positive tal til: a − (−b) = a + b. Her er a=5 og b=3, så det korrekte resultat er 5 + 3 = 8, ikke 2.\n\n" +
        "Den oprindelige, forkerte beregning har sandsynligvis blot trukket 3 fra 5 (5−3=2) og glemt, at det ANDET minustegn (foran parentesen med −3) skal vende fortegnet. På en tallinje svarer dette til at bevæge sig i den MODSATTE retning, end man ville ved en almindelig subtraktion.\n\n" +
        "Samme fejltype dukker op i andre sammenhænge: en ligning som 3x+4=19, hvor man kun trækker 4 fra på den ENE side, glemmer at bevare ligningens balance (det korrekte svar er x=5, fundet ved at trække 4 fra og dividere med 3 på BEGGE sider); en prisstigning på 10% fra 200 kr., hvor man lægger 10 direkte til i stedet for at beregne 10% af 200 (korrekt: 200·1,10=220 kr., ikke 210).\n\n" +
        "I alle tilfælde er kontrollen den samme: indsæt det rettede svar i den oprindelige opgave, og tjek, at det faktisk passer.",
    },
    reasoningCheck: {
      promptDa:
        "En elev skriver: 'f(x) = 2x + 1, så f(3) = 2 · 3 = 6.' Hvad er fejlen her, og hvad er det korrekte svar?",
      options: [
        {
          id: "forgot-plus-one",
          textDa: "Eleven har indsat 3 for x i '2x', men glemt at lægge '+1' til bagefter. Det korrekte svar er f(3) = 2·3+1 = 7, fordi HELE forskriften skal bruges, ikke kun den del, der indeholder x",
          isCorrect: true,
        },
        { id: "answer-6-is-correct", textDa: "Der er ingen fejl — f(3)=6 er korrekt", isCorrect: false },
        { id: "should-multiply-by-f", textDa: "Fejlen er, at man skal gange hele forskriften (2x+1) med f, ikke kun indsætte 3 for x", isCorrect: false },
      ],
      explanationDa:
        "f(x) betyder, at man indsætter værdien (her 3) PÅ x's PLADS i HELE forskriften, ikke kun i den del af forskriften, der indeholder bogstavet x. Her er forskriften 2x+1, så f(3) = 2·3+1 = 6+1 = 7. Den oprindelige beregning stoppede efter at have beregnet 2·3, men glemte at lægge den konstante del (+1) til bagefter — en meget almindelig fejl, fordi man let 'glemmer' resten af forskriften, når man fokuserer på at indsætte tallet.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
