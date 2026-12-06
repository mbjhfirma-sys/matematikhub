# Mathhub — Math B/A Curriculum Readiness

Written in response to the "MATHHUB — FUTURE CURRICULUM READINESS" directive: we do **not** have
Math B or Math A manuscripts yet, and this document does not fabricate them. It does two things
instead: (1) grounds what Math B and Math A will actually require, using official sources, and
(2) audits the existing architecture against the directive's own reusable-pipeline capability
list, so the gap between "what exists" and "what B/A will need" is concrete rather than guessed.
The one new thing this pass actually builds — `tools/curriculum-pipeline/capability-index.ts` — is
scoped to close exactly one identified gap, using data every exercise family already declares.

## 1. What Math B and Math A actually are, for this platform's own track (HF)

**Math B — a real, dedicated 2-year HF curriculum.** Fetched directly from the official source:
`Bilag 15A, Matematik B – toårig hf, august 2024` (uvm.dk, the current 2024-læreplan generation —
the same generation this platform's own Math C content targets). Full kernestof, by area:

- **Tal og algebra**: whole/rational/real numbers, order of operations, algebraic manipulation,
  powers and roots; equation-solving via analytical, graphical *and* digital methods; percentage
  and interest calculation, relative growth/growth rate/fremskrivningsfaktor/renteformlen.
- **Geometri og trigonometri**: triangles incl. similar and right-angled; Pythagoras; sin/cos/tan
  on right triangles; **construction of arbitrary triangles with dynamic geometry software**
  (notably *not* the law of sines/cosines — that's an A-niveau addition, see below). Analytic
  plane geometry: coordinate system, distance between points, line equation incl. slope,
  intersecting/orthogonal lines, angle of inclination, point-to-line distance, the circle
  (equation, line/circle intersection, tangent to circle).
- **Funktioner og infinitesimalregning**: function concept incl. composite functions; linear
  functions, polynomials (esp. 2nd-degree), exponential functions, log10/ln; modelling incl.
  regression. Differential calculus: derivative definition/interpretation incl. growth rate;
  differentiation of f+g, f−g, k·f, f·g and the derivative for the named function types; tangent
  and tangent equation; monotonicity, extrema, optimisation.
- **Sandsynlighedsregning og statistik**: descriptive statistics; probability, sample space,
  combinatorics (combinations), stochastic variable (mean/standard deviation); the binomial
  distribution incl. its probabilities/mean/standard deviation; hypothesis testing in the binomial
  distribution (null/alternative hypothesis, critical/acceptance region, significance level).
- CAS tools are explicitly required by the curriculum text itself (§3.3): digital tools students
  must have for the written exam's second half must cover "visualisering af funktioner, brug af
  regneark, numerisk løsning og generel symbolmanipulation med CAS."

Source: `Bilag 15A Matematik B – toårig hf, august 2024` (uvm.dk), fetched and read in full for
this document, not summarized from memory.

**Math A — not a separate HF document.** Confirmed by search: the governing executive order for
Matematik A curricula (Bekendtgørelse nr. 711, 12 June 2024) covers *almen studentereksamen* (stx)
and *merkantil studentereksamen* (hhx) — it does not list hf or hf-enkeltfag, and no dedicated
"Matematik A, hf" bilag exists on uvm.dk's hf-læreplaner page (only B and C are listed there). In
practice, an HF student who wants A-niveau takes it as a separate **enkeltfag/SOF** course built on
top of B, following the **STX Matematik A** curriculum — the same document this project's own
in-repo research (`research_notes/STX matematik curriculum roadmap/a-niveau.md`,
`reports/STX matematik curriculum roadmap.md`, done in an earlier session) already covers in full.
That research is the grounded source for A-level content; this document doesn't re-fetch it.

**What A adds beyond B** (cross-referencing the two kernestof lists directly, not assumed): vectors
in the plane and in space (arithmetic, dot product, cross product, parametric line/plane
representations, the sphere) — entirely new, no trace of this anywhere in the current platform;
the law of sines/cosines and computing sides/angles/area in *arbitrary* (not just right-angled)
triangles; antiderivatives and the integral (indefinite/definite, substitution, volume of
revolution); first-order differential equations (y′=f(x), y′=k·y, logistic growth, Euler's method,
separation of variables); the normal distribution (B only has binomial); Newton's method for
numerical root-finding.

## 2. Architecture audit against the directive's capability list

Checked against real code, not assumed from memory — each item below names what was actually read.

| Capability the directive asked about | Status | Evidence |
|---|---|---|
| Bulk manuscript import | **Exists** | `tools/curriculum-pipeline/import-package-lesson.ts` — already imports a full package's structured tasks (9 per lesson) with field-level validation and a review gate (`submitForReview`), idempotent per lesson. Hardcoded to one package path/shape today; trivial to parameterize or duplicate once a B/A package arrives, *if* it arrives in a similar shape. |
| Structured lesson definitions | **Exists** | `ExerciseLessonContext` + `lessonContextSchema` (Zod-validated), one file per lesson under `lesson-contexts/`. `write-lesson-contexts.ts` mechanically validates/writes/re-registers from a JSON array. |
| Automatic extraction of objectives/formulas/worked examples | **Genuine, acknowledged gap** | `write-lesson-contexts.ts`'s own header comment says this directly: the "reasoning half" — reading a real manuscript and producing its objective/concepts/formulas/worked examples — is deliberately *not* mechanized, "that would risk inventing teaching content." This is what every chapter this session did by hand (reading each lesson's manuscript JSON directly). Not something to automate away — the manual read is the actual quality control. |
| Matching lesson requirements against existing capabilities | **Was a gap, now closed** | `requiredConcepts` is a mandatory field on every family (confirmed in `types.ts`), but nothing ever read it back (confirmed by grep: zero call sites outside the family files themselves and the type declaration). New: `tools/curriculum-pipeline/capability-index.ts` (see §3). |
| Reusable exercise generators (configurable params/scenarios/difficulty) | **Exists, mature** | `ExerciseFamilyDefinition` — 153 registered families as of this writing, `generateParams(rng, context, difficulty?)`, `verifyFamilyMathematics` + `referenceCheck` for independent verification (148/153 families have one), `buildMisconceptionFeedbackDa` for targeted feedback (63/153). |
| Reusable interactive visualizations | **Exists for current topics; new kinds needed for B/A** | `DynamicWidgetKind` (9 kinds today) + JSXGraph-based `math-board/graph-math.ts`/`graph-helpers.ts` (lines, intersections, linear regression, slope triangles) + `TangentGraph.tsx` (already renders a quadratic's tangent line interactively — a real, reusable head start for B's differentiation topic, currently scoped to one function type). No circle, vector, or general-function-derivative widget exists yet — expected, not a defect. |
| Curriculum-specific content overrides | **Exists** | The multi-lesson-code family pattern (e.g. `triangle-task.ts`'s shared `solveTriangleTask`/`correctRelationship` reused by 3 sibling families this chapter) is the existing mechanism for "same math, different lesson framing." |
| Shared mathematical verification and misconception detection | **Exists, proven at scale** | `verifyFamilyMathematics`, the `referenceCheck` back-substitution pattern (hardened further this chapter — see the ledger's chapter 17 entry), `buildMisconceptionFeedbackDa`. Used across 17 chapters this session alone. |
| Automatic identification of missing mathematical capabilities | **Was the real gap — now closed** | Same root cause as the matching-capabilities row above: see §3. |
| Batch preview, validation, review, safe publication | **Exists, mature** | `dump-review-input.ts` → `claude-code-review` JSON → `apply-claude-code-reviews.ts --dry-run`/`--confirm-db` → `migration-engine.ts`'s `runFreshLessonSeedBatch`/`runMigrationBatch` (via `db.batch`) → `coverage-report.ts`. This entire pipeline is what chapter 17 (and every chapter before it) actually ran through. |
| Video-to-lesson mapping | **Thin, not a gap worth closing yet** | `lessons.videoUrl` is a plain nullable per-lesson text column, set directly; no batch-matching tool exists because there is nothing to batch-match yet (no B/A video assets exist). Building one now would be speculative. |
| Curriculum mappings across C, B, A | **Doesn't exist yet — correctly so** | `prerequisiteConcepts`/`excludedConcepts` on `ExerciseLessonContext` are free-text and C-internal only today (e.g. HF-MAT-C-17-08's own `prerequisiteConcepts: ["HF-MAT-C-17-07 ..."]`). A real C→B→A schema needs actual B/A lesson codes to point at — premature before those exist. |

## 3. The one thing this pass builds: `capability-index.ts`

A single new script, `tools/curriculum-pipeline/capability-index.ts`. No schema change, no new
authoring burden — it indexes data every family already declares (`requiredConcepts`,
`supportedLessonCodes`, `pedagogicalPurpose`, whether it has an independent `referenceCheck` or
`buildMisconceptionFeedbackDa`). Two modes:

- Default: regenerates `docs/mathhub-master-prompt/capability-index.json` (153 families, 263
  distinct concept tags as of this writing) and prints a summary.
- `--search <term> [term2 ...]`: case-insensitive substring search across familyId, concepts and
  lesson codes. Confirmed working both ways before relying on it: searching `vektor`, `cirkel`,
  `differential` each correctly return zero matches (genuine gaps, matching §1's A/B-topic audit
  above); searching `tangens`, `trekant`, `regression` correctly surface the real existing
  families and the lesson codes they already serve.

This directly answers the directive's "automatic identification of missing mathematical
capabilities" and "matching lesson requirements against existing capabilities" asks, without
inventing new infrastructure beyond what the existing per-family metadata already supports —
turning a manual source-read (what this session did reading `triangle-task.ts` by hand before
building chapter 17) into a ten-second search.

**Benchmark, as instructed**: use this tool at the start of chapter 18 (Konstruktion af vilkårlige
trekanter — itself a direct piece of both Math C *and* Math B's own kernestof, per §1 above) and
every chapter after it, before reading any shared module by hand, to confirm whether this
discipline actually saves the reading step it's meant to replace.

## 4. What this means for implementation order, once manuscripts arrive

Not a commitment to build any of this now — purely what the gap list above implies for sequencing,
so a future session doesn't have to re-derive it:

1. Analytic plane geometry (line/circle machinery) has the most existing head start (graph-math.ts
   already has line intersection, slope, regression) and is pure B-niveau — likely the easiest
   first B chapter once a manuscript exists.
2. Differentiation has a real visual head start (`TangentGraph.tsx`) but needs a genuine new
   verification layer (symbolic or closed-form derivative rules per function type, mirroring how
   sin/cos/tan's own closed-form approach worked this chapter) before any family can be built.
3. Vectors, integration, and differential equations (all A-niveau-only) have no existing
   groundwork at all — correctly so, since Math C and B don't need them, and building them
   speculatively now would violate the "don't implement features that aren't needed" directive.
4. `compute-engine` (already installed, already used for linear-equation step validation) is the
   right tool to re-evaluate first for differentiation/integration support before reaching for
   anything new — consistent with the standing "mathjs stays unused until compute-engine genuinely
   can't do the job" rule.
