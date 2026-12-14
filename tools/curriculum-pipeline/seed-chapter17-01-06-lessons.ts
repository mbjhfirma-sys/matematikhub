/**
 * "SAFE CURRICULUM ROLLOUT AND PRODUCT COMPLETION" directive §3 — chapter
 * 17's (Trigonometri) own remaining worked-example/reasoning-check gap:
 * HF-MAT-C-17-01 through 17-06 (the trigonometry-intro/unit-circle
 * foundations, built, approved and widget-wired in a prior session) were
 * the only 6 lessons in the chapter still missing this content —
 * `seed-chapter17-lessons.ts` already covers 17-08/09/11-20, and
 * `seed-chapter17-10-manual.ts` covers the one content-only reasoning
 * lesson in between.
 *
 * Every worked-example number below is copied directly from each
 * lesson's own `src/lib/exercise-generation/lesson-contexts/hf-mat-c-17-0N.ts`
 * record (itself extracted from the real manuscript), not invented —
 * same "real content from the lesson's own manuscript, never invented"
 * rule this pipeline has followed throughout.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter17-01-06-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-17-01",
    familyId: "trigonometry.similar-triangles-ratio.v1",
    generatorVersion: "trigonometry-similar-triangles-ratio-v1",
    workedExample: {
      problemDa:
        "To retvinklede trekanter har samme spidse vinkel: den ene har kateter 3 cm og 4 cm (hypotenuse 5 cm), den anden er dobbelt så stor med kateter 6 cm og 8 cm (hypotenuse 10 cm). Vis, at forholdet mellem den modstående og den hosliggende katete er det samme i begge trekanter. Brug derefter samme idé til at finde højden af et tårn, når vinklen op til toppen er 45°, og den vandrette afstand til tårnet er 20 m.",
      bodyDa:
        "Lille trekant: forholdet modstående/hosliggende = 3/4 = 0,75. Stor trekant (samme vinkel, dobbelt størrelse): forholdet 6/8 = 0,75 — nøjagtig det samme tal, selvom sidelængderne er fordoblet.\n\n" +
        "Det er netop DET, der gør trigonometriske forhold brugbare: for en given vinkel er forholdet mellem to bestemte sider altid det samme, uanset hvor stor trekanten er. Man behøver derfor ikke kende trekantens faktiske størrelse for at bruge forholdet — kun vinklen.\n\n" +
        "Tårnet: vi kender vinklen (45°) og den vandrette afstand (20 m, den hosliggende katete i forhold til vinklen), og søger højden (den modstående katete). Det forhold, der forbinder modstående og hosliggende, er tangens: tan(45°)=modstående/hosliggende. Da tan(45°)=1, giver det modstående=1·20=20 m.\n\n" +
        "Selvtjek: havde den vandrette afstand i stedet været 50 m (samme vinkel 45°), ville højden tilsvarende være 1·50=50 m — forholdet 1 gælder for enhver trekant med denne vinkel.",
    },
    reasoningCheck: {
      promptDa:
        "En elev regner en trekant med kateter 6 cm og 8 cm, og finder forholdet mellem dem 6/8=0,75. En klassekammerat bruger i stedet en meget større trekant med samme spidse vinkel, med kateter 9 cm og 12 cm, og får forholdet 9/12=0,75. Hvorfor er de to forhold ens, selvom trekanterne har forskellig størrelse?",
      options: [
        {
          id: "similar-triangles-constant-ratio",
          textDa:
            "Fordi de to trekanter er ensvinklede (samme spidse vinkel) — i ensvinklede trekanter er forholdet mellem tilsvarende sider altid det samme, uanset hvor store trekanterne er",
          isCorrect: true,
        },
        { id: "coincidence-same-numbers", textDa: "Fordi det er et tilfælde — trekanterne har tilfældigvis næsten samme sidelængder", isCorrect: false },
        {
          id: "all-right-triangles-same-ratio",
          textDa: "Fordi alle retvinklede trekanter har samme forhold mellem kateterne, uanset hvilken vinkel de har",
          isCorrect: false,
        },
      ],
      explanationDa:
        "Forholdet mellem to sider i en retvinklet trekant afhænger kun af den spidse vinkel, ikke af trekantens størrelse — det er netop definitionen af et trigonometrisk forhold (her tangens). To trekanter med samme spidse vinkel er ensvinklede, og ensvinklede trekanter har per definition samme forhold mellem tilsvarende sider. Havde vinklen været en anden, ville forholdet også være et andet — det er IKKE sandt, at alle retvinklede trekanter deler samme forhold, uanset vinkel.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-02",
    familyId: "trigonometry.identify-sides.v1",
    generatorVersion: "trigonometry-identify-sides-v1",
    workedExample: {
      problemDa:
        "I en retvinklet trekant ABC er den rette vinkel ved C. Siderne er a=3 (over for A), b=4 (over for B), c=5 (hypotenusen, over for C). Navngiv den modstående katete, den hosliggende katete og hypotenusen i forhold til vinkel A. Gør det samme i forhold til vinkel B.",
      bodyDa:
        "Hypotenusen er altid siden over for den rette vinkel — her er det c=5, og dét ændrer sig IKKE, uanset hvilken spids vinkel vi arbejder med.\n\n" +
        "I forhold til vinkel A: den modstående katete er siden, der ligger over for A (rører ikke A) — det er a=3. Den hosliggende katete er den katete, der møder A (og ikke er hypotenusen) — det er b=4.\n\n" +
        "I forhold til vinkel B i stedet: nu er det b=4, der ligger over for B, så b er den modstående katete; og a=3 møder B, så a er nu den hosliggende katete. Hypotenusen er stadig c=5, uændret.\n\n" +
        "Konklusion: de to kateter BYTTER navn, når man skifter, hvilken spids vinkel man arbejder med — hypotenusen gør det aldrig.",
    },
    reasoningCheck: {
      promptDa:
        "En elev arbejder med trekant ABC (ret vinkel ved C, a=3, b=4, c=5) og skal angive den hosliggende katete i forhold til vinkel B. Eleven svarer b=4, fordi det var den hosliggende katete i forhold til vinkel A. Hvad går der galt?",
      options: [
        {
          id: "sides-swap-name-with-angle",
          textDa:
            "Eleven har glemt, at kateternes navne afhænger af, HVILKEN vinkel man arbejder med — i forhold til B er den hosliggende katete a=3 (den side, der møder B), ikke b=4, som nu i stedet er den modstående katete",
          isCorrect: true,
        },
        { id: "no-error-b-correct-both", textDa: "Der er ingen fejl — b=4 er den hosliggende katete i forhold til begge vinkler", isCorrect: false },
        { id: "hypotenuse-also-swaps", textDa: "Fejlen er, at hypotenusen c også skifter navn, når man skifter fra A til B", isCorrect: false },
      ],
      explanationDa:
        "Modstående og hosliggende katete er defineret i forhold til EN BESTEMT spids vinkel, ikke som en fast egenskab ved siden selv. Skifter man hvilken vinkel man ser på, bytter de to kateter rolle: det, der var hosliggende ved A, bliver modstående ved B, og omvendt. Hypotenusen er den eneste side, der aldrig bytter navn, fordi den altid ligger over for den rette vinkel — uanset hvilken spids vinkel man vælger at arbejde med.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-03",
    familyId: "unit-circle.point-coordinates.v1",
    generatorVersion: "unit-circle-point-coordinates-v1",
    workedExample: {
      problemDa:
        "Angiv koordinaterne for punktet på enhedscirklen svarende til vinklen 60°, og forklar bagefter, hvorfor punktet (1,1) IKKE kan ligge på enhedscirklen.",
      bodyDa:
        "Et punkt på enhedscirklen, svarende til en vinkel v, har koordinaterne (cos v, sin v). For v=60° er punktet derfor (cos 60°, sin 60°) ≈ (0,5; 0,866).\n\n" +
        "For at et punkt kan ligge på enhedscirklen, skal det ligge nøjagtigt 1 enhed fra origo (0,0) — det er netop det, 'enheds-' i navnet betyder. Vi tjekker (1,1): afstanden fra origo er √(1²+1²)=√2≈1,41.\n\n" +
        "Da 1,41 ≠ 1, ligger (1,1) UDEN FOR enhedscirklen (længere fra origo end radius 1 tillader) — det kan derfor ikke være et punkt på den, uanset hvilken vinkel man prøver at tilknytte det.",
    },
    reasoningCheck: {
      promptDa:
        "En elev påstår, at punktet (1,1) kan være et punkt på enhedscirklen, fordi begge koordinater er positive og ikke større end 1. Hvad er fejlen i denne begrundelse?",
      options: [
        {
          id: "distance-must-equal-exactly-one",
          textDa:
            "Et punkt ligger kun på enhedscirklen, hvis dets afstand til origo er NØJAGTIG 1 — afstanden fra (0,0) til (1,1) er √(1²+1²)=√2≈1,41, ikke 1, så punktet ligger uden for cirklen",
          isCorrect: true,
        },
        { id: "no-error-both-coords-under-one", textDa: "Der er ingen fejl — ethvert punkt med positive koordinater op til 1 ligger på enhedscirklen", isCorrect: false },
        { id: "unit-circle-needs-equal-coords", textDa: "Fejlen er, at enhedscirklen kun indeholder punkter, hvor begge koordinater er ens", isCorrect: false },
      ],
      explanationDa:
        "Et punkts afstand til origo, ikke størrelsen af de enkelte koordinater hver for sig, afgør om det ligger på enhedscirklen — afstanden skal være nøjagtig 1. For (1,1) er afstanden √2≈1,41 > 1, så punktet ligger uden for cirklen. Punkter som (0,707; 0,707) (svarende til 45°), hvor begge koordinater ER ens, ligger derimod faktisk på cirklen — men det er tilfældet ved 45° specifikt, ikke en generel regel for enhedscirklens punkter.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-04",
    familyId: "unit-circle.read-cosine.v1",
    generatorVersion: "unit-circle-read-cosine-v1",
    workedExample: {
      problemDa:
        "Brug enhedscirklen til at afgøre, uden lommeregner, hvilken af cos(20°) og cos(70°) der er størst. Forklar bagefter, hvorfor cos(90°)=0.",
      bodyDa:
        "Cosinus til en vinkel er x-koordinaten for det tilhørende punkt på enhedscirklen. Når vinklen vokser fra 0° til 90°, bevæger punktet sig fra (1,0) hen mod (0,1), og dets x-koordinat (cosinus) bliver derfor MINDRE og MINDRE undervejs.\n\n" +
        "20° er tættere på 0° end 70° er, så punktet ved 20° ligger tættere på (1,0) — dets x-koordinat er derfor STØRRE end x-koordinaten ved 70°. Konklusion: cos(20°) > cos(70°), selvom 70 er det største tal af de to vinkler.\n\n" +
        "Ved 90° er punktet på enhedscirklen netop (0,1) — x-koordinaten er 0, og derfor er cos(90°)=0.",
    },
    reasoningCheck: {
      promptDa: "En elev påstår, at cos(70°) må være større end cos(20°), fordi 70 er et større tal end 20. Hvad går der galt i denne begrundelse?",
      options: [
        {
          id: "cosine-decreases-as-angle-grows",
          textDa:
            "Cosinus er IKKE voksende på dette interval — når vinklen vokser fra 0° til 90°, bliver cosinus (x-koordinaten på enhedscirklen) MINDRE, ikke større, så cos(20°) er faktisk større end cos(70°)",
          isCorrect: true,
        },
        { id: "no-error-cosine-always-grows", textDa: "Der er ingen fejl — cosinus vokser altid, når vinklen vokser", isCorrect: false },
        { id: "rounding-error-nearly-equal", textDa: "Fejlen er blot en afrundingsfejl — de to værdier er faktisk næsten ens", isCorrect: false },
      ],
      explanationDa:
        "Det er en naturlig, men forkert, antagelse at tro, at 'større vinkel' altid betyder 'større værdi'. Cosinus svarer til x-koordinaten på enhedscirklen, og den koordinat FALDER, når vinklen vokser fra 0° til 90° (fra 1 ned til 0). Derfor giver en større vinkel her en MINDRE cosinusværdi — det modsatte af elevens antagelse, og ikke bare en lille afrundingsforskel.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-05",
    familyId: "unit-circle.read-sine.v1",
    generatorVersion: "unit-circle-read-sine-v1",
    workedExample: {
      problemDa:
        "Ved vinklen 30° er sin(30°)=0,5 og cos(30°)≈0,87. Forklar, hvorfor disse to tal er forskellige, selvom de begge kommer fra samme vinkel og samme punkt på enhedscirklen.",
      bodyDa:
        "Sinus og cosinus aflæses fra PRÆCIS samme punkt P på enhedscirklen — men ad to forskellige akser. Cosinus er punktets vandrette koordinat (x), mens sinus er punktets lodrette koordinat (y).\n\n" +
        "Ved 30° ligger punktet P tættere på x-aksen end på y-aksen (cirka (0,87; 0,5)) — det giver en stor x-koordinat (cos 30°≈0,87) og en mindre y-koordinat (sin 30°=0,5). De to tal er forskellige, fordi de måler to forskellige retninger af samme punkt, ikke fordi der er en fejl.\n\n" +
        "Ved 45° er de to koordinater derimod lige store (begge ≈0,707), fordi punktet her ligger midt mellem de to akser — det er en undtagelse, ikke den almindelige regel.",
    },
    reasoningCheck: {
      promptDa:
        "En elev er forvirret over, at sin(30°) og cos(30°) ikke er ens, selvom de begge handler om 'samme vinkel 30°'. Hvad forklarer forskellen?",
      options: [
        {
          id: "different-axes-same-point",
          textDa:
            "Sinus og cosinus aflæses fra samme punkt P på enhedscirklen, men ad forskellige akser — cosinus er punktets vandrette (x) koordinat, sinus er dets lodrette (y) koordinat, og de to koordinater er normalt forskellige for samme punkt",
          isCorrect: true,
        },
        { id: "calculation-error-should-be-equal", textDa: "Der er en regnefejl et sted — de burde være ens for enhver vinkel", isCorrect: false },
        { id: "same-number-different-names", textDa: "Sinus og cosinus er blot to navne for det samme tal, så forskellen skyldes afrunding", isCorrect: false },
      ],
      explanationDa:
        "Sinus (y-koordinaten) og cosinus (x-koordinaten) beskriver to forskellige egenskaber ved samme punkt på enhedscirklen — hvor højt oppe det ligger, og hvor langt ude til siden det ligger. For de fleste vinkler er disse to tal forskellige, netop fordi punktet typisk ikke ligger lige langt fra begge akser. Kun ved 45° (hvor punktet ligger symmetrisk mellem akserne) er sin og cos ens — det er en særlig vinkel, ikke den generelle regel.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-06",
    familyId: "unit-circle.tangent-ratio.v1",
    generatorVersion: "unit-circle-tangent-ratio-v1",
    workedExample: {
      problemDa: "Beregn tan(30°) ud fra sin(30°)=0,5 og cos(30°)≈0,866. Forklar bagefter, hvorfor tan(90°) ikke er defineret.",
      bodyDa:
        "Tangens er defineret som forholdet tan(v)=sin(v)/cos(v). For v=30° giver det tan(30°)=0,5/0,866≈0,577.\n\n" +
        "Ved v=90° er sin(90°)=1 og cos(90°)=0. Tangens ville her kræve, at vi deler med 0 (1/0) — division med 0 er ikke defineret i matematik, uanset hvilket tal der står i tælleren.\n\n" +
        "Derfor findes der ikke noget tal, man kan kalde tan(90°) — ikke fordi det er uendeligt stort eller 0, men fordi udtrykket sin(90°)/cos(90°) simpelthen ikke giver mening, når nævneren er 0.",
    },
    reasoningCheck: {
      promptDa:
        "En elev udregner tan(90°) ved at sige: 'sin(90°)=1 og cos(90°)=0, så tan(90°)=1/0=0, fordi alt divideret med noget meget lille bliver næsten 0.' Hvad går der galt i denne begrundelse?",
      options: [
        {
          id: "division-by-zero-undefined-not-zero",
          textDa:
            "Division med 0 er ikke defineret i matematik — den giver IKKE 0, og den giver heller ikke noget andet bestemt tal. sin(90°)/cos(90°)=1/0 har simpelthen ingen værdi, så tan(90°) er udefineret, ikke 0",
          isCorrect: true,
        },
        { id: "student-correct-tan90-is-zero", textDa: "Eleven har ret — tan(90°)=0, fordi division med et meget lille tal giver næsten 0", isCorrect: false },
        { id: "swapped-sin-and-cos", textDa: "Fejlen er blot, at eleven har byttet om på sin og cos i formlen", isCorrect: false },
      ],
      explanationDa:
        "Det er en naturlig, men forkert, intuition at tro, at '1 delt med noget meget lille' nærmer sig 0 — det er faktisk omvendt: når nævneren (cos v) nærmer sig 0, vokser tan(v) ubegrænset, og ved PRÆCIS 0 findes der slet ikke et resultat. Division med 0 er altid udefineret, uanset hvad tælleren er — det er ikke det samme som at sige, at resultatet er 0.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
