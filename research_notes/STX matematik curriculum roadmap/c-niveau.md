# STX Matematik C-niveau — Curriculum Reference (2024-læreplan generation)

Dense factual extraction from the three official UVM source documents, read in full. Danish curriculum terms are kept in Danish with a brief English gloss on first use.

## 0. Sources used and currency verification

All three documents were fetched and read in full (text extracted with `pypdf`, since the harness's web-indexing tool returned raw undecoded PDF bytes for these files, not text).

| Document | URL fetched | Date on document | Confirms 2024-læreplan? |
|---|---|---|---|
| Læreplan (curriculum), "Matematik C – stx" | https://uvm.dk/media/1zcfdvxu/240613-matematik-c-stx-august-2024.pdf | August 2024 ("Bilag 113A") | Yes — this *is* the 2024-læreplan itself. |
| Vejledning (guidance) til læreplanen | https://uvm.dk/media/jjljyqyj/251124-vejledning-til-laereplan-i-matematik-c-stx-november-2025-v2.pdf | November 2025 | Yes — states explicitly: "Denne tekst er første reviderede udgave af vejledningen til 2024-læreplanen i matematik på niveauet" (this is the first revised edition of the guidance to the 2024 curriculum for this level). |
| Formelsamling (official formula collection), "Matematisk Formelsamling STX C" | https://uvm.dk/media/l0xonrql/251203-matematisk-formelsamling-stx-c-niveau-september-2025-2024-laereplan.pdf | September 2025 | Yes — states explicitly: "udarbejdet til brug for eksaminanderne i undervisningen i matematik efter 2024-læreplanen for matematik C, stx" (produced for use by examinees under the 2024 curriculum). |

All three are confirmed current and mutually consistent (the guidance quotes the curriculum verbatim in blue italics, and the formula collection cross-references the same curriculum).

**Vejledende enkeltopgaver (sample/guidance exam tasks) — not found for stx C.** A targeted web search for "vejledende enkeltopgaver matematik c stx" found no dedicated document for this level/track combination. Adjacent documents exist for stx A (Dec 2025), stx B (Mar 2025), and hf C (Sep 2024), plus older 2017-reform-era sets for stx A/B and hf A/B — but none for stx C under either curriculum generation. This absence is consistent with a structural fact confirmed below: **stx C has no written exam at all**, and "vejledende enkeltopgaver" documents are historically produced to give sample *written* exam tasks. Treat this as a confirmed gap, not an oversight in search.

---

## 1. Faglige mål (learning/competency goals) — full list

Curriculum §2.1 (verbatim), elaborated in Vejledning §2.1 pp. 7–9. These are the exact slutmål (final goals) that the oral exam's bedømmelseskriterier (assessment criteria, §4.3) are directly built on — the assessment criteria are a subset/restatement of these.

Eleverne skal kunne (the students must be able to):

1. **Beskrive** grundlæggende matematiske begreber, teorier og metoder samt kunne anvende dem i problemløsning og modellering — *describe basic mathematical concepts, theories and methods, and apply them in problem-solving and modelling.* Gloss: "beskrivelse" here means explaining how a concept/theory/method applies in a concrete situation, not just naming it.
2. **Følge og gennemføre** enkle matematiske ræsonnementer og udvalgte beviser — *follow and carry out simple mathematical reasoning (ræsonnementer) and selected proofs (beviser).* Students must meet examples of deductive structure (definition → sætning/theorem → bevis/proof) and be able to reproduce selected ones orally.
3. **Forstå og anvende** matematisk symbol- og formelsprog — *understand and use mathematical symbol/formula language.* A standard-symbols list is appended to the formelsamling specifically to support this goal.
4. **Benytte og oversætte mellem** repræsentationer af matematiske objekter — *use and translate between representations of mathematical objects.* Vejledning specifies three representation families students must move between: (a) relationships expressed via functions/graphs/data sets/equations; (b) geometric models (drawings or equations); (c) stochastic phenomena (observation data, diagrams, verbal description, or probability calculus).
5. **Anvende digitale værktøjer** til modellering og matematisk problemløsning — *use digital tools for modelling and problem-solving* (CAS, spreadsheets, graphing).
6. **Benytte matematik** som middel til at løse enkle problemer inden for faget selv eller andre fagområder og i relation til omverdenen — *use mathematics to solve simple problems within the subject itself, in other subjects, and in relation to the real world.*
7. **Opstille, bearbejde og fortolke** enkle eksempler på matematiske modeller til beskrivelse af fænomener inden for forskellige fagområder samt diskutere modellers anvendelse og rækkevidde — *set up, work with, and interpret simple examples of mathematical models, and discuss a model's scope/validity (rækkevidde)* — including discussing systematic error and simplification inherent in a model. Example model topics cited: CO₂ in the atmosphere, population growth, number of cars in Denmark.
8. **Læse og anvende** enkle tekster med matematikfagligt indhold — *read and use simple texts with mathematical content*, e.g. the kind of text found in written modelling exam tasks at other levels. "Text" is meant broadly, including non-written media (e.g. vodcasts).
9. **Formidle** emner med matematikfagligt indhold mundtligt og skriftligt — *communicate topics with mathematical content, both orally and in writing.*
10. **Demonstrere viden** om fagets identitet og metoder — *demonstrate knowledge of the subject's identity and methods* — shown concretely when a student shows awareness of the interplay between mathematics and other subjects in a modelling situation.

---

## 2. Kernestof (mandatory core subject matter) — full list

Curriculum §2.2, elaborated Vejledning §2.2 (pp. 9–12). Structured in **4 hovedområder** (main areas). "Hovedområde" in the guidance text specifically means geometri, funktioner, and sandsynlighedsregning/statistik (i.e. the three *non*-"tal og algebra" areas) when referenced elsewhere in the guidance (e.g. re: ræsonnement requirement).

### 2.1 Tal og algebra (Numbers and algebra)
Purpose stated in guidance: consolidate (not re-teach from scratch) grundskole (lower-secondary) work on this area.
- **Tallene** (the numbers): hele, rationale og reelle tal (integers, rationals, reals); regningsarternes hierarki (order of operations); simpel algebraisk symbolmanipulation / bogstavregning (simple algebraic manipulation); potens og rod (powers and roots). Students must know different representations of numbers (fraction, decimal, exponential notation). Kvadratsætningerne (the square-of-sum/difference identities) and potensregnereglerne (power rules) are included. **Roots are used only as the inverse operator to raising to a power** — no independent root-function theory.
- **Ligninger** (equations): solving with analytical/algebraic, graphical, and digital methods. Covers 1st-degree equations, 2nd-degree equations, and "grundligninger" (basic equations) for each function type covered elsewhere in the curriculum — explicit examples given: cos(v)=0.8 (v an angle in a right triangle), 5^x=8, x³=10. Students must be able to solve equations with a digital tool, and graphically both by hand and digitally. Must be able to handle these equation types both in isolated/pure form and embedded in context problems (capital growth, growth models, trigonometric real-world problems).
- **Procent- og rentesregning** (percentage and interest calculation): percentage calculation; relativ vækst, vækstrate (relative growth, growth rate), fremskrivningsfaktor (growth/scaling factor), renteformlen (the interest/compound-growth formula = kapitalfremskrivningsformlen). The interest formula must be taught *with argumentation* (e.g. derived from numerical examples, not just handed down). Natural tie-in: private economy with loans/annuities, often via cross-subject collaboration (this specific extension — annuities — is explicitly cited as a typical **supplerende stof** example, see §4 below).

### 2.2 Geometri og trigonometri
Builds on grundskole triangle knowledge.
- **Trigonometri**: triangles incl. ensvinklede (similar) and retvinklede (right-angled) triangles; Pythagoras' sætning (theorem); sine, cosine, tangent applied to right triangles; sinus- og cosinusrelationerne (law of sines / law of cosines); calculating sides, angles, and area in **vilkårlige trekanter** (arbitrary/general triangles). Forstørrelsesfaktor/skalafaktor (scale factor) introduced. Reading cos(v), sin(v), tan(v) off the unit circle is covered — **but for tan, only for angles between 0° and 90°** (this restriction was a specific clarification added in the November 2025 revision of the guidance). The area formula T = ½·a·b·sin(C) is covered. Sine/cosine relations are proven for acute (spidsvinklede) triangles. **Students are explicitly not expected to handle the ambiguous/double-valued (dobbelttydige) case** in triangle calculations (the SSA ambiguous-case problem). Most results are expected to be taught with argumentation based on numerical examples or actual proofs — this area is flagged as particularly well-suited as an introduction to mathematical reasoning/proof, and a good basis for cross-subject work with the creative subjects (e.g. the golden ratio).

### 2.3 Funktioner
- **Funktionsbegrebet** (the function concept): students must work across four representation forms and switching between them — definitionsmængde og regneforskrift (domain + rule), graf (graph), tabel (table), sproglig definition (verbal definition). **Composite functions and inverse functions are explicitly NOT included** as a formal topic — but the *idea* behind using e.g. sin⁻¹ to solve sin(v)=0.8 is introduced so students can solve grundligninger; multi-valued-solution cases are handled ad hoc per equation type as they arise. **Definitionsmængde (domain) is not given independent/systematic treatment** — but students must still be able to graph a given function over the relevant x-interval using a digital tool. Asymptotes are **not required to be treated systematically**, but students must know the asymptotic behaviour of the specific functions they study.
- **Characteristic properties** of: lineære funktioner (linear functions), andengradspolynomier (2nd-degree/quadratic polynomials), eksponential- og potensfunktioner (exponential and power functions), and the basic shape of their graphs. Elementary properties of **log10** (log base 10 — note: *not* natural log or general-base log).
  - "Characteristic properties" = domain/range, meaning of the constants, and growth behaviour.
  - **Linear**: topunktsformlen (two-point slope formula) is *proven* (can be used in grundforløb as an argumentation example); coordinate system, hældningskoefficient (slope), intersection of two linear graphs.
  - **2nd-degree polynomial**: graph (parabola), toppunkt (vertex), root formula with discriminant, and meaning of the constants a, b, c (and d, the discriminant).
  - **Exponential**: form b·aˣ, percentage growth, fordoblings- og halveringskonstant (doubling/halving constant).
  - **log10**: introduced specifically to solve equations of form aˣ=c; the rule log(aˣ)=x·log(a) is presented.
- **Simpel matematisk modellering** with linear, exponential, and power functions, **including regression**. Students must: perform regression with these 3 function types; plot data + model with a sensibly chosen graph window; critically assess whether a model actually fits the data or has systematic variation; compute **absolut og relativ afvigelse** (absolute and relative deviation); set up simple linear/exponential models directly from verbal descriptions (worked example given: "the population grows by 4% per year starting from 6 million").

### 2.4 Sandsynlighedsregning og statistik (Probability and statistics)
- **Deskriptiv statistik** (descriptive statistics): description and graphical representation of ungrouped (ugrupperet) and grouped (grupperet) observation data, plus simple statistical descriptors.
  - *Ungrouped*: hyppighed, frekvens, kumuleret frekvens (frequency, relative frequency, cumulative frequency); descriptors = middelværdi, spredning, median, kvartiler (mean, standard deviation, median, quartiles); must be able to use/produce søjlediagram (bar chart) and boksplot (box plot).
  - *Grouped*: intervalhyppighed, intervalfrekvens, kumuleret frekvens; descriptors = middelværdi, median, kvartiler, fraktiler (percentiles); graphs are **read only, not produced**: histogram and sumkurve (cumulative-frequency / ogive curve).
  - Flagged as an area with many natural cross-subject tie-ins (samfundsfag, naturvidenskabelige fag) because those subjects naturally produce datasets.
- **Sandsynlighedsregning** (probability): sandsynlighed, sandsynlighedsfelt (probability / probability space), incl. **symmetrisk sandsynlighedsfelt** (equiprobable/symmetric probability space). **Kombinatorik**, incl. **kombinationer** (combinations) — addition and multiplication principles, and the K(n,r) formula (binomial coefficient), which may be taught via examples. Students must know both **à priori** (given in advance) and **frekventiel** (empirically/statistically determined) probability, and the difference between them. **Independent events (uafhængige hændelser) are only addressed in the context of problem-solving requiring multiplication of probabilities — they do NOT get standalone theoretical treatment.**

### Explicit scope-boundary notes (useful for exercise design — do not over-scope beyond these)
- No composite/inverse functions as a formal topic (inverse-trig *idea* only, for equation-solving).
- No systematic asymptote theory.
- No systematic domain (definitionsmængde) theory, beyond graphing over a given interval.
- No ambiguous-case (SSA) triangle solving.
- No general root-function theory — roots only as inverse of powers.
- tan(v) from the unit circle: only for 0°–90°.
- Independent events: only applied, never a standalone theory section.
- log is base 10 only (log10) — no natural log, no general-base log.

---

## 3. Supplerende stof (supplementary subject matter)

**Confirmed: C-niveau DOES have supplerende stof** — it is not minimal/absent. Curriculum §2.3 (identical wording in both læreplan and vejledning):

> "Eleverne vil ikke kunne opfylde de faglige mål alene ved hjælp af kernestoffet. Det supplerende stof, der skal udfylde ca. 10 pct. af undervisningstiden, skal uddybe arbejdet med kernestoffet og indeholde nye emner eller metoder, som perspektiverer faget." — *The kernestof alone is insufficient to meet the faglige mål. The supplementary material, filling ca. 10% of teaching time, must deepen work with the kernestof and introduce new topics or methods that give the subject perspective.*

- No specific supplerende stof topics are mandated by name — topic choice is the teacher's/faggruppe's decision, inside or outside the kernestof's existing hovedområder.
- The one concrete worked example given in the guidance: extending rentesregning (interest calculation) into **annuiteter** (annuities) as grounding for a cross-subject treatment of private economy (privatøkonomi).
- Operationally critical: **at least one of the ≥8 oral exam questions must be based on the supplerende stof** (see §5).

**Omfang (expected scope/volume) §2.4**: "Det forventede omfang af fagligt stof er normalt svarende til 150-300 sider afhængigt af det valgte undervisningsmateriale" — expected total material ≈ 150–300 pages, depending on chosen teaching materials (this figure covers kernestof + supplerende stof combined).

---

## 4. Exam structure (Prøveform, §4.2)

**stx Matematik C has NO written exam at all.** The only summative final assessment is a single **individual oral exam**. (The only other "skriftlig" element in the whole system is a non-graded formative *screening* at the end of grundforløb, used purely for study-track guidance — see below; it is not part of final certification.)

### 4.1 The final exam (mundtlig prøve / oral exam)
- **Form**: Individual oral exam, based on a broadly formulated exam question (bredt formuleret eksamensspørgsmål) drawn from topics the class has actually covered.
- **Question bank**: At least **8 different** exam questions (eksamensspørgsmål) must be set, regardless of class size. Collectively, they must cover the faglige mål, kernestof, and supplerende stof "i al væsentlighed" (in all material respects). **At least one question must be based on the supplerende stof.** Per the exam regulation (eksamensbekendtgørelsen), the last examinee drawing a question must still have at least 4 distinct options left — which can require repeating questions in the pool (with each question repeated equally often if so).
- **Timing**: Eksaminationstid (examination time) ≈ **24 minutes** per examinee. Forberedelsestid (preparation time) ≈ **24 minutes**.
- **Structure of the 24 minutes**: roughly half for the examinee's own presentation of their answer to the drawn question, half for an **uddybende faglig samtale** (elaborating academic conversation) between examinee and examiner (and censor, if present) about the overall topic.
- **Question format**: an overskrift (heading — the overall topic, e.g. "Trigonometri", or a correspondingly broad heading for a supplerende-stof question) plus one or more underpunkter (sub-points) naming central elements expected to appear in the presentation. Sub-points may **not** function as a checklist for examiner/censor nor as a binding outline the examinee must follow. Questions should be roughly equivalent in scope and difficulty to each other.
- **Publication**: A draft of the exam questions is published as far in advance as possible, and no later than one week before the exam. Examiner and censor coordinate beforehand to resolve any ambiguity in the questions.
- **Drawing**: Question assignment is by lottery (lodtrækning) at the start of the first exam day; the full set of draw options (incl. any repeats) is laid out from the start.
- **Hjælpemidler (aids)**: During the forberedelsestid, the examinee **may use all aids**, subject only to the limitations set out in the eksamensbekendtgørelse (the general exam regulation) and its implementation — the curriculum/guidance impose **no additional subject-specific restriction**. There is consequently **no "uden hjælpemidler" (without aids) vs. "med hjælpemidler" (with aids) split**, because there is only one, oral, part — that split is a written-exam concept (relevant at B/A-niveau, not here).
- **During the exam**: the examinee largely organizes their own treatment of the question (incl. its sub-points) themselves. Typically held at a board, with the examinee "holding the pen," notes close at hand; a computer may be used where relevant. **Reading aloud or reciting directly from notes does not count positively** in assessment — part of prior teaching is weaning students off dependence on notes during oral presentation, and students must be informed before the exam that reading aloud / being too tied to notes will not be rewarded. The follow-up conversation may build on elements from the presentation (e.g. applications, perspective, overview) but cannot demand heavily proof-laden or highly detailed accounts during the conversation part. Examiner's job throughout: make sure both strengths and weaknesses of the performance surface clearly.
- **Eksamensgrundlag (basis for setting questions): Undervisningsbeskrivelsen** (the teaching description). It must minimally contain: (1) a short résumé of each forløb's content and focus, incl. its central problem statements; (2) that forløb's central faglige mål and kernestof/supplerende stof; (3) the teaching materials used; (4) how the teaching was organized. **A topic title plus materials list alone is explicitly insufficient** as a forløb description.
- **Wording/taxonomy guidance for writing exam questions** (important for authoring practice questions too):
  - "Bevis X" / "Du skal bevise at X" / "redegør for" = **highest taxonomic level**: equivalent to requiring an actual proof or derivation via a specific logical chain of reasoning.
  - "forklar" (explain) = **lower taxonomic level**: explaining the meaning/application of a claim, without proving or deriving it.
  - Vague constructions to avoid: "fortæl om" (tell about), "du kan eventuelt komme ind på…" (you could possibly touch on…), "hvis der er tid, kan du…" (if there's time, you could…) — these don't clearly specify the required demonstration level.
  - A graph, simple trigonometric model, or illustration from a game that can be modelled with simple probability may be embedded in a question to give a weaker examinee a concrete point of entry both in the exam and in preparing beforehand.
  - The principles for how exam questions are formulated should be discussed with students during teaching (e.g. walking through example questions from both kernestof and supplerende stof) so expectations per specific wording are clear in advance.

### 4.2 Non-final formative screening (not the exam — for study-track guidance only)
- End of grundforløb: a written (skriftlig) screening, ≈ 2 hours, individual, school-authored.
- Content = whatever has been covered in grundforløb so far, which **must include** lineære funktioner (linear functions) and modelling with linear functions.
- Purpose: inform the student's choice between continuing matematik at C-, B-, or A-niveau (not a graduation requirement, not necessarily graded — a formative grade is optional, not required).
- No communication with the outside world allowed during the screening; the school sets its own digital-tool rules for it.
- **This is unrelated to, and much lower-stakes than, the final exam** — it is purely a placement/guidance instrument.

---

## 5. Bedømmelseskriterier (assessment criteria, §4.3) and karakterbeskrivelser (grade descriptors)

### 5.1 Bedømmelseskriterier
> "Bedømmelsen er en vurdering af, i hvilken grad eksaminandens præstation opfylder de faglige mål, som de er angivet i pkt. 2.1. Der gives én karakter ud fra en helhedsbedømmelse af eksaminandens præstation." — Assessment judges the degree to which the performance fulfills the faglige mål (§1 above). **A single grade is given, based on a holistic assessment (helhedsbedømmelse)** — not a point-tally across criteria.

At the exam, weight is placed on the examinee's ability to:
1. beskrive grundlæggende matematiske begreber, teorier og metoder samt kunne anvende dem i problemløsning (describe basic concepts/theories/methods and apply them in problem-solving);
2. gennemføre enkle matematiske ræsonnementer (carry out simple mathematical reasoning);
3. forstå og anvende matematisk symbol- og formelsprog (understand and use symbolic/formula language);
4. formidle et emne med matematikfagligt indhold (communicate a topic with mathematical content).

(Note: this is a **4-item subset** of the 10 faglige mål in §1 — the ones judged to be directly exam-observable in a 24-minute oral format. Vejledning explicitly states the full grade is a holistic weighing of the examinee's "matematiske færdigheder og kompetencer" against these criteria.)

### 5.2 Karakterskala (grade scale), Bilag 5.1.1
| Karakter | Betegnelse | Description |
|---|---|---|
| 12 | Fremragende (Outstanding) | Exhaustive fulfillment of the subject's goals, with no or only few insignificant shortcomings. |
| 7 | God (Good) | Fulfillment of the subject's goals, with some shortcomings. |
| 02 | Tilstrækkelig (Adequate) | The minimally acceptable degree of fulfillment of the subject's goals. |

(These are the three "anchor" grades of the Danish 7-point scale; 10/4/00/−3 are interpolated/extrapolated from these per general national grading-scale rules, not separately described here.)

### 5.3 Karakterbeskrivelser: Mundtlige besvarelser (Bilag 5.1.2) — grade descriptors by category
A table giving descriptors for grades 12 / 7 / 02 across **three assessment dimensions**. The guidance notes: *"I en eksamenssituation inddrages de kategorier, som er relevante for pågældende eksamensspørgsmål/problemstilling"* — only the categories actually relevant to the specific question/problem posed are applied in a given exam.

**a) Dybde/kompleksitet/ræsonnement (Depth / complexity / reasoning)**
- **12**: can handle and discuss the scope/validity (rækkevidde) of simple mathematical models; can present an approach to a simple mathematical problem clearly and in an organized way; can carry out simple mathematical reasoning.
- **7**: can apply simple mathematical models; can present the most important steps in treating a simple mathematical problem; can take part in an academic dialogue about simple mathematical reasoning.
- **02**: can, with some uncertainty, take part in a dialogue about simple mathematical models; demonstrates in conversation knowledge of the approach used to treat a simple mathematical problem.

**b) Sprog/terminologi/fremlæggelse (Language / terminology / presentation)**
- **12**: can present in a well-structured way and express themselves clearly with confident use of mathematical symbolic language.
- **7**: can present coherently, with good knowledge of mathematical symbols.
- **02**: can apply simple mathematical formulas, but presents somewhat incoherently and with uncertain use of mathematical symbols.

**c) Bredde/overblik/perspektiv (Breadth / overview / perspective)**
- **12**: demonstrates overview of an area of mathematics, or knowledge of an area where mathematics is applied.
- **7**: demonstrates knowledge of an area of mathematics, or knowledge of simple applications of mathematics.
- **02**: demonstrates in conversation knowledge of an area of mathematics, or of simple applications of mathematics.

---

## 6. Formelsamling (official formula collection) — section-by-section breakdown

Published separately (Matematiklærerforeningen in cooperation with STUK), explicitly scoped to the kernestof of the 2024-læreplan plus area/volume formulas for common shapes and a standard-symbols list "for overview," going slightly beyond kernestof. Table of contents and representative formulas (formula numbers (1)–(152) as printed; OCR of subscripts/exponents in the source PDF is imperfect, formulas below are reconstructed/verified against context):

1. **Procent- og rentesregning** (p. 6): vækstrate r = p/100; fremskrivningsfaktor F = 1+r; S = B·F; r = (S−B)/B; **kapitalformlen** K = K₀·(1+r)ⁿ; **annuitetsopsparing** A = b·((1+r)ⁿ−1)/r; **annuitetslån** y = G·r / (1−(1+r)^(−n)).
2. **Geometri** (p. 7–11):
   - *Ensvinklede trekanter*: skalafaktor k = a₁/a = b₁/b = c₁/c; scaled sides a=k·a₁ etc.
   - *Cosinus, sinus og tangens i enhedscirklen*: graphical reading of cos(v), sin(v), tan(v) off the unit circle (figures, not algebraic formulas).
   - *Retvinklede trekanter*: Pythagoras a²+b²=c²; cos(A)=b/c (hosliggende katete/hypotenuse); sin(A)=a/c (modstående katete/hypotenuse); tan(A)=a/b (modstående/hosliggende katete).
   - *Vilkårlige trekanter*: Areal T=½·h·g; vinkelsum A+B+C=180°; omkreds O=a+b+c; cosinusrelation c²=a²+b²−2ab·cos(C) (and rearranged for cos(C)); sinusrelationer a/sin(A)=b/sin(B)=c/sin(C); Areal T=½·a·b·sin(C); figures (no isolated formula text) for højde (altitude), median, vinkelhalveringslinje (angle bisector), midtnormal (perpendicular bisector).
3. **Funktioner** (p. 12–23):
   - General: plotting points/tables; evaluating f(6); solving f(x)=k graphically.
   - *Lineære funktioner*: f(x)=a·x+b; a=(y₂−y₁)/(x₂−x₁) (two-point slope); b=y₁−a·x₁; a=Δy/Δx.
   - *Eksponentielle funktioner*: f(x)=b·aˣ (equivalently b·(1+r)ˣ); fremskrivningsfaktor a=1+r; a from two points = (y₂/y₁)^(1/(x₂−x₁)); b=y₁/a^x₁; **fordoblingskonstant** T₂=log(2)/log(a); **halveringskonstant** T½=log(0,5)/log(a); relative-change relation 1+r_y = a^Δx.
   - *Potensfunktioner*: f(x)=b·xᵃ; a from two points = (log y₂−log y₁)/(log x₂−log x₁); b=y₁/x₁ᵃ; scaling property f(k·x)=kᵃ·f(x); relative-change relation 1+r_y = (1+r_x)ᵃ.
   - *Andengradspolynomier*: f(x)=a·x²+b·x+c; diskriminant d=b²−4ac; roots x=(−b±√d)/(2a); toppunkt T=(−b/2a, −d/4a); sign of a → parabola opens up/down; b → tangent slope at y-intercept; c → y-intercept; d → 0/1/2 real roots.
   - *10-talslogaritmen*: log(1)=0; log(10)=1; log(a·b)=log(a)+log(b); log(a/b)=log(a)−log(b); log(aˣ)=x·log(a); log(10ˣ)=x; 10^log(x)=x.
   - *Regression*: best-fit linear model f(x)=ax+b; best-fit general model y=f(x).
   - *Afvigelser*: model value y_model=f(x₀); absolute deviation Δy=y_obs−y_model; relative deviation r=(y_obs−y_model)/y_model.
4. **Deskriptiv statistik** (p. 24–26):
   - *Ugrupperede*: median m (middle value, or average of two middle values); nedre kvartil Q₁ (median of values below m); øvre kvartil Q₃ (median of values above m); variationsbredde VB=max−min; kvartilbredde KB=Q₃−Q₁; kvartilsæt (Q₁,m,Q₃); udvidet kvartilsæt (min,Q₁,m,Q₃,max); middelværdi x̄=(x₁+…+xₙ)/n; spredning σ=√[((x₁−x̄)²+…+(xₙ−x̄)²)/n]; søjlediagram, boksplot.
   - *Grupperede*: histogram (area = frequency; height = frequency when interval widths are equal); sumkurve; fraktil reading (Q₁=25%-fraktil, m=50%, Q₃=75%).
5. **Kombinatorik** (p. 27–28): additionsprincip m+n; multiplikationsprincip m·n; n! = n·(n−1)·…·1, 0!=1; **K(n,r)** = n! / (r!·(n−r)!) (binomial coefficient/"n choose r"); Pascals trekant for reading off K(n,r).
6. **Sandsynlighedsregning** (p. 29): sandsynlighedsfelt (U,P); udfaldsrum U={u₁,…,uₙ}; Σpᵢ=1; P(A) = sum of probabilities of A's outcomes; P(A eller B)=P(A)+P(B) for disjoint events; P(A og B)=P(A)·P(B) for independent events. *Symmetrisk sandsynlighedsfelt*: p₁=…=pₙ=1/n; P(A)=k/n = (antal gunstige udfald)/(antal mulige udfald).
7. **Tal og algebra** (p. 30–33): ligningsregler (same operation both sides: +, −, ×, ÷); andengradsligning a·x²+b·x+c=0 with discriminant/root formula, no solution if d<0; x²=k ⟺ x=±√k for k≥0; parentesregler a(b+c)=ab+ac, −(a+b)=−a−b, (a+b)(c+d)=ac+ad+bc+bd; kvadratsætninger (a+b)²=a²+2ab+b², (a−b)²=a²−2ab+b², (a+b)(a−b)=a²−b²; brøkregler (same-denominator add/subtract, multiply fraction by number, multiply two fractions, forlænge/forkorte (expand/reduce), divide by a fraction); potensregneregler aⁿ (repeated multiplication), aʳ·aˢ=aʳ⁺ˢ, aʳ/aˢ=aʳ⁻ˢ, (aʳ)ˢ=aʳˢ, (ab)ʳ=aʳbʳ, (a/b)ʳ=aʳ/bʳ, a⁻¹=1/a, a⁰=1, a^(1/s)=ˢ√a, a^(1/2)=√a.
8. **Matematiske standardsymboler** (p. 34–36): set notation {…}; ℕ, ℤ, ℚ, ℝ; π; ∈; <, ≤, >, ≥; interval notation [a;b], ]a;b], [a;b[, ]a;b[; Dm(f), Vm(f) (domain/range notation); aˣ vs xᵃ (exponential vs. power function); log(x); |x| (absolute value, also "abs(x)"); sin/cos/tan; inverse trig sin⁻¹/cos⁻¹/tan⁻¹ (also called Arcsin/Arccos/Arctan); Δx, Δy; ∧ (and/conjunction), ∨ (or/disjunction), ⇒ (implication), ⇔ (biimplication); AB (line segment), |AB| (its length), ∠A (angle notation); K(n,r) (binomial coefficient); ⊥ (perpendicular/orthogonal), ∥ (parallel).
9. **Areal, omkreds, rumfang og overflade** (p. 37–38): Rektangel A=l·b, O=2l+2b; Parallelogram A=h·g; Trapez A=½h(a+b); Cirkel A=πr², O=2πr; Kugle (sphere) O=4πr², V=(4/3)πr³; Cylinder O(krum)=2πrh, V=πr²h; Kegle (cone) O(krum)=πrs, V=(1/3)πr²h.
10. **Trigonometritabel** (p. 39–40): full sine/cosine/tangent lookup table, 0°–90° in 1° steps (tan only up to 89°, since tan(90°) is undefined — table shows "–" there), plus cos/sin continuation for 91°–180° (tan not listed beyond 90°, consistent with the kernestof restriction noted in §2.2).
11. **Multiplikationstabel** (p. 41): standard times-table — general reference, not kernestof-specific.
12. **Stikordsregister** (p. 42+): alphabetical index of terms.

---

## 7. Teaching order / progression and prerequisite relationships (Vejledning §3.1)

**No fixed sequence of kernestof topics is prescribed.** The guidance states explicitly: *"Kravet om progression afspejles naturligt i den rækkefølge, som man vælger at behandle kernestoffet i"* — the progression requirement is naturally reflected in whatever order the teacher chooses to treat the kernestof. Topic ordering is therefore a local/teacher decision, not a curriculum requirement — this differs from a strict prerequisite map.

That said, several **concrete ordering constraints and recommendations** are stated:

- **Mandatory grundforløb content**: Lineære funktioner (linear functions) and modelling with linear functions **must** be included in the grundforløb's material, and this exact topic area **must be included in the end-of-grundforløb screening** (the placement test described in §4.2 above).
- **Explicit anti-pattern flagged**: *"Det er ikke hensigtsmæssigt at starte med et forløb om fx ligninger"* — it is not advisable to open with a standalone module on equations; instead embed equation-solving inside applications/modelling from the start.
- **Cross-subject timing constraint**: matematik teaching in grundforløb must be coordinated with Naturvidenskabeligt grundforløb (NV, the integrated science foundation course) — both on timing and on choice of content (e.g. linear regression on authentic NV experimental data is recommended as an early, concrete entry point).
- **General progression principle** (applies within and across forløb, not just at the start): increasing elev-selvstændighed (student independence) in argumentation, problemløsning (problem-solving), and modellering; increasing faglig fordybelse (depth of engagement), including with reading/processing/communicating elementary mathematical text. For problem-solving specifically: start with small, "pure" training tasks and progress to larger, more complex ones.
- **SOLO-taksonomi** is suggested (not mandated) as a possible framework teachers can use to structure the "gradindeling" (grading of complexity) of student understanding across a forløb, and is also mentioned as one possible basis for summative written feedback.
- **Modellering (modelling) is required to run through ALL kernestof hovedområder** — it is explicitly *not* meant to be concentrated in a single block/topic; it "skal indgå som en væsentlig del af undervisningen i alle emneområder" (must be a significant part of teaching in all subject areas).
- **Digital tools** are expected to be introduced early and progressively, in step with when the relevant mathematical need arises (not held back, not front-loaded as a standalone "IT module").
- No inter-topic prerequisite statements beyond the above are given (e.g., there is no explicit "geometry must precede functions" type statement) — ordering beyond the mandatory grundforløb linear-functions requirement is left to local planning.

---

## 8. How C-niveau differs from B-niveau (explicit statements only — from this guidance document)

The guidance document for C-niveau does **not** contain a systematic, side-by-side comparison with B-niveau's kernestof or faglige mål — it is scoped only to C-niveau. The explicit cross-references to B-niveau found in the text are:

1. **Exam form is categorically different.** C-niveau has **no written exam** (oral only, as detailed in §4). The guidance's own wording confirms B-niveau *does* have a written exam: *"...de krav til løsning af skriftlige opgaver, som gælder ved den skriftlige prøve i matematik på B-niveau"* (the requirements for solving written tasks that apply at the B-niveau written exam).
2. **Explicit pedagogical consequence of #1**: Because some C-niveau students go on to take the 1-year B-niveau elective (valghold) afterward, the curriculum *requires* that C-niveau students, during ordinary opgaveregning (exercise work), **must encounter examples of tasks styled on the B-niveau written-exam requirements** — specifically so they are not blindsided by the written-exam format if they continue to B. This is a *teaching-content* requirement embedded in C-niveau (§3.2 "Skriftligt arbejde" / "Mundtligt arbejde"), not a statement about B-niveau's own content.
3. **Shared early funnel**: the grundforløb-ending screening (§4.2 above) exists specifically to help a student decide between continuing at **C-, B-, or A-niveau** — implying grundforløb content (notably linear functions) is treated as common ground across all three tracks before they diverge.

**Gap**: no further explicit B-vs-C comparison (e.g. of kernestof scope, faglige mål wording differences, or hjælpemidler rules at B) appears in the C-niveau guidance document. A full content-level comparison would require separately reading the B-niveau læreplan/vejledning, which was outside this task's assigned source set — flagging this as a gap per the research brief rather than inferring it.

---

## 9. Digital tools requirement (It, §3.3) — relevant to building digital course content

Since this reference is explicitly for building *digital* course content, the specific digital-tools requirements are worth keeping separate:

- Digital tools, incl. CAS (Computer Algebra System), must be used in appropriate alternation with "pencil and paper."
- Required facilities: **visualisering af funktioner** (function visualization/graphing); **brug af regneark** (spreadsheet use — specifically: building function tables, computing statistical descriptors for data sets, and regression); **numerisk løsning** (numerical equation solving); **generel symbolmanipulation med CAS** (general CAS symbol manipulation).
- Must support **undersøgende og dynamiske aktiviteter** (investigative/dynamic activities) for functions (e.g. dynamically varying parameters via "sliders") and for geometry — **geometry support is scoped to plangeometri (plane geometry) only**, not solid/3D geometry tooling.
- During the oral exam's forberedelsestid, a computer "kan inddrages, hvor det er relevant" (may be used where relevant) — consistent with the "all aids allowed, subject to the general exam regulation" rule in §4.

---

## 10. Summary table: what this means for lesson/exercise design

| Design question | Answer from source |
|---|---|
| How many top-level topic areas? | 4 kernestof hovedområder (Tal og algebra; Geometri og trigonometri; Funktioner; Sandsynlighedsregning og statistik) + teacher-chosen supplerende stof (~10% of time). |
| Written practice questions modeled on the real exam? | Not directly possible — there is no written exam. Practice should instead be built as **oral presentation prompts** (broad topic heading + sub-points) and **follow-up conversation questions**, matching the §4 format, not as written problem sets with calculator/no-calculator splits. |
| Should written-exam-style problems still exist in the course? | Yes, but as **formative training only** (explicitly required by §3.2, modeled on the *B-niveau* written exam style) — not as the assessment mechanism for C itself. |
| What grading rubric applies to oral practice? | The 3-dimension table in §5.3 (Dybde/kompleksitet/ræsonnement; Sprog/terminologi/fremlæggelse; Bredde/overblik/perspektiv), at anchor grades 12/7/02. |
| What must every exam-question-style prompt do? | Cover one broad heading + sub-points; avoid vague verbs ("fortæl om," "kan komme ind på"); use "bevis/redegør" only when a full derivation is wanted, "forklar" for lower-taxonomy explanation. |
| What's explicitly out of scope (don't test it)? | See the scope-boundary list at the end of §2 (no composite/inverse functions as formal topic, no ambiguous-case triangles, no systematic asymptote/domain theory, no general root functions, tan only 0–90° off the unit circle, independent events only in applied contexts, log is base-10 only). |
| Where do the "official" formulas students are allowed to rely on come from? | The formelsamling (§6) — any practice material should use notation consistent with it and its standard-symbols appendix. |

---

## Sources

- Læreplan: Matematik C – stx, august 2024 (Bilag 113A). https://uvm.dk/media/1zcfdvxu/240613-matematik-c-stx-august-2024.pdf
- Vejledning til læreplan i matematik C, stx, november 2025. https://uvm.dk/media/jjljyqyj/251124-vejledning-til-laereplan-i-matematik-c-stx-november-2025-v2.pdf
- Matematisk Formelsamling STX C, september 2025 (2024-læreplan). https://uvm.dk/media/l0xonrql/251203-matematisk-formelsamling-stx-c-niveau-september-2025-2024-laereplan.pdf
- Web search confirming no "vejledende enkeltopgaver" exists for stx Matematik C (neither 2024- nor 2017-reform generation); adjacent documents found for stx A, stx B, and hf C only.
