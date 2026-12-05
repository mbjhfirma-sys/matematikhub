/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive, priority 1: chapter 07
 * (Procentregning) already has 10/10 lesson contexts and 10/10 approved
 * families (built in an earlier session) — these 8 lessons only ever had
 * a `video` block (confirmed directly, zero completions), so this is pure
 * `runFreshLessonSeedBatch` content authorship, no new family work
 * needed at all. Every worked-example number below is copied directly
 * from that lesson's own `workedExamples` field in its lesson-context
 * file (src/lib/exercise-generation/lesson-contexts/hf-mat-c-07-*.ts).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter07-remaining.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-07-03",
    familyId: "percentage-calculate.share.v1",
    generatorVersion: "percentage-calculate-share-v1",
    workedExample: {
      problemDa: "I en klasse cykler 9 ud af 30 elever til skole. Hvor stor en procentdel af eleverne cykler?",
      bodyDa:
        "Procentandelen findes ved: andel = (del/helhed)·100 %. Her er delen 9 (de cyklende) og helheden 30 (alle elever): andel = (9/30)·100 % = 0,30·100 % = 30 %.\n\n" +
        "Vigtigt: det er ALTID del divideret med helhed — ikke omvendt. Deler man i stedet helhed med del (30/9), får man et forkert og meningsløst tal.\n\n" +
        "Sammenligning af to grupper: i en anden klasse cykler 6 ud af 20 (= 30 %), og i en tredje cykler 9 ud af 45 (= 20 %). Selvom 9 er et større ANTAL end 6, er andelen i den tredje klasse (20 %) MINDRE end i de to andre (30 %) — antal og andel er ikke det samme.",
    },
    reasoningCheck: {
      promptDa: "To klasser sammenlignes: Klasse A har 9 cyklende ud af 45 elever. Klasse B har 6 cyklende ud af 20 elever. Klasse A har flere cyklende elever i ANTAL (9>6). Har Klasse A også den største ANDEL?",
      options: [
        {
          id: "no-b-bigger-share",
          textDa: "Nej — Klasse A's andel er 9/45=20 %, Klasse B's andel er 6/20=30 %, så Klasse B har den største andel, selvom den har færre cyklende i antal",
          isCorrect: true,
        },
        { id: "yes-more-is-bigger-share", textDa: "Ja, flest i antal betyder altid størst andel", isCorrect: false },
        { id: "cannot-determine", textDa: "Det kan ikke afgøres uden at vide klassernes samlede elevtal", isCorrect: false },
      ],
      explanationDa:
        "Klasse A: andel = 9/45 = 20 %. Klasse B: andel = 6/20 = 30 %. Selvom Klasse A har flere cyklende elever i absolut antal (9 mod 6), er klassens andel (20 %) mindre end Klasse B's (30 %) — fordi Klasse A's helhed (45 elever) er større. Andelen måler forholdet til HELHEDEN, ikke blot antallet.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-04",
    familyId: "percentage-calculate.find-original.v1",
    generatorVersion: "percentage-calculate-find-original-v1",
    workedExample: {
      problemDa: "Et par sko kan købes for 450 kr. efter 25 % rabat. Hvad var den oprindelige pris?",
      bodyDa:
        "Når der gives 25 % rabat, betaler man de resterende 75 % af den oprindelige pris B. Så: 0,75·B=450.\n\n" +
        "Med bjælkemodellen: helheden B deles i 4 lige store dele (25 % hver). 3 dele (=75 %) svarer til de betalte 450 kr., så 1 del = 450/3=150 kr., og helheden B=4·150=600 kr.\n\n" +
        "Med ligningsmetoden: 0,75·B=450 ⟹ B=450/0,75=600 kr.\n\n" +
        "ADVARSEL mod en klassisk fejl: ved en STIGNING på 20 % til 360 kr., er den oprindelige pris IKKE 360-0,20·360=288 kr. (forkert — man trækker 20 % af den NYE værdi fra, hvilket er den forkerte base). Rigtigt: 360 kr. er 120 % (=1,20) af den oprindelige pris, så B=360/1,20=300 kr.",
    },
    reasoningCheck: {
      promptDa: "En vare stiger 20 % i pris til 360 kr. En elev beregner den oprindelige pris som 360 − 0,20·360 = 288 kr. Er det korrekt?",
      options: [
        {
          id: "no-wrong-base",
          textDa: "Nej — 360 kr. er den NYE pris (120 % af den oprindelige), så man skal dividere 360 med 1,20 (= 300 kr.), ikke trække 20 % af 360 selv fra",
          isCorrect: true,
        },
        { id: "yes-correct", textDa: "Ja, det er den rigtige metode", isCorrect: false },
        { id: "only-under-25", textDa: "Det er korrekt, men kun hvis stigningen er under 25 %", isCorrect: false },
      ],
      explanationDa:
        "Et procenttræk skal altid tages af den rigtige BASE. Her stiger prisen MED 20 % TIL 360 kr. — det betyder 360 kr. UDGØR 120 % (faktor 1,20) af den oprindelige pris B, så B=360/1,20=300 kr. At trække 20 % af 360 kr. (= 72 kr.) fra bruger den forkerte base (den nye værdi, ikke den oprindelige) og giver det forkerte svar 288 kr.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-05",
    familyId: "percentage-rate.growth-rate.v1",
    generatorVersion: "percentage-rate-growth-rate-v1",
    workedExample: {
      problemDa: "En vare på 200 kr. stiger med 10 %. Bestem vækstraten r og den absolutte ændring i kroner.",
      bodyDa:
        "Vækstraten r er den procentvise ændring udtrykt som decimaltal: r=p/100. Her er p=10, så r=0,10.\n\n" +
        "Den absolutte ændring findes som r·beløb: 0,10·200=20 kr. Den nye værdi er 200+20=220 kr.\n\n" +
        "Falder prisen i stedet med 10 %, er r=-0,10 (negativt fortegn for fald), ændringen er -20 kr., og den nye værdi er 200-20=180 kr.\n\n" +
        "Et andet eksempel: r=0,035 svarer til en stigning på 3,5 %. Og for 400 kr. med r=-0,075: ændringen er 400·(-0,075)=-30 kr., så den nye værdi er 370 kr.",
    },
    reasoningCheck: {
      promptDa: "Du får oplyst, at en vækstrate er r=-0,075. Beskriver det en stigning eller et fald, og hvor mange procent?",
      options: [
        {
          id: "fall-7-5",
          textDa: "Et fald på 7,5 % — negativt fortegn på r betyder altid et fald, og tallet 0,075 svarer til 7,5 %",
          isCorrect: true,
        },
        { id: "rise-7-5", textDa: "En stigning på 7,5 %, fordi tallet er positivt, når man ser bort fra minustegnet", isCorrect: false },
        { id: "needs-base", textDa: "Det kan ikke afgøres uden at kende det oprindelige beløb", isCorrect: false },
      ],
      explanationDa:
        "Fortegnet på r afgør ALTID retningen: r>0 er en stigning, r<0 er et fald. Her er r=-0,075, så fortegnet (minus) betyder et fald, og den numeriske værdi 0,075 omregnes til procent ved at gange med 100: 0,075·100=7,5 %. Det oprindelige beløb er ikke nødvendigt for at besvare SELVE spørgsmålet om retning og procent — det bruges først, når man skal finde den absolutte ændring i kr.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-06",
    familyId: "percentage-rate.growth-factor.v1",
    generatorVersion: "percentage-rate-growth-factor-v1",
    workedExample: {
      problemDa: "En vare på 200 kr. stiger med 15 %. Bestem fremskrivningsfaktoren F, og brug den til at finde den nye pris.",
      bodyDa:
        "Fremskrivningsfaktoren er F=1+r. Her er stigningen 15 %, altså r=0,15, så F=1+0,15=1,15.\n\n" +
        "Den nye pris findes ved at gange med F: 200·1,15=230 kr.\n\n" +
        "Falder prisen i stedet med 15 %, er r=-0,15, så F=1-0,15=0,85 (ikke 0,15!), og den nye pris er 200·0,85=170 kr.\n\n" +
        "Omregning den anden vej: er F=0,96 oplyst, er r=F-1=0,96-1=-0,04, altså et fald på 4 %. ADVARSEL: F=0,96 betyder IKKE '96 % fald' — det ville kræve F=0,04. Et andet eksempel: F=1,25 svarer til en stigning på 25 %.",
    },
    reasoningCheck: {
      promptDa: "En opgave oplyser, at fremskrivningsfaktoren er F=0,96. En elev konkluderer, at det betyder et fald på 96 %. Er det korrekt?",
      options: [
        {
          id: "no-fall-4",
          textDa: "Nej — F=0,96 betyder et fald på kun 4 % (r=F-1=-0,04). Et fald på 96 % ville kræve F=0,04, ikke F=0,96",
          isCorrect: true,
        },
        { id: "yes-read-directly", textDa: "Ja, F skal altid aflæses direkte som procent-faldet", isCorrect: false },
        { id: "only-over-1000", textDa: "Det er korrekt, hvis den oprindelige værdi er over 1000 kr.", isCorrect: false },
      ],
      explanationDa:
        "Fremskrivningsfaktoren F læses ALDRIG direkte som 'F gange 100 procent' uden at trække 1 fra først. Den rigtige formel er r=F-1. Her er F=0,96, så r=0,96-1=-0,04, hvilket svarer til et fald på 4 % — IKKE 96 %. En faktor tæt på 1 (som 0,96) betyder altid en SMÅ ændring, uanset om den er over eller under 1.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-07",
    familyId: "percentage-change.apply-factor.v1",
    generatorVersion: "percentage-change-apply-factor-v1",
    workedExample: {
      problemDa: "En cykel koster 2400 kr. og sættes ned med 35 %. Bestem den nye pris, og angiv selve rabatbeløbet.",
      bodyDa:
        "Fremskrivningsfaktoren for et fald på 35 % er F=1-0,35=0,65. Den nye pris er S=B·F=2400·0,65=1560 kr.\n\n" +
        "Rabatbeløbet (selve nedsættelsen) er B-S=2400-1560=840 kr. — bemærk at en opgave kan spørge om ÉN af disse to tal (den nye pris ELLER rabatbeløbet), og det er afgørende at svare på det, der faktisk efterspørges.\n\n" +
        "Krydskontrol via opdeling: 35 % = 10 %+10 %+10 %+5 %, altså fire dele af 2400 kr.: 240+240+240+120=840 kr. — samme rabatbeløb som ovenfor, hvilket bekræfter beregningen.",
    },
    reasoningCheck: {
      promptDa: "En cykel til 2400 kr. sættes ned med 35 %, til 1560 kr. En opgave spørger: 'Hvor meget sparer kunden?' Er svaret 1560 kr.?",
      options: [
        {
          id: "no-savings-is-840",
          textDa: "Nej — 1560 kr. er den NYE pris, altså det, kunden BETALER. Det, kunden SPARER (rabatbeløbet), er forskellen 2400-1560=840 kr.",
          isCorrect: true,
        },
        { id: "yes-1560-is-savings", textDa: "Ja, 1560 kr. er besparelsen", isCorrect: false },
        { id: "savings-equals-percent", textDa: "Nej, besparelsen er altid lig med procentsatsen selv, altså 35 kr.", isCorrect: false },
      ],
      explanationDa:
        "S=B·F=1560 kr. er den nye, REDUCEREDE pris — det kunden betaler, ikke det kunden sparer. Besparelsen er forskellen mellem den oprindelige og den nye pris: B-S=2400-1560=840 kr. At forveksle 'den nye pris' med 'ændringsbeløbet' er en af de hyppigste fejl i denne opgavetype — læs altid opgaven omhyggeligt for at se, hvilket af de to tal der efterspørges.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-08",
    familyId: "percentage-change.find-rate.v1",
    generatorVersion: "percentage-change-find-rate-v1",
    workedExample: {
      problemDa: "En vare stiger fra 250 kr. til 300 kr. Bestem den relative procentvise ændring.",
      bodyDa:
        "Den relative ændring findes ved r=S/B-1, hvor B er begyndelsesværdien og S er slutværdien. Her: r=300/250-1=1,20-1=0,20=20 %.\n\n" +
        "BEMÆRK: går man den MODSATTE vej — fra 300 kr. tilbage til 250 kr. — er ændringen IKKE bare -20 %. Nu er B=300 (den nye base) og S=250: r=250/300-1≈-0,167≈-16,7 %, ikke -20 %. Basen (nævneren) skifter, fordi den altid er udgangspunktet for den aktuelle bevægelse.\n\n" +
        "Et andet eksempel på samme pointe: 500 kr. til 400 kr. er -20 % (400/500-1=-0,20), men 400 kr. til 500 kr. (samme absolutte ændring, 100 kr.) er +25 % (500/400-1=0,25) — ikke +20 %, fordi nævneren (basen) er forskellig.",
    },
    reasoningCheck: {
      promptDa: "En pris falder fra 500 kr. til 400 kr. — det er et fald på 20 %. Hvis prisen bagefter stiger tilbage til 500 kr. igen, er stigningen så også 20 %?",
      options: [
        {
          id: "no-25-percent",
          textDa: "Nej — stigningen er 25 % (500/400-1=0,25), fordi basen nu er 400 kr., ikke 500 kr., selvom den absolutte ændring (100 kr.) er den samme begge veje",
          isCorrect: true,
        },
        { id: "yes-same-kr-same-percent", textDa: "Ja, samme kroner frem og tilbage giver altid samme procent", isCorrect: false },
        { id: "yes-only-round-numbers", textDa: "Ja, men kun fordi 500 og 400 begge er runde tal", isCorrect: false },
      ],
      explanationDa:
        "Den relative ændring r=S/B-1 afhænger af, hvad den AKTUELLE base B er — og basen er forskellig, afhængigt af hvilken vej man bevæger sig. Fra 500 til 400 er basen 500 (faldet er 20 %). Fra 400 til 500 er basen 400 (stigningen er 25 %). Den absolutte ændring (100 kr.) er ens, men den RELATIVE ændring er det ikke, fordi den måles i forhold til forskellige baser.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-09",
    familyId: "percentage-change.repeated.v1",
    generatorVersion: "percentage-change-repeated-v1",
    workedExample: {
      problemDa: "En pris på 100 kr. stiger først med 20 %, og falder derefter med 20 %. Er prisen tilbage på 100 kr.?",
      bodyDa:
        "Nej. De to fremskrivningsfaktorer er F1=1,20 (for +20 %) og F2=0,80 (for -20 %). Den samlede faktor er produktet: 1,20·0,80=0,96 — altså et NETTO FALD på 4 %, ikke 0 % ændring.\n\n" +
        "Trin for trin: 100 kr. · 1,20 = 120 kr. (efter stigningen). 120 kr. · 0,80 = 96 kr. (efter faldet) — IKKE tilbage til 100 kr.\n\n" +
        "Grunden: det andet trin (-20 %) virker på det ALLEREDE forhøjede beløb (120 kr.), ikke på det oprindelige (100 kr.), så 20 % af 120 kr. (=24 kr.) er mere end 20 % af 100 kr. (=20 kr.).\n\n" +
        "Et andet eksempel: to ÉNS stigninger på +10 % giver IKKE +20 % samlet, men F=1,10·1,10=1,21, altså +21 %.",
    },
    reasoningCheck: {
      promptDa: "Du hører: 'Prisen steg 20 %, og faldt så 20 % igen — så er den tilbage, hvor den startede.' Er det rigtigt?",
      options: [
        {
          id: "no-net-fall-4",
          textDa: "Nej — de to fremskrivningsfaktorer (1,20 og 0,80) multipliceres, og 1,20·0,80=0,96, hvilket er et netto-fald på 4 %, ikke 0 %",
          isCorrect: true,
        },
        { id: "yes-always-cancel", textDa: "Ja, lige store procentvise stigninger og fald ophæver altid hinanden", isCorrect: false },
        { id: "yes-order-dependent", textDa: "Ja, men kun hvis ændringerne sker i den rigtige rækkefølge", isCorrect: false },
      ],
      explanationDa:
        "Gentagne procentvise ændringer multipliceres, de lægges ikke sammen og trækkes ikke fra hinanden. +20 % derefter -20 % giver faktoren 1,20·0,80=0,96 — et netto-fald på 4 %. Det skyldes, at det andet trin (faldet) virker på det FORHØJEDE beløb, ikke det oprindelige, så det 'fjerner' relativt mere end den første stigning 'tilføjede' i absolutte kroner.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-07-10",
    familyId: "percentage-points.vs-relative.v1",
    generatorVersion: "percentage-points-vs-relative-v1",
    workedExample: {
      problemDa: "Andelen af elever, der cykler til skole, stiger fra 20 % til 25 %. Er det en stigning på 5 % eller 25 %?",
      bodyDa:
        "Begge svar kan være rigtige — afhængigt af hvilket BEGREB man spørger om.\n\n" +
        "Procentpoint-ændringen er den direkte forskel mellem de to procentangivelser: 25 %-20 %=5 procentpoint.\n\n" +
        "Den RELATIVE procentvise ændring sammenligner forskellen med den OPRINDELIGE procentangivelse: (25-20)/20=5/20=0,25=25 %.\n\n" +
        "De to tal (5 procentpoint og 25 % relativ stigning) beskriver den SAMME virkelige situation, men med to forskellige begreber, der næsten altid giver forskellige tal.\n\n" +
        "Konkret eksempel på 100 elever: andelen stiger fra 20 elever (20 %) til 25 elever (25 %) — en stigning på 5 flere elever (5 procentpoint af de 100), men en relativ stigning på 25 % i forhold til de oprindelige 20.",
    },
    reasoningCheck: {
      promptDa: "En andel stiger fra 20 % til 25 %. En nyhedsartikel skriver 'en stigning på 5 %'. En anden skriver 'en stigning på 25 %'. Kan begge have ret?",
      options: [
        {
          id: "yes-two-concepts",
          textDa: "Ja — 5 PROCENTPOINT (den direkte forskel 25-20) og 25 % RELATIV stigning ((25-20)/20) er begge korrekte beskrivelser af samme situation, men med forskellige begreber",
          isCorrect: true,
        },
        { id: "no-only-one-right", textDa: "Nej, kun én af dem kan være rigtig, da det er den samme ændring", isCorrect: false },
        { id: "no-average", textDa: "Nej, den korrekte stigning er altid gennemsnittet af de to tal, altså 15 %", isCorrect: false },
      ],
      explanationDa:
        "Procentpoint (5) måler den DIREKTE forskel mellem de to procentangivelser. Den relative procentvise ændring (25 %) måler forskellen SAT I FORHOLD TIL den oprindelige procentangivelse. Begge tal er korrekte beskrivelser af den samme virkelige ændring — det er afgørende at angive, hvilket begreb man bruger, da de næsten altid giver forskellige tal, og forveksling af de to er en hyppig kilde til misforståelser i nyhedsformidling.",
    },
  },
];

runFreshLessonSeedBatch(SEEDS);
