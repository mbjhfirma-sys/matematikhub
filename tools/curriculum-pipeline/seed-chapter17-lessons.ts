/**
 * "CONTINUED CURRICULUM DEVELOPMENT" directive — chapter 17 (Trigonometri
 * i retvinklede trekanter)'s own worked examples and reasoning checks,
 * for the 12 computational lessons whose families were built and
 * approved this session (HF-MAT-C-17-08, 17-09, 17-11 through 17-20;
 * HF-MAT-C-17-10 is content-only — the "why sin/cos/tan work" similar-
 * triangles + unit-circle argument, seeded separately via
 * `seed-chapter17-10-manual.ts`).
 *
 * Every worked-example number below is copied directly from that
 * lesson's own manuscript (Mathhub_Complete_Curriculum_Package/
 * lessons/17.json), not invented — matching this session's own
 * "real worked-example content from each lesson's own manuscript, never
 * invented" rule.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter17-lessons.ts [--dry-run]
 */
import { runFreshLessonSeedBatch, type FreshLessonSeed } from "./migration-engine";

const FRESH_SEEDS: FreshLessonSeed[] = [
  {
    catalogueCode: "HF-MAT-C-17-08",
    familyId: "triangle-task.cos.right-triangle.v1",
    generatorVersion: "triangle-task-cos-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har den rette vinkel ved C. Hypotenusen c er 10 cm, og vinkel A er 60°. Find den hosliggende katete b (siden AC). Find også b, hvis vinklen i stedet er 30°.",
      bodyDa:
        "Hypotenusen AB ligger over for den rette vinkel og er 10 cm. Siden AC møder vinkel A og er ikke hypotenusen — den er den hosliggende katete i forhold til A, og vi kalder den b.\n\n" +
        "Cosinus forbinder netop den hosliggende katete med hypotenusen: cos(A)=b/c. Vi sætter tallene ind: cos(60°)=b/10. Cosinus til 60° er 0,5, så 0,5=b/10. Vi ganger begge sider med 10: b=0,5·10=5 cm.\n\n" +
        "Ændrer vi vinklen til 30° og beholder hypotenusen på 10 cm: cos(30°)≈0,866, så b≈0,866·10≈8,66 cm. Den hosliggende katete bliver altså LÆNGERE, når vinklen bliver mindre — den skrå linje ligger tættere på vandret.\n\n" +
        "Havde vi i stedet brugt sinus til 30° (sin(30°)=0,5), ville vi få 5 cm — men det er længden af den MODSTÅENDE katete, ikke den hosliggende. Begge beregninger er matematisk rigtige, men kun cosinus besvarer spørgsmålet om den hosliggende katete.\n\n" +
        "Selvtjek: hypotenuse 14 cm, vinkel 60° → cos(60°)=b/14, så b=0,5·14=7 cm.",
    },
    reasoningCheck: {
      promptDa: "En elev skal finde den hosliggende katete ved en vinkel på 30° i en retvinklet trekant med hypotenuse 10 cm, men bruger sin(30°) i stedet for cos(30°) og får 5 cm. Hvad går der galt?",
      options: [
        {
          id: "wrong-ratio-gives-opposite-not-adjacent",
          textDa: "Eleven har brugt den forkerte funktion — sinus forbinder den MODSTÅENDE katete med hypotenusen, ikke den hosliggende. 5 cm er den modstående katetes længde, ikke den hosliggende, som i stedet er cos(30°)·10≈8,66 cm",
          isCorrect: true,
        },
        { id: "no-error-5cm-correct", textDa: "Der er ingen fejl — 5 cm er den korrekte hosliggende katete", isCorrect: false },
        { id: "should-use-tangens", textDa: "Fejlen er, at eleven skulle have brugt tangens i stedet for sinus", isCorrect: false },
      ],
      explanationDa:
        "Cosinus er defineret som den hosliggende katete divideret med hypotenusen: cos(A)=hosliggende/hypotenuse. Sinus er den MODSTÅENDE katete divideret med hypotenusen. De to formler bruger forskellige sider, og derfor giver de (normalt) forskellige tal: cos(30°)·10≈8,66 cm (hosliggende) mod sin(30°)·10=5 cm (modstående). At vælge den forkerte funktion giver et tal, der svarer til en helt anden side i trekanten — ikke en lille afrundingsfejl, men et svar på et andet spørgsmål.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-09",
    familyId: "triangle-task.tan.right-triangle.v1",
    generatorVersion: "triangle-task-tan-v1",
    workedExample: {
      problemDa: "En bakke danner en retvinklet trekant. Den vandrette afstand er 12 meter, og vinklen mellem bakken og den vandrette linje er 45°. Hvor mange meter stiger højden h over denne afstand?",
      bodyDa:
        "I forhold til vinklen ved bakkens begyndelse er den lodrette side (h) modstående, og den vandrette side (12 m) er hosliggende. Den skrå side er hypotenusen, men vi kender ikke dens længde og behøver ikke finde den — tangens forbinder netop de to kateter uden hypotenusen.\n\n" +
        "Tangens til en spids vinkel er den modstående katete divideret med den hosliggende: tan(45°)=h/12. Tangens til 45° er 1, så 1=h/12. Vi ganger begge sider med 12: h=12 meter.\n\n" +
        "Det passer med figuren: når vinklen er 45°, er den anden spidse vinkel også 45°, så de to kateter er lige lange — den vandrette afstand er 12, og højden bliver derfor også 12.\n\n" +
        "Ændrer vi vinklen til cirka 36,87° og afstanden til 20 meter, giver et digitalt værktøj tan(36,87°)≈0,75. Da 0,75=h/20, bliver h≈0,75·20≈15 meter. Tangens kan også være større end 1 — ved 60° er tan(60°)≈1,73, og den modstående katete bliver da længere end den hosliggende.",
    },
    reasoningCheck: {
      promptDa: "En retvinklet trekant har en hosliggende katete på 8 cm og en vinkel på 45°. En elev ganger 8 med tan(45°)=1 og får 8 cm som den modstående katete. Er det korrekt?",
      options: [
        {
          id: "yes-tan-45-is-1",
          textDa: "Ja — tan(45°)=1, så modstående=hosliggende·tan(vinkel)=8·1=8 cm, og det giver god mening: ved netop 45° er de to kateter altid lige lange",
          isCorrect: true,
        },
        { id: "no-should-divide", textDa: "Nej, man skal dividere 8 med tan(45°) i stedet for at gange", isCorrect: false },
        { id: "no-need-hypotenuse", textDa: "Nej, man kan ikke finde den modstående katete uden først at kende hypotenusen", isCorrect: false },
      ],
      explanationDa:
        "Tangens forbinder de to kateter: tan(vinkel)=modstående/hosliggende. Kender man den hosliggende katete og vinklen, ganger man med tangens for at finde den modstående: modstående=hosliggende·tan(vinkel)=8·1=8 cm. At tan(45°) netop er 1, betyder desuden, at de to kateter ved en 45°-vinkel altid er lige lange, uanset trekantens størrelse — hypotenusens længde er hverken kendt eller nødvendig for denne beregning.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-11",
    familyId: "triangle-trig.choose-function.v1",
    generatorVersion: "triangle-trig-choose-function-v1",
    workedExample: {
      problemDa: "Tre retvinklede trekanter. (1) Vinkel A=30°, hypotenuse c=18 cm, søger den modstående katete. (2) Vinkel 60°, hypotenuse 14 cm, søger den hosliggende katete. (3) Vinkel 45°, hosliggende katete 11 m, søger den modstående katete. Hvilken funktion — sinus, cosinus eller tangens — skal bruges i hver?",
      bodyDa:
        "Valget af funktion afhænger ALTID af, hvilke to sider opgaven handler om — ikke af, hvilken formel der 'ser nemmest ud'.\n\n" +
        "Trekant 1: opgaven handler om den MODSTÅENDE katete og HYPOTENUSEN. Det par hører sammen i sinusformlen: sin(30°)=ukendt/18. Sinus til 30° er 0,5, så svaret er 0,5·18=9 cm.\n\n" +
        "Trekant 2: opgaven handler om den HOSLIGGENDE katete og HYPOTENUSEN. Selv om sinus virkede i forrige opgave, skal vi ikke bruge den igen bare fordi den lignede sidst — her er det cosinus, der forbinder netop disse to sider: cos(60°)=ukendt/14=0,5, så svaret er 7 cm.\n\n" +
        "Trekant 3: opgaven handler om de to KATETER (modstående og hosliggende) — hypotenusen indgår ikke. Det er tangens' definition: tan(45°)=ukendt/11=1, så svaret er 11 m.\n\n" +
        "Reglen: modstående og hypotenuse giver sinus; hosliggende og hypotenuse giver cosinus; de to kateter giver tangens.",
    },
    reasoningCheck: {
      promptDa: "I en retvinklet trekant kendes hypotenusen, og vi søger den hosliggende katete ved den givne spidse vinkel. Hvilken trigonometrisk funktion skal vælges?",
      options: [
        { id: "cosinus-correct", textDa: "Cosinus — den forbinder netop den hosliggende katete med hypotenusen, uanset hvilken konkret vinkel eller længde opgaven har", isCorrect: true },
        { id: "sinus-wrong", textDa: "Sinus, fordi den altid bruges, når hypotenusen er en af de kendte størrelser", isCorrect: false },
        { id: "tangens-wrong", textDa: "Tangens, fordi den forbinder to sider i trekanten", isCorrect: false },
      ],
      explanationDa:
        "Valget af funktion følger udelukkende af, HVILKE TO SIDER opgaven arbejder med — ikke af, om hypotenusen er kendt i sig selv. Sinus bruger modstående katete og hypotenuse; cosinus bruger hosliggende katete og hypotenuse; tangens bruger de to kateter uden hypotenusen. Når den søgte side er den hosliggende katete og den kendte er hypotenusen, er det netop det par, cosinus forbinder — derfor er cosinus det rigtige valg her, uanset den konkrete vinkel.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-12",
    familyId: "triangle-trig.compute-side-sin.v1",
    generatorVersion: "triangle-trig-compute-side-sin-v1",
    workedExample: {
      problemDa: "To retvinklede trekanter med vinkel A=30°. I den første er hypotenusen c=24 cm, og den modstående katete a søges. I den anden er den modstående katete 7 cm, og hypotenusen c søges.",
      bodyDa:
        "Første trekant: sin(A)=a/c, så sin(30°)=a/24. Sinus til 30° er 0,5, altså 0,5=a/24. Vi ganger begge sider med 24: a=0,5·24=12 cm. Her stod den ukendte i TÆLLEREN, så vi ganger med sinus.\n\n" +
        "Anden trekant: samme vinkel, men nu kender vi den modstående katete (7 cm), og hypotenusen c er ukendt. sin(30°)=7/c, altså 0,5=7/c. Denne gang står den ukendte i NÆVNEREN. Vi ganger begge sider med c (en positiv sidelængde): 0,5·c=7. Derefter dividerer vi begge sider med 0,5: c=7/0,5=14 cm.\n\n" +
        "Kontrol: 7/14=0,5, og det er netop sin(30°). Hypotenusen er desuden længere end kateten, hvilket altid skal være sandt. Havde vi i stedet fejlagtigt GANGET 7 med 0,5, ville vi få 3,5 — en hypotenuse, der er KORTERE end kateten, hvilket er umuligt.\n\n" +
        "Reglen: kender du hypotenusen, ganger du med sinus for at finde den modstående katete. Kender du den modstående katete, dividerer du med sinus for at finde hypotenusen.",
    },
    reasoningCheck: {
      promptDa: "En elev kender den modstående katete (8 m) og sinusværdien (0,8) for den kendte vinkel, og skal finde hypotenusen. Eleven ganger 8 med 0,8 og får 6,4 m. Hvorfor kan det ikke være rigtigt?",
      options: [
        {
          id: "hypotenuse-must-be-longer",
          textDa: "Hypotenusen skal altid være LÆNGERE end hver katete — 6,4 m er kortere end den kendte katete på 8 m, så svaret må være forkert; man skal dividere (8/0,8=10 m), ikke gange",
          isCorrect: true,
        },
        { id: "should-use-cosinus", textDa: "Fejlen er, at man skulle have brugt cosinus i stedet for sinus", isCorrect: false },
        { id: "6.4-is-correct", textDa: "6,4 m er faktisk korrekt — hypotenusen kan godt være kortere end en katete", isCorrect: false },
      ],
      explanationDa:
        "Når den ukendte står i NÆVNEREN af sinusformlen (sin(A)=modstående/hypotenuse, og det er hypotenusen, man søger), skal man DIVIDERE den kendte katete med sinusværdien, ikke gange: 8/0,8=10 m. At gange giver i stedet 6,4 m — kortere end den kendte katete, hvilket er en indbygget kontrol, der straks afslører fejlen: hypotenusen er altid den LÆNGSTE side i en retvinklet trekant, så den kan aldrig blive kortere end en af kateterne.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-13",
    familyId: "triangle-trig.compute-side-cos.v1",
    generatorVersion: "triangle-trig-compute-side-cos-v1",
    workedExample: {
      problemDa: "En rampe (hypotenuse) er 8 meter lang, og vinklen med vandret er 60°. Find den vandrette afstand (hosliggende katete). Find også hypotenusen, hvis vinklen stadig er 60°, men den hosliggende katete i stedet er 6 meter.",
      bodyDa:
        "cos(A)=hosliggende/hypotenuse, så cos(60°)=b/8. Cosinus til 60° er 0,5, altså 0,5=b/8. Vi ganger begge sider med 8: b=0,5·8=4 meter.\n\n" +
        "Vender vi opgaven om — vinklen er stadig 60°, men nu er den hosliggende katete 6 meter, og hypotenusen c er ukendt — står den ukendte i NÆVNEREN: cos(60°)=6/c, altså 0,5=6/c. Vi ganger begge sider med c: 0,5·c=6. Derefter dividerer vi med 0,5: c=6/0,5=12 meter.\n\n" +
        "Kontrol: 6/12=0,5, og det er netop cos(60°).\n\n" +
        "De to opgaver ser ens ud, men det betyder noget, hvilken størrelse man søger: når b skal isoleres, ganger man MED cosinus; når c skal isoleres, dividerer man MED cosinus.\n\n" +
        "Selvtjek: cosinusværdi 0,8, hypotenuse 15 cm → hosliggende=0,8·15=12 cm. Kender man i stedet kateten (12) og skal finde hypotenusen, dividerer man: 12/0,8=15 cm.",
    },
    reasoningCheck: {
      promptDa: "En elev skal finde hypotenusen, når den hosliggende katete er 6 meter og cos(60°)=0,5. Eleven ganger 6 med 0,5 og får 3 meter som hypotenusen. Hvad er fejlen?",
      options: [
        {
          id: "should-divide-when-hypotenuse-sought",
          textDa: "Når hypotenusen er den UKENDTE i cos(A)=hosliggende/hypotenuse, skal man dividere den kendte katete med cosinusværdien (6/0,5=12 m), ikke gange — gange giver i stedet 3 m, kortere end selve kateten, hvilket er umuligt for en hypotenuse",
          isCorrect: true,
        },
        { id: "3m-correct", textDa: "3 meter er korrekt, fordi cosinus altid gør siden kortere", isCorrect: false },
        { id: "should-use-sinus", textDa: "Fejlen er at bruge cosinus i det hele taget — man skulle have brugt sinus", isCorrect: false },
      ],
      explanationDa:
        "Formlen cos(A)=hosliggende/hypotenuse har den ukendte (hypotenusen) i NÆVNEREN, når det er hypotenusen, man søger. Man ganger derfor begge sider med hypotenusen og dividerer derefter med cosinusværdien: 6/0,5=12 m. At gange i stedet (6·0,5=3 m) giver et tal, der er KORTERE end den kendte katete — men hypotenusen skal altid være den LÆNGSTE side i en retvinklet trekant, så 3 m kan aldrig være rigtigt.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-14",
    familyId: "triangle-trig.compute-side-tan.v1",
    generatorVersion: "triangle-trig-compute-side-tan-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har vinkel A=45° og hosliggende katete b=9 cm. Find den modstående katete a. Find også den hosliggende katete, hvis tangens til en anden vinkel er 0,75, og den modstående katete er 6 cm.",
      bodyDa:
        "tan(A)=a/b, så tan(45°)=a/9. Tangens til 45° er 1, altså 1=a/9. Vi ganger begge sider med 9: a=9 cm.\n\n" +
        "Anden situation: tangensværdien er 0,75, og den MODSTÅENDE katete (6 cm) er kendt — den hosliggende b er ukendt. Ligningen er 0,75=6/b. Her står den ukendte i NÆVNEREN. Vi ganger begge sider med b: 0,75·b=6. Derefter dividerer vi med 0,75: b=6/0,75=8 cm.\n\n" +
        "Kontrol: 6/8=0,75, netop den tangensværdi, vi startede med.\n\n" +
        "En typisk fejl er at GANGE den kendte modstående katete med tangens, selv når det er den hosliggende, man søger: 6·0,75=4,5 — men 6/4,5 giver ikke 0,75 igen, så kontrollen afslører straks fejlen.\n\n" +
        "Reglen: modstående katete=hosliggende·tangens. Hosliggende katete=modstående/tangens.",
    },
    reasoningCheck: {
      promptDa: "Tangens til en vinkel er 0,75, og den modstående katete er 6 cm. En elev søger den hosliggende katete og GANGER 6 med 0,75, hvilket giver 4,5 cm. Hvad afslører kontrollen 6/4,5?",
      options: [
        {
          id: "check-reveals-wrong-ratio",
          textDa: "6/4,5=1,33, ikke 0,75 — det viser, at 4,5 cm er forkert. Man skulle i stedet have DIVIDERET den modstående katete med tangens (6/0,75=8 cm), fordi den ukendte hosliggende katete står i nævneren af tan(A)=modstående/hosliggende",
          isCorrect: true,
        },
        { id: "4.5-is-correct", textDa: "Kontrollen bekræfter, at 4,5 cm er korrekt", isCorrect: false },
        { id: "should-use-sinus-instead", textDa: "Kontrollen viser, at man skulle have brugt sinus i stedet for tangens", isCorrect: false },
      ],
      explanationDa:
        "Formlen tan(vinkel)=modstående/hosliggende har den UKENDTE hosliggende katete i nævneren, når det er den, man søger, og den kendte modstående katete i tælleren. For at isolere den ukendte skal man derfor dividere den kendte modstående katete med tangensværdien: 6/0,75=8 cm — ikke gange. At gange giver 4,5 cm, og en kontrol (6/4,5≈1,33) viser straks, at det ikke reproducerer den oprindelige tangensværdi 0,75, mens 6/8=0,75 gør.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-15",
    familyId: "triangle-trig.inverse-sin.v1",
    generatorVersion: "triangle-trig-inverse-sin-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har en modstående katete på 8 cm og en hypotenuse på 10 cm. Find den spidse vinkel A.",
      bodyDa:
        "Sinus forbinder netop den modstående katete og hypotenusen: sin(A)=8/10=0,8.\n\n" +
        "For at finde vinklen, når vi kender dens sinus, bruger vi den OMVENDTE funktion, invers sinus (også kaldet arcsin): A=sin⁻¹(0,8). Notationen sin⁻¹ betyder den omvendte funktion — IKKE 1/sin(0,8), som ville give et helt andet (og meningsløst) tal, 1,25.\n\n" +
        "Et digitalt værktøj indstillet til grader giver sin⁻¹(0,8)≈53,13°, som vi afrunder til 53,1°. Den anden spidse vinkel er da cirka 90°−53,1°=36,9°, fordi de to spidse vinkler tilsammen skal give 90°.\n\n" +
        "Selvtjek: modstående katete 6, hypotenuse 12, forhold=0,5. sin⁻¹(0,5)=30° (en eksakt værdi — det er en af de tre vinkler, hvor sinus/cosinus/tangens giver et pænt tal).\n\n" +
        "Et andet selvtjek: modstående katete 3, hypotenuse 5, forhold=0,6. sin⁻¹(0,6)≈36,87°. Kontrol: sin(36,87°)≈0,6 igen.",
    },
    reasoningCheck: {
      promptDa: "En elev skal finde en vinkel, hvor sinus til vinklen er 0,8, og regner 1÷0,8=1,25 i stedet for at bruge invers sinus. Hvad går der galt?",
      options: [
        {
          id: "inverse-is-not-reciprocal",
          textDa: "Notationen sin⁻¹ betyder den OMVENDTE FUNKTION (find vinklen, der giver sinus 0,8), ikke 1 divideret med sinusværdien. 1÷0,8=1,25 er et helt andet tal end den søgte vinkel (≈53,13°) og giver desuden ikke mening som en vinkel i grader her",
          isCorrect: true,
        },
        { id: "1.25-is-correct-angle", textDa: "1,25 er faktisk den søgte vinkel, bare i en anden enhed", isCorrect: false },
        { id: "should-use-cosinus-instead", textDa: "Fejlen er at bruge sinus i det hele taget — man skulle have brugt cosinus", isCorrect: false },
      ],
      explanationDa:
        "Sin⁻¹ (invers sinus, arcsin) er den funktion, der tager et forholdstal som input og giver den VINKEL tilbage, hvis sinus er netop dette forholdstal — det er noget helt andet end at dividere 1 med forholdstallet. Her er sin⁻¹(0,8)≈53,13°, mens 1÷0,8=1,25 blot er den reciprokke værdi af 0,8 og har ingen forbindelse til den søgte vinkel. Man kan kontrollere invers sinus ved at indsætte resultatet i almindelig sinus igen: sin(53,13°)≈0,8, hvilket bekræfter, at vi har fundet den rigtige vinkel.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-16",
    familyId: "triangle-trig.inverse-cos.v1",
    generatorVersion: "triangle-trig-inverse-cos-v1",
    workedExample: {
      problemDa: "En retvinklet trekant har hypotenuse 13 cm og den hosliggende katete ved vinkel A på 12 cm. Find vinkel A.",
      bodyDa:
        "Cosinus forbinder den hosliggende katete med hypotenusen: cos(A)=12/13≈0,92308.\n\n" +
        "For at vende beregningen om bruger vi den omvendte funktion, invers cosinus (arccos): A=cos⁻¹(12/13). Notationen cos⁻¹ betyder den omvendte funktion, ikke den reciprokke værdi.\n\n" +
        "Et digitalt værktøj (indstillet til grader) giver cos⁻¹(12/13)≈22,62°, altså A≈22,6°. Det stemmer med figuren: den hosliggende katete er næsten lige så lang som hypotenusen, hvilket netop svarer til en LILLE vinkel. Den anden spidse vinkel er da cirka 90°−22,6°=67,4°.\n\n" +
        "Havde man fejlagtigt brugt invers SINUS på samme forholdstal, ville man have fået den ANDEN spidse vinkel i trekanten (≈67,4°) — ikke den vinkel A, man søgte.\n\n" +
        "Selvtjek: hypotenuse 18 cm, hosliggende katete 9 cm, cos(A)=9/18=0,5. cos⁻¹(0,5)=60° (en eksakt værdi).",
    },
    reasoningCheck: {
      promptDa: "En elev kender den hosliggende katete og hypotenusen og skal finde vinkel A. Ved en fejl bruger eleven invers SINUS i stedet for invers COSINUS på det samme forholdstal (hosliggende/hypotenuse). Hvad får eleven i stedet for A?",
      options: [
        {
          id: "gets-the-other-acute-angle",
          textDa: "Eleven får trekantens ANDEN spidse vinkel, ikke A — fordi det forholdstal, eleven brugte (hosliggende/hypotenuse), ikke er sinus til A, men derimod sinus til den anden spidse vinkel (som har hosliggende/hypotenuse som SIN modstående/hypotenuse-forhold)",
          isCorrect: true,
        },
        { id: "gets-same-answer", textDa: "Eleven får samme vinkel A, fordi sinus og cosinus altid giver samme resultat med invers funktion", isCorrect: false },
        { id: "gets-error-no-solution", textDa: "Beregningen giver en fejl, fordi invers sinus ikke kan bruges på dette forholdstal", isCorrect: false },
      ],
      explanationDa:
        "I en retvinklet trekant er den hosliggende katete for vinkel A netop den MODSTÅENDE katete for den anden spidse vinkel (de to ikke-rette vinkler deler de samme to kateter, men med ombyttede roller). Forholdet hosliggende/hypotenuse er derfor cos(A), men det er samtidig sin(den anden vinkel) — invers sinus på dette tal giver derfor korrekt den ANDEN vinkel, ikke A. Det er ikke en fejlberegning i sig selv, men svar på et andet spørgsmål end det, der blev stillet.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-17",
    familyId: "triangle-trig.inverse-tan.v1",
    generatorVersion: "triangle-trig-inverse-tan-v1",
    workedExample: {
      problemDa: "En vej stiger 5 meter over en vandret afstand på 20 meter. Find hældningsvinklen v mellem vejen og den vandrette linje.",
      bodyDa:
        "Den lodrette katete (5 m) er modstående i forhold til v, og den vandrette katete (20 m) er hosliggende. Vi kender ikke hypotenusen og behøver den ikke — tangens forbinder netop de to kateter.\n\n" +
        "tan(v)=5/20=0,25. For at finde v selv bruger vi den omvendte funktion, invers tangens (arctan): v=tan⁻¹(0,25). Notationen tan⁻¹ betyder den omvendte funktion, ikke 1/tan(0,25).\n\n" +
        "Et digitalt værktøj (indstillet til grader) giver tan⁻¹(0,25)≈14,04°, så v≈14,0°. En stigning på 25% betyder altså IKKE en vinkel på 25° — de 25% er forholdet mellem stigning og vandret afstand, mens selve vinklen findes ved invers tangens og her bliver cirka 14°.\n\n" +
        "Selvtjek: modstående og hosliggende katete begge 8 → tan(v)=1, tan⁻¹(1)=45° (stemmer med, at lige lange kateter giver 45°).\n\n" +
        "Tangens kan være større end 1: tan⁻¹(2)≈63,4° er stadig en gyldig spids vinkel.",
    },
    reasoningCheck: {
      promptDa: "En vej har en 'stigning på 25%' (forholdet mellem lodret stigning og vandret afstand er 0,25). Betyder det, at hældningsvinklen er 25°?",
      options: [
        {
          id: "no-must-use-inverse-tangens",
          textDa: "Nej — 25% er selve FORHOLDSTALLET (tangens til vinklen), ikke vinklen selv. Vinklen findes ved invers tangens: tan⁻¹(0,25)≈14,0°, et helt andet tal end 25",
          isCorrect: true,
        },
        { id: "yes-25-percent-is-25-degrees", textDa: "Ja, en stigning på 25% betyder altid en hældningsvinkel på 25°", isCorrect: false },
        { id: "need-hypotenuse-first", textDa: "Nej, man kan ikke finde vinklen, før man kender hypotenusens længde", isCorrect: false },
      ],
      explanationDa:
        "Et forholdstal som '25% stigning' ER tangensværdien til hældningsvinklen (modstående/hosliggende=0,25), men forholdstal og vinkler er forskellige størrelser — man kan ikke bare læse vinklen direkte af procenttallet. Vinklen findes ved at tage den OMVENDTE tangensfunktion af forholdstallet: v=tan⁻¹(0,25)≈14,0°. Hypotenusens længde indgår hverken i tangens eller i invers tangens, så den er ikke nødvendig for denne beregning.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-18",
    familyId: "triangle-trig.table-value.v1",
    generatorVersion: "triangle-trig-table-value-v1",
    workedExample: {
      problemDa: "En tabel viser: ved 30° er sin=0,5, cos≈0,866, tan≈0,577. Ved 45° er sin=cos≈0,707, tan=1. En retvinklet trekant har vinkel A=30° og hypotenuse c=16 cm. Find den modstående katete a UDEN et digitalt værktøj, ved brug af tabellen.",
      bodyDa:
        "Vi vælger først den relevante formel, FØR vi kigger i tabellen: sin(A)=a/c, altså sin(30°)=a/16.\n\n" +
        "Vi finder rækken for 30° i tabellen og følger den til sinus-kolonnen: der står 0,5. Vi indsætter værdien: 0,5=a/16. Vi ganger begge sider med 16: a=0,5·16=8 cm.\n\n" +
        "Det er VIGTIGT at bruge den kolonne, der passer til formlen. Havde vi i stedet læst cosinus til 30° (≈0,866) og ganget med 16, ville vi få cirka 13,86 cm — det er trekantens ANDEN katete (den hosliggende), ikke den modstående katete, vi søgte.\n\n" +
        "Bemærk forskellen mellem 30°/45°-værdierne: sin(30°)=0,5 og tan(45°)=1 er EKSAKTE tal (ingen afrunding), mens cos(30°)≈0,866 og sin(45°)≈0,707 er afrundede tilnærmelser til irrationelle tal — de to typer skal behandles forskelligt ('=' for de eksakte, '≈' for de afrundede).\n\n" +
        "Selvtjek: vinkel 45°, modstående katete 7 m, søger hosliggende b. tan(45°)=1=7/b, så b=7 m.",
    },
    reasoningCheck: {
      promptDa: "En elev skal finde den modstående katete ved vinkel A=30° i en trekant med hypotenuse 16 cm, men læser cosinus-kolonnen (≈0,866) i stedet for sinus-kolonnen (0,5) i tabellen. Hvad bliver der forkert?",
      options: [
        {
          id: "wrong-column-wrong-side",
          textDa: "Eleven finder i stedet den HOSLIGGENDE katete (≈13,86 cm), ikke den modstående (8 cm) — fordi cosinus og sinus forbinder forskellige sider med hypotenusen, og den valgte formel (her sinus) afgør, hvilken kolonne i tabellen man skal bruge",
          isCorrect: true,
        },
        { id: "no-error-same-answer", textDa: "Der er ingen forskel — begge kolonner giver samme katete", isCorrect: false },
        { id: "table-is-wrong", textDa: "Fejlen ligger i tabellen selv, som har forkerte værdier for 30°", isCorrect: false },
      ],
      explanationDa:
        "Tabellen giver tre forskellige tal for samme vinkel, fordi sinus, cosinus og tangens forbinder forskellige par af sider. Formlen, man har valgt FØR man kigger i tabellen (her sin(A)=modstående/hypotenuse), afgør, hvilken kolonne der er relevant. At læse cosinus-kolonnen i stedet giver et tal, der hører til cos(A)=hosliggende/hypotenuse — altså den HOSLIGGENDE katetes længde (≈13,86 cm), en helt anden side end den modstående katete (8 cm), opgaven søgte.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-19",
    familyId: "triangle-trig.solve-triangle.v1",
    generatorVersion: "triangle-trig-solve-triangle-v1",
    workedExample: {
      problemDa: "En retvinklet trekant ABC har vinkel C=90°, vinkel A=30° og hypotenuse c=12 cm. Find vinkel B samt de to ukendte kateter a og b (at 'løse trekanten' betyder at finde alle ukendte sider og vinkler).",
      bodyDa:
        "Vinkel B følger af vinkelsummen: alle tre vinkler giver 180°, så B=180°−90°−30°=60°.\n\n" +
        "Siden a (modstående A) findes med sinus, da vi kender hypotenusen: sin(30°)=a/12. Sinus til 30° er 0,5, så a=0,5·12=6 cm.\n\n" +
        "Siden b findes nu med Pythagoras, da vi kender a og c: a²+b²=c², altså 6²+b²=12². Det giver 36+b²=144, så b²=108, og b=√108≈10,39 cm.\n\n" +
        "Vi kan kontrollere med cosinus: cos(30°)≈0,866025, og 12·0,866025≈10,39 cm — samme resultat (bortset fra afrunding), hvilket bekræfter beregningen.\n\n" +
        "Den tredje vinkel kan også findes ANDERLEDES: kender man i stedet to kateter (fx 3 og 4 cm), finder man hypotenusen (5 cm) med Pythagoras og en vinkel med invers tangens (tan⁻¹(3/4)≈36,9°) — der er ikke altid én fast rækkefølge, kun et krav om, at man på hvert trin har tilstrækkelige oplysninger.",
    },
    reasoningCheck: {
      promptDa: "I en retvinklet trekant med C=90°, A=30° og hypotenuse c=12 cm finder en elev side a=6 cm (via sinus) og bruger derefter Pythagoras til at finde b. Hvorfor kan man IKKE finde b med Pythagoras, FØR man har fundet a?",
      options: [
        {
          id: "pythagoras-needs-two-known-sides",
          textDa: "Pythagoras' sætning (a²+b²=c²) kræver, at man kender MINDST TO af de tre sider for at finde den tredje — her kender vi kun c til at begynde med, så a skal findes først (via sinus), før Pythagoras kan bruges til at finde b",
          isCorrect: true,
        },
        { id: "can-find-b-directly", textDa: "Man kan faktisk finde b direkte med Pythagoras alene, uden at kende a først", isCorrect: false },
        { id: "order-never-matters", textDa: "Rækkefølgen er ligegyldig — man kan altid finde sidste side eller vinkel i en hvilken som helst rækkefølge", isCorrect: false },
      ],
      explanationDa:
        "Pythagoras' sætning forbinder tre størrelser (a, b og c) og kan kun isolere ÉN ukendt, når de to andre allerede er kendt. I denne trekant var kun hypotenusen c kendt til at begynde med — derfor måtte man først bruge sinus (som kun kræver én kendt vinkel og én kendt side) til at finde a, og først DEREFTER kunne Pythagoras bruges med de nu kendte a og c til at finde b. At 'løse en trekant' kræver ofte netop denne slags trinvise rækkefølge, hvor hvert trins resultat bliver et kendt tal i det næste.",
    },
  },
  {
    catalogueCode: "HF-MAT-C-17-20",
    familyId: "triangle-trig.practical-application.v1",
    generatorVersion: "triangle-trig-practical-application-v1",
    workedExample: {
      problemDa: "En person står 25 meter fra foden af et tårn og måler vinklen fra øjenhøjde op til tårnets top til 40°. Øjenhøjden er 1,6 meter. Beregn tårnets samlede højde.",
      bodyDa:
        "Den vandrette afstand (25 m) er hosliggende i forhold til den målte vinkel, og den lodrette strækning h fra øjenhøjde op til toppen er modstående. Vi vælger derfor tangens: tan(40°)=h/25.\n\n" +
        "Vi ganger begge sider med 25: h=25·tan(40°). Et digitalt værktøj (indstillet til grader) giver tan(40°)≈0,8391, så h≈25·0,8391≈20,98 meter.\n\n" +
        "Det er dog IKKE hele tårnets højde — kun stykket fra øjenhøjde op til toppen. Vi skal lægge øjenhøjden (1,6 m) til: 20,98+1,6≈22,58 meter, altså cirka 22,6 meter.\n\n" +
        "En rampe, der stiger 0,9 meter over en vandret afstand på 6 meter, giver et andet eksempel: tan(vinkel)=0,9/6=0,15, og invers tangens giver vinklen≈8,53°. Det er en beregning af hældningsvinklen — ikke en vurdering af, om rampen i øvrigt opfylder praktiske krav.\n\n" +
        "Havde personen i stedet målt vinklen fra en linje i jordhøjde (ikke øjenhøjde), skulle man IKKE lægge 1,6 meter til bagefter — det afhænger af, hvor vinklen faktisk er målt.",
    },
    reasoningCheck: {
      promptDa: "En person måler en vinkel på 40° op til et tårns top fra en afstand på 25 meter, i øjenhøjde 1,6 meter. Beregningen 25·tan(40°)≈20,98 meter — er det tårnets samlede højde?",
      options: [
        {
          id: "no-must-add-eye-height",
          textDa: "Nej — 20,98 meter er kun strækningen fra ØJENHØJDE op til toppen. Den samlede højde fås ved at lægge øjenhøjden til: 20,98+1,6≈22,58 meter",
          isCorrect: true,
        },
        { id: "yes-full-height", textDa: "Ja, 20,98 meter er tårnets fulde højde fra jorden", isCorrect: false },
        { id: "no-should-subtract", textDa: "Nej, man skal i stedet TRÆKKE øjenhøjden fra 20,98 meter", isCorrect: false },
      ],
      explanationDa:
        "Den retvinklede trekant, som tangens-beregningen er baseret på, går fra PERSONENS ØJNE (ikke fra jorden) op til tårnets top — derfor giver 25·tan(40°) kun den lodrette strækning FRA øjenhøjde OG OPEFTER. Da øjnene selv sidder 1,6 meter over jorden, skal denne højde lægges til for at få tårnets fulde højde målt fra jorden: 20,98+1,6≈22,58 meter. At glemme dette trin er en typisk fejl, når en trigonometrisk beregning oversættes tilbage til den virkelige, fysiske situation.",
    },
  },
];

runFreshLessonSeedBatch(FRESH_SEEDS);
