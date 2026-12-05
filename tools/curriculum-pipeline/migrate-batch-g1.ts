/**
 * First batch of Priority G ("progressive curriculum migration") — the
 * direct, mechanical continuation of the ten representative-lesson
 * fixes, now applied to 5 more lessons in chapters already touched
 * (arithmetic, fractions, powers, algebra). All five share the exact
 * same confirmed shape: an approved exercise family with NO
 * misconception hook (so no content-hash staleness risk at all — this
 * script changes no family code), and NO teaching activity (so "Udforsk"
 * is left as-is, same honest-gap treatment as the algebra/statistics
 * representative lessons — only the 6 "Selvstændig opgave" blocks,
 * genuinely duplicating the approved family's own dynamic step, are
 * deleted).
 *
 * One shared, reusable script instead of five near-identical files —
 * the pattern across 10 representative lessons is now well-proven
 * enough that a per-lesson config array is the better, less repetitive
 * shape, per CLAUDE.md's "reuse before creating." Each lesson is
 * processed independently (one failing safety check does not block the
 * others) and reported individually.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-batch-g1.ts [--dry-run]
 */
import { runMigrationBatch, type LessonFix } from "./migration-engine";

const FIXES: LessonFix[] = [
  {
    catalogueCode: "HF-MAT-C-01-03",
    familyId: "basic-arithmetic.four-operations.v1",
    generatorVersion: "basic-arithmetic-v1",
    workedExample: {
      problemDa: "Forklar hvorfor 3 · 4 = 12 kan ses som gentagen addition, og hvorfor man ikke kan udregne 5 ÷ 0.",
      bodyDa:
        "Multiplikation er gentagen addition af samme tal: 3 · 4 betyder 3 grupper af 4, altså 4 + 4 + 4 = 12.\n\n" +
        "Division er den modsatte regningsart af multiplikation — man kan kontrollere en division ved at multiplicere tilbage: 12 ÷ 4 = 3, fordi 3 · 4 = 12.\n\n" +
        "Man kan ALDRIG dividere med 0: der findes intet tal, der ganget med 0 giver et andet tal end 0, så 5 ÷ 0 har ikke noget svar — det er simpelthen ikke defineret.",
    },
    reasoningCheck: {
      promptDa: "Hvad er 7 ÷ 0?",
      options: [
        { id: "undefined", textDa: "Det er ikke defineret — man kan ikke dividere med 0", isCorrect: true },
        { id: "zero", textDa: "0", isCorrect: false },
        { id: "seven", textDa: "7", isCorrect: false },
      ],
      explanationDa: "Division med 0 er aldrig defineret: der findes intet tal x, så 0 · x giver 7 (eller noget andet tal end 0). Division med 0 giver derfor ikke mening og har intet svar.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-02-01",
    familyId: "fraction-meaning.visualize.v1",
    generatorVersion: "fraction-meaning-v1",
    workedExample: {
      problemDa: "Forklar betydningen af 3/8, og hvorfor 10/8 også er en gyldig brøk.",
      bodyDa:
        "En brøk beskriver et forhold mellem to tal: tælleren (3) angiver antallet af valgte dele, og nævneren (8) angiver, hvor mange lige store dele helheden er delt i. 3/8 betyder altså 3 ud af 8 lige store stykker — fx 3 stykker af en pizza delt i 8.\n\n" +
        "Tælleren kan godt være STØRRE end nævneren: 10/8 betyder 10 stykker af en helhed delt i 8 — det er mere end én hel pizza (8/8 = 1 hel), altså 1 hel plus 2/8 mere.\n\n" +
        "Nævneren må derimod ALDRIG være 0: brøkstregen betyder division, og division med 0 er ikke defineret, så en brøk som 3/0 giver ikke mening.",
    },
    reasoningCheck: {
      promptDa: "Hvad betyder det, at nævneren i en brøk er 0, fx 5/0?",
      options: [
        { id: "undefined", textDa: "Brøken er ikke defineret — nævneren må aldrig være 0", isCorrect: true },
        { id: "zero", textDa: "Brøken er 0", isCorrect: false },
        { id: "five", textDa: "Brøken er 5", isCorrect: false },
      ],
      explanationDa: "Brøkstregen betyder division (tæller divideret med nævner), og division med 0 er aldrig defineret. En brøk med 0 i nævneren har derfor intet gyldigt svar.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-03-02",
    familyId: "power-rules.simplify.v1",
    generatorVersion: "power-rules-v1",
    workedExample: {
      problemDa: "Udregn 2^3 · 2^2 og (2^3)^2, og forklar hvorfor man gør noget forskelligt i de to tilfælde.",
      bodyDa:
        "Ved MULTIPLIKATION af potenser med samme grundtal lægges eksponenterne SAMMEN: 2^3 · 2^2 = 2^(3+2) = 2^5 = 32. (Tjek: 2^3=8, 2^2=4, 8·4=32 — stemmer.)\n\n" +
        "Ved en potens OPLØFTET I EN NY POTENS ganges eksponenterne: (2^3)^2 = 2^(3·2) = 2^6 = 64. (Tjek: 2^3=8, 8^2=64 — stemmer.)\n\n" +
        "Det er let at forveksle de to regler — 2^3 · 2^2 er IKKE det samme som (2^3)^2, selv om begge involverer tallene 3 og 2: den første lægger eksponenterne sammen (giver 2^5=32), den anden ganger dem (giver 2^6=64).\n\n" +
        "Ved DIVISION af potenser med samme grundtal trækkes eksponenterne fra hinanden: 2^5 / 2^3 = 2^(5-3) = 2^2 = 4.",
    },
    reasoningCheck: {
      promptDa: "Er 2^3 · 2^2 det samme som (2^3)^2?",
      options: [
        { id: "different", textDa: "Nej — 2^3·2^2=2^5=32 (eksponenter lægges sammen), men (2^3)^2=2^6=64 (eksponenter ganges)", isCorrect: true },
        { id: "both-32", textDa: "Ja, begge giver 2^5 = 32", isCorrect: false },
        { id: "both-64", textDa: "Ja, begge giver 2^6 = 64", isCorrect: false },
      ],
      explanationDa: "De to regler er forskellige: ved multiplikation af potenser med samme grundtal lægges eksponenterne sammen (2^3·2^2=2^(3+2)=2^5=32); ved en potens opløftet i en ny potens ganges eksponenterne ((2^3)^2=2^(3·2)=2^6=64). 32 ≠ 64, så udtrykkene er ikke ens.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-01-04",
    familyId: "negative-numbers.sign-rules.v1",
    generatorVersion: "negative-numbers-v1",
    workedExample: {
      problemDa: "Udregn 5 − (−3) og 5 + (−3), og forklar hvorfor de giver forskellige svar.",
      bodyDa:
        "At trække et negativt tal fra er det modsatte af at lægge det til: 5 − (−3) = 5 + 3 = 8. De to minustegn 'ophæver' hinanden og bliver et plus.\n\n" +
        "5 + (−3) betyder derimod at lægge et negativt tal til, hvilket er det samme som at trække det tilsvarende positive tal fra: 5 + (−3) = 5 − 3 = 2.\n\n" +
        "5 − (−3) = 8 og 5 + (−3) = 2 er altså to helt forskellige udtryk, selv om de ser næsten ens ud — det er fordi det ENE minustegn er en regneoperation (subtraktion), og det ANDET minustegn er en del af TALLET (−3) selv.\n\n" +
        "Fortegnsregel for multiplikation/division: ens fortegn giver et positivt resultat, forskellige fortegn giver et negativt resultat, fx (−2) · (−2) = 4, men (−2) · 2 = −4.",
    },
    reasoningCheck: {
      promptDa: "Er 5 − (−3) det samme som 5 + (−3)?",
      options: [
        { id: "different", textDa: "Nej — 5 − (−3) = 5 + 3 = 8, men 5 + (−3) = 5 − 3 = 2", isCorrect: true },
        { id: "both-8", textDa: "Ja, begge giver 8", isCorrect: false },
        { id: "both-2", textDa: "Ja, begge giver 2", isCorrect: false },
      ],
      explanationDa: "At trække et negativt tal fra (5 − (−3)) er det samme som at lægge det tilsvarende positive tal til: 5 + 3 = 8. At lægge et negativt tal til (5 + (−3)) er det samme som at trække det tilsvarende positive tal fra: 5 − 3 = 2. De to udtryk ligner hinanden, men er ikke ens: 8 ≠ 2.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-04-01",
    familyId: "algebra-basics.variable-meaning.v1",
    generatorVersion: "algebra-basics-variable-meaning-v1",
    workedExample: {
      problemDa: "Et buskort koster 12 kr. pr. tur plus et oprettelsesgebyr på 20 kr. Opstil et udtryk for den samlede pris ved x ture, og forklar forskellen mellem udtrykket 12x + 20 og ligningen 12x + 20 = 80.",
      bodyDa:
        "Udtrykket 12x + 20 beskriver den samlede pris for x ture — her er x en VARIABEL, der kan have mange forskellige værdier. Fx giver x = 4: 12 · 4 + 20 = 68 kr.\n\n" +
        "Ligningen 12x + 20 = 80 spørger derimod: 'for hvilken bestemt værdi af x bliver prisen 80 kr.?' Her er x den UBEKENDTE — en bestemt, endnu ukendt værdi, man skal finde (her x = 5: 12 · 5 + 20 = 80).\n\n" +
        "Det er samme bogstav (x), men to forskellige roller: i udtrykket 12x + 20 kan x være hvad som helst (en VARIABEL, der beskriver en generel sammenhæng); i ligningen 12x + 20 = 80 søger man den ENE bestemte værdi, der gør ligningen sand (den UBEKENDTE).\n\n" +
        "Vigtigt: når et bogstav repræsenterer en virkelig størrelse, skal man altid angive, HVAD det betyder og i hvilken ENHED — her er x 'antal ture', ikke bare et tal uden sammenhæng.",
    },
    reasoningCheck: {
      promptDa: "Er x i udtrykket 12x + 20 og x i ligningen 12x + 20 = 80 den samme slags størrelse?",
      options: [
        { id: "different-roles", textDa: "Nej — i udtrykket er x en variabel (kan være mange værdier), i ligningen er x den ubekendte (én bestemt værdi, man skal finde)", isCorrect: true },
        { id: "always-same", textDa: "Ja, x betyder altid præcis det samme i matematik", isCorrect: false },
        { id: "never-reused", textDa: "Nej, bogstaver kan aldrig genbruges mellem udtryk og ligninger", isCorrect: false },
      ],
      explanationDa: "Samme bogstav kan spille forskellige roller: som VARIABEL i et udtryk (12x + 20) beskriver x en generel sammenhæng og kan antage mange værdier; som den UBEKENDTE i en ligning (12x + 20 = 80) søger man den ene bestemte værdi (x = 5), der gør ligningen sand.",
    },
  },
];

runMigrationBatch(FIXES);
