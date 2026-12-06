/**
 * Chapter 14 (Grundlæggende geometri) — the 2 lessons that, direct DB
 * inspection found (not assumed from the coverage report's own
 * "2/15 published" number alone), already carry the OLD legacy "Løst
 * eksempel" + "Selvstændig opgave 1-6" structured-task template from an
 * earlier session's Priority-G-style batch — the exact same shape
 * `migrate-batch-g1.ts` through `g6.ts` already migrate, here applied
 * to a brand-new chapter for the first time. `seed-chapter14-lessons.ts`'s
 * own generic `runFreshLessonSeedBatch` correctly refuses both (its
 * `checkFreshLesson` guard sees an existing "Løst eksempel" block and
 * stops rather than risk a duplicate worked example) — this script uses
 * the real migration path instead: convert the existing worked example
 * to a genuine `worked_example` block, add the missing "Forstå hvorfor"
 * reasoning check, and delete the 6 now-redundant "Selvstændig opgave"
 * blocks (superseded by the dynamic family's own infinite-variation
 * practice step, which `dynamic-widget-kinds.ts` already wires for both
 * lessons this session).
 *
 * Worked-example/reasoning-check text is freshly written from each
 * lesson's own manuscript (same discipline as `migrate-batch-g1.ts`'s
 * own prose, not a literal field-by-field transcription of the old
 * structured-task's own numbers) — but the OLD block's own concrete
 * numbers are consistent with it in both cases (14-01: a rectangle
 * ABCD with right angles and two parallel side-pairs; 14-13: a circle
 * example with π-exact and decimal answers), so there is no contentual
 * conflict between what gets deleted and what replaces it.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-chapter14-geometry.ts [--dry-run]
 */
import { runMigrationBatch, type LessonFix } from "./migration-engine";

const FIXES: LessonFix[] = [
  {
    catalogueCode: "HF-MAT-C-14-01",
    familyId: "geometry-basics.lines-relationship.v1",
    generatorVersion: "geometry-basics-lines-relationship-v1",
    workedExample: {
      problemDa: "På et lille områdekort sætter vi punkt A (husets indgang) og punkt B, forbundet af linjestykket AB=6 meter. En sti krydser vejen i en vinkel på 90°. Hvad kan vi sige om stien og vejen?",
      bodyDa:
        "A og B er punkter — de viser kun en placering, uden selv at have længde eller bredde. Linjestykket AB har to endepunkter (A og B) og en bestemt længde: AB=6 meter.\n\n" +
        "Forlænger vi linjestykket i begge retninger uden ende, får vi en RET LINJE, som i teorien ikke har nogen endepunkter.\n\n" +
        "Stien og vejen mødes i en vinkel på 90° — netop definitionen på, at to linjer er VINKELRETTE på hinanden. Det markeres med en lille firkant i hjørnet, samme vinkel som i hjørnet af et stykke papir.\n\n" +
        "To lige skinner på en jernbane er derimod et eksempel på PARALLELLE linjer: de ligger i samme plan med samme afstand hele vejen, og de mødes aldrig — uanset hvor langt vi forlænger dem.",
    },
    reasoningCheck: {
      promptDa: "To linjer krydser hinanden i en vinkel på 90°. Er de parallelle eller vinkelrette på hinanden?",
      options: [
        { id: "perpendicular-correct", textDa: "Vinkelrette — en vinkel på netop 90° er per definition det, der gør to linjer vinkelrette på hinanden", isCorrect: true },
        { id: "parallel-wrong", textDa: "Parallelle, fordi de begge er rette linjer i samme plan", isCorrect: false },
        { id: "both-wrong", textDa: "Begge dele på samme tid — en linje kan godt være parallel OG vinkelret på en anden linje", isCorrect: false },
      ],
      explanationDa:
        "Parallelle linjer MØDES ALDRIG — de har ingen fælles skæringspunkt og dermed ingen vinkel at tale om mellem dem. To linjer, der rent faktisk krydser hinanden, kan derfor aldrig være parallelle. Når de krydser hinanden i NETOP 90°, kalder vi dem vinkelrette — det er den eneste af de to egenskaber, en vinkel på 90° kan beskrive.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-14-13",
    familyId: "circle-basics.area-and-circumference.v1",
    generatorVersion: "circle-basics-area-and-circumference-v1",
    workedExample: {
      problemDa: "Et rundt blomsterbed har radius r=3 meter. Find både omkredsen og arealet. Find også omkredsen og arealet, hvis et andet bed i stedet har en DIAMETER på 10 cm.",
      bodyDa:
        "Omkreds: O=2·π·r=2·π·3=6π≈18,85 meter. Areal: A=π·r²=π·3²=9π≈28,27 m².\n\n" +
        "π (pi) er forholdet mellem en cirkels omkreds og dens diameter — altid samme tal, cirka 3,14159, uanset cirklens størrelse.\n\n" +
        "Får man i stedet opgivet en DIAMETER på 10 cm, skal man FØRST halvere den til radius: r=5 cm. En typisk fejl er at indsætte diameteren direkte som radius. Med r=5 cm: O=2·π·5=10π cm, og A=π·5²=25π cm².\n\n" +
        "Fordobles radius, fordobles omkredsen også, men arealet bliver FIRE gange så stort, fordi radius indgår i anden potens i arealformlen.",
    },
    reasoningCheck: {
      promptDa: "En opgave oplyser, at en cirkel har en DIAMETER på 14 cm, og beder om at finde arealet. Skal man indsætte 14 direkte som r i formlen A=π·r²?",
      options: [
        { id: "no-halve-first", textDa: "Nej — man skal først halvere diameteren til radius (14÷2=7 cm) og derefter indsætte r=7 i formlen", isCorrect: true },
        { id: "yes-insert-directly", textDa: "Ja, formlen bruger den opgivne værdi direkte, uanset om det er radius eller diameter", isCorrect: false },
        { id: "use-diameter-formula-instead", textDa: "Nej, man skal i stedet bruge en helt anden formel, der slet ikke indeholder r", isCorrect: false },
      ],
      explanationDa:
        "Arealformlen A=π·r² bruger specifikt RADIUS, ikke diameteren. Diameteren er altid to gange radius (d=2r), så når en opgave opgiver diameteren, skal den først halveres: r=d/2. At indsætte diameteren direkte som r er netop den typiske fejl, der gør svaret fire gange for stort (fordi radius er i anden potens).",
    },
  },
];

runMigrationBatch(FIXES);
