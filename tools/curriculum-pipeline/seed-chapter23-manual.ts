/**
 * One-off manual seed for the 14 chapter-23 lessons that are pure
 * content-only (worked_example + reasoning_check, no dedicated dynamic
 * family of their own) — HF-MAT-C-23-01..13 and 23-16. Confirmed by a
 * direct DB read (never assumed) that all 14 are video-only (1 block, 0
 * completions), so `seedFull` applies to every one without any
 * completions-guard exemption.
 *
 * HF-MAT-C-23-14 and HF-MAT-C-23-15 are NOT in this script — they have
 * their own dedicated families (methods.instruction-verb-classification.v1,
 * methods.spot-the-error.v1) and are seeded via
 * `seed-chapter23-lessons.ts`'s `runFreshLessonSeedBatch` instead.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter23-manual.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks } from "../../src/lib/db/schema";

type ReasoningCheck = { promptDa: string; options: { id: string; textDa: string; isCorrect: boolean }[]; explanationDa: string };
type WorkedExample = { problemDa: string; bodyDa: string };

const FULL_CONTENT: Record<string, { workedExample: WorkedExample; reasoningCheck: ReasoningCheck }> = {
  "HF-MAT-C-23-01": {
    workedExample: {
      problemDa: "Oversæt sætningen 'x er mindre end eller lig med ti' til et matematisk udtryk, og forklar hvad tegnet betyder.",
      bodyDa:
        "Vi skal oversætte almindeligt sprog til matematisk notation. 'Mindre end eller lig med' er tegnet ≤. Sætningen bliver derfor x ≤ 10.\n\n" +
        "Den ekstra streg under tegnet (i forhold til det rene mindre-end-tegn <) betyder, at lighed er tilladt. x ≤ 10 tillader altså, at x er præcis 10, eller et mindre tal. Hvis vi i stedet havde skrevet x < 10, ville 10 selv IKKE være en gyldig værdi af x.\n\n" +
        "Vi kan afprøve forståelsen: er x = 10 en løsning til x ≤ 10? Ja, fordi lighed er tilladt. Er x = 10 en løsning til x < 10? Nej, fordi 10 ikke er mindre end 10.\n\n" +
        "Dette er netop pointen med symbolsprog: et lille tegn (stregen under <) ændrer præcist, hvad udsagnet tillader.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er f(4) ikke det samme som f gange 4, når f(x) = 2x + 3?",
      options: [
        {
          id: "fx-is-function-value-not-product",
          textDa: "Fordi f(4) betyder funktionsværdien af f ved x=4 (altså 2·4+3=11), ikke et produkt af f og 4 — notationen f(x) er en helt anden ting end multiplikation",
          isCorrect: true,
        },
        { id: "product-same-thing", textDa: "Det ER det samme — f(4) og f·4 betyder begge 4 gange f", isCorrect: false },
        { id: "fx-means-four-times", textDa: "f(4) betyder, at f skal ganges med 4, fordi parenteser altid betyder multiplikation i matematik", isCorrect: false },
      ],
      explanationDa:
        "f(x) er funktionsnotation: parentesen her betyder IKKE multiplikation, men angiver, hvilken inputværdi funktionen f skal evalueres ved. f(4) betyder derfor 'sæt x=4 ind i forskriften for f', hvilket giver 2·4+3=11 — ikke 'f ganget med 4'. At forveksle de to er en af de mest almindelige notationsfejl, netop fordi parenteser normalt BETYDER multiplikation i andre sammenhænge (fx 2(3+4)), men ikke her.",
    },
  },

  "HF-MAT-C-23-02": {
    workedExample: {
      problemDa: "En retvinklet trekant har kateter på 9 og 12 centimeter. Find hypotenusen ved hjælp af formelsamlingen.",
      bodyDa:
        "Først identificerer vi, hvad vi kender og søger: vi kender de to kateter (9 og 12 cm) og søger hypotenusen. Vi slår op i formelsamlingens afsnit om retvinklede trekanter og finder Pythagoras' sætning: a² + b² = c².\n\n" +
        "Figuren ved formlen viser, at a og b er kateterne, og c er hypotenusen — derfor passer formlen til vores situation.\n\n" +
        "Vi indsætter a=9 og b=12: 9² + 12² = 81 + 144 = 225. Så er c² = 225, og c = √225 = 15 centimeter.\n\n" +
        "Det er vigtigt at kontrollere forudsætningen: Pythagoras gælder KUN i en retvinklet trekant. Havde opgaven kun givet os to sider i en VILKÅRLIG trekant, kunne vi ikke have brugt formlen uden videre.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor kunne vi bruge Pythagoras' sætning i trekantopgaven ovenfor, men ikke uden videre i en vilkårlig (ikke-retvinklet) trekant?",
      options: [
        {
          id: "pythagoras-requires-right-angle",
          textDa: "Fordi Pythagoras' sætning har en forudsætning: den gælder kun, når trekanten har en ret vinkel. Uden en ret vinkel passer formlen a²+b²=c² ikke på siderne",
          isCorrect: true,
        },
        { id: "works-for-any-triangle", textDa: "Pythagoras' sætning virker faktisk for alle trekanter, uanset vinkler", isCorrect: false },
        { id: "only-matters-for-big-triangles", textDa: "Forskellen har kun betydning, hvis siderne er meget store", isCorrect: false },
      ],
      explanationDa:
        "Hver formel i formelsamlingen har forudsætninger for, hvornår den må bruges — formelsamlingen viser ikke altid alle forudsætninger direkte ved formlen, så man skal selv kende og kontrollere dem. Pythagoras' sætning a²+b²=c² er AFLEDT af egenskaberne ved en RET vinkel; i en trekant uden en ret vinkel er forholdet mellem siderne et andet, og formlen ville give et forkert resultat. Derfor er det første skridt altid at tjekke, om opgavens situation faktisk opfylder formlens forudsætninger, før man indsætter tal.",
    },
  },

  "HF-MAT-C-23-03": {
    workedExample: {
      problemDa:
        "En svømmehal tager 60 kroner i oprettelse og derefter 25 kroner pr. besøg. En person har 210 kroner til rådighed. Hvor mange besøg kan personen betale for?",
      bodyDa:
        "Vi gennemfører en fuld matematisk problemløsning, ikke kun et facit. Vi kender en fast udgift på 60 kr., en udgift på 25 kr. pr. besøg, og et budget på 210 kr. Vi søger antallet af besøg.\n\n" +
        "Vi kalder antallet af besøg x. Den samlede udgift kan beskrives med udtrykket 60 + 25x. Vi opstiller en ligning for det tilfælde, hvor hele budgettet bruges: 60 + 25x = 210.\n\n" +
        "Vi trækker 60 fra på begge sider: 25x = 150. Vi dividerer begge sider med 25: x = 6.\n\n" +
        "Vi kontrollerer: 6 besøg koster 6·25=150 kr., plus oprettelsen 60 kr. giver 210 kr. — det passer med budgettet. Et syvende besøg ville koste yderligere 25 kr. (235 kr. i alt), hvilket er over budgettet. Derfor er 6 det største antal besøg, personen kan betale for.",
    },
    reasoningCheck: {
      promptDa:
        "Hvis budgettet i stedet var 220 kroner, giver ligningen (220−60)/25 = 6,4. Hvorfor er svaret på problemet stadig 6 besøg og ikke 6,4 eller 7?",
      options: [
        {
          id: "cannot-pay-fractional-visit",
          textDa: "Fordi man ikke kan betale for 0,4 af et besøg i denne model — det matematiske svar skal fortolkes og rundes NED til det største HELE antal besøg, man faktisk har råd til",
          isCorrect: true,
        },
        { id: "round-to-nearest", textDa: "Fordi man altid runder til nærmeste hele tal, og 6,4 runder til 6", isCorrect: false },
        { id: "seven-is-correct", textDa: "Svaret er faktisk 7, fordi man altid runder op ved besøg", isCorrect: false },
      ],
      explanationDa:
        "Den rene ligningsløsning giver x=6,4, men dette er en matematisk model, der skal FORTOLKES i den oprindelige situation. Man kan ikke i praksis betale for 0,4 af et besøg — et besøg er enten betalt fuldt ud eller ikke. Da 7 hele besøg ville overskride budgettet (7·25+60=235>220), er 6 det største antal HELE besøg, personen faktisk har råd til. Dette er en vigtig del af matematisk problemløsning: resultatet fra ligningen er ikke altid selve svaret på det oprindelige spørgsmål — det skal fortolkes rigtigt.",
    },
  },

  "HF-MAT-C-23-04": {
    workedExample: {
      problemDa:
        "To trekanter er ensvinklede. I den lille trekant er en side 4 cm, og i den store er den tilsvarende side 8 cm. En anden side i den lille trekant er 6 cm. Find den tilsvarende side i den store trekant, og forklar ræsonnementet.",
      bodyDa:
        "Et matematisk ræsonnement er en række logiske trin, hvor hvert trin har en begrundelse. Vi bygger ræsonnementet op i tre trin.\n\n" +
        "Trin 1: Vi bruger oplysningen om, at trekanterne er ensvinklede. Det betyder, at deres tilsvarende vinkler er lige store, og at forholdet mellem tilsvarende sider er KONSTANT (samme skalafaktor for alle sidepar).\n\n" +
        "Trin 2: Vi beregner skalafaktoren fra de to kendte, tilsvarende sider: 8 divideret med 4, altså 2.\n\n" +
        "Trin 3: Vi bruger den SAMME skalafaktor på den anden side. Den lille side er 6 cm, og fordi forholdet er konstant, må den tilsvarende store side være 2·6=12 cm.\n\n" +
        "Vi har ikke bare gættet, at svaret 'ser ud til' at være 12 — vi har forklaret, hvorfor det nødvendigvis FØLGER af oplysningerne om ensvinklethed og den beregnede skalafaktor.",
    },
    reasoningCheck: {
      promptDa: "Hvad er det afgørende ræsonnement-trin, der gør, at vi må bruge den SAMME skalafaktor (2) på den anden side i eksemplet ovenfor?",
      options: [
        {
          id: "constant-ratio-from-similarity",
          textDa: "At trekanterne er ensvinklede betyder, at forholdet mellem ALLE par af tilsvarende sider er konstant — derfor gælder den skalafaktor, vi fandt fra ét sidepar, også for alle andre sidepar",
          isCorrect: true,
        },
        { id: "just-coincidence", textDa: "Det er et tilfælde, at skalafaktoren er den samme for begge sidepar — det gælder ikke altid", isCorrect: false },
        { id: "only-works-for-right-triangles", textDa: "Det kræver, at trekanterne også er retvinklede, ellers gælder skalafaktoren ikke generelt", isCorrect: false },
      ],
      explanationDa:
        "Ensvinklethed er netop defineret ved, at tilsvarende vinkler er lige store OG at forholdet mellem tilsvarende sider er det samme for ALLE sidepar — ikke kun det par, vi brugte til at beregne skalafaktoren. Det er denne generelle egenskab (ikke et tilfælde, og uafhængig af om trekanten er retvinklet), der gør, at vi må overføre den beregnede skalafaktor til et HELT ANDET par af tilsvarende sider. Et gyldigt ræsonnement navngiver netop denne regel som begrundelsen for hvert trin.",
    },
  },

  "HF-MAT-C-23-05": {
    workedExample: {
      problemDa: "Bevis påstanden: Summen af to lige hele tal er altid et lige tal.",
      bodyDa:
        "Et eksempel viser ikke et bevis: 4+6=10 (lige) og 8+12=20 (lige) understøtter påstanden, men der findes uendeligt mange lige tal, og vi har kun undersøgt to af dem. Vi skal i stedet bevise påstanden generelt.\n\n" +
        "Vi starter med definitionen af et lige tal: et lige tal kan skrives som 2 gange et helt tal. Vi kalder det første lige tal 2k, hvor k er et helt tal, og det andet 2m, hvor m også er et helt tal.\n\n" +
        "Vi lægger dem sammen: 2k + 2m. Begge led har faktoren 2, så vi kan sætte 2 uden for en parentes: 2(k+m).\n\n" +
        "Summen k+m er et helt tal, fordi k og m begge er hele tal. Udtrykket 2(k+m) er derfor 2 gange et helt tal — netop definitionen på et lige tal.\n\n" +
        "Dermed er påstanden bevist GENERELT: vi valgte ikke bestemte værdier for k og m, så argumentet gælder for alle hele tal, også nul og negative tal.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor beviser de to eksempler (4+6=10 og 8+12=20) ikke den generelle påstand om, at summen af to lige tal altid er lige?",
      options: [
        {
          id: "infinitely-many-cases-untested",
          textDa: "Fordi der findes uendeligt mange lige hele tal, og eksemplerne kun viser, at påstanden holder for de få, konkrete tal, vi har valgt — ikke for alle mulige lige tal",
          isCorrect: true,
        },
        { id: "examples-are-wrong", textDa: "Fordi begge eksempler faktisk er forkerte beregninger", isCorrect: false },
        { id: "two-examples-is-never-enough-need-three", textDa: "Fordi man altid skal bruge mindst tre eksempler for at bevise noget i matematik", isCorrect: false },
      ],
      explanationDa:
        "Et bevis skal vise, at en påstand gælder for ALLE tilfælde, den dækker — her alle lige hele tal, og der er uendeligt mange af dem. At afprøve nogle få eksempler, som alle passer, øger vores TILLID til påstanden, men udelukker ikke, at der kunne findes et lige tal-par langt ude, hvor den ikke holder. Det er præcis derfor, vi i stedet beviser påstanden med en generel algebraisk repræsentation (2k og 2m, hvor k og m er VILKÅRLIGE hele tal) — det dækker alle tilfælde på én gang, i stedet for at afprøve dem ét ad gangen.",
    },
  },

  "HF-MAT-C-23-06": {
    workedExample: {
      problemDa:
        "En retvinklet trekant har kateter på 3 og 4 cm (areal 6 cm²). Undersøg, hvad der sker med arealet, når trekanten skaleres med forskellige faktorer, og formuler en formodning.",
      bodyDa:
        "Vi opstiller en tabel over skalafaktor og areal. Ved faktor 1 (den oprindelige trekant) er arealet 6. Ved faktor 2 bliver kateterne 6 og 8, og arealet ½·6·8=24. Ved faktor 3 bliver kateterne 9 og 12, og arealet ½·9·12=54. Ved faktor ½ bliver kateterne 1,5 og 2, og arealet 1,5.\n\n" +
        "Vi dividerer hvert areal med det oprindelige areal (6): ved faktor ½ får vi ¼, ved 1 får vi 1, ved 2 får vi 4, og ved 3 får vi 9. Disse tal (¼, 1, 4, 9) er netop skalafaktorerne i ANDEN POTENS (0,5², 1², 2², 3²).\n\n" +
        "Vi formulerer en formodning: når en trekant skaleres med en positiv faktor k, ændres arealet med k². Vi efterprøver den ved k=4: forventet areal 6·16=96; de faktiske kateter 12 og 16 giver areal ½·12·16=96 — det bekræfter formodningen.\n\n" +
        "For at argumentere GENERELT (ikke kun ved eksempler) bruger vi selve arealformlen: begge kateter ganges med k, så der optræder to faktorer k i produktet — altså k².",
    },
    reasoningCheck: {
      promptDa: "Hvorfor bliver arealet ganget med k² og ikke blot k, når en figur skaleres med faktor k?",
      options: [
        {
          id: "area-formula-has-two-length-factors",
          textDa: "Fordi arealformlen for en trekant (½·grundlinje·højde) indeholder TO længdemål, og begge ganges med k, når figuren skaleres — derfor optræder k to gange i produktet, altså k²",
          isCorrect: true,
        },
        { id: "area-scales-linearly", textDa: "Arealet skaleres faktisk kun med k, ligesom en enkelt sidelængde gør", isCorrect: false },
        { id: "k-squared-is-a-coincidence-for-this-triangle", textDa: "Det er en tilfældighed, der kun gælder for netop denne trekant med kateterne 3 og 4", isCorrect: false },
      ],
      explanationDa:
        "En længde (som en sidelængde) skaleres med k, fordi den kun afhænger af ÉT længdemål. Et areal afhænger derimod af TO længdemål multipliceret med hinanden (grundlinje gange højde) — og når BÅDE grundlinjen og højden ganges med k, bliver produktet ganget med k·k=k². Dette er ikke specifikt for denne trekant: det samme argument (to længdemål, der begge skaleres) gælder for arealet af enhver figur, der skaleres ensartet, hvilket er netop, hvad undersøgelsen og den generelle begrundelse viser.",
    },
  },

  "HF-MAT-C-23-07": {
    workedExample: {
      problemDa:
        "En vandbeholder indeholder 120 liter vand, der løber ud med 5 liter pr. minut. Opstil en matematisk model, og bestem, hvornår der er 45 liter tilbage.",
      bodyDa:
        "Vi vælger variable: x er tiden i minutter, og f(x) er vandmængden i liter. Ved x=0 er der 120 liter (begyndelsesværdien), og hvert minut falder mængden med 5 liter. Det giver den lineære model f(x) = 120 − 5x, under antagelsen om en konstant udløbshastighed.\n\n" +
        "Vi sætter f(x)=45: 120 − 5x = 45. Vi trækker 120 fra begge sider: −5x = −75. Vi dividerer med −5: x = 15.\n\n" +
        "Kontrol: 5·15=75, og 120−75=45 — det passer. Der er altså 45 liter tilbage efter 15 minutter, ifølge modellen.\n\n" +
        "Vi undersøger modellens gyldighed: f(x)=0 giver 120−5x=0, altså x=24. Efter 24 minutter ville modellen give en NEGATIV vandmængde, hvilket er meningsløst. Modellen er derfor kun gyldig for 0 ≤ x ≤ 24 minutter.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er modellen f(x) = 120 − 5x kun gyldig for x mellem 0 og 24 minutter?",
      options: [
        {
          id: "negative-water-makes-no-sense",
          textDa: "Fordi modellen ville give en NEGATIV vandmængde for x>24, og en vandmængde kan ikke være negativ i virkeligheden — modellens gyldighed stopper, hvor den holder op med at give meningsfulde resultater",
          isCorrect: true,
        },
        { id: "model-always-valid", textDa: "Modellen er faktisk gyldig for alle værdier af x, også efter 24 minutter", isCorrect: false },
        { id: "24-is-arbitrary-choice", textDa: "24 minutter er bare en vilkårlig grænse, vi har valgt, uden matematisk grund", isCorrect: false },
      ],
      explanationDa:
        "En matematisk model er en FORENKLET beskrivelse af virkeligheden, og den gælder kun, så længe dens antagelser og resultater fortsat giver mening i den virkelige situation. Her er antagelsen en konstant udløbshastighed på 5 liter/minut. Ved x=24 er beholderen tom (f(24)=0), og for x>24 ville formlen fortsætte med at give negative tal — hvilket ikke kan beskrive en fysisk vandmængde. Derfor er modellens gyldighedsområde netop 0 ≤ x ≤ 24, ikke en vilkårlig grænse, men et direkte resultat af, hvornår modellens egne forudsætninger holder op med at give mening.",
    },
  },

  "HF-MAT-C-23-08": {
    workedExample: {
      problemDa: "Brug et CAS-værktøj til at løse ligningen 3x + 7 = 22, og kontrollér resultatet.",
      bodyDa:
        "Vi indtaster ligningen tydeligt i CAS-værktøjet: 3x + 7 = 22, og angiver, at vi søger x (f.eks. med en 'solve'-kommando). Værktøjet returnerer x = 5.\n\n" +
        "Vi skal ikke bare acceptere dette resultat uden at forstå det. Vi kontrollerer ved at indsætte 5 i den oprindelige ligning: 3·5=15, og 15+7=22. Venstre- og højresiden har samme værdi, så x=5 er bekræftet som en løsning.\n\n" +
        "Vi kunne også have løst ligningen i hånden: vi trækker 7 fra begge sider og får 3x=15, og dividerer med 3 for at få x=5 — samme svar, hvilket hjælper os med at kontrollere værktøjets resultat uafhængigt.\n\n" +
        "Et CAS-værktøj kan desuden løse ligninger med en ukendt eksponent (f.eks. 2·1,1^x=4) og give et symbolsk svar med logaritmer, eller udvide/reducere algebraiske udtryk. I alle tilfælde skal man angive løsningsmetoden og resultatet i sin besvarelse, ikke kun facittet.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor skal man kontrollere et CAS-værktøjs svar ved at indsætte det i den oprindelige ligning, i stedet for blot at skrive det, værktøjet viser?",
      options: [
        {
          id: "verify-dont-blindly-trust",
          textDa: "Fordi man ikke blindt skal acceptere et resultat uden at forstå og kontrollere det — en forkert indtastning i værktøjet (fx en tastefejl) kan give et plausibelt, men forkert svar, som kun kontrollen ville afsløre",
          isCorrect: true,
        },
        { id: "cas-always-wrong", textDa: "Fordi CAS-værktøjer generelt regner forkert og ikke kan stoles på", isCorrect: false },
        { id: "only-for-documentation", textDa: "Kontrollen er kun et formelt krav til dokumentationen og har ingen reel matematisk funktion", isCorrect: false },
      ],
      explanationDa:
        "Et CAS-værktøj er et hjælpemiddel, ikke en autoritet, der aldrig kan give anledning til fejl — en forkert indtastet ligning, et forkert valgt symbol, eller en misforstået syntaks kan alle give et resultat, der SER rigtigt ud, men ikke er det. Ved at indsætte det fundne x i den OPRINDELIGE ligning (uafhængigt af, hvordan værktøjet kom frem til svaret) får man en uafhængig kontrol, der ville afsløre sådanne fejl. Dette er samme princip som at kontrollere en håndregnet beregning: man verificerer resultatet mod den oprindelige opgave, ikke mod metoden, der gav det.",
    },
  },

  "HF-MAT-C-23-09": {
    workedExample: {
      problemDa:
        "Et regneark har besøgstal for et museum: måned 0,1,2,3 (kolonne A) og besøgstal 100,120,140,160 (kolonne B). Beregn forskellen fra måned til måned, og find en lineær model.",
      bodyDa:
        "Vi skriver en formel i celle C3 med lighedstegn foran: =B3−B2. B3 indeholder 120, og B2 indeholder 100, så resultatet er 20. Vi kopierer formlen ned til C4 og C5 — regnearket tilpasser automatisk de relative cellereferencer til B4−B3 og B5−B4, som begge også giver 20.\n\n" +
        "At forskellen er konstant (20 hver gang) peger på en LINEÆR sammenhæng. Vi tegner et punktdiagram med måned på den vandrette akse og besøgstal på den lodrette, og vælger en lineær regression. Modellen bliver f(x) = 20x + 100, hvor hældningen 20 betyder, at besøgstallet ifølge modellen stiger med 20 pr. måned.\n\n" +
        "Vi kan også beregne middelværdien af besøgstallene: (100+120+140+160)/4 = 130. Regnearkets middelværdifunktion kan gøre dette automatisk, men det er nyttigt at kunne kontrollere resultatet ved egen beregning.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er det vigtigt ikke at sortere kun ÉN af de to datakolonner (måned og besøgstal) alene i regnearket?",
      options: [
        {
          id: "breaks-paired-data",
          textDa: "Fordi man så kan komme til at forbinde en måned med det FORKERTE besøgstal — de to kolonner skal altid flyttes sammen, så hvert sammenhørende par bevares",
          isCorrect: true,
        },
        { id: "sorting-changes-the-numbers", textDa: "Fordi sortering ændrer de faktiske talværdier i cellerne", isCorrect: false },
        { id: "spreadsheets-cannot-sort-single-columns", textDa: "Fordi regneark tekniske set ikke kan sortere en enkelt kolonne isoleret", isCorrect: false },
      ],
      explanationDa:
        "Hver række i datasættet repræsenterer et SAMMENHØRENDE par (en bestemt måned og DET besøgstal, der faktisk hører til den måned). Hvis man sorterer kun kolonne B (besøgstal) uden at flytte kolonne A (måned) med, ender rækkerne med at blive blandet forkert sammen — fx kunne måned 0 pludselig stå ved siden af besøgstallet for måned 3. Dette ville ødelægge selve datasættets mening og give en helt forkert model, selvom ingen enkelt talværdi i sig selv er forkert. Derfor skal man altid sortere eller flytte sammenhørende kolonner SAMMEN.",
    },
  },

  "HF-MAT-C-23-10": {
    workedExample: {
      problemDa: "En vare koster 800 kroner, og prisen sættes ned med 15 procent. Bestem den nye pris, og vis en fuldt dokumenteret besvarelse.",
      bodyDa:
        "Vi kunne skrive '680 kroner' og stoppe — tallet er rigtigt, men viser ikke metoden. I en god besvarelse viser vi i stedet de kendte oplysninger, vælger en metode, dokumenterer beregningen, og svarer tydeligt.\n\n" +
        "Begyndelsesprisen B er 800 kr., og vækstraten r er −0,15 (et fald på 15 procent). Formlen er S = B·(1+r), hvor B er begyndelsesprisen, r er vækstraten, og S er den nye pris.\n\n" +
        "Vi indsætter: S = 800·(1−0,15) = 800·0,85 = 680. Vi angiver enheden: 680 kroner. Vi slutter med en sætning: 'Den nye pris efter rabatten er 680 kroner.'\n\n" +
        "Vi kontrollerer: 15% af 800 er 0,15·800=120 kr.; 800−120=680 kr. — det stemmer med den første beregning. En besvarelse behøver ikke være lang, men skal vise de nødvendige trin, så andre kan se og kontrollere tankegangen.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er det ikke nok blot at skrive facit '680 kroner' i en skriftlig matematikbesvarelse?",
      options: [
        {
          id: "must-show-method-and-steps",
          textDa: "Fordi besvarelsen også skal vise, hvilke oplysninger man bruger, hvilken metode man vælger, og hvordan man regner — så andre (og man selv) kan følge og kontrollere tankegangen, ikke kun se et facit",
          isCorrect: true,
        },
        { id: "answer-might-be-wrong", textDa: "Fordi facittet 680 kroner faktisk er forkert, og derfor skal metoden med for at skjule fejlen", isCorrect: false },
        { id: "longer-answers-always-better", textDa: "Fordi en besvarelse altid skal være så lang som muligt for at vise, man har arbejdet hårdt", isCorrect: false },
      ],
      explanationDa:
        "En matematisk besvarelse skal dokumentere TANKEGANGEN, ikke kun vise resultatet. Dette gør det muligt at kontrollere, om metoden er korrekt (selv hvis facittet skulle være forkert ved en regnefejl), og det viser, at man rent faktisk FORSTÅR, hvordan man kom til svaret, i stedet for blot at have gættet eller slået op. En god besvarelse er ikke nødvendigvis lang — den skal kun vise de trin, der er NØDVENDIGE for at forstå og kontrollere løsningen, uden at gentage hele opgaveteksten.",
    },
  },

  "HF-MAT-C-23-11": {
    workedExample: {
      problemDa: "Løs ligningen 4x − 5 = 19 i hånden, kun med den centralt udmeldte formelsamling som hjælpemiddel.",
      bodyDa:
        "På den første skriftlige delprøve må kun den rene formelsamling bruges — ingen digitale beregnere, CAS eller egne noter. Opgaven skal løses ved håndregning med tydelige ligningsregler.\n\n" +
        "Vi lægger 5 til på begge sider: 4x − 5 + 5 = 19 + 5, så 4x = 24. Vi dividerer begge sider med 4: x = 6.\n\n" +
        "Det er ikke tilstrækkeligt blot at gætte x=6 — opgaven kræver, at vi VISER, at vi har brugt ligningsregler og bevaret ligningens balance i hvert trin.\n\n" +
        "Vi kan kontrollere: 4·6−5 = 24−5 = 19, hvilket stemmer med den oprindelige ligning. Denne håndregnede metode, med tydelige mellemregninger, er netop, hvad delprøve 1 kræver.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor må man ikke bruge en digital lommeregner eller et CAS-værktøj på den første skriftlige delprøve?",
      options: [
        {
          id: "only-formula-collection-allowed",
          textDa: "Fordi reglerne for delprøve 1 kun tillader den centralt udmeldte, rene formelsamling som hjælpemiddel — digitale værktøjer er forbeholdt delprøve 2",
          isCorrect: true,
        },
        { id: "calculators-are-unreliable", textDa: "Fordi digitale lommeregnere generelt giver upræcise svar", isCorrect: false },
        { id: "rule-has-no-specific-reason", textDa: "Reglen er vilkårlig og har ingen bestemt begrundelse", isCorrect: false },
      ],
      explanationDa:
        "Eksamensordningen for HF matematik C deler den skriftlige prøve i to delprøver med forskellige hjælpemiddelregler. På delprøve 1 testes evnen til at anvende grundlæggende metoder — håndregning, ligningsregler, formelopslag — UDEN digitale hjælpemidler, mens delprøve 2 forudsætter adgang til digitale værktøjer til mere omfattende opgaver. Denne opdeling sikrer, at eleven kan demonstrere grundlæggende matematiske færdigheder uafhængigt af digitale hjælpemidler, før de mere komplekse digitalt understøttede opgaver testes.",
    },
  },

  "HF-MAT-C-23-12": {
    workedExample: {
      problemDa:
        "En udstilling har besøgstal 100, 120, 140, 160 for månederne 0 til 3. Brug lineær regression til at finde en model, og bestem, hvornår modellen når 220 besøgende.",
      bodyDa:
        "Vi indlæser data i et digitalt værktøj, tegner et punktplot, og vælger lineær regression, fordi opgaven har angivet modeltypen. Værktøjet finder forskriften f(x) = 20x + 100.\n\n" +
        "Vi dokumenterer modellen: x er antal måneder efter start, og f(x) er det forventede besøgstal. Hældningen 20 betyder en stigning på 20 besøgende pr. måned, og 100 er modelværdien ved start.\n\n" +
        "Vi opstiller ligningen 20x + 100 = 220, bruger værktøjets ligningsløser, og finder x=6. Kontrol: 20·6+100 = 120+100 = 220.\n\n" +
        "Vi fortolker: ifølge modellen når besøgstallet 220 seks måneder efter start. Da de observerede data kun dækkede måned 0 til 3, er x=6 en FREMSKRIVNING uden for de oprindelige observationer, ikke en målt værdi.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor er x=6 i eksemplet ovenfor en fremskrivning og ikke en observeret værdi?",
      options: [
        {
          id: "outside-observed-data-range",
          textDa: "Fordi x=6 ligger UDEN FOR det interval af måneder (0 til 3), hvor data faktisk blev observeret — modellen anvendes her til at FORUDSIGE en værdi, ikke til at genfinde en målt værdi",
          isCorrect: true,
        },
        { id: "model-is-wrong", textDa: "Fordi regressionsmodellen er forkert beregnet", isCorrect: false },
        { id: "all-model-values-are-projections", textDa: "Fordi ALLE funktionsværdier fra en regressionsmodel altid er fremskrivninger, også inden for datasættets eget interval", isCorrect: false },
      ],
      explanationDa:
        "En regressionsmodel bygger på de observerede datapunkter (her måned 0 til 3), men modellens forskrift kan evalueres ved ENHVER x-værdi, også uden for det interval, dataene faktisk dækker. Når vi beregner f(6), selvom vi kun har observeret månederne 0 til 3, EKSTRAPOLERER vi modellen ud over dens egne data — en fremskrivning, der forudsætter, at den lineære tendens fortsætter uændret. Det er forskelligt fra at bruge modellen INDEN FOR det observerede interval (fx f(2)), hvor modellen snarere beskriver/interpolerer de kendte data.",
    },
  },

  "HF-MAT-C-23-13": {
    workedExample: {
      problemDa: "Bestem forskriften for den lineære funktion, der går gennem punkterne (1,5) og (3,9), som forberedelse til en mundtlig præsentation.",
      bodyDa:
        "En god mundtlig præsentation starter med en definition: en lineær funktion har forskriften f(x) = ax + b, hvor a er hældningskoefficienten og b er begyndelsesværdien.\n\n" +
        "Vi beregner hældningen som forskellen i y-værdier divideret med forskellen i x-værdier: (9−5)/(3−1) = 4/2 = 2.\n\n" +
        "Vi indsætter punktet (1,5) i forskriften: 5 = 2·1 + b. Vi trækker 2 fra begge sider: b = 3.\n\n" +
        "Forskriften er derfor f(x) = 2x + 3. Hvis spørgsmålet kræver et BEVIS for topunktsformlen (ikke kun demonstrationen med tal), skal man i stedet vise de generelle ligninger for to VILKÅRLIGE punkter, trække dem fra hinanden, og isolere a — det er noget andet end at vise metoden med konkrete tal.",
    },
    reasoningCheck: {
      promptDa: "Hvad kræves der, hvis et mundtligt eksamensspørgsmål beder om et BEVIS for topunktsformlen, i modsætning til blot at demonstrere formlen med konkrete tal (som i eksemplet ovenfor)?",
      options: [
        {
          id: "general-derivation-with-letters",
          textDa: "Man skal vise den GENERELLE udledning med vilkårlige punkter (x₁,y₁) og (x₂,y₂) udtrykt med bogstaver, og isolere a algebraisk — ikke kun regne igennem med ét konkret taleksempel",
          isCorrect: true,
        },
        { id: "just-show-more-examples", textDa: "Man skal blot vise flere konkrete taleksempler end i den almindelige demonstration", isCorrect: false },
        { id: "no-real-difference", textDa: "Der er ingen reel forskel — et bevis og en demonstration med tal er det samme i mundtlig matematik", isCorrect: false },
      ],
      explanationDa:
        "Et taleksempel (som punkterne (1,5) og (3,9)) viser METODEN i et konkret tilfælde, men beviser ikke, at formlen gælder for ALLE par af punkter. Et bevis for topunktsformlen kræver, at man i stedet arbejder med generelle, navngivne punkter (x₁,y₁) og (x₂,y₂), opstiller de tilhørende ligninger y₁=ax₁+b og y₂=ax₂+b, trækker dem fra hinanden, og isolerer a algebraisk — præcis den samme skelnen mellem et eksempel og et generelt bevis, som også gælder for andre matematiske påstande.",
    },
  },

  "HF-MAT-C-23-16": {
    workedExample: {
      problemDa:
        "En bakteriekultur starter med 100 bakterier og vokser med 20 procent pr. time. Find antallet af bakterier efter 2 timer, og forklar, hvorfor denne metode er den rette.",
      bodyDa:
        "Vi vælger en matematisk metode, der passer til situationen: fordi den procentvise ændring (20%) GENTAGES time efter time, er en EKSPONENTIEL model den rette, ikke en simpel procentberegning.\n\n" +
        "Vi kalder tiden x og opstiller modellen f(x) = 100·1,2^x. Efter 2 timer: f(2) = 100·1,2² = 100·1,44 = 144 bakterier.\n\n" +
        "Sammenlign med en lønstigning på 4% fra 25.000 kr.: her er ændringen en ENKELT, engangsstigning, så vi bruger i stedet den simple procentformel S=B·(1+r): 25.000·1,04=26.000 kr. — kun ÉN gang, ikke gentaget.\n\n" +
        "Forskellen mellem de to situationer (gentaget vs. engangsændring) er netop, hvad der afgør, om man skal bruge en eksponentiel model eller en simpel procentberegning.",
    },
    reasoningCheck: {
      promptDa: "Hvorfor bruges en eksponentiel model til bakterievæksten (100·1,2^x), men en simpel procentregning (S=B·(1+r)) til lønstigningen på 4%?",
      options: [
        {
          id: "repeated-vs-single-change",
          textDa: "Fordi bakterievæksten er en GENTAGET procentvis ændring, der sker igen og igen over tid (time efter time), mens lønstigningen er en ENKELT, engangsændring, der kun sker én gang",
          isCorrect: true,
        },
        { id: "bacteria-always-exponential-by-definition", textDa: "Fordi alt, der handler om bakterier, pr. definition altid skal modelleres eksponentielt, uanset hvordan det faktisk ændrer sig", isCorrect: false },
        { id: "no-real-difference-matter-of-preference", textDa: "Der er ingen reel matematisk forskel — valget mellem de to modeller er blot et spørgsmål om personlig smag", isCorrect: false },
      ],
      explanationDa:
        "Det afgørende er IKKE, hvilket fag eller hvilken professionel sammenhæng opgaven er sat i, men HVAD situationen faktisk beskriver. En eksponentiel model (f(x)=B·a^x) passer, når den SAMME procentvise ændring gentages igen og igen over flere perioder (her: 20% hver time), fordi hver periodes ændring bygger videre på den foregående periodes allerede forøgede værdi. En simpel procentberegning (S=B·(1+r)) passer, når der kun er TALE OM ÉN ÆNDRING fra en begyndelsesværdi til en slutværdi. At vælge den rigtige metode kræver, at man identificerer, om situationen beskriver en engangsændring eller en gentaget proces over tid.",
    },
  },
};

async function seedFull(catalogueCode: string, dryRun: boolean): Promise<void> {
  const content = FULL_CONTENT[catalogueCode];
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
  for (const catalogueCode of Object.keys(FULL_CONTENT)) {
    await seedFull(catalogueCode, dryRun);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
