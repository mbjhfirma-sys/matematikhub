/**
 * `FORMELSAMLING_HF_C` is real content from the official HF Matematik C
 * formula collection, transcribed from the Ministry's own PDF (own
 * notation, not a copy of the booklet's layout/wording — the booklet itself
 * states "Prøvesættet er underlagt ophavsret"):
 * https://www.uvm.dk/media/jyaiijac/250410-matematisk-formelsamling-hf-c-niveau-september-2024-2024-laereplan.pdf
 * Cross-checked against the official curriculum's kernestof (Bilag 16A,
 * Matematik C – toårig hf, august 2024,
 * https://www.uvm.dk/media/0e1jxnvs/240613-matematik-c-toaarig-hf-august-2024.pdf)
 * — e.g. "Vilkårlig trekant, areal" is deliberately the plain T = ½·h·g
 * form, not ½·a·b·sin(C): the trigonometric area formula and the law of
 * sines/cosines are not in HF C's kernestof (only sin/cos/tan on *right*
 * triangles are), unlike STX's C-niveau collection below, which does
 * include them — the two "C" levels are not equivalent. Representative, not
 * exhaustive: the official booklet runs to ~100 numbered formulas across
 * diagrams and worked examples; this keeps the load-bearing, text-expressible
 * ones per section (a few entries that are purely a labelled diagram in the
 * source — e.g. a triangle's median/angle-bisector/perpendicular-bisector,
 * which HF C treats as a dynamic-geometry construction, not an algebraic
 * formula — aren't force-fit into a formula string here).
 *
 * `FORMELSAMLING_STX_C/B/A` below are a *different* curriculum's formula
 * collections (STX, not HF) — real, sourced content, but **not currently
 * served anywhere in this product**, which only offers the HF track (see
 * `src/lib/lessons/overview.ts` / the track picker — there is no STX
 * programme to select). Kept rather than deleted since it's real,
 * independently-sourced work that a future STX track could reuse; a page
 * that showed it to an HF student under a "C-niveau" tab while claiming
 * "samme indhold som den formelsamling, du må bruge til eksamen" was a
 * real, confirmed inaccuracy — STX C includes material (e.g.
 * differentialregning in "B", integralregning in "A", and even the law of
 * sines/cosines already in its "C") that isn't part of HF C's kernestof at
 * all — so `src/app/(app)/formelsamling/page.tsx` no longer wires this in
 * for any real user.
 *
 * Sources (STX):
 * - C: https://uvm.dk/media/l0xonrql/251203-matematisk-formelsamling-stx-c-niveau-september-2025-2024-laereplan.pdf
 * - B: https://uvm.dk/media/vqfp2ri3/250409-matematisk-formelsamling-stx-b-niveau-marts-2025-2024-laereplan.pdf
 * - A: https://uvm.dk/media/jcpfecb2/251201-matematisk-formelsamling-stx-a-niveau-oktober-2025-2024-laereplan-v2.pdf
 */

export type FormulaEntry = { label: string; formula: string; note?: string };
export type FormulaSection = { id: string; title: string; entries: FormulaEntry[] };

export const FORMELSAMLING_HF_C: FormulaSection[] = [
  {
    id: "procent-rente",
    title: "Procent- og rentesregning",
    entries: [
      { label: "Vækstrate r ud fra renten p%", formula: "r = p / 100" },
      { label: "Fremskrivningsfaktor F ud fra vækstraten r", formula: "F = 1 + r" },
      { label: "Slutværdi S når begyndelsesværdi B ændres med vækstraten r", formula: "S = B · (1 + r)" },
      { label: "Kapitalfremskrivning over n terminer", formula: "K = K₀ · (1 + r)ⁿ" },
      { label: "Vækstraten R for n terminer ud fra vækstraten r for én termin", formula: "R = (1 + r)ⁿ − 1" },
    ],
  },
  {
    id: "geometri",
    title: "Geometri",
    entries: [
      {
        label: "Cosinus, sinus, tangens til vinkel A (retvinklet trekant)",
        formula: "cos(A) = b/c,  sin(A) = a/c,  tan(A) = a/b",
        note: "a = modstående katete, b = hosliggende katete, c = hypotenusen",
      },
      { label: "Pythagoras' sætning", formula: "a² + b² = c²", note: "a, b = kateter; c = hypotenusen" },
      { label: "Ensvinklede trekanter, skalafaktor k", formula: "k = a₁/a = b₁/b = c₁/c" },
      { label: "Ensvinklede trekanter, sidelængder", formula: "a₁ = k·a,  b₁ = k·b,  c₁ = k·c" },
      {
        label: "Areal T af en vilkårlig trekant",
        formula: "T = ½ · h · g",
        note: "h = højde, g = grundlinje — ikke den trigonometriske form ½·a·b·sin(C), som ikke er en del af C-niveauets kernestof",
      },
      { label: "Vinkelsum i trekant ABC", formula: "A + B + C = 180°" },
      { label: "Omkreds O af trekant ABC", formula: "O = a + b + c" },
    ],
  },
  {
    id: "funktioner",
    title: "Funktioner",
    entries: [
      { label: "Forskrift for lineær funktion", formula: "f(x) = a·x + b" },
      { label: "Hældningskoefficient a ud fra to punkter på grafen", formula: "a = (y₂ − y₁) / (x₂ − x₁)" },
      { label: "Begyndelsesværdi b ud fra ét punkt på grafen", formula: "b = y₁ − a·x₁" },
      { label: "Lineær vækst: tilvækst a når x vokser med 1", formula: "a = Δy / Δx" },
      { label: "Forskrift for eksponentiel funktion", formula: "f(x) = b · aˣ", note: "a > 0, a ≠ 1" },
      { label: "Fremskrivningsfaktor a ud fra vækstraten r", formula: "a = 1 + r" },
      { label: "a ud fra to punkter på grafen", formula: "a = (y₂/y₁)^(1/(x₂−x₁))" },
      { label: "b ud fra ét punkt på grafen", formula: "b = y₁ / a^x₁" },
      {
        label: "Fordoblings-/halveringskonstant T",
        formula: "T = log(2)/log(a)  (voksende),   T = log(0,5)/log(a)  (aftagende)",
      },
    ],
  },
  {
    id: "regression",
    title: "Regression",
    entries: [
      { label: "Lineær regressionsmodel", formula: "f(x) = a·x + b", note: "den model der bedst passer til observerede datapunkter" },
      { label: "Eksponentiel regressionsmodel", formula: "f(x) = b · aˣ" },
      { label: "Modelværdi hørende til x₀", formula: "y_model = f(x₀)" },
      { label: "Absolut afvigelse", formula: "Δy = y_obs − y_model" },
      { label: "Relativ afvigelse", formula: "r = y_obs / y_model − 1" },
    ],
  },
  {
    id: "statistik",
    title: "Statistik",
    entries: [
      { label: "Variationsbredde", formula: "VB = max − min" },
      { label: "Median m (ulige antal observationer)", formula: "m = den midterste observation" },
      { label: "Median m (lige antal observationer)", formula: "m = gennemsnit af de to midterste observationer" },
      { label: "Nedre kvartil Q₁ / øvre kvartil Q₃", formula: "Q₁ = median for observationer før m;  Q₃ = median for observationer efter m" },
      { label: "Kvartilbredde", formula: "KB = Q₃ − Q₁" },
      { label: "Outlier", formula: "< Q₁ − 1,5·KB   eller   > Q₃ + 1,5·KB" },
      { label: "Middelværdi", formula: "x̄ = (x₁ + x₂ + … + xₙ) / n" },
    ],
  },
  {
    id: "kombinatorik",
    title: "Kombinatorik",
    entries: [
      { label: "Additionsprincip", formula: "m + n", note: "antal måder at vælge ét element fra M (m stk.) eller ét fra N (n stk.)" },
      { label: "Multiplikationsprincip", formula: "m · n", note: "antal måder at vælge ét element fra M og ét fra N" },
      { label: "Fakultet", formula: "n! = 1 · 2 · 3 · … · n" },
      { label: "Kombinationer (rækkefølgen er ligegyldig)", formula: "K(n, r) = n! / (r! · (n−r)!)" },
    ],
  },
  {
    id: "sandsynlighed",
    title: "Sandsynlighedsregning",
    entries: [
      { label: "Summen af alle sandsynligheder i et udfaldsrum", formula: "p₁ + p₂ + … + pₙ = 1" },
      { label: "Sandsynlighed for enten udfald u eller udfald v", formula: "P = p + q" },
      { label: "Sandsynlighed for både udfald u og udfald v (uafhængige forsøg)", formula: "P = p · q" },
      { label: "Symmetrisk sandsynlighedsfelt", formula: "p₁ = p₂ = … = pₙ = 1/n" },
      { label: "Sandsynlighed for en hændelse med k gunstige udfald", formula: "p = k/n" },
    ],
  },
  {
    id: "tal-algebra",
    title: "Tal og algebra",
    entries: [
      { label: "Ligningsregel: læg/træk det samme til/fra på begge sider", formula: "x + b = a  ⟺  x = a − b" },
      { label: "Ligningsregel: gang/divider med det samme på begge sider", formula: "x/b = a  ⟺  x = a·b   (b ≠ 0)" },
      { label: "Parentesregel (distributiv)", formula: "a·(b + c) = a·b + a·c" },
      { label: "Parentesregel (fortegn foran parentes)", formula: "−(a + b) = −a − b" },
      { label: "Brøker, samme nævner", formula: "a/c ± b/c = (a ± b)/c" },
      { label: "Brøker, forskellig nævner", formula: "a/b ± c/d = (a·d ± b·c) / (b·d)" },
      { label: "Division af brøker", formula: "(a/b) / (c/d) = (a·d) / (b·c)" },
      { label: "Potensregel: produkt / kvotient", formula: "aʳ · aˢ = aʳ⁺ˢ,   aʳ / aˢ = aʳ⁻ˢ" },
      { label: "Potensregel: potens af potens", formula: "(aʳ)ˢ = aʳˢ" },
      { label: "Potensregel: nulte og negativ potens", formula: "a⁰ = 1,   a⁻ⁿ = 1/aⁿ   (a ≠ 0)" },
    ],
  },
  {
    id: "areal-rumfang",
    title: "Areal, omkreds, rumfang og overflade",
    entries: [
      { label: "Parallelogram, areal", formula: "A = h · g" },
      { label: "Trapez, areal", formula: "A = ½ · h · (a + b)" },
      { label: "Cirkel, areal / omkreds", formula: "A = π·r²,   O = 2π·r" },
      { label: "Kugle, overflade / rumfang", formula: "O = 4π·r²,   V = (4/3)·π·r³" },
      { label: "Cylinder, krum overflade / rumfang", formula: "O = 2π·r·h,   V = π·r²·h" },
      { label: "Kegle, krum overflade / rumfang", formula: "O = π·r·s,   V = (1/3)·π·r²·h", note: "s = sidelinje" },
    ],
  },
];

export const FORMELSAMLING_STX_C: FormulaSection[] = [
  {
    id: "procent-rente",
    title: "Procent- og rentesregning",
    entries: [
      { label: "Vækstrate / fremskrivningsfaktor", formula: "F = 1 + r,  r = p/100" },
      { label: "Fremskrivning", formula: "S = B · F" },
      { label: "Kapitalfremskrivning", formula: "K = K₀ · (1 + r)ⁿ" },
      { label: "Annuitetsopsparing", formula: "A = b · ((1 + r)ⁿ − 1) / r" },
      { label: "Annuitetslån", formula: "y = G · r / (1 − (1 + r)⁻ⁿ)" },
    ],
  },
  {
    id: "geometri",
    title: "Geometri",
    entries: [
      { label: "Ensvinklede trekanter", formula: "k = a₁/a = b₁/b = c₁/c" },
      { label: "Pythagoras", formula: "a² + b² = c²" },
      { label: "Retvinklet trekant", formula: "cos(A) = b/c,  sin(A) = a/c,  tan(A) = a/b" },
      { label: "Vilkårlig trekant, areal", formula: "T = ½ · h · g  =  ½ · a · b · sin(C)" },
      { label: "Cosinusrelation", formula: "c² = a² + b² − 2ab · cos(C)" },
      { label: "Sinusrelation", formula: "a/sin(A) = b/sin(B) = c/sin(C)" },
    ],
  },
  {
    id: "funktioner",
    title: "Funktioner",
    entries: [
      { label: "Lineær funktion", formula: "f(x) = a·x + b,  a = (y₂ − y₁)/(x₂ − x₁)" },
      { label: "Eksponentiel funktion", formula: "f(x) = b · aˣ,  a = 1 + r" },
      { label: "Fordoblings-/halveringskonstant", formula: "T₂ = log(2)/log(a),  T½ = log(0,5)/log(a)" },
      { label: "Potensfunktion", formula: "f(x) = b · xᵃ" },
      { label: "Andengradspolynomium", formula: "f(x) = a·x² + b·x + c,  d = b² − 4ac,  x = (−b ± √d)/(2a)" },
      { label: "Toppunkt", formula: "T = (−b/2a, −d/4a)" },
      { label: "10-talslogaritmen", formula: "log(a·b) = log(a) + log(b),  log(aˣ) = x·log(a)" },
    ],
  },
  {
    id: "deskriptiv-statistik",
    title: "Deskriptiv statistik",
    entries: [
      { label: "Middelværdi", formula: "x̄ = (x₁ + … + xₙ) / n" },
      { label: "Spredning", formula: "σ = √( ((x₁−x̄)² + … + (xₙ−x̄)²) / n )" },
      { label: "Kvartilbredde", formula: "KB = Q₃ − Q₁" },
      { label: "Variationsbredde", formula: "VB = max − min" },
    ],
  },
  {
    id: "kombinatorik",
    title: "Kombinatorik",
    entries: [
      { label: "Multiplikationsprincip", formula: "m · n" },
      { label: "Fakultet", formula: "n! = n · (n−1) · … · 1,  0! = 1" },
      { label: "Kombinationer", formula: "K(n,r) = n! / (r! · (n−r)!)" },
    ],
  },
  {
    id: "sandsynlighedsregning",
    title: "Sandsynlighedsregning",
    entries: [
      { label: "Sum af sandsynligheder", formula: "Σ pᵢ = 1" },
      { label: "Disjunkte hændelser", formula: "P(A eller B) = P(A) + P(B)" },
      { label: "Uafhængige hændelser", formula: "P(A og B) = P(A) · P(B)" },
      { label: "Symmetrisk sandsynlighedsfelt", formula: "P(A) = k/n  (antal gunstige / antal mulige)" },
    ],
  },
  {
    id: "tal-algebra",
    title: "Tal og algebra",
    entries: [
      { label: "Andengradsligning", formula: "a·x² + b·x + c = 0,  x = (−b ± √d)/(2a)" },
      { label: "Kvadratsætninger", formula: "(a+b)² = a² + 2ab + b²,  (a−b)(a+b) = a² − b²" },
      { label: "Potensregneregler", formula: "aʳ · aˢ = aʳ⁺ˢ,  (aʳ)ˢ = aʳˢ,  a⁰ = 1,  a⁻¹ = 1/a" },
    ],
  },
  {
    id: "areal-rumfang",
    title: "Areal, omkreds, rumfang og overflade",
    entries: [
      { label: "Cirkel", formula: "A = π·r²,  O = 2π·r" },
      { label: "Kugle", formula: "O = 4π·r²,  V = (4/3)π·r³" },
      { label: "Cylinder", formula: "V = π·r²·h" },
      { label: "Kegle", formula: "V = (1/3)π·r²·h" },
    ],
  },
];

export const FORMELSAMLING_STX_B: FormulaSection[] = [
  ...FORMELSAMLING_STX_C.map((s) => ({ ...s })),
  {
    id: "kombinatorik-b",
    title: "Kombinatorik (udvidet)",
    entries: [{ label: "Pascals trekant", formula: "K(n,r) aflæst rækkevis" }],
  },
  {
    id: "sandsynlighed-b",
    title: "Sandsynlighedsregning (udvidet)",
    entries: [
      { label: "Stokastisk variabel, middelværdi", formula: "μ = Σ xᵢ · pᵢ" },
      { label: "Stokastisk variabel, spredning", formula: "σ = √Var(X),  Var(X) = Σ(xᵢ−μ)²·pᵢ" },
      { label: "Binomialfordeling", formula: "P(X=r) = K(n,r) · pʳ · (1−p)ⁿ⁻ʳ" },
      { label: "Binomialfordeling, middelværdi/spredning", formula: "μ = n·p,  σ = √(n·p·(1−p))" },
    ],
  },
  {
    id: "binomialtest",
    title: "Binomialtest",
    entries: [
      { label: "Nulhypotese / alternativ hypotese", formula: "H₀: p = p₀" },
      { label: "Acceptområde / kritisk område", formula: "ved givet signifikansniveau (fx 5%)" },
    ],
  },
  {
    id: "analytisk-plangeometri",
    title: "Analytisk plangeometri",
    entries: [
      { label: "Linje gennem to punkter", formula: "a = (y₂ − y₁)/(x₂ − x₁),  y = a·x + b" },
      { label: "Ortogonale linjer", formula: "a · c = −1" },
      { label: "Afstand, punkt til linje", formula: "dist(P, l) = |a·x₁ + b − y₁| / √(1 + a²)" },
      { label: "Cirklens ligning", formula: "(x − a)² + (y − b)² = r²" },
    ],
  },
  {
    id: "differentialregning",
    title: "Differentialregning",
    entries: [
      { label: "Tangentligning", formula: "y = f′(x₀)·(x − x₀) + f(x₀)" },
      { label: "Sumregel / produktregel", formula: "(f+g)′ = f′+g′,  (f·g)′ = f′g + fg′" },
      { label: "Kædereglen", formula: "(f∘g)′(x) = f′(g(x)) · g′(x)" },
      { label: "Afledede funktioner", formula: "xⁿ → n·xⁿ⁻¹,  eˣ → eˣ,  ln(x) → 1/x" },
    ],
  },
];

export const FORMELSAMLING_STX_A: FormulaSection[] = [
  ...FORMELSAMLING_STX_B.map((s) => ({ ...s })),
  {
    id: "normalfordelingen",
    title: "Normalfordelingen",
    entries: [
      { label: "Normalfordelt variabel", formula: "X ~ N(μ, σ)" },
      { label: "68/95/99.7%-reglen", formula: "P(μ−σ < X < μ+σ) ≈ 68%,  ±2σ ≈ 95%,  ±3σ ≈ 99,7%" },
      { label: "Sandsynlighed i interval", formula: "P(a ≤ X ≤ b) = F(b) − F(a)" },
    ],
  },
  {
    id: "analytisk-rumgeometri",
    title: "Analytisk rumgeometri",
    entries: [
      { label: "Vektor i rummet, længde", formula: "|a⃗| = √(a₁² + a₂² + a₃²)" },
      { label: "Skalarprodukt", formula: "a⃗ · b⃗ = a₁b₁ + a₂b₂ + a₃b₃" },
      { label: "Krydsprodukt", formula: "a⃗ × b⃗,  |a⃗ × b⃗| = |a⃗||b⃗|sin(v)" },
      { label: "Plan i rummet", formula: "a·x + b·y + c·z + d = 0" },
      { label: "Kugle", formula: "(x−x₀)² + (y−y₀)² + (z−z₀)² = r²" },
    ],
  },
  {
    id: "integralregning",
    title: "Integralregning",
    entries: [
      { label: "Stamfunktion", formula: "∫ xⁿ dx = xⁿ⁺¹/(n+1) + k" },
      { label: "Areal under kurve", formula: "A = ∫ₐᵇ f(x) dx" },
      { label: "Areal mellem to kurver", formula: "A = ∫ₐᵇ (f(x) − g(x)) dx" },
      { label: "Rumfang ved omdrejning", formula: "V = π · ∫ₐᵇ f(x)² dx" },
    ],
  },
  {
    id: "differentialligninger",
    title: "Differentialligninger",
    entries: [
      { label: "Eksponentiel vækst", formula: "y′ = k·y  ⟹  y = c·e^(kx)" },
      { label: "Logistisk vækst", formula: "y′ = a·y·(M−y)  ⟹  y = M / (1 + c·e^(−aMx))" },
      { label: "Separabel differentialligning", formula: "y′ = h(x)·g(y)  ⟹  ∫(1/g(y)) dy = ∫h(x) dx" },
    ],
  },
];
