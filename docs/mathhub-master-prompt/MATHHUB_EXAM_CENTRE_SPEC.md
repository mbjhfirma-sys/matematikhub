# Mathhub — Exam Centre Spec (Master Prompt, Part 13)

This document exists because Part 13 of the master prompt explicitly forbids building out
exam-centre specifics until the *actual* official HF Matematik C examination requirements are
verified against the Danish Ministry of Children and Education (Børne- og
Undervisningsministeriet / UVM) — not assumed, not inferred from secondary sources. That
verification was the one hard gate carried unresolved through this session's earlier Phases
1–5. It is now done, against primary sources, fetched and read directly (not summarized
secondhand).

## Sources (primary, fetched directly 2026-11-28)

- **Læreplan** (the binding curriculum): Bilag 16A, *Matematik C – toårig hf, august 2024*.
  https://www.uvm.dk/media/0e1jxnvs/240613-matematik-c-toaarig-hf-august-2024.pdf (4 pages;
  read in full)
- **Vejledning** (the Ministry's explanatory guidance to that curriculum, newest revision):
  *Vejledning til læreplan i matematik C, hf, November 2025*.
  https://uvm.dk/media/du3lwyfe/251124-vejledning-til-laereplan-i-matematik-c-hf-november-2025-v2.pdf
  (34 pages; searched for aid/tool-policy detail, not read cover-to-cover — the læreplan is
  the binding document and already states the core facts below)
- **Formelsamling** (official formula collection, HF C-niveau, September 2024):
  https://www.uvm.dk/media/jyaiijac/250410-matematisk-formelsamling-hf-c-niveau-september-2024-2024-laereplan.pdf
  (32 pages; read in full — "Prøvesættet er underlagt ophavsret", so Mathhub's own
  formelsamling re-expresses the same formulas in its own notation rather than reproducing
  the booklet, same as before this session)
- **Vejledende enkeltopgaver** (Ministry sample tasks, HF C 2024, 46 pages):
  https://www.uvm.dk/media/bjwp0ahr/240924-vejledende-enkeltopgaver-matematik-c-hf-2024-v2.pdf
  — fetched and skimmed for structure this session, not deeply mined; re-fetch this URL for a
  follow-up pass on mock-exam question style/difficulty calibration (the extracted text wasn't
  kept — `.tmp/` is scratch, not a cache — but the fetch-and-extract method is: download, then
  `pypdf`'s `PdfReader(path).pages[i].extract_text()`, exactly as used for the other 3 PDFs
  above).
- Both the læreplan and the November-2025 vejledning are listed on UVM's own current HF
  curriculum index (https://www.uvm.dk/gymnasiale-uddannelser/fag-og-laereplaner/hf-laereplaner)
  as of this fetch — the best available confirmation that August-2024/November-2025 is the
  currently governing pair, not a superseded one. **Not independently cross-checked**: whether
  a newer bekendtgørelse (executive order) or an updated "hjælpemiddeloversigt" (aids overview,
  referenced by the vejledning but not fetched) has been issued since. If either appears before
  exam-centre work proceeds further, re-verify against it first.

## Kernestof (core curriculum — exact, from the læreplan §2.2)

- **Tal og algebra**: hele/rationale/reelle tal, regningsarternes hierarki, simpel algebraisk
  manipulation, potens og rod; ligningsløsning (analytisk, grafisk, digital); procent- og
  rentesregning (relativ vækst, vækstrate, fremskrivningsfaktor, renteformlen).
- **Geometri og trigonometri**: ensvinklede og retvinklede trekanter, Pythagoras' sætning,
  sinus/cosinus/tangens **anvendt på retvinklede trekanter** (not general triangles),
  konstruktion af vilkårlige trekanter med dynamisk geometriprogram.
- **Funktioner**: funktionsbegrebet, lineære funktioner og eksponentialfunktioner (grafisk
  forløb), elementære egenskaber ved log₁₀, modellering med regression.
- **Sandsynlighedsregning og statistik**: deskriptiv statistik (ugrupperet/grupperet),
  sandsynlighed og symmetrisk sandsynlighedsfelt, kombinatorik (kombinationer).
- **Supplerende stof**: ~10% of teaching time, new topics/methods that extend the above — not
  itself specified (chosen per class/teacher).

**What this confirms is *not* in scope at C-level** (material for not over-building): the law
of sines/cosines or the trigonometric triangle-area formula (½ab·sin C) for general triangles,
second-degree polynomials/the quadratic formula, differentiation, integration, vectors, the
normal distribution, binomial distribution, hypothesis testing. Several of these appeared in
Mathhub's formula-collection data under a same-named "C-niveau" — see "Corrections made this
session" below.

## Skriftlig prøve (written exam)

- Centrally set (centralt stillet), **3 hours total**, in **two 1.5-hour parts** (delprøve 1 +
  delprøve 2).
- **Delprøve 1**: the *only* permitted aid is the centrally-issued formula collection, and it
  must be a "ren" (clean/unannotated) copy supplied by the institution — no calculator, no CAS,
  no digital tools at all.
- **Delprøve 2**: digital tools are assumed available — function visualization, spreadsheets,
  numerical solving, and general symbol manipulation via CAS (læreplan §3.3). Beyond that,
  "alle hjælpemidler" within the limits of the exam executive order and its separate
  "hjælpemiddeloversigt" (not fetched this pass — see Sources).
- Students get both parts at the start but may only begin part 2's extra aids once part 1's
  time is up and every student has handed in part 1.
- Based on the kernestof above; other topics may appear if the task text itself supplies the
  needed background.

## Mundtlig prøve (oral exam)

- **Individual** exam (current læreplan is unambiguous on this — see "resolved discrepancy"
  below), ~**24 minutes preparation**, ~**24 minutes exam time**.
- Drawn from a **broadly formulated exam question** ("bredt formuleret eksamensspørgsmål")
  within topics the class has actually covered.
- At least **8 distinct exam questions** must exist, collectively covering the faglige mål,
  kernestof, and supplerende stof in substance — **at least one question must be grounded in
  the supplerende stof**. Questions are published well in advance of the exam.
- Structure: the student presents their answer to the drawn question, followed by a deeper
  subject conversation between student and examiner on the overall topic.

**Resolved discrepancy**: this session's initial web search surfaced conflicting secondary
descriptions — some schools describing a two-part (group + individual) oral exam, others
giving 20 vs. 24 minutes. Reading the actual August-2024 læreplan directly resolves this: it
describes one individual exam, ~24/24 minutes, full stop. The two-part/group description
traces to an **October-2022** vejledning for a now-superseded curriculum revision. Mathhub's
own `src/lib/oral-exam/service.ts` already encodes `prepMinutes`/`examMinutes` as 24 for C/B
and 30 for A, with a comment citing "real durations from the curriculum" — **this is already
correct** and needed no change.

## Bedømmelseskriterier (assessment criteria — exact, from the læreplan §4.3)

One grade per exam, from a holistic assessment (no points rubric) against how well the
performance meets §2.1's faglige mål.

**Skriftlig prøve** — vægt på evnen til at:
- anvende grundlæggende matematiske begreber, teorier og metoder i problemløsning og modellering
- forstå og anvende matematisk symbol- og formelsprog
- benytte og oversætte mellem repræsentationer af matematiske objekter
- anvende digitale værktøjer til modellering og matematisk problemløsning
- opstille, bearbejde og fortolke enkle matematiske modeller samt diskutere modellers
  anvendelse og rækkevidde
- læse og anvende enkle tekster med matematikfagligt indhold
- formidle emner med matematikfagligt indhold

**Mundtlig prøve** — vægt på evnen til at:
- beskrive grundlæggende matematiske begreber, teorier og metoder
- gennemføre enkle matematiske ræsonnementer
- forstå og anvende matematisk symbol- og formelsprog
- formidle et emne med matematikfagligt indhold

A "readiness score" feature (Part 13.2) should be framed around these four/seven criteria
directly, not an invented generic rubric — and should stay honest that the real exam gives one
holistic grade, not a weighted sum of sub-scores.

## Corrections made this session (not just findings — fixed)

**`src/lib/formelsamling/data.ts` was serving the wrong curriculum's formula collection to
every HF student.** It was transcribed from **STX's** formula collections (a different
gymnasium programme), and its "C-niveau" didn't match HF C's actual kernestof — it included
the law of sines/cosines and the trigonometric triangle-area formula (not in HF C at all), and
the page's own copy claimed this was "samme indhold som den formelsamling, du må bruge til
eksamen" (the same content as what you're allowed to use in your exam) while silently
defaulting non-STX students to **STX B-niveau**, two levels off. Both the wrong-programme and
wrong-level mismatches are now fixed: `FORMELSAMLING_HF_C` is transcribed from the actual
official HF C booklet (fetched and read above), and the page/browser component no longer has
the STX B/A/C level-switcher at all, since this product doesn't offer an STX track to switch
to. The original STX data is kept (renamed `FORMELSAMLING_STX_C/B/A`) as real, sourced, unused
reserve content rather than deleted, in case an STX track is ever added.

## Gaps confirmed, not yet fixed

- **`src/lib/mock-exam/service.ts`'s duration model doesn't mirror the real two-part
  structure.** It derives `durationMinutes` from `questions.length × 10`, with no concept of a
  formula-collection-only part 1 vs. a tools-allowed part 2, and no enforcement of which aids
  are available when. A faithful mock written exam needs two timed phases with different
  allowed-tool states, not just a single timer. Scoped as its own task — this is a real feature
  change, not a one-line fix like the formelsamling correction above.
- **`.tmp/enkeltopgaver.txt`** (the Ministry's own sample tasks) hasn't been mined yet for
  calibrating mock-exam question difficulty/style against genuine exam register — a natural
  next step once the above duration-model fix exists to put real two-part mock exams into.
- The separate "hjælpemiddeloversigt" (aids overview) referenced by the vejledning for
  delprøve 2's exact tool boundaries was not fetched — if Mathhub ever needs to state
  precisely which named tools/apps are or aren't allowed (beyond "CAS, spreadsheets, numerical
  solving"), fetch that document specifically before asserting anything more precise.

## What this unblocks

Per the master prompt's own Part 13 framing, nothing in the exam centre should have proceeded
past what already existed until this verification was real. It now is. The P2 roadmap items
gated on this ("deeper exam-readiness modeling", "expanded oral-exam practice") can now be
scoped against real requirements rather than deferred indefinitely — though they remain P2,
not reprioritized to P0/P1 by this document alone.
