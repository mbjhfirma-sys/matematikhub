/**
 * First use of `runFreshLessonSeedBatch` (migration-engine.ts) — the
 * continuation directive's own §8 instruction to "prioritize lessons
 * already possessing approved families and real manuscript-derived
 * contexts" before anything else. These four chapter-10 lessons were
 * confirmed this session to need zero further family work: two reuse an
 * already-approved existing family (HF-MAT-C-10-06, 10-08 — see
 * `linear-function-slope.ts`/`linear-function-intercept.ts`'s own
 * `supportedLessonCodes`), and two have a brand-new family built and
 * approved this same session (HF-MAT-C-10-13's `linear-function.zero.v1`,
 * HF-MAT-C-10-15's `linear-function.point-on-graph-check.v1`). All four
 * currently have only a `video` block — never seeded with any exercise
 * content before.
 *
 * Every worked-example number below is copied directly from that
 * lesson's own `workedExamples` field in its lesson-context file
 * (`src/lib/exercise-generation/lesson-contexts/hf-mat-c-10-*.ts`), which
 * was itself extracted from the real manuscript — never invented fresh
 * here.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-ready-chapter10-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-10-06",
    familyId: "linear-function.slope-from-points.v1",
    generatorVersion: "linear-function-slope-from-points-v1",
    workedExample: {
      problemDa: "To punkter på en ret linje er P1=(2,7) og P2=(5,19). Bestem hældningskoefficienten a ved hjælp af topunktsformlen.",
      bodyDa:
        "Topunktsformlen er a = (y2-y1)/(x2-x1), hvor (x1,y1) og (x2,y2) er to punkter på linjen.\n\n" +
        "Her er (x1,y1)=(2,7) og (x2,y2)=(5,19). Vi indsætter: a = (19-7)/(5-2) = 12/3 = 4.\n\n" +
        "Kontrol ved at bytte punkternes rækkefølge: a = (7-19)/(2-5) = (-12)/(-3) = 4 — samme resultat, så længe BEGGE ændringer (tæller og nævner) bruger samme rækkefølge.\n\n" +
        "Et andet eksempel med en faldende linje: P1=(1,10), P2=(4,4) giver a = (4-10)/(4-1) = (-6)/3 = -2.",
    },
    reasoningCheck: {
      promptDa: "Du bytter om på de to punkters rækkefølge i topunktsformlen — først i BÅDE tæller og nævner. Ændrer det resultatet af a?",
      options: [
        { id: "no-same-order", textDa: "Nej — så længe begge ændringer (tæller og nævner) bytter rækkefølge samtidigt, giver formlen samme a", isCorrect: true },
        { id: "yes-sign-flips", textDa: "Ja, fortegnet på a bliver omvendt", isCorrect: false },
        { id: "only-numerator", textDa: "Det er lige meget hvilket punkt der er P1, man kan bytte i tælleren alene", isCorrect: false },
      ],
      explanationDa:
        "Bytter man punkternes rækkefølge i BÅDE tæller og nævner samtidigt, skifter begge fortegn, og de to minusser ophæver hinanden: a er uændret. Det er kun hvis man bytter rækkefølge i ÉN af de to (fx kun tælleren), at man får et forkert fortegn.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-08",
    familyId: "linear-function.intercept-from-point.v1",
    generatorVersion: "linear-function-intercept-from-point-v1",
    workedExample: {
      problemDa: "En ret linje har hældningskoefficienten a=2 og går gennem punktet (3,11). Bestem begyndelsesværdien b.",
      bodyDa:
        "Vi bruger den lineære forskrift f(x) = ax+b og indsætter det kendte punkts koordinater og den kendte hældning.\n\n" +
        "x=3 og y=11 skal passe i forskriften: 11 = 2·3 + b = 6 + b.\n\n" +
        "Vi trækker 6 fra på begge sider: b = 11 - 6 = 5. Den fulde forskrift er f(x) = 2x+5.\n\n" +
        "Et andet eksempel med negativ hældning: a=-3, punkt (2,4): 4 = -3·2 + b = -6 + b, så b = 4-(-6) = 10. Forskriften er f(x) = -3x+10.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor kan man ikke bare bruge punktets y-koordinat direkte som begyndelsesværdien b?",
      options: [
        { id: "b-is-at-zero", textDa: "Fordi b er funktionsværdien ved x=0, ikke nødvendigvis ved det punkt, der er oplyst", isCorrect: true },
        { id: "always-same", textDa: "Man kan faktisk altid bruge punktets y-koordinat som b", isCorrect: false },
        { id: "needs-two-points", textDa: "Fordi man altid skal kende mindst to punkter for at finde b", isCorrect: false },
      ],
      explanationDa: "Begyndelsesværdien b er defineret som funktionsværdien, når x=0 — altså grafens skæring med y-aksen. Det oplyste punkt (fx (3,11)) er typisk et HELT ANDET punkt på linjen, så man skal indsætte det i forskriften og regne sig frem til b, i stedet for at antage, at punktets egen y-koordinat allerede ER b.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-13",
    familyId: "linear-function.zero.v1",
    generatorVersion: "linear-function-zero-v1",
    workedExample: {
      problemDa: "Bestem nulpunktet for den lineære funktion f(x) = -3x+12.",
      bodyDa:
        "Et nulpunkt er den x-værdi, hvor funktionsværdien er 0. Vi sætter forskriften lig med 0 og løser for x.\n\n" +
        "-3x+12 = 0. Vi trækker 12 fra på begge sider: -3x = -12.\n\n" +
        "Vi dividerer med -3: x = -12/-3 = 4.\n\n" +
        "Kontrol: -3·4+12 = -12+12 = 0 ✓. Nulpunktet er altså x=4 — grafen skærer x-aksen i punktet (4,0).\n\n" +
        "Generelt: for f(x)=ax+b med a≠0 er nulpunktet x = -b/a. Et andet eksempel: a=2, b=6 giver x = -6/2 = -3.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor kræver formlen for et nulpunkt, x=-b/a, at a ikke er 0?",
      options: [
        { id: "division-by-zero", textDa: "Fordi man ellers skulle dividere med 0, hvilket ikke er defineret — en konstant funktion (a=0, b≠0) har slet intet nulpunkt", isCorrect: true },
        { id: "b-must-be-zero", textDa: "Fordi b altid skal være 0, når man bruger formlen", isCorrect: false },
        { id: "only-positive-a", textDa: "Fordi a skal være positiv, for at formlen virker", isCorrect: false },
      ],
      explanationDa: "Formlen x=-b/a kræver en division med a. Er a=0 (en konstant funktion), er der ingen division mulig — og grafisk giver det god mening: en vandret linje (a=0) rammer kun x-aksen, hvis den HELE linjen ligger på x-aksen (b=0 også), ellers rammer den den slet aldrig.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-15",
    familyId: "linear-function.point-on-graph-check.v1",
    generatorVersion: "linear-function-point-on-graph-v1",
    workedExample: {
      problemDa: "En lineær funktion har forskriften f(x) = 3x-2. Undersøg, om punkterne A=(4,10) og B=(2,5) ligger på grafen.",
      bodyDa:
        "Et punkt (x0,y0) ligger på grafen for f, netop hvis f(x0)=y0. Vi indsætter hvert punkts x-koordinat og sammenligner med dets y-koordinat.\n\n" +
        "For A=(4,10): f(4) = 3·4-2 = 12-2 = 10. Det er netop lig med A's y-koordinat (10), så A LIGGER på grafen.\n\n" +
        "For B=(2,5): f(2) = 3·2-2 = 6-2 = 4. B's y-koordinat er 5, og 4≠5, så B ligger IKKE på grafen — det rigtige punkt ved x=2 er (2,4).\n\n" +
        "Et tredje eksempel, med negativt x: C=(-1,-5): f(-1) = 3·(-1)-2 = -3-2 = -5 = -5, så C ligger også på grafen.",
    },
    reasoningCheck: {
      promptDa: "For at undersøge, om punktet (2,5) ligger på grafen for f(x)=3x-2, indsætter man...",
      options: [
        { id: "x-coordinate", textDa: "x-koordinaten (2) i forskriften, og sammenligner resultatet med y-koordinaten (5)", isCorrect: true },
        { id: "y-coordinate", textDa: "y-koordinaten (5) i forskriften", isCorrect: false },
        { id: "both-average", textDa: "gennemsnittet af de to koordinater", isCorrect: false },
      ],
      explanationDa: "Man indsætter altid punktets x-koordinat i forskriften for at beregne, hvad funktionsværdien SKAL være der — og sammenligner derefter det resultat med punktets egen y-koordinat. Stemmer de overens, ligger punktet på grafen; gør de ikke, ligger det ikke.",
    },
  },
];

runFreshLessonSeedBatch(SEEDS);
