/**
 * "CONTINUED IMPLEMENTATION" directive, priority 3: complete chapter 10's
 * actual student-facing learning experiences for the 11 lessons whose
 * families were just built and approved this session. Two distinct
 * shapes, confirmed by directly querying each lesson's own current blocks
 * (never assumed):
 *
 * - HF-MAT-C-10-01 matches the ORIGINAL g1-g6 migration shape exactly
 *   (1 "Løst eksempel" + 6 "Selvstændig opgave N" blocks, no "Forstå
 *   hvorfor" yet) — uses `runMigrationBatch`/`LessonFix`. Its own 2
 *   existing completions are both on the untouched `video` block,
 *   confirmed directly before writing this, so `checkLesson`'s own
 *   existing-completion guard has nothing to refuse.
 * - The other 10 lessons are handled by `runFreshLessonSeedBatch`/
 *   `FreshLessonSeed` (pure insert, nothing deleted). HF-MAT-C-10-09 is
 *   NOT a clean "video-only" lesson — it has two older interactive_
 *   exercise blocks, one of which ("Udforsk: find forskriften...") has a
 *   real student completion on it (confirmed directly). FreshLessonSeed's
 *   own refusal logic only checks for an existing worked_example/"Forstå
 *   hvorfor" (neither exists here), so it inserts the new content
 *   alongside the old blocks WITHOUT touching or deleting them — the old
 *   blocks are deliberately left in place rather than cleaned up, since
 *   deleting either would destroy real student evidence. A small, known,
 *   data-safety-driven redundancy, not an oversight.
 *
 * Every worked-example number below is copied directly from that lesson's
 * own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-10-*.ts).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter10-remaining-lessons.ts [--dry-run]
 */
import { runMigrationBatch, runFreshLessonSeedBatch, type LessonFix, type FreshLessonSeed } from "./migration-engine";

const LESSON_FIXES: LessonFix[] = [
  {
    catalogueCode: "HF-MAT-C-10-01",
    familyId: "formula-model.from-text.v1",
    generatorVersion: "formula-model-v1",
    workedExample: {
      problemDa: "En taxatur har en startpris på 40 kr. og koster derudover 12 kr. pr. kørt km. Opstil en forskrift for turprisen f(x), og beregn prisen for en tur på 5 km.",
      bodyDa:
        "Forskriften for en lineær funktion er f(x)=ax+b, hvor a er den faste ændring pr. enhed (her: 12 kr. pr. km) og b er begyndelsesværdien (her: startprisen 40 kr.). Det giver f(x)=12x+40.\n\n" +
        "Vi tjekker, at ændringen er den samme for hvert ekstra km: f(0)=40, f(1)=12·1+40=52, f(2)=12·2+40=64, f(3)=12·3+40=76 — forskellen er 12 hver gang, som den skal være.\n\n" +
        "Prisen for 5 km: f(5)=12·5+40=60+40=100 kr.\n\n" +
        "En lineær funktion kan også FALDE: en tank med 40 liter vand, der tappes med 3 liter/minut, giver f(x)=40-3x (indtil tanken er tom) — samme forskriftsform, men med negativ a.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er f(x)=12x+40 en lineær funktion, selvom x (antal km) aldrig kan være negativt i denne sammenhæng?",
      options: [
        {
          id: "form-decides",
          textDa: "Fordi forskriften stadig har formen ax+b med konstant a og b — det er forskriftens form, der afgør om funktionen er lineær, ikke hvilke x-værdier der er praktisk meningsfulde",
          isCorrect: true,
        },
        { id: "needs-negative-x", textDa: "Det er den ikke — en lineær funktion kræver, at x kan være negativ", isCorrect: false },
        { id: "price-always-rises", textDa: "Fordi prisen altid stiger, uanset forskriften", isCorrect: false },
      ],
      explanationDa:
        "En funktion er lineær, hvis dens forskrift kan skrives som f(x)=ax+b med konstante a og b — det er UDELUKKENDE forskriftens form, der afgør dette. At x i praksis kun giver mening for x≥0 (man kan ikke køre et negativt antal km) er en begrænsning på, hvilke x-værdier der er RELEVANTE i denne konkrete model, men det ændrer ikke ved, at selve funktionen er lineær.",
    },
  },
];

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-10-04",
    familyId: "linear-function.classify-monotonicity.v1",
    generatorVersion: "linear-function-monotonicity-v1",
    workedExample: {
      problemDa: "Er funktionen f(x)=3x-10 voksende, aftagende eller konstant? Og hvad med g(x)=-2x+4?",
      bodyDa:
        "Det er ALTID fortegnet på a, der afgør det — aldrig fortegnet på b.\n\n" +
        "For f(x)=3x-10: a=3>0, så f er VOKSENDE. Bemærk at begyndelsesværdien er negativ (-10), men det har ingen betydning for, om funktionen vokser eller aftager — det er stadig a's fortegn, der afgør det.\n\n" +
        "For g(x)=-2x+4: a=-2<0, så g er AFTAGENDE.\n\n" +
        "Et tredje eksempel med a=0: h(x)=0·x+4=4 er KONSTANT — funktionsværdien er 4, uanset hvilket x man vælger.",
    },
    reasoningCheck: {
      promptDa: "f(x)=3x-10 har en negativ begyndelsesværdi (-10). Er f derfor aftagende?",
      options: [
        {
          id: "no-a-decides",
          textDa: "Nej — f er voksende, fordi a=3>0. Begyndelsesværdien b's fortegn har ingen betydning for, om funktionen vokser eller aftager.",
          isCorrect: true,
        },
        { id: "yes-negative-b", textDa: "Ja, fordi -10 er negativ", isCorrect: false },
        { id: "needs-graph", textDa: "Det kan man ikke afgøre uden en graf", isCorrect: false },
      ],
      explanationDa:
        "Det er ALTID fortegnet på hældningskoefficienten a — ikke b — der afgør, om en lineær funktion er voksende, aftagende eller konstant. Her er a=3, som er positivt, så f(x)=3x-10 er voksende, selvom den krydser y-aksen under nul.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-07",
    familyId: "linear-function.two-point-formula-proof.v1",
    generatorVersion: "linear-function-two-point-formula-proof-v1",
    workedExample: {
      problemDa: "To punkter, P1=(2,7) og P2=(5,19), ligger på grafen for den samme lineære funktion f(x)=ax+b. Bevis, at hældningskoefficienten a kan bestemmes uden at kende b.",
      bodyDa:
        "Da begge punkter ligger på grafen for f, opfylder de hver sin ligning med SAMME a og b:\nP1: 7=2a+b\nP2: 19=5a+b\n\n" +
        "Trækker man den første ligning fra den anden, forsvinder b (fordi b-b=0): 19-7=5a-2a, altså 12=3a, så a=4.\n\n" +
        "Generelt, for to vilkårlige punkter (x1,y1) og (x2,y2) på samme linje: y1=ax1+b og y2=ax2+b. Subtraktion giver y2-y1=a(x2-x1), og division med (x2-x1) giver topunktsformlen a=(y2-y1)/(x2-x1) — gyldig netop fordi x1≠x2 er forudsat (ellers ville man dividere med 0).\n\n" +
        "Pointen i beviset: b forsvinder ved subtraktionen, FORDI den er den samme konstant i begge ligninger — man behøver aldrig kende b for at bestemme a ud fra to punkter.",
    },
    reasoningCheck: {
      promptDa: "I beviset for topunktsformlen trækker man den ene ligning fra den anden. Hvorfor forsvinder b præcis dér?",
      options: [
        {
          id: "same-constant",
          textDa: "Fordi b er den samme konstant i begge punkters ligning (begge punkter ligger på samme linje) — b minus b er altid 0",
          isCorrect: true,
        },
        { id: "b-always-zero", textDa: "Fordi b altid er 0 i en lineær funktion", isCorrect: false },
        { id: "coincidence", textDa: "Det er en tilfældighed, der kun gælder for disse specifikke tal", isCorrect: false },
      ],
      explanationDa:
        "Begge punkter ligger på grafen for den SAMME funktion f(x)=ax+b, så begge ligninger (y1=ax1+b og y2=ax2+b) deler nøjagtig samme a og samme b. Når man trækker den første ligning fra den anden, står der derfor b-b=0 på den ene side — b forsvinder altid af denne grund, uanset hvilke konkrete tal x1,y1,x2,y2 har, så længe begge punkter faktisk ligger på samme rette linje.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-09",
    familyId: "linear-function.equation-from-two-points.v1",
    generatorVersion: "linear-function-equation-from-two-points-v1",
    workedExample: {
      problemDa: "To punkter på en ret linje er P1=(2,8) og P2=(5,20). Bestem den fulde forskrift f(x)=ax+b.",
      bodyDa:
        "Først a med topunktsformlen: a=(20-8)/(5-2)=12/3=4.\n\n" +
        "Så b: indsæt P1 i f(x)=ax+b: 8=4·2+b=8+b, så b=0. Forskriften er f(x)=4x.\n\n" +
        "Et andet eksempel med negativ a: P1=(1,9), P2=(4,3): a=(3-9)/(4-1)=(-6)/3=-2. Indsæt P1: 9=-2·1+b=-2+b, så b=11. Forskriften er f(x)=-2x+11. Kontrol med P2 (det UBRUGTE punkt): -2·4+11=-8+11=3 ✓ — matcher P2's y-koordinat.",
    },
    reasoningCheck: {
      promptDa: "Efter at have fundet a og b, indsætter du det punkt, du IKKE brugte til at finde b, i den færdige forskrift. Hvorfor er det en god idé?",
      options: [
        { id: "independent-check", textDa: "Fordi det er en uafhængig kontrol — stemmer resultatet ikke, er der lavet en regnefejl et sted", isCorrect: true },
        { id: "not-necessary", textDa: "Det er ikke nødvendigt, man kan altid være sikker uden kontrol", isCorrect: false },
        { id: "both-needed-for-b", textDa: "Fordi man SKAL bruge begge punkter til selve beregningen af b", isCorrect: false },
      ],
      explanationDa:
        "Man bruger kun ÉT af de to punkter til selve udregningen af b. Det andet punkt er derfor en ægte uafhængig kontrol: hvis den fundne forskrift er rigtig, skal BEGGE de oprindelige punkter passe i den. Stemmer det andet punkt ikke, ved man, at der er sket en fejl i udregningen af a eller b.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-10",
    familyId: "linear-function.equation-from-slope-point.v1",
    generatorVersion: "linear-function-equation-from-slope-point-v1",
    workedExample: {
      problemDa: "En lineær funktion har hældningskoefficienten a=-½ og går gennem punktet (4,7). Bestem den fulde forskrift f(x)=ax+b.",
      bodyDa:
        "Indsæt punktet og den kendte hældning i f(x)=ax+b: 7=-½·4+b=-2+b, så b=9. Forskriften er f(x)=-½x+9.\n\n" +
        "Et andet eksempel: a=3, punkt (-2,1): 1=3·(-2)+b=-6+b, så b=1-(-6)=7. Forskriften er f(x)=3x+7.\n\n" +
        "En typisk fejl er at bruge punktets y-koordinat direkte som b — det er forkert, fordi b er funktionsværdien ved x=0, ikke ved det oplyste punkt (med mindre det oplyste punkt netop ER (0, noget)).",
    },
    reasoningCheck: {
      promptDa: "Et punkt (4,7) er givet, og du skal bestemme b. Kan du bare sætte b=7, fordi 7 er y-koordinaten?",
      options: [
        { id: "no-only-if-x-zero", textDa: "Nej — kun hvis x-koordinaten også er 0. Her er x=4, så man skal indsætte punktet i f(x)=ax+b og isolere b.", isCorrect: true },
        { id: "yes-last-coordinate", textDa: "Ja, b er altid lig med den sidst nævnte koordinat", isCorrect: false },
        { id: "yes-positive-y", textDa: "Ja, fordi b altid er positiv, når y er positiv", isCorrect: false },
      ],
      explanationDa:
        "b er defineret som funktionsværdien, NÅR x=0 — altså grafens skæring med y-aksen. Et oplyst punkt som (4,7) har x=4, ikke x=0, så dets y-koordinat (7) er IKKE automatisk b. Man skal indsætte punktets koordinater i f(x)=ax+b sammen med den kendte hældning, og derefter isolere b ved udregning.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-11",
    familyId: "function-graph.construct.v1",
    generatorVersion: "function-graph-construct-v1",
    workedExample: {
      problemDa: "Tegn grafen for f(x)=-2x+3.",
      bodyDa:
        "Metode 1 (begyndelsesværdi + hældningstrekant): start ved (0,3) (begyndelsesværdien b=3 på y-aksen). Hældningen a=-2 betyder: gå 1 til højre og 2 ned — det giver punktet (1,1).\n\n" +
        "Metode 2 (to beregnede punkter): indsæt to selvvalgte x-værdier. x=-1 giver f(-1)=-2·(-1)+3=5. x=2 giver f(2)=-2·2+3=-1. Linjen gennem (-1,5) og (2,-1) er IDENTISK med den fra metode 1 — blot fundet på en anden måde.\n\n" +
        "Er hældningen en brøk (fx ½), kan man vælge et vandret skridt, der gør det lodrette skridt helt: g(x)=½x-1 — start ved (0,-1), gå 2 til højre og 1 op (i stedet for 1 til højre og ½ op) til (2,0).",
    },
    reasoningCheck: {
      promptDa: "To elever tegner grafen for den samme forskrift — den ene bruger begyndelsesværdi+hældningstrekant, den anden beregner to helt andre x-værdier. Burde deres grafer blive forskellige?",
      options: [
        {
          id: "same-line",
          textDa: "Nej — begge metoder beskriver den samme rette linje, så graferne skal være identiske, uanset hvilke punkter man vælger undervejs",
          isCorrect: true,
        },
        { id: "different-slopes", textDa: "Ja, fordi metoderne giver forskellige hældninger", isCorrect: false },
        { id: "only-if-same-x", textDa: "Kun hvis de vælger de samme x-værdier", isCorrect: false },
      ],
      explanationDa:
        "En lineær funktions graf er ÉN bestemt ret linje, uanset hvordan man finder punkter på den. To forskellige, korrekt beregnede punkter — ligegyldigt hvilke x-værdier man vælger — ligger altid på den samme linje, fordi de begge er tro mod den samme forskrift f(x)=ax+b.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-12",
    familyId: "linear-function.rate-of-change.v1",
    generatorVersion: "linear-function-rate-of-change-v1",
    workedExample: {
      problemDa: "En vandtank har rumfanget V(t)=3t+10 (liter), hvor t er antal minutter. Hvor meget ændrer vandmængden sig fra t=2 til t=7, UDEN at beregne begge funktionsværdier?",
      bodyDa:
        "Δt=7-2=5. Δy=a·Δt=3·5=15 liter.\n\n" +
        "Kontrol ved fuld udregning: V(2)=3·2+10=16, V(7)=3·7+10=31. 31-16=15 ✓ — samme resultat, men Δy=a·Δx var hurtigere, fordi begyndelsesværdien b (her 10) forsvinder automatisk, når man kun er interesseret i ÆNDRINGEN.\n\n" +
        "Et andet eksempel med negativ a: en tank, der tømmes med a=-4 liter/minut. Over 6 minutter er ΔV=-4·6=-24 liter — vandmængden er faldet 24 liter.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor kan man finde Δy=a·Δx UDEN at kende begyndelsesværdien b?",
      options: [
        { id: "b-cancels", textDa: "Fordi b er med i BEGGE de fulde funktionsværdier og derfor forsvinder, når man trækker dem fra hinanden", isCorrect: true },
        { id: "b-always-zero", textDa: "Fordi b altid er 0 i denne slags opgaver", isCorrect: false },
        { id: "cannot-without-b", textDa: "Det kan man faktisk ikke — b er nødvendig for at finde Δy", isCorrect: false },
      ],
      explanationDa:
        "De to fulde funktionsværdier er f(x1)=a·x1+b og f(x2)=a·x2+b. Trækker man dem fra hinanden, f(x2)-f(x1)=a·x2+b-(a·x1+b)=a(x2-x1), forsvinder b, fordi den optræder i begge værdier med samme fortegn. Det er netop derfor, Δy=a·Δx kan beregnes uden overhovedet at kende b.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-14",
    familyId: "linear-function.parallel-line.v1",
    generatorVersion: "linear-function-parallel-line-v1",
    workedExample: {
      problemDa: "En ret linje er givet ved f(x)=2x+1. Bestem forskriften for en linje, der er PARALLEL med f og går gennem punktet (3,10).",
      bodyDa:
        "Parallelle linjer har samme hældningskoefficient, så den nye linje har også a=2.\n\n" +
        "Indsæt punktet i f(x)=ax+b: 10=2·3+b=6+b, så b=4. Den nye linje er h(x)=2x+4.\n\n" +
        "Et andet eksempel: kendt linje y=-x+6; ny linje parallel, gennem (2,3): a=-1 (overført), 3=-1·2+b=-2+b, så b=5.\n\n" +
        "Bemærk: havde den nye linje haft SAMME b som den kendte (her b=1), ville de to forskrifter have været identiske — så ville det ikke være to parallelle linjer, men den samme linje.",
    },
    reasoningCheck: {
      promptDa: "Du skal finde forskriften for en linje parallel med f(x)=2x+1. Kan den nye linje også have a=2 OG b=1?",
      options: [
        {
          id: "then-same-line",
          textDa: "Ja matematisk set, men så er det slet ikke en NY linje — det er den samme linje som f, ikke to adskilte parallelle linjer",
          isCorrect: true,
        },
        { id: "never-same-b", textDa: "Nej, parallelle linjer kan aldrig have samme b", isCorrect: false },
        { id: "no-difference", textDa: "Ja, og det gør ingen forskel om det er samme linje eller ikke", isCorrect: false },
      ],
      explanationDa:
        "To linjer med samme a OG samme b har identiske forskrifter — deres grafer ligger oven på hinanden, de er ikke to forskellige, parallelle linjer. 'Parallel' betyder samme hældning a, men en FORSKELLIG begyndelsesværdi b — det er netop det, der gør dem til to adskilte linjer, der aldrig mødes.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-16",
    familyId: "linear-function.intersection-point.v1",
    generatorVersion: "linear-function-intersection-point-v1",
    workedExample: {
      problemDa: "Bestem skæringspunktet mellem f(x)=4x+1 og g(x)=-2x+13.",
      bodyDa:
        "I skæringspunktet er f(x)=g(x): 4x+1=-2x+13. Flyt x-led til én side: 4x+2x=13-1, altså 6x=12, så x=2.\n\n" +
        "Indsæt x=2 i én af forskrifterne for at finde y: f(2)=4·2+1=9. Kontrol med g: g(2)=-2·2+13=-4+13=9 ✓ — samme værdi.\n\n" +
        "Skæringspunktet er (2,9).\n\n" +
        "Bemærk: har to linjer SAMME hældning men forskellig begyndelsesværdi (fx f(x)=3x+1 og g(x)=3x+5), findes der INGEN løsning — linjerne er parallelle og mødes aldrig.",
    },
    reasoningCheck: {
      promptDa: "Du løser f(x)=g(x) og finder x=2. Er det hele svaret på 'find skæringspunktet'?",
      options: [
        {
          id: "need-y-too",
          textDa: "Nej — x=2 er kun x-koordinaten. Man skal også indsætte x i en af forskrifterne for at finde y-koordinaten, så skæringspunktet er det fulde par (x,y)",
          isCorrect: true,
        },
        { id: "x-always-enough", textDa: "Ja, x-værdien er altid nok til at angive et skæringspunkt", isCorrect: false },
        { id: "need-another-x", textDa: "Nej, man skal finde endnu en x-værdi", isCorrect: false },
      ],
      explanationDa:
        "Et skæringspunkt er et PUNKT, altså et koordinatpar (x,y) — ikke kun et tal. At løse f(x)=g(x) giver kun x-koordinaten. For at angive hele skæringspunktet skal man bagefter indsætte denne x-værdi i én af de to forskrifter (og med fordel kontrollere med den anden) for at finde den tilhørende y-koordinat.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-17",
    familyId: "linear-function.model-from-context.v1",
    generatorVersion: "linear-function-model-from-context-v1",
    workedExample: {
      problemDa: "En taxa har en startpris på 45 kr. og en kilometerpris på 10 kr. Opstil en model for turprisen, og brug den til at afgøre, hvor langt man kan køre for 155 kr.",
      bodyDa:
        "Modellen er f(x)=10x+45, hvor x er antal km.\n\n" +
        "Modellen bruges FREMAD (indsæt x, find prisen): en tur på 8 km koster f(8)=10·8+45=125 kr.\n\n" +
        "Modellen bruges BAGLÆNS (kend prisen, find x): har man 155 kr., sætter man f(x)=155 og løser for x: 10x+45=155, altså 10x=110, så x=11 km.\n\n" +
        "Bemærk: modellen er en forenkling — den gælder kun, så længe forudsætningerne (fx 'ingen andre gebyrer') faktisk holder.",
    },
    reasoningCheck: {
      promptDa: "Du har opstillet modellen f(x)=10x+45 for en taxatur. Nu vil du vide, hvor langt du kan køre for et bestemt beløb. Indsætter du beløbet som x, eller som f(x)?",
      options: [
        { id: "as-fx", textDa: "Som f(x) — beløbet ER prisen, altså funktionsværdien; derefter løser man ligningen for x (antal km)", isCorrect: true },
        { id: "as-x", textDa: "Som x — beløbet er det, man indsætter direkte", isCorrect: false },
        { id: "no-difference", textDa: "Det er ligegyldigt, resultatet bliver det samme", isCorrect: false },
      ],
      explanationDa:
        "I modellen f(x)=10x+45 er x antal km (input) og f(x) prisen i kr. (output). Et kendt BELØB er en pris, altså en funktionsVÆRDI — det sættes derfor lig med f(x), ikke med x. Man løser så den resulterende ligning for x, hvilket giver antal km.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-10-18",
    familyId: "linear-function.compare-models.v1",
    generatorVersion: "linear-function-compare-models-v1",
    workedExample: {
      problemDa: "Abonnement A koster f(x)=10x+40 kr., abonnement B koster g(x)=5x+70 kr. (x er antal enheder brugt). Hvornår er de lige dyre, og hvilket er billigst for mange enheder?",
      bodyDa:
        "Skæring: 10x+40=5x+70, altså 5x=30, så x=6. Ved 6 enheder koster begge abonnementer 10·6+40=100 kr.\n\n" +
        "Ved x=3 (under skæringen): A=10·3+40=70 kr., B=5·3+70=85 kr. — A er billigst.\n" +
        "Ved x=10 (over skæringen): A=10·10+40=140 kr., B=5·10+70=120 kr. — B er billigst.\n\n" +
        "A har den LAVESTE startpris (40<70) men den HØJESTE pris pr. enhed (10>5) — derfor er A billigst til at starte med, men bliver dyrere hurtigere, og B overtager som billigst efter skæringspunktet.",
    },
    reasoningCheck: {
      promptDa: "Abonnement A har den lavere månedspris end B. Betyder det, at A altid er billigst, uanset hvor meget man bruger?",
      options: [
        {
          id: "depends-on-rate",
          textDa:
            "Ikke nødvendigvis — hvis A samtidig har en højere pris pr. enhed, bliver det dyrere hurtigere og kan ende med at blive det dyreste, efter et bestemt antal enheder (skæringspunktet)",
          isCorrect: true,
        },
        { id: "always-cheapest", textDa: "Ja, den med lavest startpris er altid billigst, uanset hvor meget man bruger", isCorrect: false },
        { id: "must-try-all", textDa: "Det kan kun afgøres ved at prøve alle mulige værdier af x", isCorrect: false },
      ],
      explanationDa:
        "Hvilken model der er billigst, afhænger af BÅDE begyndelsesværdien og hældningen. Den med lavest begyndelsesværdi er billigst ved x=0, men hvis den samtidig har den højeste hældning (pris pr. enhed), vokser den hurtigere og bliver overhalet efter skæringspunktet mellem de to modeller — præcis det, der sker i dette eksempel.",
    },
  },
];

// runMigrationBatch and runFreshLessonSeedBatch each call process.exit()
// themselves at the end of their own internal async main — they cannot
// both run in the same process, hence the flag split (--dry-run still
// works normally within whichever one actually runs).
if (process.argv.includes("--fresh-only")) {
  runFreshLessonSeedBatch(FRESH_SEEDS);
} else if (process.argv.includes("--fix-only")) {
  runMigrationBatch(LESSON_FIXES);
} else {
  console.error("Usage: pass --fix-only (HF-MAT-C-10-01) or --fresh-only (the other 10), optionally with --dry-run.");
  process.exit(1);
}
