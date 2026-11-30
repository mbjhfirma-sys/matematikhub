# Mathhub — Competitor Research (Master Prompt, Phase 2)

## Methodology note (read before the platform sections)

This research is being done directly via `WebSearch` (text search result snippets), not by
browsing the live products with a browser or fetching full pages — the `Agent` tool
(normally used to delegate this to research subagents with fuller browsing tools) is
currently blocked in this session by a misbehaving hook (see the audit document's closing
section). This is a real methodological constraint, stated once here rather than repeated
per platform:

- Claims about **documented mechanics, pricing, and positioning** (what a platform's own
  blog/help-center/marketing says it does) are reasonably well covered by search snippets
  and are tagged **[CONFIRMED]** with a source when a specific page states it directly.
- Claims that would require **actually using or visually inspecting the product**
  (interaction feel, exact UI layout, mobile ergonomics, "perceived quality") **cannot be
  honestly assessed this way** and are marked **Not assessed (visual/hands-on claim —
  requires live product access, not available via text search)** rather than guessed.
  The same applies to the three "design quality" and "mobile experience" score rows below —
  left unscored rather than fabricated.
- Scores are given only where the evidence gathered genuinely supports a number; where it
  doesn't, the row says so instead of inventing one.

Progress: **all five groups (all 20 benchmark platforms) are now complete.** Next step is
synthesis (§"Cross-platform synthesis" at the end) and Phase 3 (product blueprint).

---

## Group A — Khan Academy, IXL, ALEKS, Sparx Maths

### Khan Academy — https://www.khanacademy.org/math

**A. Positioning**: Free, broad K–12+ (and some college) math coverage; non-profit,
philanthropically funded. [CONFIRMED] A "reimagined" platform experience is rolling out
through 2026–2027 (US teachers from late June 2026; other regions early July 2026; full
global rollout early 2027), with mastery progress carrying over from the current product.
[CONFIRMED, [source](https://blog.khanacademy.org/whats-new-for-the-2025-26-school-year-big-updates-from-khan-academy-districts)]

**AI tutor (Khanmigo)**: acts as a guide rather than doing the work for the student — explicitly
positioned against "just give me the answer" chatbot use. [CONFIRMED,
[source](https://sites.google.com/view/aitoolfree/khanmigo-review)] Covers math, ELA, science,
history; for teachers adds lesson planning and an academic-essay feedback tool that reports
how a student's writing evolved (anti-cheating angle). [CONFIRMED]
Pricing: families $4/month or $44/year; teachers free; district pricing custom (one 2023
source cites a cut from $60→$35/student/year — likely stale, not re-verified).
[CONFIRMED for the family price, [source](https://www.khanmigo.ai/parents); other figures
dated/unverified]

**Learning engine**: class/student mastery dashboards with per-skill mastery-level icons;
district admins can set unit-level mastery goals without teacher involvement. [CONFIRMED,
[source](https://blog.khanacademy.org/introducingthe-learning-dashboard/)]

**Wrong-answer experience, exact mobile/visual UX**: Not assessed (visual/hands-on claim).

**Mechanic — structured learning paths and mastery**:
- *Problem it solves*: gives a free, broad-coverage platform a sense of sequence and
  "done-ness" per skill, not just an endless exercise bank.
- *How it works*: per-skill mastery levels (not just percent-complete), visible on both
  student and class/teacher dashboards; admins can target goals at the unit level.
- *Educational value*: makes "what should I practice next" legible to both student and
  teacher without a human having to compute it.
- *Weakness*: [UNKNOWN] whether mastery level requires independent, hint-free success (the
  master prompt's own distinction) or counts hinted/AI-assisted success the same way —
  not found in public sources this pass.
- *How Mathhub should implement something similar*: Mathhub's existing
  `lessonContentBlockCompletions` table already distinguishes attempted-vs-correct per
  block; the missing piece is a *rolled-up, per-skill* mastery state (Part 9.3 of the master
  prompt) rather than per-block completion only — Khan's model argues for building that
  rollup early rather than deferring it.
- *How Mathhub could improve on it*: be explicit (not just visually implicit) about whether
  a mastery state reflects independent success, since the master prompt explicitly calls
  this distinction out as something competitors often blur.

### IXL — https://www.ixl.com/

**A. Positioning**: K–12, math + English language arts (+ other subjects), subscription,
individual/family and school/district tiers. [CONFIRMED pricing tiers exist; exact current
numbers conflict across third-party sources — see sources below — **not independently
verified**, only Not publicly verified via an official current price page in this pass]

**Learning engine**: "Recommendations" wall surfaces skills based on what the student has
already practiced, teacher assignments, and the diagnostic, and updates as they practice.
[CONFIRMED, [source](https://blog.ixl.com/?p=15791)] The adaptive diagnostic (now split into
"IXL LevelUp Diagnostic" and "IXL Flex Diagnostic", formerly "Real-Time Diagnostic") profiles
a student's level in ~45 minutes per subject, then stays current from a handful of questions
a week. [CONFIRMED, [source](https://ca.ixl.com/membership/teachers/real-time-diagnostic)]

**Wrong-answer experience, visual/mobile UX**: Not assessed (visual/hands-on claim).

**Mechanic — skill-level practice and recommendations**:
- *Problem it solves*: turns a very large (thousands of skills) content library into a
  manageable "what next" without requiring a fixed course sequence.
- *How it works*: diagnostic places the student, a recommendation wall keeps surfacing
  next-skills generated from that placement plus ongoing practice signal.
- *Educational value*: keeps practice targeted to the student's actual level rather than
  grade-level-by-default.
- *Weakness*: [UNKNOWN] how transparent the "why this skill" reasoning is to the student —
  the master prompt's Part 9.4 explicitly wants recommendations to be explainable.
- *How Mathhub should implement something similar*: HF Matematik C's 24-subject/287-lesson
  structure is far smaller than IXL's catalogue, so a full diagnostic-placement engine is
  likely overkill at this content scale; a lighter recommendation signal (lowest-mastery,
  in-progress skills first — which is exactly what `/MathHub/web`'s own mock dashboard
  already *fakes*, per the audit's §4) is a more proportionate target.
- *How Mathhub could improve on it*: make the "reason" for each recommendation visible in
  the UI (the master prompt's own transparency requirement), not just an opaque ranking.

### ALEKS — https://www.mheducation.com/highered/digital-products/aleks.html

**A. Positioning**: McGraw-Hill product, adaptive math/chemistry/stats placement +
coursework, individual and institutional. Pricing is inconsistent across third-party sources
($19.95–$179.95 depending on term; one aggregator claims "no free plan, trial or paid only"
for 2026) and **not independently verified** against an official current price page this pass.

**Learning engine**: "Initial Knowledge Check" uses adaptive questioning to determine exactly
what a student knows/doesn't know/is ready to learn, then "Periodic Knowledge Checks"
re-assess retention over time. [CONFIRMED, McGraw-Hill's own program pages,
[source](https://www.mheducation.com/ae/en/prek-12/program/microsites/MKTSP-GAB02M0/program-details.html)]

**Wrong-answer experience, visual/mobile UX**: Not assessed (visual/hands-on claim).

**Mechanic — knowledge diagnostics and personalised paths**:
- *Problem it solves*: avoids wasting time on material a student already knows, and avoids
  gaps from material assumed-but-not-actually known.
- *How it works*: adaptive questioning builds a knowledge-state map, not just a single
  score; periodic re-checks catch forgetting over time (a retention signal, not just an
  initial placement).
- *Educational value*: the periodic re-check is the more distinctive piece — most
  competitors here (including Khan/IXL's "diagnostic then practice" model) don't clearly
  advertise an ongoing *retention* re-check the way ALEKS does.
- *Weakness*: [UNKNOWN] how it handles a student who is right for the wrong reason (lucky
  guess) vs. genuinely ready — not found in public sources this pass.
- *How Mathhub should implement something similar*: this directly supports the master
  prompt's own Part 9.5 (spaced repetition / review scheduling) — ALEKS's "periodic
  re-check" framing is a useful way to talk about the same feature Mathhub needs to build
  on top of `skillEvidence`/`prerequisiteEdges`.
- *How Mathhub could improve on it*: tie the re-check explicitly to exam readiness (Part
  13.2), not just general mastery — a re-check that's invisible to the student's own sense
  of exam-preparedness is a missed motivational opportunity ALEKS doesn't obviously make.

### Sparx Maths — https://sparxmaths.com/

**A. Positioning**: UK secondary-school homework platform (2,600+ schools), school-assigned,
not direct-to-consumer in the way the others are. [CONFIRMED]

**Learning engine — spaced repetition and interleaving (this platform's named mechanic)**:
generates roughly one hour of personalised homework per student per week from the school's
own scheme of learning; deliberately re-surfaces topics from ~3 and ~10 weeks earlier
(explicit spaced-retrieval design, not incidental), and some tasks deliberately interleave
multiple topics. [CONFIRMED, Sparx's own support documentation,
[source](https://support.sparxmaths.com/en/articles/342349-key-concepts-of-a-sparx-maths-homework)]
An optional "Independent Learning"/XP-boost mode lets students self-select extra practice
beyond the compulsory set. [CONFIRMED]

**Evidence of effectiveness**: cites a RAND Europe / Cambridge University evaluation across
3,956 Year 7–8 students in 14 UK schools; Sparx's own marketing claims 15 extra minutes/week
of homework correlates with 83% more progress than doing none — **Sparx funded and supplied
the underlying data for this claim, so treat the effect size with real caution** rather than
as independently verified. [source](https://www.educ.cam.ac.uk/research/programmes/sparx/SparxTechnicalReport.pdf)

**Wrong-answer experience, visual/mobile UX**: Not assessed (visual/hands-on claim).

**Mechanic — spaced repetition and interleaving**:
- *Problem it solves*: homework that only ever covers "this week's topic" lets earlier
  material decay; Sparx's explicit 3-week/10-week resurfacing schedule is a direct, named
  countermeasure.
- *How it works*: the scheduler deliberately selects questions from topics seen a specific
  number of weeks prior (not just "whatever's due"), and this is described as the system's
  actual selection logic, not a side effect.
- *Educational value*: this is the clearest, most concretely-documented spaced-repetition
  implementation among this cluster — a specific, named interval schedule rather than a
  vague "it adapts."
  *Weakness*: [UNKNOWN] whether the interval adapts per-student based on individual forgetting
  curves, or is a fixed 3-week/10-week schedule for everyone — the documentation describes
  it as the latter, which is simpler but less personalised than true spaced-repetition
  algorithms (e.g. SM-2-style).
- *How Mathhub should implement something similar*: Part 9.5 of the master prompt asks for
  exactly this; Sparx's fixed-interval approach is a reasonable, simple v1 (concrete
  intervals, not a research-grade forgetting-curve model) worth copying as a starting point
  rather than over-engineering a full spaced-repetition algorithm before there's usage data
  to tune it against.
- *How Mathhub could improve on it*: Sparx is homework-only (school-assigned, weekly); Mathhub
  could make the review surface visible and student-initiated too (a "due for review" queue
  the student can see and act on directly), not just teacher-scheduled.

### Group A — scores (1–10, justification; unscored rows explained)

| Dimension | Khan Academy | IXL | ALEKS | Sparx Maths |
|---|---|---|---|---|
| Teaching quality | 7 — broad, well-documented mastery+video model | 6 — strong skill breadth, less evidence of pedagogical depth per skill | 7 — knowledge-check model is pedagogically well-reasoned | 6 — homework-reinforcement model, not primary teaching |
| Lesson experience | Not assessed (visual/hands-on claim) | Not assessed | Not assessed | Not assessed (homework-only, no lesson UI) |
| Mathematical interaction | Not assessed | Not assessed | Not assessed | Not assessed |
| Mathematical input | Not assessed | Not assessed | Not assessed | Not assessed |
| Step validation | Not assessed | Not assessed | Not assessed | Not assessed |
| Feedback | Not assessed | Not assessed | Not assessed | 6 — bookwork-code/teacher-check model documented, not an in-app auto-feedback claim |
| Misconception detection | Not assessed | Not assessed | Not assessed | Not assessed |
| Adaptivity | 7 — mastery-level + goal-setting documented | 7 — diagnostic + ongoing recommendation documented | 8 — adaptive placement *and* periodic re-check documented, more than most peers | 7 — explicit, named interval-based resurfacing |
| AI tutoring | 7 — Khanmigo is real, documented, guided (not answer-giving) | Not found in this pass | Not found in this pass | Not found in this pass |
| Mastery tracking | 7 — explicit mastery-level dashboard | 6 — diagnostic-driven, less explicit "mastery state" language | 7 — knowledge-state model | 5 — XP/completion tracking documented, not a mastery-state model |
| Retention | 6 — not a named focus beyond general mastery | Not assessed | 8 — periodic re-check is explicitly a retention mechanism | 8 — explicit spaced-interval resurfacing is the platform's core claim |
| Exam preparation | Not assessed | Not assessed | Not assessed | Not assessed |
| UX/UI | Not assessed | Not assessed | Not assessed | Not assessed |
| Mobile experience | Not assessed | Not assessed | Not assessed | Not assessed |
| Overall product coherence | 7 | 6 | 7 | 6 — strong at its one job (homework), doesn't attempt to be a full platform |

---

## Group B — Brilliant, Desmos, GeoGebra, Kikora

### Brilliant — https://brilliant.org/math/

**A. Positioning**: STEM subscription platform (math, science, CS), individual +
group/family plans. [CONFIRMED]

**B/C. Interaction model**: explicitly **no videos** — "everything is interactive" per
Brilliant's own published llms.txt. [CONFIRMED, [source](https://brilliant.org/llms.txt)]
Math is organized into paths (Foundational Math, Everyday Math, Advanced Math, Logical
Reasoning, Mind-Bending Math). Interaction style: interactive visualizations, animations,
and hands-on simulations, with drag-and-drop exercises and quizzes layered in.
[CONFIRMED/third-party-corroborated]

**Pricing**: conflicting figures across sources (App Store: $24.99/mo or $119.99/yr for US;
other third parties cite $27.99/mo, ~$30/mo, $129.48/yr) — **not independently verified**
against Brilliant's own current pricing page in this pass. One free daily lesson is
commonly cited as the free tier. A review flags that the pricing structure nudges users
toward annual commitment even when usage is inconsistent — a UX/business-model critique
worth noting, not a feature claim.

**Wrong-answer experience, visual/mobile UX**: Not assessed (visual/hands-on claim).

**Mechanic — interactive discovery and visual teaching**:
- *Problem it solves*: replaces passive video-watching with manipulation-first learning —
  the concept is discovered by interacting with it, not described and then practiced
  separately.
- *How it works*: every lesson step is itself an interactive widget (not "watch, then do a
  separate exercise") — explicitly architected with no video component at all.
- *Educational value*: directly matches the master prompt's own Part 4 philosophy
  ("Understand → Explore → Calculate...", "students must actually do mathematics") more
  closely than any other platform researched so far — Brilliant has no fallback to passive
  video the way Khan Academy, Mathhub, and most others do.
- *Weakness*: [UNKNOWN] how well this scales to Danish upper-secondary exam-specific content
  (trigonometry, statistics, regression as tested on an actual HF written exam) vs.
  Brilliant's own curriculum, which is not curriculum-aligned to any single country's exam.
- *How Mathhub should implement something similar*: this is the strongest direct argument
  for Part 6 of the master prompt (the interactive component library) over simply converting
  287 video manuscripts into read-and-click content — Brilliant's whole premise is that the
  *interaction itself* is the explanation, which is a stronger version of what this
  session's 6 new `interactive_exercise` blocks for lesson 01-01 already began doing.
- *How Mathhub could improve on it*: stay anchored to the specific HF C exam's actual
  requirements (which Brilliant deliberately is not), so "interactive and discovery-based"
  doesn't drift away from what the lesson's own learning objective and exam relevance
  demand.

### Desmos — https://www.desmos.com/

**A. Positioning**: Desmos **split into two companies in 2022**: Desmos Studio (the free
graphing calculator/math tools, desmos.com) and Desmos Classroom (now owned by **Amplify
Education**, not Desmos itself). [CONFIRMED, [source](https://amplify.com/blog/technology-in-the-math-classroom/amplify-and-desmos/)]
This matters for the master prompt's research framing, which lists Desmos as one undivided
product — current reality is two separate products under two different companies.

**C. Mathematical functionality**: free graphing calculator (functions, points, sliders,
animated graphs), available web/iOS/Android. [CONFIRMED] Desmos Classroom offers free,
teacher-built interactive activities plus an Activity Builder for making custom ones.
[CONFIRMED] Paid math curricula exist under Amplify, contact-sales pricing, free trial
lessons available. [CONFIRMED positioning; price itself not public]

**Accessibility note (self-disclosed)**: Desmos Classroom states not every activity is
accessible to every student — an explicit, vendor-acknowledged limitation, not a
third-party criticism. [CONFIRMED]

**Mechanic — dynamic graphs and mathematical exploration**:
- *Problem it solves*: makes "what happens if I change this parameter" instantly visible,
  for functions/graphs specifically — the single most mature, widely-copied pattern for
  function exploration in the whole category.
- *How it works*: live-linked sliders/expressions redraw the graph in real time; no
  "submit to see the result" step.
- *Educational value*: this is precisely Mathhub's existing `GeoGebraApplet` component's job
  already (used for `interactive_explore` content blocks) — Desmos and GeoGebra solve highly
  overlapping problems; Mathhub already has a working equivalent, not a gap.
- *Weakness*: a generic grapher, with no curriculum/exam-specific scaffolding around it (that
  has to be built by whoever embeds it — exactly what Mathhub's own content-block system
  already does by wrapping GeoGebra with `promptDa`/`setupCommands` per lesson).
- *How Mathhub should implement something similar*: no new build needed here — Mathhub
  already made the equivalent architectural choice (embed a mature, dedicated exploration
  tool rather than building a custom grapher), matching the master prompt's own Part 7.1
  guidance ("use a mature mathematical rendering/input solution... do not create a fragile
  custom parser").
- *How Mathhub could improve on it*: none identified — this is a case of "already aligned,"
  not a gap.

### GeoGebra — https://www.geogebra.org/

**A/C. Positioning and functionality**: covers geometry, algebra, graphing, statistics, and
calculus via a "Calculator Suite"; free for non-commercial use, with paid/contact-sales
options for organizations. [CONFIRMED, multiple directory sources corroborate]

**Notable, directly relevant finding — "Math Practice" section**: described as offering
step-by-step algebra exercises **with adaptive hints, immediate feedback, similar problems,
and adjustable difficulty** — i.e., GeoGebra itself (not just its graphing tool) already
ships something resembling the master prompt's own Part 8.2 hint-ladder and Part 8.4
"offer a similar question after a mistake" mechanics, bundled with the same grapher Mathhub
already embeds. [source-corroborated via directory listing, not GeoGebra's own page directly
— tag as **[INFERRED, moderate confidence]** pending a direct look at geogebra.org/practice]

**GeoGebra Classroom**: teachers see active students' work live, students join via a shared
link; some Google Classroom grade-passback integration reported. [CONFIRMED by multiple
third-party sources, not GeoGebra's own page directly]

**Wrong-answer experience (beyond the above), visual/mobile UX**: Not assessed
(visual/hands-on claim) beyond the "Math Practice" finding above.

**Mechanic — geometry and mathematical construction**:
- *Problem it solves*: gives students a real compass-and-straightedge-equivalent digital
  construction tool, not just a passive diagram.
- *How it works*: direct manipulation construction primitives (points, lines, circles,
  transformations) with live algebraic coupling (moving a point updates its coordinates/
  equations elsewhere on screen).
- *Educational value*: directly matches several named HF C subjects (Grundlæggende geometri,
  Ensvinklede trekanter, Retvinklede trekanter og Pythagoras, Trigonometri, Konstruktion af
  vilkårlige trekanter) almost one-to-one.
- *Weakness*: generic tool, no HF-C-specific scaffolding unless explicitly built around it
  (same caveat as Desmos above).
- *How Mathhub should implement something similar*: again, no new build — Mathhub already
  embeds GeoGebra itself for `interactive_explore` blocks; the open opportunity is using it
  for *more* of the geometry/trigonometry subjects than today (per the audit, it's currently
  wired into very few lessons), not building a competing tool.
- *How Mathhub could improve on it*: if the "Math Practice" adaptive-hints finding above is
  confirmed on closer inspection, that specific feature (hints+similar-problem+adjustable
  difficulty bundled with the construction tool) is worth a direct look as a reference
  implementation for Mathhub's own hint ladder, since it would be solving the identical
  problem in the identical mathematical domain Mathhub already shares a tool with.

### Kikora — https://www.kikora.no/

**A. Positioning**: Norwegian K-12 math platform, subsidiary of Inspera (an assessment-
platform company); 10+ years in the Scandinavian market. [CONFIRMED] Reported adoption:
250,000+ Norwegian pupils, 1M+ problems solved per day (vendor-reported scale claim, not
independently audited). [CONFIRMED as a vendor/press claim, not independently verified]

**E. Wrong-answer / step feedback (this platform's named mechanic) — the most directly
relevant finding in this whole research pass**: Kikora's engine gives **ongoing, line-by-line
feedback regardless of the student's solution strategy**, and flags an error at the specific
step where it occurs — explicitly contrasted against platforms that only check the final
answer. [CONFIRMED by vendor-aligned source,
[source](https://businessnorway.com/articles/edtech-helps-pupils-during-the-coronavirus-crisis)]
Company positioning explicitly frames *process*, not just the final answer, as equally
important to classroom teaching. [CONFIRMED]

**Other features**: teacher report showing all student work; GeoGebra integration reported;
one aggregator claims "adaptive exercise selection" — **tagged lower-confidence**, since this
specific claim came from a less reliable review-aggregator source, not Kikora/Inspera
directly. One dated (Jan 2022) Norwegian user review reports technical issues — old enough
that it shouldn't be weighted heavily either way today.

**Research-literature cross-reference**: the broader academic literature on this exact
problem (automated feedback on intermediate steps) describes comparable tools (e.g.
"MathCheck", which shows a counter-example when a step is invalid) — useful as a technical
reference point for *how* such engines work, even though it's not Kikora's own published
internals.

**Mechanic — intermediate calculation feedback**:
- *Problem it solves*: exactly Part 7.2/7.4 of the master prompt — validating each
  transformation a student writes, not just comparing a final answer string.
- *How it works*: per the Norwegian coverage, flags the specific incorrect step regardless
  of which valid method the student chose — implying step-validation that's
  *method-agnostic*, not a single hardcoded "correct path."
- *Educational value*: this is the single most direct, real-world precedent for the master
  prompt's most demanding technical requirement (Part 7.2's multi-step workspace, Part 7.4's
  step-level error classification) — confirmation that this is a solved problem in
  production elsewhere, not a purely theoretical ask.
- *Weakness*: [UNKNOWN] whether "regardless of solution strategy" means it tolerates *any*
  mathematically valid sequence of steps, or a bounded set of anticipated method variants —
  the public sources don't go deep enough to distinguish these, and the difference matters
  enormously for implementation cost.
- *How Mathhub should implement something similar*: this is the strongest evidence yet that
  Mathhub's "Missing" rating for Part 7 (mathematical writing engine, §2 of the audit) is
  the single highest-leverage gap to close next — every other competitor surveyed so far
  either doesn't attempt this (Khan/IXL/ALEKS/Sparx) or does it as a side effect of a
  broader tool (GeoGebra's Math Practice, not yet confirmed in depth). Kikora is the one
  platform built around this as its core differentiator.
- *How Mathhub could improve on it*: method-agnostic step validation is a hard, open
  problem — Mathhub's existing `@cortex-js/compute-engine` dependency (already installed,
  not yet wired into any exercise type per the audit) is the natural engine to prototype
  this against, starting narrow (e.g. linear-equation-solving steps, which is both an HF C
  subject — "Lineære ligninger" — and one of the more tractable cases for mechanical
  equivalence-checking) rather than attempting full generality immediately.

### Group B — scores (1–10; unscored rows explained in the methodology note)

| Dimension | Brilliant | Desmos | GeoGebra | Kikora |
|---|---|---|---|---|
| Teaching quality | 8 — interaction-first by design, no passive video fallback | Not assessed (tool, not a teaching sequence) | Not assessed | 7 — process-focused positioning, corroborated by independent research literature |
| Mathematical interaction | 8 — core differentiator, explicitly no-video | 8 — mature, industry-standard dynamic graphing | 8 — mature construction tool, broad domain coverage | Not assessed directly (focus is step-feedback, not the input interaction itself) |
| Step validation | Not assessed | n/a (not this product's job) | 6 — "Math Practice" claim is third-party-sourced, not yet confirmed first-hand | 9 — the most directly evidenced method-agnostic step-validation claim in this research pass |
| Feedback | Not assessed | n/a | 6 — same caveat as step validation above | 8 — specific, well-corroborated (independent research literature agrees this class of tool exists and works this way) |
| Adaptivity | Not found in this pass | n/a | 6 — "adjustable difficulty" claimed, not confirmed first-hand | 5 — "adaptive exercise selection" claim tagged lower-confidence |
| AI tutoring | Not found in this pass | n/a | Not found | Not found |
| Overall product coherence | 8 — focused, consistent interaction model throughout | 7 — excellent at its narrow job, now organizationally split (Studio vs. Amplify Classroom) | 7 — broad tool, less curriculum narrative on its own | 7 — focused, strong core mechanic, smaller/regional footprint |

---

## Group C — Photomath, Symbolab, Mathway, bettermarks

### Photomath — https://photomath.com/

**A. Positioning**: now a **Google product** (support pages live under support.google.com) —
worth flagging since the master prompt's benchmark list treats it as independent; ownership
has changed. [CONFIRMED, [source](https://support.google.com/photomath/answer/14328660?hl=en)]

**C. Mathematical functionality**: camera/scan-based input (printed and handwritten),
step-by-step symbolic solutions, interactive graphs, a scientific calculator; manual entry
as a fallback when scanning fails. [CONFIRMED] Scanning is explicitly fallible — messy
handwriting, poor lighting, or ambiguous word problems can produce a wrong read, per the
company's own framing repeated across reviews. [CONFIRMED pattern across sources]

**Pricing**: core step-by-step solving for symbolic math is **free** and stated to remain
so; "Photomath Plus" adds animated tutorials, deeper explanations, contextual hints, and
textbook-specific solutions, word-problem and geometry solutions. [CONFIRMED,
[source](https://support.google.com/photomath/answer/14330572?hl=bg)] Exact price not
independently confirmed (one unverified aggregator cites $9.99/mo on a site otherwise
pushing unrelated crypto content — explicitly not trusted here).

**Wrong-answer experience, visual/mobile UX**: Not assessed beyond the scan-failure mode
above (which is itself a real wrong-answer-adjacent UX finding, not visual).

**Mechanic — step-by-step explanation**:
- *Problem it solves*: makes "show your work" solutions available instantly for a huge
  range of already-posed problems (the student's own, via camera), rather than a curated
  exercise bank only.
- *How it works*: OCR/handwriting recognition → symbolic solve → step sequence; graduated
  from on-device to cloud computation over time (implying the step-generation got more
  sophisticated, not just the recognition).
- *Educational value*: genuinely strong for "I'm stuck on this specific problem right now,"
  weak as a *teaching* sequence (it is correctly understood, including by Khan Academy's own
  positioning, as the archetype of a tool that can enable copying rather than learning if used
  as a first resort).
- *Weakness*: free tier gives the full worked solution immediately with no gating — the
  master prompt's own Part 8.2 hint-ladder philosophy ("do not reveal the answer immediately
  unless requested") is the opposite of Photomath's free-tier default behavior.
- *How Mathhub should implement something similar*: Mathhub's AI-tutor pattern already
  deliberately withholds answers and guides instead (confirmed in the audit, §2) — this is
  already a considered, deliberate difference from Photomath's model, not a gap to close.
- *How Mathhub could improve on it*: none needed in the "give me the answer" direction —
  Mathhub's existing restraint here is arguably already the more defensible design for a
  curriculum-embedded product (vs. a general-purpose solver app).

### Symbolab — https://www.symbolab.com/

**C. Mathematical functionality**: type-in or photo-based input, step-by-step symbolic and
numerical solutions, "500+ calculators" claimed breadth. [CONFIRMED positioning, breadth
claim from app-store marketing copy — not independently audited] No source found describing
its accepted input syntax in detail. [UNKNOWN]

**Pricing**: conflicting third-party figures ($6.99–$15.99/month range depending on source
and tier name) — **not independently verified**; one source specifically warns of
unexpected-charge complaints on its subscription. [flagged, not a confirmed pattern — single
source]

**Wrong-answer experience, visual/mobile UX**: Not assessed.

**Mechanic — mathematical input and symbolic solutions**:
- *Problem it solves*: broad symbolic solving (not just arithmetic) with a visible step
  sequence, similar territory to Photomath but positioned more as a general computational
  tool than a camera-first mobile app.
- *How it works*: [UNKNOWN in detail] — no public source in this pass describes its parser
  or solving engine internals.
- *Educational value*: same double-edged profile as Photomath (useful when stuck, risk of
  substituting for the student's own working if used as a first resort).
- *Weakness*: locked free tier with daily limits, same general pattern as the rest of this
  cluster.
- *How Mathhub should implement something similar*: reinforces the same conclusion as
  Kikora's finding in Group B — the actually hard, valuable problem for Mathhub to solve is
  *validating the student's own written steps* against a mathematically-aware engine
  (`@cortex-js/compute-engine`, already installed, not yet wired up), not building a
  general-purpose external solver — Mathhub doesn't need to out-compete Symbolab/Mathway at
  "solve anything," it needs to out-compete them at "tell me if *my* steps are right."
- *How Mathhub could improve on it*: n/a beyond the above — different product goal.

### Mathway — https://www.mathway.com/

**A. Positioning**: Chegg-owned. [CONFIRMED] Free instant answers (type or photo), **steps
locked behind a subscription** — explicitly and consistently reported across sources as the
core paywall mechanic (not just a "nicer UI" paywall). [CONFIRMED pattern,
[source](https://www.commonsensemedia.org/app-reviews/mathway)]

**C. Mathematical functionality**: basic algebra through calculus, statistics (probability,
permutations/combinations), graphing. [CONFIRMED] Saved-problems list. [CONFIRMED]

**Pricing**: Steps (Monthly) $9.99 / Steps (Annual) $39.99 per the US App Store listing,
varies significantly by country (e.g. NZ listing showed $17.49/mo) — **regional pricing
confirmed to vary**, treat any single figure as not globally representative.

**User sentiment**: mixed — some reviewers report steps staying locked even after
subscribing (a real reported complaint, not a confirmed systemic bug — single-source
pattern). [flagged, not confirmed at scale]

**Mechanic — broad mathematical problem support** *(descriptor only, not a named
five-question mechanic in the master prompt — covered at the same positioning/functionality
depth as the others for comparability)*: broad topical coverage is the main differentiator
claimed; no distinctive pedagogical mechanic beyond "solves a wide range of problem types."

### bettermarks — https://www.bettermarks.com/

**A. Positioning**: self-described adaptive learning system replacing printed textbooks/
exercise books, automatic marking/evaluation built in. [CONFIRMED, bettermarks' own site]

**E/F. Error-pattern feedback (this platform's named mechanic)**: bettermarks states its
system detects **over 2,800 distinct error patterns** to generate personalized feedback —
the single most concrete number found in this entire research pass for "how granular does a
mature misconception taxonomy get in production." [CONFIRMED as a vendor claim —
mechanism/construction method not disclosed, [source](https://bettermarks.com)]

**Reported outcomes (vendor-claimed, not independently verified)**: 74% successful second
attempts, 71% "closed knowledge gaps." [CONFIRMED as stated by bettermarks; underlying study
methodology not found in this pass — treat as a marketing claim, not an audited result]

**Useful adjacent find — academic literature**: this search surfaced "Feedback Design
Patterns for Math Online Learning Systems" and an EDM 2026 conference paper, "When the
Finish Line Moves: Immediate Corrective Practice and Implications for Design in Digital Math
Learning" — both look like genuinely relevant academic references for designing Part 8 of
the master prompt properly (not yet read in depth this pass; flagged as worth a dedicated
follow-up read before finalizing Mathhub's own feedback-engine design).

**Wrong-answer experience, visual/mobile UX**: Not assessed beyond the error-pattern count
above.

**Mechanic — mathematical error patterns and rich input**:
- *Problem it solves*: exactly Part 8.3 of the master prompt (a misconception taxonomy) —
  bettermarks is the clearest evidence that this is meant to be a *large, specific* taxonomy
  (thousands of entries), not a short illustrative list like the master prompt's own
  15-item example list.
- *How it works*: [UNKNOWN in detail] — not disclosed publicly how patterns are authored,
  matched, or whether they're hand-curated vs. partially inferred from data.
- *Educational value*: directly validates investing in a real taxonomy rather than generic
  "wrong, try again" feedback — bettermarks' whole value proposition rests on this
  granularity.
- *Weakness*: scale (2,800 patterns) implies this is a *large, ongoing content-authoring
  investment*, not a one-time build — a realistic expectation-setter for how much work
  Part 8.3 actually represents at bettermarks' level of maturity.
- *How Mathhub should implement something similar*: start the taxonomy small and
  lesson-grounded (derived from the 287 HF C lessons' own actual content, exactly as the
  master prompt's Part 8.3 itself instructs — "derive the final misconception taxonomy from
  the 287 lesson objectives and actual exercises"), growing it incrementally per lesson as
  real exercises get authored, rather than attempting anything like 2,800 patterns up front.
- *How Mathhub could improve on it*: tie each misconception tag directly to a specific HF C
  learning objective and exam-relevance weighting (per Part 13's exam-readiness model) —
  bettermarks' public materials don't describe doing this exam-specific linkage.

### Group C — scores (1–10; unscored rows explained in the methodology note)

| Dimension | Photomath | Symbolab | Mathway | bettermarks |
|---|---|---|---|---|
| Teaching quality | 4 — solver-first, not sequence-first; itself positioned as a "stuck right now" tool | 4 — same profile | 3 — most paywalled-steps-first of this cluster | 7 — explicitly positioned as a teaching/practice replacement, not just a solver |
| Mathematical input | 7 — camera + manual, broad symbolic coverage | 7 — broad "500+ calculators" claim (unaudited) | 6 — broad topical coverage | Not assessed |
| Step validation | 5 — shows steps for *its own* solve, does not validate a student's own alternate steps | 5 — same pattern | 4 — steps paywalled entirely | Not assessed directly (error-pattern detection is feedback, not shown to be live step-by-step validation of free-form input) |
| Feedback | Not assessed | Not assessed | Not assessed | 8 — the most concretely evidenced (2,800 error patterns), though unaudited |
| Misconception detection | Not found | Not found | Not found | 8 — core differentiator, most specific claim in the entire research pass so far |
| AI tutoring | Not found as a guided-tutor claim (solver, not tutor) | Not found | Not found | Not found |
| Overall product coherence | 7 — clear, focused "solve what's in front of you" product | 6 — broad but less distinctive | 6 — broad, paywall friction reported | 7 — coherent "replace the textbook" positioning |

---

## Group D — CK-12, MatematikTutor, Magma Math, Smartick

### CK-12 — https://www.ck12.org/

**A. Positioning**: completely free (stated explicitly — "for all users... educators,
students, families or anyone"), broad K-12 subject coverage (math, science, spelling), US
curriculum-oriented. [CONFIRMED]

**D. Learning engine**: "FlexBook 2.0" adaptive practice uses machine learning to advance a
student on correct answers and suggest content based on need; built-in hints, recommendations
and feedback; dashboard progress view. [CONFIRMED, CK-12's own overview page] Question bank
reported at 150,000+ across subjects. [CONFIRMED, third-party-corroborated] An AI tool
("Flexi") exists but its interaction with Adaptive Practice specifically wasn't found in
this pass. [UNKNOWN]

**Wrong-answer experience, visual/mobile UX**: Not assessed (visual/hands-on claim).

**Mechanic — contextual tutoring and learning resources**:
- *Problem it solves*: pairs free textbook-equivalent content (FlexBooks) directly with
  adaptive practice at the end of each lesson, so practice is always contextually tied to
  what was just read — not a separate, disconnected exercise bank.
- *How it works*: ML-driven progression (advance on correct, branch to need-based content on
  incorrect), end-of-lesson placement.
- *Educational value*: the tight lesson→practice coupling is exactly Mathhub's own existing
  step-path model (video/explanation block immediately followed by a graded block in the
  same lesson) — validates that existing architectural choice rather than suggesting a new
  one.
- *Weakness*: [UNKNOWN] depth of the "suggests content based on what they need" claim — not
  clear whether this is genuine misconception-targeted remediation or simple re-practice of
  the same skill.
- *How Mathhub should implement something similar*: no structural change needed — Mathhub
  already couples content to practice at the lesson level; the gap is in *how much* adaptive
  routing happens after a wrong answer (today: none — see audit §2), not in overall lesson
  structure.
- *How Mathhub could improve on it*: be explicit about whether "need-based content" is
  actually targeted (own the distinction CK-12 is vague about), once Mathhub builds this.

### MatematikTutor — https://matematiktutor.dk/

**This is the single most directly relevant competitor researched** — a Danish platform
explicitly covering **STX, HF, and HHX** (the same three Danish upper-secondary programmes
Mathhub itself spans). [CONFIRMED via its own marketing copy, reflected in review text]

**B/D. Product**: short instructional videos paired with "intelligent quizzes with adapted
feedback." [CONFIRMED, vendor's own positioning as quoted in reviews] One reviewer
specifically praised video quality/informativeness; another found a full year's access
"expensive but worth it." [CONFIRMED as individual review statements, not a verified
consensus]

**Ownership and reliability signal**: the platform has changed ownership — a Trustpilot
reply identifies the new owner as **Viktor Lassen**, who also runs **matmedlassen.dk**.
[CONFIRMED, Trustpilot] TrustScore: 4.0 from 24 reviews — mixed. [CONFIRMED,
[source](https://nl.trustpilot.com/review/matematiktutor.dk)]

**Real, recurring complaint pattern (worth taking seriously as a direct UX lesson, not just
a competitor-specific flaw)**: multiple reviewers across 2023–2025 report **subscription
cancellation being difficult or broken** — one 2023 reviewer reported it not working "for a
long time"; the company replied it was fixed; a 2025 reviewer said cancellation now works
normally; others report being unable to cancel or being charged after cancelling, with one
saying there was no way to contact the company at all. [CONFIRMED pattern across multiple
independent Trustpilot reviewers, consistent over at least 2 years]

**Wrong-answer experience, visual/mobile UX**: Not assessed (visual/hands-on claim) — "adapted
feedback" is the vendor's own phrase; no detail on the actual mechanism found.

**Mechanic — direct Danish curriculum comparison**:
- *Problem it solves*: the only researched competitor actually teaching to the same
  curricula Mathhub targets, in Danish — the most apples-to-apples comparison available.
- *How it works*: video-first (not interaction-first like Brilliant), with quizzes layered
  on top for checking.
- *Educational value*: proves there is real, paying demand for exactly this curriculum
  combination (STX/HF/HHX) in Denmark — validates Mathhub's market, not just its pedagogy.
- *Weakness*: video-first is the same model as Mathhub's own *source material* (287
  manuscripts), but the master prompt itself (Part 5.1, Part 6) explicitly wants Mathhub to
  go beyond passive video — this is a direct, concrete point of intended differentiation,
  not an accident.
- *How Mathhub should implement something similar*: match MatematikTutor's curriculum
  breadth claim (STX/HF/HHX) as a long-term frame of reference, while this master prompt's
  own immediate scope stays HF C specifically.
- *How Mathhub could improve on it*: (1) genuinely interactive practice (per Part 6), not
  "video then quiz," and (2) — directly actionable, low-cost, high-trust-impact — make
  subscription management (if/when Mathhub has paid tiers) simple, visible, and
  self-service from day one; this is the one recurring, multi-year complaint pattern found
  anywhere in this research pass, and it's a trust/retention problem, not a pedagogy one.

### Magma Math — https://www.magmamath.com/

**C. Mathematical functionality — "visible student working" (this platform's named
mechanic)**: students write out full handwritten solutions on a digital surface (not just a
final answer); a "snap and share" flow also lets paper-based work be submitted digitally.
[CONFIRMED, Magma's own help docs,
[source](https://intercom.help/magma-math-us/en/articles/14089678-snap-and-share-student-solutions)]

**Teacher-facing**: real-time view of student work in progress ("Live Activity"), a
proficiency heatmap, automatic grading of pre-built tasks, an iPad teacher app for
on-the-go assignment creation. [CONFIRMED across multiple Magma help-center/product pages]

**Accessibility**: some features on by default, others teacher/student-toggled.
[CONFIRMED] Free; targets iPad primarily, also Windows (Microsoft Store) and browser.
[CONFIRMED]

**Wrong-answer experience, visual/mobile UX**: Not assessed beyond the above (which is
itself largely a UX/workflow claim, not visual).

**Mechanic — visible student working**:
- *Problem it solves*: the single biggest blind spot of answer-only grading — a correct
  final answer with wrong reasoning, or a wrong final answer with almost-correct reasoning,
  look identical to a system that only checks the final value. Magma makes the *process*
  itself the artifact being captured, teacher-facing.
- *How it works*: handwriting capture (not a multiple-choice/typed-answer proxy for working),
  live teacher visibility, automatic grading layered on top.
- *Educational value*: this is a teacher-facing solution to the exact problem the master
  prompt's own Part 7.4 describes for Mathhub's *system* to solve directly (distinguishing
  "correct answer, correct method" from "correct answer, invalid reasoning," etc.) — Magma
  solves it by exposing the raw work to a human, not by having the system itself judge the
  steps.
- *Weakness*: depends on a human (the teacher) actually reviewing each student's handwritten
  work — doesn't scale to immediate, automatic per-step feedback the way Kikora's
  method-agnostic step-checker (Group B) claims to.
- *How Mathhub should implement something similar*: Mathhub has no classroom/teacher-facing
  concept at all currently (confirmed in the audit — "Learners" tab is an honest empty
  state) — Magma's model assumes a teacher in the loop, which is explicitly out of scope for
  Mathhub as currently positioned (self-directed student product, no teacher account type).
- *How Mathhub could improve on it*: if Mathhub ever does build free-form written-answer
  capture (the written-practice feature already has the beginnings of this —
  `writtenPracticeResponses` exists in the schema per the audit), pairing it with an
  automated (not just human-teacher) check in the spirit of Kikora's approach would combine
  both platforms' strengths rather than requiring a human reviewer.

### Smartick — https://www.smartick.com/

**A. Positioning**: ages 4–14, short daily sessions (~15 minutes), individual
subscription, per-child pricing (no family-wide discount reported). [CONFIRMED positioning;
pricing figures conflict across sources — $34.99–$49.99/month range from one source, €39–
€49/month from others, **not independently verified** against an official current price]

**D. Learning engine**: starts with a placement session, then adapts difficulty based on
speed+correctness ("becomes more challenging as the student demonstrates mastery by
answering quickly and correctly"). [CONFIRMED, third-party review corroborated by Smartick's
own positioning] Automatic correction — explicitly marketed as removing the need for parent
involvement in checking work. [CONFIRMED, Smartick's own framing]

**Wrong-answer experience, visual/mobile UX**: Not assessed (visual/hands-on claim).

**Mechanic — short adaptive learning sessions**:
- *Problem it solves*: sustained daily engagement for young children, where a long session
  would cause fatigue/disengagement — explicitly 15 minutes/day as the core design
  constraint, not an afterthought.
- *How it works*: placement → short daily adaptive sets, difficulty tied to speed+accuracy
  jointly (not accuracy alone).
- *Educational value*: the speed+accuracy combination is a distinct adaptivity signal not
  seen described this explicitly in any other platform researched so far (most describe
  accuracy-only adaptation).
- *Weakness*: using speed as a mastery signal risks penalizing careful, methodical students
  who are correct but slower — a real pedagogical tradeoff, not just an implementation
  detail, and [UNKNOWN] whether Smartick's model accounts for this risk.
- *How Mathhub should implement something similar*: Smartick's age range (4–14) is far
  younger than Mathhub's HF C adult/upper-secondary audience, so "short daily session"
  framing is less directly applicable — HF C students can sustain longer focused sessions —
  but the underlying principle (match session length and framing to the actual audience,
  don't assume one universal session design) is worth stating explicitly in Mathhub's own
  design guidance rather than assumed.
- *How Mathhub could improve on it*: if Mathhub ever adds a speed-aware adaptivity signal,
  make the tradeoff above an explicit, stated design decision (e.g. speed informs
  *difficulty* but never gates *mastery credit* for HF C's adult audience), rather than
  importing Smartick's younger-audience assumption unexamined.

### Group D — scores (1–10; unscored rows explained in the methodology note)

| Dimension | CK-12 | MatematikTutor | Magma Math | Smartick |
|---|---|---|---|---|
| Teaching quality | 6 — free, broad, ML-adaptive practice tightly coupled to content | 6 — video-first, same model as Mathhub's own raw source material, not yet differentiated | Not assessed (a workflow tool, not a teaching sequence of its own) | 6 — short-session design is coherent for its (younger) audience |
| Adaptivity | 7 — ML-driven progression, need-based content, not fully detailed | Not assessed | n/a | 7 — speed+accuracy joint signal, a distinct approach among this research pass |
| Feedback | 6 — built-in hints/recommendations, not detailed | 6 — "adapted feedback" claimed, mechanism not disclosed | 8 — automatic grading + real-time teacher visibility, well-documented | Not assessed |
| Step validation | Not assessed | Not assessed | 9 — the clearest "capture full working, not just final answer" implementation researched, though teacher-reviewed rather than auto-validated | Not assessed |
| Retention/trust | Not assessed | **3** — recurring, multi-year, cross-reviewer cancellation/billing complaints are a genuine, confirmed trust problem, not a one-off | Not assessed | Not assessed |
| Overall product coherence | 7 — free + broad + genuinely adaptive is a strong combination | 5 — real curriculum fit (the strongest in this research pass) undercut by a real, recurring trust problem | 7 — focused, well-documented, teacher-centric tool | 6 — coherent for its stated (younger) audience, not directly comparable to HF C |

---

## Group E — Eedi, Studyly, evulpo, GIOS

### Eedi — https://www.eedi.com/

**This group's strongest, most rigorously-evidenced finding, with real academic/independent
backing — not just vendor marketing.**

**E/F. Misconception detection (this platform's named mechanic)**: built on **diagnostic
multiple-choice questions** where every wrong option is deliberately authored to reveal a
*specific* misconception (not a generic distractor). [CONFIRMED, including direct input from
the teacher who helped build the question bank,
[source](https://blogs.microsoft.com/ai/eedi-online-math-quiz)] A dynamic quiz (10 diagnostic
questions for new students) adaptively selects follow-up questions using an estimate of how
likely the student is to answer correctly, to efficiently locate knowledge gaps. [CONFIRMED]
A model has been trained specifically to **predict** likely misconceptions before a student
even answers. [CONFIRMED, Eedi's own chief data scientist]

**Important, well-evidenced limitation — directly relevant to Mathhub's own design**:
*a wrong answer is evidence of a possible misconception, not proof of one*; a **correct**
answer can hide flawed reasoning entirely, and this is **measurably harder to detect** —
research using Eedi's own data found a BERT-based model correctly identifies only **57% of
correct-answer misconceptions**, despite near-perfect classification of wrong-answer
misconceptions. [CONFIRMED, peer-reviewed/arXiv source,
[source](https://arxiv.org/pdf/2606.23205)] This directly validates the master prompt's own
Part 7.4 distinction ("correct final answer with invalid reasoning" as its own category) —
Eedi's own research confirms this specific case is the hard part, not a minor edge case.

**Independent evaluation (not vendor-self-reported)**: the UK's **Education Endowment
Foundation** evaluated Eedi (as "Diagnostic Questions") and found some reduction in teacher
homework-marking workload, but could **not** measure attainment impact due to COVID-19
disruption — and separately noted students sometimes **guessed** answers on Eedi homework.
[CONFIRMED, independent body,
[source](https://educationendowmentfoundation.org.uk/projects-and-evaluation/projects/diagnostic-questions)]

**Research dataset**: a public benchmark of 52,000+ expert-rated student explanations across
15 math questions exists from Eedi/Kaggle work — a genuinely useful external reference point
for how large a well-annotated misconception dataset looks in practice, separate from
bettermarks' "2,800 patterns" figure (Group C) — these are two different units of
measurement (annotated explanations vs. named error-pattern categories) but both point the
same direction: a real misconception system requires substantial, specific content
investment, not a short illustrative list.

**Wrong-answer experience, visual/mobile UX**: Not assessed beyond the mechanism above.

**Mechanic — misconception detection**:
- *Problem it solves*: exactly Part 8.3 — but with unusually strong, independently-sourced
  evidence (both an academic paper and an EEF evaluation) about where this class of system
  actually works well (wrong-answer classification) and where it doesn't (correct-answer
  flawed reasoning).
- *How it works*: distractor-design-time authoring (each wrong option = a specific
  misconception) + adaptive question selection + a predictive model layered on top.
- *Educational value*: the clearest, best-evidenced precedent in this entire research pass
  for *how* to actually build a misconception taxonomy (author distractors deliberately, not
  as an afterthought) rather than just *that* one should exist.
- *Weakness*: confirmed, specific, and important — correct-answer misconception detection
  is a genuinely harder, less-solved problem than wrong-answer detection, even for a
  well-resourced system with real ML behind it. Also: student guessing undermines diagnostic
  validity regardless of how good the underlying model is (an EEF finding, not a hypothetical
  concern).
- *How Mathhub should implement something similar*: when authoring the `interactive_exercise`
  content (this session's own new block type) or any future knowledge_check/quiz_set content,
  **deliberately author each wrong option to represent a specific, named misconception**
  (exactly the convention this session already used without naming it as such — e.g. the
  01-01 exercises' distractors like "√2 is negative" and "√2 can't be placed on a number
  line" were each written to represent a distinct, real misconception, not arbitrary wrong
  answers) — Eedi's practice validates formalizing this as an explicit authoring convention
  going forward (tag each option with a misconception ID at authoring time), not just doing
  it implicitly.
- *How Mathhub could improve on it*: be explicit, from the start, that mastery/misconception
  signals from a correct answer are *weaker evidence* than from a wrong one (per Eedi's own
  57% finding) — e.g. don't silently treat "got it right first try" as strong evidence of
  true understanding without some corroborating signal (a method the master prompt's own
  Part 9.3 already gestures at: "success after several hints must not count the same as
  independent success" — Eedi's finding extends this same caution to success *without*
  hints, too, if the reasoning itself was never actually checked).

### Studyly — https://studyly.com/

**A. Positioning**: Austrian, B2B/platform-provider oriented — explicitly markets itself to
*publishers and assessment providers* and schools, not primarily direct-to-consumer.
[CONFIRMED, studyly.com/business] 10,000+ practice examples claimed in consumer-facing app
listings; self-study + homework/quiz use case also exists for individual learners.
[CONFIRMED via app-store listings]

**Functionality**: interactive math question types (built for integration into others'
platforms) plus a teacher-facing environment automating routine work and tracking
individual skill development. [CONFIRMED, studyly.com/business]

**Everything else (pricing, adaptivity detail, wrong-answer experience, visual/mobile
UX)**: Not found in this pass / Not assessed — this was the thinnest-evidenced platform
researched; a dedicated follow-up look at studyly.com/business and its app-store listings
directly would be needed for a fuller picture.

### evulpo — https://evulpo.com/

**A. Positioning**: K-12, strongest apparent footprint in **Switzerland/German-speaking
Europe and the UK** (pages found reference both Swiss schools and UK curriculum alignment).
[CONFIRMED] Pedagogical concept developed with **University of Zurich and EPFL**
collaboration, per the company's own claim. [CONFIRMED as a vendor claim, not independently
verified] Over 300,000 students claimed (self-reported). [CONFIRMED as a vendor claim]

**D. Learning engine**: content organized as learning paths — theory first, then exercises
at **three difficulty levels**, with feedback. [CONFIRMED, evulpo's own families page]
AI-powered learning environment, adapted to the specific curriculum. [CONFIRMED positioning,
mechanism not detailed]

**Pricing**: basic access stated to remain free; a separate paid subscription exists for
homework/exam help. [CONFIRMED, evulpo's own vision/families pages] GDPR-compliance stated.
[CONFIRMED]

**Wrong-answer experience, visual/mobile UX**: Not assessed — no independent reviews found
(a Trustpilot listing exists but returned no usable review text in this pass).

**Mechanic descriptor only** (not one of the master prompt's named five-question mechanics):
the **three-level difficulty tier per exercise set** is a distinct, concretely-described
structural pattern worth noting on its own — a simple, explicit difficulty ladder presented
to the student up front (not hidden inside an adaptive algorithm), which is a different
(and more transparent, if less personalized) design choice than the adaptive-engine
platforms elsewhere in this research (IXL, ALEKS, Smartick). Worth weighing for Mathhub's
own Part 11.3 difficulty progression: an explicit, visible level choice vs. an invisible
adaptive one are both legitimate designs with different tradeoffs (transparency/control vs.
personalization/automation), and evulpo is the clearest example of the visible-levels
approach among everything researched.

### GIOS — https://gioschool.com/

**A. Positioning**: origin appears to be **Ukrainian** (one of its own pages claims to be
"the only platform in Ukraine" using its methods), with a separate US-facing site; grades
range cited inconsistently across its own pages (5–11, 5th–9th, and 5th–8th all appear on
different pages — **an internal inconsistency in the vendor's own marketing**, flagged as a
real finding, not a research gap). [CONFIRMED inconsistency across GIOS's own pages]

**Functionality**: "theory and a variety of tasks for each topic," short interactive videos,
gamification/game-like elements layered on top, positioned as a *supplement* to school
curriculum rather than a replacement. [CONFIRMED, GIOS's own positioning]

**School package**: adds reporting/statistics visible to parents and administrators;
onboarding is coordinator-mediated (a human sales/setup step), not fully self-service.
[CONFIRMED]

**Claimed outcomes (vendor-reported, internally inconsistent)**: one page claims "class A
improved 30% in a semester" (a single-experiment anecdote, not a controlled study); a
different page on the same company's US site claims "an average increase in grades of our
students: 43%" — **two different, uncorroborated effectiveness figures from the same
company, on different pages, with no shared methodology disclosed.** [CONFIRMED
inconsistency, both figures vendor-self-reported]

**Wrong-answer experience, visual/mobile UX**: Not assessed.

**Mechanic descriptor only**: gamification-forward, video+theory+tasks structure — the most
game-like/badge-oriented positioning of any platform in this entire research pass (relevant
to the master prompt's own explicit "do not make the application childish... too many
badges" caution in Part 20 — GIOS is the clearest example in this research of the kind of
tone Mathhub's own Part 20 rules were written to avoid for an HF/adult-learner-inclusive
audience).

### Group E — scores (1–10; unscored rows explained in the methodology note)

| Dimension | Eedi | Studyly | evulpo | GIOS |
|---|---|---|---|---|
| Teaching quality | 7 — diagnostic-first design is pedagogically well-reasoned and independently studied | Not assessed (B2B infrastructure, not a direct teaching product of its own) | 6 — theory-then-leveled-exercises is a coherent, legible structure | 5 — gamification-forward, gradebook-style claims not independently corroborated |
| Misconception detection | **9 — the best-evidenced platform in this entire research pass**, including a named, quantified limitation (57%) | Not assessed | Not assessed | Not assessed |
| Adaptivity | 7 — adaptive question selection toward knowledge gaps, independently evaluated (EEF) | Not assessed | 6 — three explicit difficulty levels (transparent, not hidden-adaptive) | Not found |
| Feedback | Not assessed beyond misconception detection itself | Not assessed | 6 — "feedback" claimed per exercise, mechanism not detailed | Not assessed |
| Evidence quality / trustworthiness of claims | 9 — only platform in this entire research pass backed by both a peer-reviewed paper and an independent (EEF) evaluation | Not assessed (too little found to judge) | 5 — university-collaboration claim stated but not independently verified | **2 — internally inconsistent effectiveness and grade-range claims across its own marketing pages** |
| Overall product coherence | 8 | Not assessed (unclear product shape from public sources) | 6 | 4 — coherent surface product, undercut by inconsistent self-reported claims |

---

## Cross-platform synthesis (all 20 platforms)

**Strongest, most directly actionable findings, ranked by relevance to Mathhub's actual
next decisions:**

1. **Method-agnostic step validation is the single highest-leverage, least-solved gap.**
   Kikora (Group B) is real-world proof this is solvable in production; Eedi's own research
   (Group E) proves *why* it's hard (correct answers can hide wrong reasoning, and this is
   measurably harder to detect than wrong-answer misconceptions). Mathhub's own
   `@cortex-js/compute-engine` dependency is already the right tool, already installed, not
   yet wired into anything (confirmed in the audit). This is the master prompt's own Part 7
   — and now independently corroborated as the right thing to prioritize.
2. **A real misconception taxonomy is a large, ongoing content investment, not a one-time
   build** — bettermarks' 2,800 patterns and Eedi's 52,000+ rated explanations are two
   different units of measurement pointing at the same conclusion. Mathhub should start this
   small and lesson-grounded (exactly as the master prompt's own Part 8.3 already instructs)
   and expect it to grow for as long as new lessons get real exercises.
3. **Deliberately-authored wrong answers (each distractor = one named misconception) is a
   formalizable authoring convention**, not a vague aspiration — this session's own 01-01
   exercises already did this informally; Eedi's practice argues for making it an explicit,
   tagged convention going forward.
4. **MatematikTutor is the one competitor that actually matches Mathhub's exact curriculum
   scope** (STX/HF/HHX, Danish) — and its biggest documented weakness is a multi-year,
   cross-reviewer subscription/cancellation trust problem, not a pedagogy one. If/when
   Mathhub has paid tiers, simple and visible subscription self-service is a cheap,
   high-confidence differentiator with direct evidence behind it (unlike most pedagogy
   claims in this research, which are vendor-self-reported and harder to verify).
5. **Brilliant is the strongest existing proof that "no video, interaction is the
   explanation" works as a complete pedagogical model** — directly validating the direction
   this session's own six new `interactive_exercise` blocks already took for lesson 01-01,
   rather than defaulting to "convert manuscripts to read-and-click text."
6. **Desmos and GeoGebra solve a problem Mathhub has already solved the same way**
   (embedding a mature, dedicated tool rather than building a custom grapher/construction
   tool) — this is a case of "already aligned," worth stating plainly rather than treating
   as an open gap.
7. **Evidence quality varies enormously across this field.** Eedi is the only platform with
   independent (non-vendor) evaluation and peer-reviewed research behind its claims found in
   this pass. Several platforms (GIOS most clearly) have internally inconsistent
   self-reported effectiveness figures. This should inform how much weight Mathhub's own
   team puts on any single competitor's marketing claims going forward, including ones not
   explicitly flagged above.

**What this research does *not* yet cover** (explicitly out of scope for this pass, flagged
for Phase 3's blueprint to address rather than silently assumed): exact current pricing for
any platform (every figure above is either unverified or explicitly flagged as conflicting
across sources); actual visual design/UI quality for any platform (requires live product
access, not available via text search); mobile-specific interaction ergonomics for any
platform (same constraint).
