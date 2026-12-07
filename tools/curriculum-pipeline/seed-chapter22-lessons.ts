/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 22
 * (Sandsynlighedsregning)'s own worked examples and reasoning checks, for
 * the 14 computational lessons whose families were built and approved
 * this session (HF-MAT-C-22-03 through 22-09, and 22-11 through 22-17).
 * HF-MAT-C-22-01/22-02/22-10 are content-adjacent/legacy — seeded
 * separately via `seed-chapter22-manual.ts`.
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (dumped to scratchpad/ch22-manuscripts.txt from
 * the curriculum package this session), not invented.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter22-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-22-03",
    familyId: "probability.outcome-space.v1",
    generatorVersion: "probability-outcome-space-v1",
    workedExample: {
      problemDa:
        "Vi kaster en mønt to gange. Opstil udfaldsrummet U, hvis vi registrerer rækkefølgen (krone/plat for hvert kast). Opstil derefter et NYT udfaldsrum for samme fysiske forsøg, hvis vi i stedet kun registrerer antallet af kroner.",
      bodyDa:
        "Når vi registrerer RÆKKEFØLGEN, kan hvert af de to kast være krone eller plat, og de to kast er forskellige pladser. Første kast: krone eller plat. For hver af disse kan andet kast også være krone eller plat. Det giver fire ordnede udfald: U = {krone-krone, krone-plat, plat-krone, plat-plat}.\n\n" +
        "Krone-plat og plat-krone er to FORSKELLIGE udfald her, fordi rækkefølgen tæller — den ene har krone først, den anden har plat først.\n\n" +
        "Hvis vi i stedet kun registrerer ANTALLET af kroner (0, 1 eller 2), er det en anden beskrivelse af samme fysiske forsøg: U = {0, 1, 2}. Nu er krone-plat og plat-krone ikke to forskellige udfald længere — begge giver '1 krone', så de falder sammen til ét udfald i dette nye udfaldsrum.\n\n" +
        "De tre antal 0, 1 og 2 er IKKE lige sandsynlige, selvom de alle er med i U: '1 krone' kan opstå på to af de fire ordnede måder (krone-plat eller plat-krone), mens '0 kroner' og '2 kroner' hver kun opstår på én måde. Et udfaldsrum fortæller, hvilke resultater der er mulige — ikke at de er lige sandsynlige.",
    },
    reasoningCheck: {
      promptDa:
        "Vi trækker én kugle fra en pose med 7 røde og 3 blå kugler (10 kugler i alt) og registrerer kun farven. En elev skriver udfaldsrummet U = {rød, blå} og siger derfor, at der er 2 lige sandsynlige udfald. Hvad er rigtigt, og hvad er forkert i dette?",
      options: [
        {
          id: "space-right-equal-wrong",
          textDa: "U = {rød, blå} er korrekt (der er netop 2 FORSKELLIGE udfald, fordi vi kun registrerer farven) — men de er IKKE lige sandsynlige, fordi der er flere røde kugler end blå",
          isCorrect: true,
        },
        { id: "should-be-10-outcomes", textDa: "Udfaldsrummet er forkert — det skal bestå af alle 10 enkeltkugler, ikke kun de 2 farver", isCorrect: false },
        { id: "equal-is-fine", textDa: "Begge dele er korrekte — når U kun har 2 elementer, er de altid lige sandsynlige", isCorrect: false },
      ],
      explanationDa:
        "Udfaldsrummet afhænger af, hvad vi REGISTRERER. Her registrerer vi kun farven, så U = {rød, blå} — netop 2 forskellige mulige resultater, og det er korrekt. Men et udfaldsrum med 2 elementer er ikke automatisk lige sandsynligt: der er 7 røde og kun 3 blå kugler, så rød er mere sandsynlig. At have 2 elementer i U siger kun, hvor mange forskellige udfald der er — ikke noget om deres sandsynlighed.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-04",
    familyId: "probability.favorable-outcomes.v1",
    generatorVersion: "probability-favorable-outcomes-v1",
    workedExample: {
      problemDa:
        "Vi kaster en fair terning. Hændelse A er, at terningen viser et lige tal. Hændelse B er, at terningen viser et tal større end fire. Angiv begge hændelser som mængder, og find P(A) og P(B). Kan A og B indtræffe på samme kast?",
      bodyDa:
        "A er mængden af udfald, der opfylder betingelsen 'lige tal': to, fire og seks er lige. A = {2, 4, 6}.\n\n" +
        "Udfaldsrummet U har 6 lige sandsynlige udfald, og A indeholder 3 af dem. P(A) = 3/6 = 0,5, altså 50%.\n\n" +
        "B er mængden af udfald, der opfylder 'tal større end fire': fem og seks. B = {5, 6}. P(B) = 2/6 = 1/3.\n\n" +
        "Kan A og B indtræffe samtidig? Ja — hvis terningen viser seks, er tallet BÅDE lige (hører til A) OG større end fire (hører til B). Seks ligger altså i begge hændelser. Dette er vigtigt at bemærke, fordi det betyder, at vi senere skal passe på med ikke at tælle den fælles sekser to gange, hvis vi vil finde sandsynligheden for 'A eller B'.",
    },
    reasoningCheck: {
      promptDa:
        "Hændelse C er, at en terning viser et tal mindre end fire. En elev skriver C = {1, 2, 3, 4} og regner P(C) = 4/6. En anden elev skriver C = {1, 2, 3} og regner P(C) = 3/6. Hvem har ret?",
      options: [
        {
          id: "strictly-less-than-four",
          textDa: "Den anden elev har ret — 'mindre end fire' betyder strengt mindre end 4, altså 1, 2 eller 3 (fire selv er IKKE med), så C = {1, 2, 3} og P(C) = 3/6 = 0,5",
          isCorrect: true,
        },
        { id: "first-is-right", textDa: "Den første elev har ret — fire skal tælles med, fordi det er tæt på grænsen", isCorrect: false },
        { id: "neither-should-be-half", textDa: "Ingen af dem har ret — sandsynligheden skal altid være 1/6 for en hændelse med én betingelse", isCorrect: false },
      ],
      explanationDa:
        "At definere en hændelse korrekt kræver at læse betingelsen præcist. 'Mindre end fire' (< 4) udelukker fire selv — kun 1, 2 og 3 opfylder betingelsen strengt. Havde opgaven i stedet sagt 'mindre end eller lig med fire' (≤ 4), ville fire være med. At inkludere fire ved en fejl giver et forkert C og dermed en forkert sandsynlighed (4/6 i stedet for det korrekte 3/6). Find altid FØRST de udfald, der nøjagtigt opfylder betingelsen, før du tæller eller beregner sandsynligheden.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-05",
    familyId: "probability.field-table.v1",
    generatorVersion: "probability-field-table-v1",
    workedExample: {
      problemDa:
        "Et lykkehjul er delt i 10 lige store felter: 5 røde, 3 blå og 2 grønne. Opstil sandsynlighedsfeltet (udfaldsrum + sandsynlighed for hvert udfald), og kontrollér, at det er gyldigt.",
      bodyDa:
        "Forsøget er: drej hjulet én gang, registrer farven. Udfaldsrummet er U = {rød, blå, grøn} — vi registrerer kun farven, ikke feltets nummer.\n\n" +
        "Der er 10 lige sandsynlige felter i alt. 5 er røde, så P(rød) = 5/10 = 0,5. 3 er blå, så P(blå) = 3/10 = 0,3. 2 er grønne, så P(grøn) = 2/10 = 0,2.\n\n" +
        "To regler skal altid kontrolleres: (1) hver sandsynlighed skal ligge mellem 0 og 1 — det gør alle tre (0,5; 0,3; 0,2). (2) sandsynlighederne for alle udfaldene skal tilsammen give 1, fordi netop ét af dem indtræffer hver gang: 0,5 + 0,3 + 0,2 = 1. Begge regler er opfyldt, så dette er et gyldigt sandsynlighedsfelt.\n\n" +
        "Bemærk: selvom de 10 ENKELTFELTER er lige sandsynlige, er de 3 FARVER det ikke — feltet er altså ikke symmetrisk, når vi registrerer farve. Havde vi i stedet registreret feltets nummer, ville vi have 10 lige sandsynlige udfald.",
    },
    reasoningCheck: {
      promptDa: "Et lykkehjul har 4 røde, 4 blå og 2 grønne felter (10 i alt). En elev siger: 'Der er 3 farver, så hver farve har sandsynligheden 1/3.' Er det korrekt?",
      options: [
        {
          id: "no-must-count-fields-per-color",
          textDa: "Nej — sandsynligheden for hver farve afhænger af, hvor mange FELTER den farve dækker, ikke af, hvor mange farver der findes. Her er P(rød)=4/10=0,4, P(blå)=4/10=0,4 og P(grøn)=2/10=0,2 (sum=1)",
          isCorrect: true,
        },
        { id: "yes-three-colors-equal", textDa: "Ja, med 3 farver er hver sandsynlighed altid 1/3", isCorrect: false },
        { id: "no-should-be-1-over-10-each", textDa: "Nej, hver farve skal have sandsynligheden 1/10, fordi der er 10 felter", isCorrect: false },
      ],
      explanationDa:
        "Antallet af FARVER siger ikke noget om deres sandsynlighed — det gør antallet af FELTER med den farve. Her har rød og blå hver 4 felter (P=4/10=0,4), og grøn har kun 2 felter (P=2/10=0,2). At antage, at 3 farver automatisk giver 1/3 hver, er den samme fejl som at antage, at alle udfald i et udfaldsrum er lige sandsynlige, bare fordi de er forskellige — det skal altid kontrolleres, ikke antages.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-06",
    familyId: "probability.field-table.v1",
    generatorVersion: "probability-field-table-v1",
    workedExample: {
      problemDa:
        "En pose har 10 lige sandsynlige kugler: 4 røde, 1 blå og 5 grønne. Opstil en sandsynlighedstabel for farven ved træk af én kugle, og find sandsynligheden for rød eller blå.",
      bodyDa:
        "Udfaldene er rød, blå og grøn. P(rød) = 4/10 = 0,4. P(blå) = 1/10 = 0,1. P(grøn) = 5/10 = 0,5.\n\n" +
        "Tabellen: rød 0,4 — blå 0,1 — grøn 0,5. Kontrol: 0,4 + 0,1 + 0,5 = 1. Det passer, fordi de tre farver er alle de mulige udfald.\n\n" +
        "For at finde P(rød eller blå) lægger vi deres sandsynligheder sammen, fordi vi kun kan trække ÉN kugle — rød og blå kan altså ikke begge indtræffe på samme træk, de er gensidigt udelukkende. 0,4 + 0,1 = 0,5, altså 50%.\n\n" +
        "Bemærk, at vi IKKE bare siger '2 ud af 3 farver, altså 2/3'. De tre farver har forskellige sandsynligheder (fordi der er forskelligt antal kugler af hver), så vi skal lægge de FAKTISKE sandsynligheder sammen, ikke tælle farver.",
    },
    reasoningCheck: {
      promptDa: "En elev opstiller en sandsynlighedstabel med tre udfald og skriver sandsynlighederne 0,4, 0,4 og 0,4. Hvad er problemet?",
      options: [
        {
          id: "sum-exceeds-one",
          textDa: "Summen er 0,4+0,4+0,4=1,2, hvilket er mere end 1 — det kan ikke være en korrekt tabel for tre udfald, der tilsammen udgør hele udfaldsrummet, fordi sandsynlighederne SKAL summere til 1",
          isCorrect: true,
        },
        { id: "no-problem-equal-is-fine", textDa: "Der er intet problem — når alle udfald har samme sandsynlighed, er tabellen automatisk korrekt", isCorrect: false },
        { id: "should-be-0.4-each-of-100", textDa: "Problemet er kun, at tallene skulle have været skrevet som procent i stedet for decimaltal", isCorrect: false },
      ],
      explanationDa:
        "En gyldig sandsynlighedstabel skal opfylde to regler: hver sandsynlighed skal ligge mellem 0 og 1, OG summen af alle sandsynlighederne for det fulde udfaldsrum skal være præcis 1 (fordi netop ét udfald indtræffer hver gang). Her giver 0,4+0,4+0,4=1,2 — summen overstiger 1, så tabellen er ugyldig, uanset at de enkelte tal (0,4) hver for sig ligger mellem 0 og 1. Man skal altid kontrollere BÅDE enkeltværdierne OG summen, før man accepterer en sandsynlighedstabel.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-07",
    familyId: "probability.missing-probability.v1",
    generatorVersion: "probability-missing-probability-v1",
    workedExample: {
      problemDa: "En sandsynlighedstabel har tre udfald: rød, blå og grøn. P(rød)=0,45, P(blå)=0,25, og P(grøn) er ukendt. Find P(grøn).",
      bodyDa:
        "Rød, blå og grøn er alle de mulige udfald, så deres sandsynligheder skal tilsammen give 1.\n\n" +
        "Vi kalder den ukendte sandsynlighed p og opstiller ligningen: 0,45 + 0,25 + p = 1.\n\n" +
        "Vi lægger de kendte tal sammen: 0,45 + 0,25 = 0,70. Ligningen bliver 0,70 + p = 1.\n\n" +
        "Vi trækker 0,70 fra begge sider: p = 1 − 0,70 = 0,30.\n\n" +
        "Kontrol: 0,45 + 0,25 + 0,30 = 1. Det passer. P(grøn) = 0,3, altså 30%.",
    },
    reasoningCheck: {
      promptDa:
        "Et spil har fire mulige udfald. De tre første har sandsynlighederne 15%, 20% og 35%. En elev beregner den fjerde ved at skrive 15 + 0,20 + 35 + p = 1. Hvad er fejlen?",
      options: [
        {
          id: "mixed-units-should-use-percent-throughout",
          textDa: "Eleven blander enhederne — 0,20 er skrevet som decimaltal midt i en procent-ligning. Man skal ENTEN regne med decimaltal, der summerer til 1 (0,15+0,20+0,35+p=1), ELLER med procenter, der summerer til 100 (15+20+35+p=100) — ikke blande dem",
          isCorrect: true,
        },
        { id: "no-mistake", textDa: "Der er ingen fejl — det er lige meget, om man skriver 20 eller 0,20, så længe tallet er korrekt", isCorrect: false },
        { id: "should-multiply-not-add", textDa: "Fejlen er, at man skal gange de kendte sandsynligheder sammen i stedet for at lægge dem sammen", isCorrect: false },
      ],
      explanationDa:
        "15%, 20% og 35% skal alle behandles i SAMME enhed. Hvis man regner med procenter, bliver ligningen 15+20+35+p=100, hvilket giver p=30 (altså 30%). Hvis man i stedet regner med decimaltal, bliver ligningen 0,15+0,20+0,35+p=1, hvilket giver p=0,30 (samme svar, bare i decimal-enhed). At blande enhederne midt i en ligning (som 15+0,20+35+p=1) giver et tal, der hverken er en gyldig procent-sum eller en gyldig decimal-sum, og dermed et forkert resultat.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-08",
    familyId: "probability.symmetric-field.v1",
    generatorVersion: "probability-symmetric-field-v1",
    workedExample: {
      problemDa: "En fair terning har 6 lige sandsynlige udfald. Udled, ved at opstille en ligning, at sandsynligheden for hvert enkelt udfald er p=1/6.",
      bodyDa:
        "Udfaldsrummet har 6 udfald, og vi kalder den fælles (ukendte) sandsynlighed for hvert udfald p, fordi alle udfald i et symmetrisk felt har SAMME sandsynlighed.\n\n" +
        "Sandsynlighederne for alle udfaldene skal tilsammen give 1: p + p + p + p + p + p = 1.\n\n" +
        "De 6 ens led kan samles: 6·p = 1.\n\n" +
        "Vi dividerer begge sider med 6: p = 1/6 ≈ 0,1667, altså cirka 16,7%.\n\n" +
        "Generelt: hvis et symmetrisk felt har n lige sandsynlige udfald, gælder n·p = 1, altså p = 1/n. Et lykkehjul med 8 lige store, lige sandsynlige felter får derfor p = 1/8 = 0,125 for hvert felt.",
    },
    reasoningCheck: {
      promptDa:
        "Et lykkehjul har 8 lige store felter: 4 røde, 3 blå og 1 grønt. En elev siger: 'Feltet er symmetrisk, fordi alle 8 felter er lige store, så hver farve må have samme sandsynlighed.' Er dette korrekt?",
      options: [
        {
          id: "fields-symmetric-colors-not",
          textDa: "De 8 ENKELTFELTER er symmetriske (hver har p=1/8) — men FARVERNE er det ikke, fordi en farve kan dække flere felter: P(rød)=4/8, P(blå)=3/8, P(grøn)=1/8. Et forsøg kan være symmetrisk ved én registrering (feltnummer) og ikke-symmetrisk ved en anden (farve)",
          isCorrect: true,
        },
        { id: "yes-correct", textDa: "Ja, det er korrekt — lige store felter betyder altid lige sandsynlige farver", isCorrect: false },
        { id: "no-should-use-1-over-3", textDa: "Nej, men fejlen er kun, at hver farve skal have sandsynligheden 1/3, fordi der er 3 farver", isCorrect: false },
      ],
      explanationDa:
        "Symmetri gælder for de GRUNDUDFALD, man rent faktisk registrerer. Her er de 8 enkeltfelter symmetriske (hver har sandsynligheden 1/8, fordi de er lige store). Men hvis man i stedet registrerer FARVEN, er de 3 farver ikke symmetriske, fordi de dækker forskelligt antal felter: rød dækker 4 felter (P=4/8=0,5), blå dækker 3 (P=3/8), og grøn dækker kun 1 (P=1/8). Man skal altid spørge: hvilke udfald registrerer vi helt præcist, og er DE lige sandsynlige — ikke bare om de underliggende felter er lige store.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-09",
    familyId: "probability.favorable-outcomes.v1",
    generatorVersion: "probability-favorable-outcomes-v1",
    workedExample: {
      problemDa: "En pose har 2 røde og 6 blå kugler (8 i alt), alle lige sandsynlige at trække. Find sandsynligheden for at trække en rød kugle, ved at bruge formlen P(A) = gunstige/mulige.",
      bodyDa:
        "Vi tæller først de MULIGE udfald: der er 8 enkeltkugler i alt, og de er lige sandsynlige (det er en forudsætning for at bruge formlen).\n\n" +
        "Dernæst tæller vi de GUNSTIGE udfald: 2 af de 8 kugler er røde.\n\n" +
        "P(rød) = 2/8 = 1/4 = 0,25, altså 25%.\n\n" +
        "Hvorfor virker formlen? Hver enkelt kugle har sandsynligheden 1/8. Hændelsen 'rød' indeholder 2 af disse enkeltkugler, så vi lægger 1/8 og 1/8 sammen: 2/8.\n\n" +
        "Vigtig faldgrube: hvis vi i stedet kun tæller FARVER (rød, blå — kun 2 udfald), ville det være forkert at sige P(rød)=1/2, fordi farverne ikke er lige sandsynlige — der er langt flere blå end røde kugler. Formlen gunstige/mulige kræver, at de udfald man tæller, FAKTISK er lige sandsynlige.",
    },
    reasoningCheck: {
      promptDa:
        "Et spil med 52 kort uden jokere. En elev skal finde sandsynligheden for at trække et es ELLER et billedkort (knægt, dame, konge). Eleven regner: 'Der er 2 kategorier (es, billedkort), så P=1/2.' Hvad er fejlen?",
      options: [
        {
          id: "must-count-actual-cards-not-categories",
          textDa: "Fejlen er at antage, at 2 KATEGORIER giver sandsynligheden 1/2 hver. Man skal i stedet tælle de FAKTISKE gunstige kort (4 esser + 12 billedkort = 16) ud af de 52 mulige: P = 16/52, ikke 1/2",
          isCorrect: true,
        },
        { id: "categories-equal-fine", textDa: "Der er ingen fejl — når der er 2 kategorier at vælge imellem, er sandsynligheden altid 1/2", isCorrect: false },
        { id: "should-divide-by-13", textDa: "Fejlen er kun, at man skal dividere med 13 i stedet for 52", isCorrect: false },
      ],
      explanationDa:
        "Formlen 'gunstige/mulige' kræver, at man tæller de ENKELTE lige sandsynlige grundudfald (her: de 52 enkeltkort), ikke antallet af KATEGORIER. Der er 4 esser og 12 billedkort (knægt, dame, konge i hver af de 4 kulører), i alt 16 gunstige kort blandt 52 mulige. P = 16/52 = 4/13 ≈ 30,8%, ikke 1/2. At tælle kategorier i stedet for enkelte grundudfald er netop den fejl, lektionen advarer imod.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-11",
    familyId: "probability.addition-rule.v1",
    generatorVersion: "probability-addition-rule-v1",
    workedExample: {
      problemDa:
        "Et lykkehjul har P(rød)=0,3, P(blå)=0,5, P(grøn)=0,2. Find P(rød eller grøn). Undersøg derefter en fair terning med hændelse A='lige tal' og B='tal større end fire' — kan vi bare lægge P(A) og P(B) sammen for at finde P(A eller B)?",
      bodyDa:
        "Rød og grøn kan ikke begge indtræffe på samme drejning (hjulet stopper kun på én farve) — de er gensidigt udelukkende. Derfor lægger vi sandsynlighederne sammen: P(rød eller grøn) = 0,3 + 0,2 = 0,5, altså 50%.\n\n" +
        "For terningen: A = {2,4,6}, P(A)=3/6. B = {5,6}, P(B)=2/6. Lægger vi dem naivt sammen, får vi 3/6+2/6=5/6.\n\n" +
        "Men sekseren ligger i BÅDE A og B — den er talt to gange i den naive sum! De rigtige udfald i 'A eller B' er {2,4,5,6} — 4 forskellige udfald, ikke 5.\n\n" +
        "P(A eller B) = 4/6 = 2/3, IKKE 5/6. Den simple additionsregel (P(u eller v)=p+q) gælder kun, når udfaldene er gensidigt udelukkende (som rød/grøn på hjulet) — ikke når de kan overlappe (som A og B på terningen).",
    },
    reasoningCheck: {
      promptDa: "På en fair terning søges P(ener eller sekser). En elev regner 1/6+1/6=2/6. En anden elev siger: 'Det er forkert — du skal først tjekke for overlap, som med A og B.' Hvem har ret her?",
      options: [
        {
          id: "first-is-right-here-no-overlap",
          textDa: "Den første elev har faktisk ret i DETTE tilfælde — 'ener' og 'sekser' er to forskellige, ikke-overlappende udfald (en terning kan ikke vise både 1 og 6 på samme kast), så den simple addition 1/6+1/6=2/6=1/3 er korrekt her",
          isCorrect: true,
        },
        { id: "second-always-right-must-check", textDa: "Den anden elev har ret — man skal ALTID undersøge for overlap, uanset situationen, så 1/6+1/6 er automatisk forkert", isCorrect: false },
        { id: "neither-should-multiply", textDa: "Ingen af dem har ret — man skal gange 1/6 med 1/6 for at finde 'ener eller sekser'", isCorrect: false },
      ],
      explanationDa:
        "Advarslen om overlap gælder kun, når de to hændelser RENT FAKTISK kan overlappe (som 'lige tal' og 'større end fire', der begge indeholder sekseren). 'Ener' og 'sekser' er derimod to adskilte, enkelte udfald — en terning viser netop ét tal pr. kast, så den kan ikke samtidig vise 1 og 6. De er gensidigt udelukkende, og den simple additionsregel 1/6+1/6=2/6=1/3 er korrekt. Reglen er ikke 'tjek altid for overlap uanset hvad' — det er 'tjek, om udfaldene RENT FAKTISK kan indtræffe samtidig', og her kan de ikke.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-12",
    familyId: "probability.complement-rule.v1",
    generatorVersion: "probability-complement-rule-v1",
    workedExample: {
      problemDa: "Find sandsynligheden for IKKE at slå en sekser med en fair terning ved hjælp af den modsatte hændelse. Brug derefter samme metode til at finde sandsynligheden for mindst én krone i to uafhængige møntkast.",
      bodyDa:
        "A = 'slå en sekser', P(A)=1/6. Den modsatte hændelse (ikke A) er alle de andre udfald: {1,2,3,4,5}. Fordi A og ikke-A dækker hele udfaldsrummet og ikke kan ske samtidig, gælder P(A)+P(ikke A)=1.\n\n" +
        "P(ikke A) = 1 − 1/6 = 5/6 ≈ 83,3%. Kontrol: der er 5 gunstige udfald blandt 6, hvilket også giver 5/6 — samme resultat.\n\n" +
        "For 'mindst én krone i to kast': at tælle alle de ordnede udfald, hvor krone er med, er besværligt. Den MODSATTE hændelse er simplere: INGEN kroner, altså plat begge gange.\n\n" +
        "P(plat begge gange) = 1/2 · 1/2 = 1/4 (kastene er uafhængige, så vi ganger).\n\n" +
        "P(mindst én krone) = 1 − 1/4 = 3/4, altså 75%. Bemærk: det modsatte af 'mindst én krone' er 'ingen kroner' — IKKE 'præcis én plat'. At formulere den modsatte hændelse korrekt er det vigtigste skridt i denne metode.",
    },
    reasoningCheck: {
      promptDa: "Vi kaster en mønt 3 gange og søger P(mindst én krone). En elev siger: 'Det modsatte af mindst én krone er præcis én plat.' Er det korrekt?",
      options: [
        {
          id: "no-opposite-is-zero-heads",
          textDa: "Nej — det modsatte af 'mindst én krone' (altså 1, 2 eller 3 kroner) er 'INGEN kroner' (0 kroner, altså plat alle tre gange), ikke 'præcis én plat'",
          isCorrect: true,
        },
        { id: "yes-correct", textDa: "Ja, det er korrekt — 'præcis én plat' er den rigtige modsatte hændelse", isCorrect: false },
        { id: "opposite-is-all-heads", textDa: "Nej, det modsatte er i stedet 'krone alle tre gange'", isCorrect: false },
      ],
      explanationDa:
        "'Mindst én krone' betyder: 1 krone, ELLER 2 kroner, ELLER 3 kroner. Den modsatte hændelse skal dække ALT det, der IKKE er dækket af 'mindst én' — det er netop 0 kroner (ingen af de tre kast gav krone, altså plat alle tre gange). 'Præcis én plat' er noget helt andet (det svarer til præcis 2 kroner, hvilket allerede er en del af 'mindst én krone', ikke dens modsætning). At formulere den modsatte hændelse forkert giver en helt forkert beregning, selv hvis man ellers anvender formlen P(ikke A)=1−P(A) korrekt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-13",
    familyId: "probability.independent-multiplication.v1",
    generatorVersion: "probability-independent-multiplication-v1",
    workedExample: {
      problemDa: "To fair terninger, en rød og en blå, kastes uafhængigt. Find sandsynligheden for, at begge viser seks. Find derefter sandsynligheden for, at den røde viser et lige tal, OG den blå viser et tal større end fire.",
      bodyDa:
        "Den røde terning har sandsynligheden 1/6 for at vise seks. Den blå har også 1/6. Fordi terningene er uafhængige (den enes resultat påvirker ikke den anden), ganger vi: 1/6 · 1/6 = 1/36 ≈ 2,78%.\n\n" +
        "Kontrol via tabel: en 6×6-tabel med den røde terning som rækker og den blå som kolonner har 36 lige sandsynlige celler. Kun ÉN celle (seks, seks) er gunstig, hvilket giver 1/36 — samme svar.\n\n" +
        "For det andet spørgsmål: den røde har 3 gunstige sider (lige tal) blandt 6, altså P=1/2. Den blå har 2 gunstige sider (>4, altså 5 eller 6) blandt 6, altså P=1/3. Vi ganger: 1/2 · 1/3 = 1/6.\n\n" +
        "Multiplikationen kræver UAFHÆNGIGHED. Hvis vi i stedet trak to kugler fra en pose UDEN at lægge den første tilbage, ville sandsynligheden i andet træk ændre sig afhængigt af første træk — forsøgene ville ikke være uafhængige, og vi kunne ikke bare gange de oprindelige sandsynligheder.",
    },
    reasoningCheck: {
      promptDa: "En pose har 2 røde og 3 blå kugler (5 i alt). Vi trækker 2 kugler UDEN at lægge den første tilbage. En elev regner P(begge røde) = 2/5 · 2/5 = 4/25. Hvad er fejlen?",
      options: [
        {
          id: "not-independent-second-draw-changes",
          textDa: "Fejlen er at behandle de to træk som UAFHÆNGIGE. Uden tilbagelægning ændrer første træk sandsynligheden for andet træk: hvis første kugle var rød, er der kun 1 rød tilbage blandt 4. Det korrekte regnestykke er 2/5 · 1/4 = 2/20 = 1/10",
          isCorrect: true,
        },
        { id: "no-mistake", textDa: "Der er ingen fejl — man kan altid gange de oprindelige sandsynligheder sammen, uanset om man lægger kuglen tilbage", isCorrect: false },
        { id: "should-add-not-multiply", textDa: "Fejlen er kun, at man skal lægge 2/5 og 2/5 sammen i stedet for at gange dem", isCorrect: false },
      ],
      explanationDa:
        "Multiplikationsreglen P(A og B) = P(A)·P(B) gælder KUN, når A og B er uafhængige — det vil sige, at det ene udfald ikke ændrer sandsynligheden for det andet. Når man trækker UDEN tilbagelægning, ændres poseindholdet mellem trækningerne: er første kugle rød, er der kun 1 rød og 4 kugler tilbage i alt, så P(rød i andet træk | rød i første træk) = 1/4, ikke 2/5. Det korrekte svar er derfor 2/5 · 1/4 = 1/10, ikke 2/5 · 2/5 = 4/25. At bruge de oprindelige, uændrede sandsynligheder for BÅDE træk er netop den fejl, der opstår, når man ignorerer, at trækning uden tilbagelægning gør forsøgene afhængige.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-14",
    familyId: "probability.repeated-trials.v1",
    generatorVersion: "probability-repeated-trials-v1",
    workedExample: {
      problemDa:
        "Vi kaster en fair mønt tre gange, uafhængigt. Find sandsynligheden for PRÆCIS rækkefølgen krone, plat, krone. Find derefter sandsynligheden for PRÆCIS to kroner blandt de tre kast (uanset rækkefølge).",
      bodyDa:
        "For den bestemte rækkefølge krone-plat-krone ganger vi sandsynlighederne for hvert trin, fordi kastene er uafhængige: 1/2 · 1/2 · 1/2 = 1/8 = 0,125, altså 12,5%. Der er 8 lige sandsynlige ordnede udfald i alt (2 muligheder pr. kast, 3 kast), og krone-plat-krone er én af dem.\n\n" +
        "For 'præcis to kroner' er rækkefølgen ikke fastlagt — flere forskellige rækkefølger opfylder betingelsen: krone-krone-plat, krone-plat-krone og plat-krone-krone. Det er netop K(3,2)=3 forskellige rækkefølger (vælg, hvilke 2 af de 3 kast der skal give krone).\n\n" +
        "Hver af disse 3 rækkefølger har samme sandsynlighed, 1/8 (to kroner og én plat, ganget sammen uanset rækkefølge: 1/2·1/2·1/2). Vi lægger de 3 rækkefølgers sandsynligheder sammen: 3 · 1/8 = 3/8 = 37,5%.\n\n" +
        "Generelt: for en BESTEMT rækkefølge ganger vi sandsynlighederne langs den; for 'præcis k succeser uanset rækkefølge' tæller vi FØRST, hvor mange rækkefølger der opfylder betingelsen (med K(n,k)), og lægger derefter deres (ens) sandsynligheder sammen.",
    },
    reasoningCheck: {
      promptDa:
        "Et lykkehjul har P(rød)=0,4 og P(blå)=0,6. Vi drejer det uafhængigt to gange og søger P(rød efterfulgt af blå, i netop denne rækkefølge). En elev regner (0,4+0,6)=1. Hvad er fejlen, og hvad er det korrekte svar?",
      options: [
        {
          id: "should-multiply-not-add",
          textDa: "Fejlen er at LÆGGE sandsynlighederne for de to (uafhængige) trin sammen. Man skal GANGE dem, fordi vi vil have BÅDE rød i første drejning OG blå i anden drejning: 0,4 · 0,6 = 0,24, altså 24%",
          isCorrect: true,
        },
        { id: "sum-is-correct", textDa: "0,4+0,6=1 er korrekt, fordi sandsynlighederne for de to udfald altid summer til 1", isCorrect: false },
        { id: "should-subtract", textDa: "Fejlen er kun, at man skal trække 0,6 fra 0,4 i stedet for at lægge dem sammen", isCorrect: false },
      ],
      explanationDa:
        "Når man vil have en BESTEMT rækkefølge over flere uafhængige trin (her: rød FØRST, derefter blå), skal man GANGE sandsynlighederne for hvert trin — ikke lægge dem sammen. Addition bruges til 'det ene ELLER det andet UDFALD' inden for ét enkelt trin (fx 'rød eller blå i én enkelt drejning' ville være 0,4+0,6=1, hvilket rigtigt nok giver 1, fordi det dækker alle muligheder for ÉT drejning). Men her spørges der om en rækkefølge over TO drejninger, og det kræver multiplikation: 0,4 · 0,6 = 0,24.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-15",
    familyId: "probability.tree-diagram.v1",
    generatorVersion: "probability-tree-diagram-v1",
    workedExample: {
      problemDa: "To fair mønter kastes uafhængigt. Brug en udfaldstabel til at finde P(præcis én krone). Brug derefter et sandsynlighedstræ med ULIGE sandsynligheder (et hjul med P(rød)=0,7, P(blå)=0,3, drejet to gange) til at finde P(én af hver).",
      bodyDa:
        "Tabel for de to mønter: 2 rækker (lys mønt: krone/plat) × 2 kolonner (mørk mønt: krone/plat) = 4 celler, alle med sandsynligheden 1/2·1/2=1/4, fordi mønterne er fair og uafhængige. 'Præcis én krone' svarer til cellerne krone-plat og plat-krone: 2 gunstige af 4, altså P=2/4=1/2.\n\n" +
        "Nu til hjulet med ULIGE sandsynligheder (0,7 rød, 0,3 blå). Her kan vi IKKE bare tælle '2 af 4 udfald', fordi de fire veje i træet ikke alle har samme sandsynlighed.\n\n" +
        "I et sandsynlighedstræ ganger vi langs en vej: rød-efterfulgt-af-blå har sandsynligheden 0,7 · 0,3 = 0,21. Blå-efterfulgt-af-rød har 0,3 · 0,7 = 0,21 (samme tal, men en anden vej).\n\n" +
        "'Én af hver' dækker begge disse veje (de er forskellige udfald), så vi lægger dem sammen: 0,21 + 0,21 = 0,42, altså 42%. Et sandsynlighedstræ er særligt nyttigt netop når sandsynlighederne IKKE er ens, fordi det tvinger os til at gange langs hver vej for sig, i stedet for blot at tælle antal veje.",
    },
    reasoningCheck: {
      promptDa:
        "Et hjul har P(rød)=0,7 og P(blå)=0,3, drejet uafhængigt to gange. En elev siger: 'Der er 4 mulige udfald (rød-rød, rød-blå, blå-rød, blå-blå), så hver har sandsynligheden 1/4.' Er det korrekt?",
      options: [
        {
          id: "no-outcomes-not-equally-likely",
          textDa: "Nej — der er ganske vist 4 forskellige udfald, men de er IKKE lige sandsynlige, fordi 0,7≠0,3. Man skal gange langs hver vej for sig (fx rød-rød: 0,7·0,7=0,49) i stedet for at antage 1/4 for hver",
          isCorrect: true,
        },
        { id: "yes-four-outcomes-equal", textDa: "Ja — når der er 4 forskellige udfald, har de altid hver sandsynligheden 1/4", isCorrect: false },
        { id: "only-two-outcomes-matter", textDa: "Nej, men fejlen er kun, at der i virkeligheden kun er 2 udfald, ikke 4", isCorrect: false },
      ],
      explanationDa:
        "At tælle '4 udfald, altså 1/4 hver' er den samme fejl, som manuskriptet selv advarer imod: man kan IKKE bare tælle antal veje i et træ, hvis sandsynlighederne for de to grundvalg ikke er ens. Her har rød sandsynligheden 0,7 og blå kun 0,3, så rød-rød (0,7·0,7=0,49) er langt mere sandsynlig end blå-blå (0,3·0,3=0,09). Metoden med lige sandsynlige udfald (1/4 hver) gælder kun, når grundsandsynlighederne faktisk ER lige (som med en fair mønt, 0,5/0,5) — her skal man i stedet gange langs hver vej.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-16",
    familyId: "probability.combinatorial-counting.v1",
    generatorVersion: "probability-combinatorial-counting-v1",
    workedExample: {
      problemDa: "En pose har 3 røde og 3 blå kugler (6 i alt). Vi trækker 2 forskellige kugler uden at lægge den første tilbage, og alle par er lige sandsynlige. Find sandsynligheden for at få to røde kugler, og kontrollér svaret med en anden metode.",
      bodyDa:
        "Mulige par: vi vælger 2 kugler ud af 6, uden at rækkefølgen betyder noget — det er K(6,2) = 6!/(2!·4!) = (6·5)/(2·1) = 15 mulige par.\n\n" +
        "Gunstige par (to røde): vi vælger 2 ud af de 3 røde — K(3,2) = (3·2)/(2·1) = 3 gunstige par.\n\n" +
        "P(to røde) = 3/15 = 1/5 = 0,2, altså 20%.\n\n" +
        "Kontrol med betinget sandsynlighed: P(rød i første træk) = 3/6. Givet at første var rød, er der 2 røde tilbage blandt 5 kugler: P(rød i andet træk | rød i første) = 2/5. Vi ganger: 3/6 · 2/5 = 6/30 = 1/5 — samme svar, fundet på en genuint anderledes måde.\n\n" +
        "Begge metoder stemmer overens, fordi de beskriver den samme situation (træk uden tilbagelægning) — kombinationsformlen tæller GRUPPER direkte, mens den betingede kæde multiplicerer trin for trin.",
    },
    reasoningCheck: {
      promptDa: "Med samme pose (3 røde, 3 blå, 6 i alt, træk 2 uden tilbagelægning) søges P(2 røde ELLER 2 blå). En elev regner K(3,2)/K(6,2) + K(3,2)/K(6,2) = 3/15+3/15=6/15. Er dette korrekt, og hvorfor (ikke)?",
      options: [
        {
          id: "correct-because-disjoint",
          textDa: "Ja, det er korrekt — '2 røde' og '2 blå' er to disjunkte (ikke-overlappende) hændelser (et par kan ikke samtidig være 'begge røde' og 'begge blå'), så additionsprincippet gælder, og 6/15=0,4 (40%) er det rigtige svar",
          isCorrect: true,
        },
        { id: "wrong-overlap-exists", textDa: "Nej, det er forkert — man skal først finde overlappet mellem '2 røde' og '2 blå', ligesom med terning-hændelser A og B i en tidligere lektion", isCorrect: false },
        { id: "wrong-should-multiply", textDa: "Nej, man skal gange de to brøker sammen i stedet for at lægge dem sammen: 3/15 · 3/15", isCorrect: false },
      ],
      explanationDa:
        "Selvom addition af to sandsynligheder generelt kræver, at man tjekker for overlap (som med terning-hændelser, der kan dele udfald), er '2 røde' og '2 blå' her GARANTERET disjunkte: et bestemt par af 2 kugler kan ikke samtidig bestå af 2 røde OG 2 blå kugler — det er logisk umuligt for et par på netop 2 kugler. Additionsprincippet (uden fradrag for overlap) er derfor korrekt anvendt: K(3,2)+K(3,2)=3+3=6 gunstige par blandt 15 mulige, altså 6/15=0,4=40%.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-22-17",
    familyId: "probability.expected-value.v1",
    generatorVersion: "probability-expected-value-v1",
    workedExample: {
      problemDa:
        "Et spil koster 5 kr at spille. Udbetalingen er 0 kr med sandsynlighed 0,5, 10 kr med sandsynlighed 0,4, eller 20 kr med sandsynlighed 0,1. Beregn den gennemsnitlige forventede nettogevinst pr. spil.",
      bodyDa:
        "Nettogevinsten er udbetalingen minus indsatsen (5 kr). Ved udbetaling 0: nettogevinst = 0−5 = −5 kr. Ved udbetaling 10: nettogevinst = 10−5 = 5 kr. Ved udbetaling 20: nettogevinst = 20−5 = 15 kr.\n\n" +
        "Vi ganger hver nettogevinst med dens sandsynlighed: −5·0,5 = −2,5. 5·0,4 = 2. 15·0,1 = 1,5.\n\n" +
        "Vi lægger de tre produkter sammen: −2,5 + 2 + 1,5 = 1. Den forventede nettogevinst er altså 1 kr pr. spil.\n\n" +
        "Dette betyder IKKE, at man vinder præcis 1 kr i et enkelt spil — ingen af de faktiske udfald (−5, 5 eller 15 kr) er 1 kr! Tallet beskriver et TEORETISK GENNEMSNIT over mange gentagelser af spillet, under de givne sandsynligheder — ikke en garanti for resultatet i ét enkelt spil.\n\n" +
        "Kontrol: forventet UDBETALING (før indsats trækkes fra) = 0·0,5+10·0,4+20·0,1 = 0+4+2 = 6 kr. Trækker vi indsatsen (5 kr) fra til sidst: 6−5=1 kr — samme svar, fundet i en anden beregningsorden.",
    },
    reasoningCheck: {
      promptDa:
        "Et spil har en forventet nettogevinst på 1 kr pr. spil (beregnet som i eksemplet ovenfor). En elev siger: 'Det betyder, at jeg er sikker på at vinde 1 kr, hver gang jeg spiller.' Er dette korrekt?",
      options: [
        {
          id: "no-average-not-guarantee",
          textDa: "Nej — 1 kr er et TEORETISK GENNEMSNIT over mange spil, ikke en garanti for et enkelt spil. I et enkelt spil vinder eller taber man rent faktisk et af de konkrete beløb (−5, 5 eller 15 kr) — ALDRIG præcis 1 kr",
          isCorrect: true,
        },
        { id: "yes-guaranteed", textDa: "Ja — en positiv forventet nettogevinst garanterer, at man vinder penge i hvert enkelt spil", isCorrect: false },
        { id: "no-average-is-minimum", textDa: "Nej, men fejlen er kun, at 1 kr i stedet er det MINDSTE, man kan vinde", isCorrect: false },
      ],
      explanationDa:
        "Den forventede nettogevinst er et vægtet gennemsnit, der beskriver, hvad man i gennemsnit ville få PR. SPIL, hvis man spillede spillet rigtig mange gange under de samme sandsynligheder. I ÉT enkelt spil får man altid ét af de faktiske udfald — her −5 kr, 5 kr eller 15 kr — og ALDRIG det gennemsnitlige tal selv (1 kr), fordi 1 kr ikke er en mulig udbetaling i dette spil. Et positivt forventet gennemsnit betyder heller ikke, at man er sikker på at vinde penge i et enkelt spil — man kan udmærket tabe de 5 kr i et givet spil, selv om gennemsnittet over mange spil er positivt.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
