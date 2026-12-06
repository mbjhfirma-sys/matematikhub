/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 15 (Ensvinklede
 * trekanter)'s own worked examples and reasoning checks, for all 6
 * lessons whose families were built and approved this session. Direct
 * DB inspection (not assumed) confirmed all 6 are fresh "video-only"
 * lessons with no legacy structured-task content (unlike HF-MAT-C-14-01/
 * 14-13 in the previous chapter) — the generic `runFreshLessonSeedBatch`
 * path applies cleanly to all of them.
 *
 * Every worked-example number below is copied directly from that
 * lesson's own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-15-*.ts), which
 * in turn is extracted from that lesson's real manuscript.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter15-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-15-01",
    familyId: "similar-triangles.recognize.v1",
    generatorVersion: "similar-triangles-recognize-v1",
    workedExample: {
      problemDa: "Trekant 1 har vinklerne 40° og 60°. Trekant 2 har vinklerne 60° og 80°. Er de to trekanter ensvinklede? Undersøg også, om en trekant med vinklerne 30°,60°,90° er ensvinklet med en trekant med vinklerne 45°,45°,90°.",
      bodyDa:
        "Trekant 1: 40°+60°=100°, så den tredje vinkel er 180°−100°=80°. Trekant 1's fulde vinkelsæt er altså {40°,60°,80°}.\n\n" +
        "Trekant 2: 60°+80°=140°, så den tredje vinkel er 180°−140°=40°. Trekant 2's fulde vinkelsæt er {60°,80°,40°} — PRÆCIS samme tre tal som trekant 1, bare i en anden rækkefølge. De to trekanter er derfor ensvinklede.\n\n" +
        "Kender man to par lige store vinkler, følger det tredje par automatisk af vinkelsumreglen — man behøver ikke tjekke alle tre par direkte.\n\n" +
        "Modeksempel: 30°,60°,90° mod 45°,45°,90°. Begge trekanter har en ret vinkel (90°), men de øvrige vinkler er forskellige (30°,60° mod 45°,45°). At dele ÉN vinkel er ikke nok — svaret her er NEJ, de er ikke ensvinklede.",
    },
    reasoningCheck: {
      promptDa: "To trekanter har begge en ret vinkel (90°). Er de to trekanter dermed automatisk ensvinklede?",
      options: [
        {
          id: "no-need-all-three",
          textDa: "Ikke automatisk — alle tre par vinkler skal stemme, ikke kun ét. To retvinklede trekanter kan godt have forskellige spidse vinkler (fx 30°/60° mod 45°/45°) og er så IKKE ensvinklede",
          isCorrect: true,
        },
        { id: "yes-right-angle-enough", textDa: "Ja, en ret vinkel er altid nok til at afgøre, at to trekanter er ensvinklede", isCorrect: false },
        { id: "no-never-similar", textDa: "Nej, to retvinklede trekanter kan aldrig være ensvinklede", isCorrect: false },
      ],
      explanationDa:
        "Ensvinklede trekanter kræver, at ALLE tre par vinkler er lige store parvis — ikke kun ét bekvemt par. To trekanter kan begge have en ret vinkel på 90° og stadig være helt forskellige i form, hvis deres øvrige to vinkler ikke stemmer (fx 30°,60°,90° mod 45°,45°,90° — begge retvinklede, men ikke ensvinklede). Omvendt: deler to trekanter IKKE en ret vinkel, kan de stadig være ensvinklede, hvis alle tre par passer på en anden måde.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-15-02",
    familyId: "similar-triangles.corresponding-side.v1",
    generatorVersion: "similar-triangles-corresponding-side-v1",
    workedExample: {
      problemDa: "To ensvinklede trekanter har siderne a=3, b=4, c=5 cm (lille) og a1=6, b1=8, c1=10 cm (stor, drejet). Bekræft, at forholdet mellem tilsvarende sider er det samme for alle tre par. Hvad går der galt, hvis man i stedet sammenligner b1=8 med a=3?",
      bodyDa:
        "Tilsvarende sider findes via deres modstående vinkler: a (over for A) svarer til a1 (over for A1), og så videre for b/b1 og c/c1.\n\n" +
        "a1/a = 6/3 = 2. b1/b = 8/4 = 2. c1/c = 10/5 = 2. Alle tre par giver PRÆCIS samme forhold — det er netop, hvad det betyder, at trekanterne er ensvinklede: hver sidelængde i den store trekant er ganget med samme tal som alle de andre.\n\n" +
        "Sammenligner man i stedet b1=8 (over for B1) med a=3 (over for A) — to sider, der IKKE ligger over for tilsvarende vinkler — får man 8/3≈2,67. Det er IKKE det fælles forhold 2. Fejlen ligger ikke i udregningen (divisionen er korrekt udført), men i VALGET af sider: man skal altid sammenligne sider, der ligger over for tilsvarende (lige store) vinkler, aldrig sider, der bare ligner hinanden i størrelse eller position på tegningen.",
    },
    reasoningCheck: {
      promptDa: "En elev sammenligner en side på 8 cm i den store trekant med en side på 3 cm i den lille trekant og får forholdet 8/3≈2,67 — et andet tal end de øvrige tre siders fælles forhold (2). Hvad er den mest sandsynlige fejl?",
      options: [
        {
          id: "wrong-side-pairing",
          textDa: "Eleven har sammenlignet to sider, der ikke ligger over for tilsvarende (lige store) vinkler — selve udregningen (divisionen) kan være korrekt, men valget af sider er forkert",
          isCorrect: true,
        },
        { id: "division-error", textDa: "Eleven har regnet forkert — 8 divideret med 3 er ikke 2,67", isCorrect: false },
        { id: "triangles-not-similar", textDa: "Trekanterne er slet ikke ensvinklede, siden forholdene er forskellige", isCorrect: false },
      ],
      explanationDa:
        "8÷3≈2,67 er faktisk korrekt udregnet — fejlen ligger ikke i aritmetikken. Når to trekanter ER ensvinklede, er forholdet mellem tilsvarende sider (sider over for tilsvarende vinkler) ALTID det samme tal for alle tre par. Får man et andet tal, er den mest sandsynlige årsag, at man har valgt to sider, der ikke hører sammen — dvs. ikke ligger over for tilsvarende vinkler. Den rigtige metode er altid at identificere vinklerne først og derefter sammenligne siderne over for dem.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-15-03",
    familyId: "similar-triangles.scale-factor.v1",
    generatorVersion: "similar-triangles-scale-factor-v1",
    workedExample: {
      problemDa: "En side på 4 cm i en lille trekant svarer til en side på 10 cm i en stor, ensvinklet trekant. Find skalafaktoren k fra den lille til den store trekant, og find også k den modsatte vej.",
      bodyDa:
        "k = (siden man går til) / (siden man går fra) = 10/4 = 2,5. Skalafaktoren fra den lille til den store trekant er altså 2,5 — en forstørrelse, fordi k>1.\n\n" +
        "En anden side i den lille trekant, 6 cm, bliver derfor til 6·2,5=15 cm i den store trekant.\n\n" +
        "Går man den modsatte vej (fra den store til den lille), bytter tæller og nævner plads: k=4/10=0,4. Det er en formindskelse, fordi 0<k<1. Ganger man 15 cm med 0,4, får man 15·0,4=6 cm igen — tilbage til udgangspunktet.\n\n" +
        "Skalafaktoren har ingen måleenhed (cm divideret med cm er et rent forholdstal), men begge sidelængder skal stå i samme enhed, før man dividerer.",
    },
    reasoningCheck: {
      promptDa: "Skalafaktoren fra trekant 1 til trekant 2 er k=2,5. Hvad er skalafaktoren den modsatte vej, fra trekant 2 til trekant 1?",
      options: [
        { id: "reciprocal", textDa: "1/2,5=0,4 — man bytter tæller og nævner om, fordi man nu går den modsatte vej", isCorrect: true },
        { id: "same-value", textDa: "Stadig 2,5 — skalafaktoren er den samme, uanset hvilken vej man går", isCorrect: false },
        { id: "negative", textDa: "−2,5 — man skal gøre faktoren negativ for at gå den modsatte vej", isCorrect: false },
      ],
      explanationDa:
        "Skalafaktoren k=a1/a har en bestemt retning indbygget: den trekant man går TIL, står i tælleren. Går man den modsatte vej, bytter tæller og nævner plads, så den nye skalafaktor er den OMVENDTE værdi, 1/k. For k=2,5 er den omvendte faktor 1/2,5=0,4 — en forstørrelse den ene vej bliver en formindskelse den anden vej, og omvendt. Skalafaktoren er aldrig negativ, da sidelængder altid er positive.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-15-04",
    familyId: "similar-triangles.unknown-side.v1",
    generatorVersion: "similar-triangles-unknown-side-v1",
    workedExample: {
      problemDa: "To ensvinklede trekanter har a=4 cm, a1=10 cm (begge kendte) og b=7 cm (lille trekant). Find b1. Find også c i den lille trekant, når skalafaktoren (lille til stor) er 3, og c1=21 cm i den store.",
      bodyDa:
        "Først finder vi skalafaktoren fra et par, hvor begge mål allerede er kendt: k=a1/a=10/4=2,5.\n\n" +
        "b1 søges i trekanten man går TIL, så den ganges med k: b1=k·b=2,5·7=17,5 cm.\n\n" +
        "I det andet eksempel er skalafaktoren allerede fundet til 3 (fra den lille til den store), og c1=21 cm er en side i den STORE trekant. Vi søger c i den LILLE trekant — det er modsat retning af b1-beregningen, så vi DIVIDERER: c=c1/k=21/3=7 cm.\n\n" +
        "Ganger man i stedet 21 med 3 (den forkerte retning), får man 63 cm — en side i den lille trekant, der er LÆNGERE end den tilsvarende store side. Det passer ikke med, at trekant 2 er den STØRRE af de to.",
    },
    reasoningCheck: {
      promptDa: "Skalafaktoren fra den lille til den store trekant er 3. En side i den STORE trekant er 21 cm, og man skal finde den tilsvarende side i den LILLE trekant. Skal man gange 21 med 3, eller dividere 21 med 3?",
      options: [
        { id: "divide-correct", textDa: "Dividere: 21÷3=7 cm — man går fra den store til den lille trekant, den modsatte retning af skalafaktorens egen definition", isCorrect: true },
        { id: "multiply-wrong", textDa: "Gange: 21·3=63 cm", isCorrect: false },
        { id: "subtract", textDa: "Trække 3 fra: 21−3=18 cm", isCorrect: false },
      ],
      explanationDa:
        "Skalafaktoren k=3 er defineret fra den LILLE til den STORE trekant (k=stor/lille). Søger man i stedet den lille trekants side ud fra den store trekants kendte side, går man den MODSATTE vej — og skal derfor dividere, ikke gange: 21÷3=7 cm. At gange (21·3=63) ville give en 'lille' side, der er længere end den store trekants egen side, hvilket modsiger, at trekant 2 rent faktisk er den større.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-15-05",
    familyId: "similar-triangles.shadow-height.v1",
    generatorVersion: "similar-triangles-shadow-height-v1",
    workedExample: {
      problemDa: "En person er 1,8 m høj, og personens skygge er 1,2 m lang. På samme tidspunkt er en bygnings skygge 6 m lang. Hvor høj er bygningen?",
      bodyDa:
        "Personen og dens skygge danner en retvinklet trekant (lodret højde, vandret skygge). Det samme gælder bygningen. Fordi solstrålerne på samme tidspunkt er (tilnærmelsesvis) parallelle, danner begge trekanter samme vinkel med jorden — de er derfor ensvinklede.\n\n" +
        "De vandrette sider (skyggerne) svarer til hinanden: skalafaktoren fra personen til bygningen er 6/1,2=5.\n\n" +
        "Det samme forhold gælder de lodrette sider (højderne): bygningens højde = 1,8·5=9 m.\n\n" +
        "Kontrol: forholdet højde/skygge er 1,8/1,2=1,5 for personen og 9/6=1,5 for bygningen — samme tal, som det skal være for ensvinklede trekanter.\n\n" +
        "Metoden kræver, at man måler skyggen fra det punkt, der ligger lodret under toppen af genstanden, og at solens vinkel ikke har ændret sig siden referencemålingen af personen.",
    },
    reasoningCheck: {
      promptDa: "Man måler en bygnings skygge til 8 meter én dag, og bruger forholdet højde/skygge=1,5 fra en tidligere måling af en person til at beregne bygningens højde (8·1,5=12 m). Nogle timer senere måler man skyggen igen og får et andet tal. Kan man stadig bruge det samme forhold 1,5?",
      options: [
        {
          id: "no-sun-angle-changed",
          textDa: "Ikke uden videre — solens vinkel ændrer sig i løbet af dagen, og metoden kræver, at begge trekanters skygger måles ved SAMME solvinkel. Ændrer vinklen sig, skal referencemålingen gentages",
          isCorrect: true,
        },
        { id: "yes-always-same-ratio", textDa: "Ja, forholdet mellem højde og skygge er altid 1,5, uanset tidspunkt", isCorrect: false },
        { id: "no-method-never-works", textDa: "Nej, metoden med skygger virker aldrig til at bestemme højder", isCorrect: false },
      ],
      explanationDa:
        "Metoden virker, fordi de to skygge-trekanter er ensvinklede NETOP når solstrålerne danner samme vinkel med jorden for begge målinger — det kræver, at de måles på samme tidspunkt (eller ved samme solhøjde). Senere på dagen har solen en anden vinkel, så det oprindelige forhold (1,5) ikke længere gælder for en ny skyggemåling — man skal lave en ny referencemåling (en kendt højde og dens skygge, målt NU) for at få det korrekte forhold på det nye tidspunkt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-15-06",
    familyId: "similar-triangles.scale-perimeter-area.v1",
    generatorVersion: "similar-triangles-scale-perimeter-area-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har kateterne 3 og 4 cm og hypotenusen 5 cm (omkreds 12 cm, areal 6 cm²). Den skaleres med k=2. Find den nye omkreds og det nye areal.",
      bodyDa:
        "Med k=2 bliver de nye sider 6, 8 og 10 cm. Ny omkreds: 6+8+10=24 cm — PRÆCIS dobbelt så stor som de oprindelige 12 cm, altså 12·k=12·2=24.\n\n" +
        "Generelt: ganges alle tre sider a,b,c med k, bliver den nye omkreds k·a+k·b+k·c=k·(a+b+c) — den oprindelige omkreds ganget med k.\n\n" +
        "Arealet: den nye trekant har grundlinje 8 cm og højde 6 cm (begge de oprindelige 4 og 3 cm ganget med k=2). Nyt areal=½·8·6=24 cm². Det er IKKE dobbelt så stort som de oprindelige 6 cm² — det er FIRE gange så stort (2²=4, og 6·4=24).\n\n" +
        "Generelt: både grundlinje og højde ganges med k, så arealet (½·grundlinje·højde) ganges med k·k=k². Ved en formindskelse med k=0,5 bliver arealet derfor ganget med 0,5²=0,25 — et oprindeligt areal på 40 cm² bliver til 40·0,25=10 cm².",
    },
    reasoningCheck: {
      promptDa: "En trekant skaleres med k=2 (alle sider fordobles). Omkredsen fordobles også. Bliver arealet ligeledes fordoblet?",
      options: [
        {
          id: "no-quadrupled",
          textDa: "Nej — arealet bliver FIRE gange så stort (k²=2²=4), fordi arealet afhænger af TO dimensioner (grundlinje og højde), der begge fordobles, mens omkredsen kun afhænger af én dimension (længde)",
          isCorrect: true,
        },
        { id: "yes-doubled", textDa: "Ja, arealet fordobles ligesom omkredsen, fordi alle sider fordobles", isCorrect: false },
        { id: "unchanged", textDa: "Nej, arealet forbliver uændret, når man kun skalerer sidelængderne", isCorrect: false },
      ],
      explanationDa:
        "Omkredsen er en SUM af længder (én dimension), så den skaleres direkte med k. Arealet er et PRODUKT af to længder (grundlinje gange højde, begge dimensioner skaleret med k), så det skaleres med k·k=k². Ved k=2 betyder det, at omkredsen ganges med 2, men arealet ganges med 2²=4 — arealet vokser altså hurtigere end omkredsen, når man forstørrer en figur.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
