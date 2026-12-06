/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 16 (Retvinklede
 * trekanter og Pythagoras)'s own worked examples and reasoning checks,
 * for the 6 lessons whose families were built and approved this session
 * (HF-MAT-C-16-01, 16-02, 16-04 through 16-07; HF-MAT-C-16-03 is
 * content-only — the Pythagoras-theorem proof, seeded separately via
 * `seed-chapter16-03-manual.ts`). Direct DB inspection (not assumed)
 * confirmed all 6 are fresh "video-only" lessons with no legacy
 * structured-task content.
 *
 * Every worked-example number below is copied directly from that
 * lesson's own `workedExamples` field in its lesson-context file
 * (src/lib/exercise-generation/lesson-contexts/hf-mat-c-16-*.ts), which
 * in turn is extracted from that lesson's real manuscript.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter16-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-16-01",
    familyId: "right-triangle.identify-hypotenuse.v1",
    generatorVersion: "right-triangle-identify-hypotenuse-v1",
    workedExample: {
      problemDa: "En retvinklet trekant ABC har den rette vinkel ved C, med sider a=3 cm, b=4 cm og c=5 cm. Hvilken side er hypotenusen? Hvad hvis den rette vinkel i stedet ligger ved A?",
      bodyDa:
        "Hypotenusen er den side, der ligger over for den rette vinkel. Her ligger den rette vinkel ved C, og siden over for C er c. Hypotenusen er altså c=5 cm — bemærk, at det netop er den LÆNGSTE af de tre sider.\n\n" +
        "De to andre sider, a og b, kaldes kateterne — det er dem, der mødes i den rette vinkel.\n\n" +
        "Flyttes den rette vinkel i stedet til A, er det IKKE længere c, der er hypotenusen — nu er det siden over for A, altså a, der er hypotenusen. Bogstavet 'c' er altså ikke automatisk hypotenusen i alle trekanter; det afhænger af, hvor den rette vinkel rent faktisk ligger.\n\n" +
        "Drejes hele trekanten på skærmen, ændrer det intet — man finder stadig hypotenusen ved at se, hvilken side der ligger over for den markerede rette vinkel (den lille firkant), ikke ved at se, hvilken side der ser 'skrå' ud.",
    },
    reasoningCheck: {
      promptDa: "En retvinklet trekant PQR har den rette vinkel ved P. Er siden p (over for P) automatisk hypotenusen, uanset hvad bogstaverne ellers hedder?",
      options: [
        {
          id: "yes-opposite-right-angle",
          textDa: "Ja — hypotenusen er altid siden, der ligger over for DEN RETTE VINKEL, uanset hvilket bogstav det hjørne har. Her er den rette vinkel ved P, så p er hypotenusen",
          isCorrect: true,
        },
        { id: "no-always-c", textDa: "Nej, hypotenusen er altid 'siden c', uanset hvor den rette vinkel ligger", isCorrect: false },
        { id: "no-longest-letter", textDa: "Nej, man skal se på, hvilket bogstav der kommer sidst i alfabetet", isCorrect: false },
      ],
      explanationDa:
        "Hypotenusen er defineret ved sin RELATION til den rette vinkel (siden over for den), ikke ved et fast bogstav. Når den rette vinkel er ved P, er det siden p (over for P), der er hypotenusen — præcis samme logik som når den rette vinkel er ved C og hypotenusen er c. Det bogstav, hypotenusen får, følger simpelthen af, hvor den rette vinkel ligger, ikke omvendt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-16-02",
    familyId: "right-triangle.verify-pythagoras.v1",
    generatorVersion: "right-triangle-verify-pythagoras-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har kateterne 6 og 8 cm. Stemmer det, at hypotenusen er 10 cm? Og hvorfor er hypotenusen IKKE 14 cm (summen af kateterne)?",
      bodyDa:
        "Pythagoras' sætning: a²+b²=c². Her er 6²+8²=36+64=100. Og 10²=100. De to tal er lige store, så det stemmer: hypotenusen er 10 cm.\n\n" +
        "Lægger man i stedet bare kateterne sammen, 6+8=14, får man et andet tal. Det er længden, hvis man går langs den ene katete og derefter den anden — IKKE hypotenusens direkte vej mellem de samme to endepunkter. Hypotenusen (10) er kortere end den vej (14), hvilket giver god mening: den direkte vej er altid kortest.\n\n" +
        "Et tredje eksempel til kontrol: kateter 5 og 12. 5²+12²=25+144=169, og 13²=169 — det stemmer, hypotenusen er 13.\n\n" +
        "Sætningen gælder kun DIREKTE i en retvinklet trekant — er vinklen mellem kateterne ikke netop 90°, passer forholdet mellem kvadraternes arealer ikke nødvendigvis på denne måde.",
    },
    reasoningCheck: {
      promptDa: "En elev udregner 6+8=14 og siger, at hypotenusen i en retvinklet trekant med kateterne 6 og 8 er 14 cm. Hvad er fejlen?",
      options: [
        {
          id: "should-square-then-add-then-root",
          textDa: "Eleven har bare lagt kateterne sammen i stedet for at bruge Pythagoras' sætning — man skal kvadrere hver katete, lægge kvadraterne sammen, og (hvis man vil have selve hypotenusen) tage kvadratroden af summen. Det giver √(36+64)=√100=10, ikke 14",
          isCorrect: true,
        },
        { id: "no-error-14-correct", textDa: "Der er ingen fejl — 14 cm er det rigtige svar", isCorrect: false },
        { id: "should-multiply-legs", textDa: "Eleven skulle have ganget kateterne sammen i stedet: 6·8=48", isCorrect: false },
      ],
      explanationDa:
        "At lægge kateterne sammen (6+8=14) svarer til at gå langs begge kateter i stedet for direkte over hypotenusen — det er ALTID et andet (og længere) tal end selve hypotenusen. Den rigtige metode er Pythagoras' sætning: a²+b²=c², altså 6²+8²=36+64=100=c², og hypotenusen (hvis man vil have selve længden, ikke kvadratet) er √100=10 cm.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-16-04",
    familyId: "right-triangle.compute-hypotenuse.v1",
    generatorVersion: "right-triangle-compute-hypotenuse-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har kateterne 5 og 12 cm. Find hypotenusen. Find også hypotenusen, når begge kateter i stedet er 4 meter.",
      bodyDa:
        "c=√(a²+b²)=√(5²+12²)=√(25+144)=√169=13 cm. Her er svaret et helt tal, fordi 169 er et kvadrattal (13·13=169).\n\n" +
        "Med kateterne 4 og 4 meter: c=√(4²+4²)=√(16+16)=√32≈5,66 meter. Her er svaret IKKE et helt tal — 32 er ikke et kvadrattal, så vi skal afrunde og bruge tilnærmelsestegnet ≈. Kvadratroden af 32 er selv det eksakte svar; 5,66 er en afrundet tilnærmelse.\n\n" +
        "Kontrol: hypotenusen skal altid være LÆNGERE end hver enkelt katete og KORTERE end summen af dem begge. 5,66 ligger mellem 4 og 8, så svaret er fornuftigt.\n\n" +
        "Vigtigt: hele summen a²+b² skal stå under rodtegnet, FØR man tager kvadratroden — man tager ikke kvadratroden af hver katete for sig og lægger dem sammen bagefter.",
    },
    reasoningCheck: {
      promptDa: "For at finde hypotenusen i en retvinklet trekant med kateter 3 og 4, skriver en elev: √3² + √4² = 3+4 = 7. Er det den rigtige metode?",
      options: [
        {
          id: "no-root-of-whole-sum",
          textDa: "Nej — man skal tage kvadratroden af HELE summen a²+b² samlet (√(3²+4²)=√(9+16)=√25=5), ikke kvadratroden af hver katete for sig og derefter lægge dem sammen",
          isCorrect: true,
        },
        { id: "yes-correct", textDa: "Ja, det er en gyldig måde at omskrive formlen", isCorrect: false },
        { id: "only-works-sometimes", textDa: "Det virker kun, når begge kateter er lige store", isCorrect: false },
      ],
      explanationDa:
        "Formlen er c=√(a²+b²) — hele udtrykket a²+b² (summen af begge kvadrater) skal stå under ÉT rodtegn. At tage kvadratroden af hver katete for sig (√a² og √b²) og derefter lægge dem sammen er en helt anden, forkert udregning: √3²+√4²=3+4=7, mens den rigtige hypotenuse er √(9+16)=√25=5. Kvadratrod er ikke 'fordelende' over en sum på den måde.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-16-05",
    familyId: "right-triangle.compute-leg.v1",
    generatorVersion: "right-triangle-compute-leg-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har hypotenusen 10 cm og en katete på 6 cm. Find den anden katete. Find også en katete, når hypotenusen er 13 m og den anden katete er 5 m.",
      bodyDa:
        "a=√(c²−b²)=√(10²−6²)=√(100−36)=√64=8 cm. Kontrol: 8²+6²=64+36=100=10² — det passer.\n\n" +
        "Med hypotenusen 13 m og den anden katete 5 m: a=√(13²−5²)=√(169−25)=√144=12 m.\n\n" +
        "Bemærk forskellen fra at finde hypotenusen: her TRÆKKER vi den kendte katetes kvadrat FRA hypotenusens kvadrat (fordi hypotenusen er den STØRSTE side) — man lægger ikke sammen, som når man søger hypotenusen.\n\n" +
        "Hvis man ved en fejl bytter om (fx trækker hypotenusens kvadrat fra katetens, altså 5²−13²=25−169=−144), bliver resultatet negativt. Det er umuligt at tage kvadratroden af et negativt tal her — det er et tegn på, at man har forvekslet, hvilken side der er hypotenusen.",
    },
    reasoningCheck: {
      promptDa: "En elev skal finde en ukendt katete og skriver a=√(b²−c²), hvor c er hypotenusen, og får et negativt tal under rodtegnet. Hvad er den mest sandsynlige fejl?",
      options: [
        {
          id: "swapped-hypotenuse-leg",
          textDa: "Eleven har byttet om på hypotenusen og kateten i formlen — det skal altid være hypotenusens kvadrat (den største), man trækker den kendte katetes kvadrat FRA, ikke omvendt",
          isCorrect: true,
        },
        { id: "negative-is-valid-answer", textDa: "Et negativt tal under rodtegnet er helt normalt og betyder, at siden er imaginær", isCorrect: false },
        { id: "no-solution-exists", textDa: "Det betyder, at opgaven slet ikke har en løsning, uanset hvordan man regner", isCorrect: false },
      ],
      explanationDa:
        "Hypotenusen er altid den LÆNGSTE side i en retvinklet trekant, så dens kvadrat er altid størst. Den rigtige formel er a=√(c²−b²), hvor c² (hypotenusens kvadrat, det største tal) kommer FØRST, og man trækker den kendte katetes kvadrat FRA. Bytter man om (b²−c²), bliver resultatet under rodtegnet negativt, fordi man trækker et større tal fra et mindre — det er netop tegnet på, at hypotenuse og katete er forvekslet, ikke at opgaven er uløselig.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-16-06",
    familyId: "right-triangle.composite-figures.v1",
    generatorVersion: "right-triangle-composite-figures-v1",
    workedExample: {
      problemDa: "En kasse er 4 meter lang, 3 meter bred og 12 meter høj. Find afstanden (rumdiagonalen) fra et nederste hjørne til det modsatte øverste hjørne.",
      bodyDa:
        "Vi deler problemet i to retvinklede trekanter, én ad gangen — vi sætter IKKE alle tre mål ind i Pythagoras på én gang.\n\n" +
        "Trin 1: bundens diagonal. Bunden er et rektangel med sider 4 og 3 meter. Diagonalen d=√(4²+3²)=√(16+9)=√25=5 meter.\n\n" +
        "Trin 2: den lodrette kant (12 meter) står vinkelret på HELE bunden, og derfor også på bundens diagonal. Det giver en ny retvinklet trekant med kateter 5 og 12 meter. Rumdiagonalen L=√(5²+12²)=√(25+144)=√169=13 meter.\n\n" +
        "Bemærk: resultatet fra trin 1 (d=5) skulle beregnes, FØR det kunne bruges som en kendt katete i trin 2 — man kan ikke springe direkte til L uden at kende d først.",
    },
    reasoningCheck: {
      promptDa: "Et hustag har en grundlinje på 8 meter, og tagspidsen ligger midt over grundlinjen, 3 meter højere. Taget deles i to retvinklede trekanter for at finde den skrå tagsides længde. Skal man bruge hele grundlinjen (8 meter) som katete i hver af de to små trekanter?",
      options: [
        {
          id: "no-half-the-base",
          textDa: "Nej — hver lille trekant bruger kun HALVDELEN af grundlinjen (4 meter, fra midten til kanten) som sin vandrette katete, ikke hele grundlinjen på 8 meter",
          isCorrect: true,
        },
        { id: "yes-full-base", textDa: "Ja, man skal bruge hele grundlinjen på 8 meter i begge trekanter", isCorrect: false },
        { id: "doesnt-matter", textDa: "Det er ligegyldigt, om man bruger 4 eller 8 meter — resultatet bliver det samme", isCorrect: false },
      ],
      explanationDa:
        "Tagspidsen ligger lige over MIDTEN af grundlinjen, så hver af de to retvinklede trekanter, taget deles i, har sin vandrette katete fra midten til den nærmeste kant — det er kun 4 meter (halvdelen af 8), ikke hele grundlinjen. Bruger man fejlagtigt 8 meter som katete, får man en helt forkert (for lang) tagside: korrekt er √(4²+3²)=√25=5 meter pr. tagside, ikke en beregning baseret på 8 meter.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-16-07",
    familyId: "right-triangle.practical-application.v1",
    generatorVersion: "right-triangle-practical-application-v1",
    workedExample: {
      problemDa: "En stige på 5 meter står op ad en lodret væg, med den nederste ende 3 meter ude fra væggen. Hvor højt op ad væggen når stigen? Find også diagonalen af en rektangulær plade, der er 80 cm bred og 150 cm lang.",
      bodyDa:
        "Gulvet, væggen og stigen danner en retvinklet trekant: stigen er hypotenusen (5 m), gulvafstanden er den ene katete (3 m), og den søgte højde h er den anden katete.\n\n" +
        "h=√(5²−3²)=√(25−9)=√16=4 meter. Kontrol: 3²+4²=9+16=25=5² — det passer.\n\n" +
        "Pladens diagonal: begge sider (80 cm og 150 cm) er kateter, diagonalen er hypotenusen. d=√(80²+150²)=√(6.400+22.500)=√28.900=170 cm.\n\n" +
        "En beregnet diagonal eller stigelængde beskriver den IDEALISEREDE geometriske model. En virkelig genstand med en vis bredde, eller en rigtig stiges egne sikkerhedskrav, kan kræve mere plads end den rene trekantsberegning viser — den matematiske beregning alene siger ikke noget om, om opstillingen i praksis er sikker.",
    },
    reasoningCheck: {
      promptDa: "En beregning viser, at en stige på 10 meter netop kan nå en højde på 6 meter, når den står 8 meter fra en væg (3-4-5-triplet skaleret med 2). Betyder dette matematiske resultat automatisk, at det er SIKKERT at bruge stigen på denne måde i praksis?",
      options: [
        {
          id: "no-model-is-idealized",
          textDa: "Ikke automatisk — beregningen beskriver kun den idealiserede geometriske model (tynde linjer, ingen bredde). En rigtig stige har egne sikkerhedskrav (fx en bestemt hældningsvinkel), som den rene trekantsberegning ikke selv tager højde for",
          isCorrect: true,
        },
        { id: "yes-math-guarantees-safety", textDa: "Ja, et matematisk korrekt resultat garanterer altid, at opstillingen er sikker i praksis", isCorrect: false },
        { id: "no-calculation-is-wrong", textDa: "Nej, og det betyder, at selve beregningen (10,8,6) må være forkert", isCorrect: false },
      ],
      explanationDa:
        "Beregningen (6²+8²=36+64=100=10²) er matematisk korrekt og bekræfter, at trekanten er gyldig i den IDEALISEREDE model (rene linjer, intet andet end længde). Den siger derimod ikke noget om de praktiske sikkerhedskrav til en rigtig stige — fx at den bør stå i en bestemt hældningsvinkel for at være stabil, eller at underlaget skal være fast. En korrekt geometrisk beregning er et nødvendigt, men ikke i sig selv tilstrækkeligt grundlag for at vurdere, om noget er sikkert at bruge i virkeligheden.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
