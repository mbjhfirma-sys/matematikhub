# Mathhub — HF Matematik C Curriculum Inventory (Master Prompt, Part 2.4)

Structural inventory of all 287 imported lessons, grouped by the curriculum's own 24 `hovedemne` (main subjects), generated directly from `tools/data/hf-matematik-c-287.json` — not hand-transcribed, so it can't silently drift from the real import data.

**Correction (2026-12-05, Session Handover checkpoint)**: real counts, re-verified directly against the live database via `tools/curriculum-pipeline/status-report.ts`: **60 published**, **1 awaiting human publish approval**, **0 failing validation**, **226 unprocessed**, out of 287. Chapters 01–06 ("Tal og grundlæggende regning" through "Formler og formelomskrivning", 47 lessons) are fully published; chapters 07–22 have 1–2 lessons each from the "representative lesson per domain" effort. See `SESSION_HANDOVER.md` at the repo root for the full per-chapter table and an important clarification: "published" (pipeline stage) is a different axis from "Priority G migrated" (a later structural quality pass) — don't conflate the two when reading the corrections below, which predate that distinction being made explicit.

**Correction (2026-11-29)**: this document previously said "3 lessons authored" — verified directly against the live database, that was stale. Real counts as of that pass: **18 published**, **3 awaiting human publish approval**, **0 failing validation**, **266 unprocessed**.

**Second correction (2026-11-29, same day)**: the user published `HF-MAT-C-05-07/08/09` directly. A second controlled batch (20 lessons, chapters 1–4) was then imported from the package, surfacing and fixing two real grading bugs (Python-syntax answer fields silently mis-parsed; a hardcoded variable whitelist missing real content variables) — see `MATHHUB_QA_REPORT.md`'s third addendum for the full trail. Real counts now: **21 published**, **20 awaiting human publish approval**, **0 failing validation**, **246 unprocessed**.

**The single most important correction this pass makes**: a second source of real content was found and is already partly in use — `/Users/magnus1970/Downloads/Mathhub_Complete_Curriculum_Package` (`VALIDATION_REPORT.json` status: `PASS`; 287 lessons, 2,583 tasks, 34,110 assertions, 704 independently math-cross-checked tasks — this is the exact package the master prompt's own Part 2 numbers describe, and it already physically exists). 31 of this repo's 287 lessons were imported from it via `tools/curriculum-pipeline/import-package-lesson.ts`, not hand-authored from scratch. **This changes the realistic path to full 287-lesson coverage**: for most of the 246 remaining lessons, the content already exists, independently validated, in this package — the remaining work is controlled, batch-by-batch *import and review*, not fresh pedagogical authoring. See `MATHHUB_GAP_ANALYSIS.md` and `MATHHUB_IMPLEMENTATION_ROADMAP.md` for what this changes about priority.

**The publish-review tension is resolved**: the package's own `README.md` says explicitly "every lesson is a draft pending review" and "keep drafts unpublished until reviewed." `import-package-lesson.ts` v2 (2026-11-29) now submits every import for human review (`submitForReview`) instead of publishing directly, matching that policy — the same gate the `equation_steps` AI pipeline already used. The 11 lessons imported under v1 were deliberately left published, not retroactively touched.

**What this is**: a complete list of every lesson that exists, with its real learning objective (`laeringsmaal`) for the three originally hand-authored lessons, and an honest flag for which lessons have real content and from which source.
**What this is not**: the master prompt's own Part 2.4 also asks for a per-lesson concept/misconception/activity mapping. Fabricating that for the 246 lessons no one has pedagogically reviewed yet would violate the master prompt's own evidence standards worse than not having the document at all — so that mapping is filled in only for the three originally hand-authored lessons below (the ones with genuinely bespoke, lesson-specific interaction design), not invented for the package-imported or domain-proof lessons, and not for the rest.

**Total**: 287 lessons across 24 hovedemner. **Published**: 21. **Awaiting publish approval**: 20. **Unprocessed**: 246.

## Per-lesson concept/misconception/activity mapping — the three bespoke hand-authored lessons

### HF-MAT-C-01-01 — Talmængder (Tal og grundlæggende regning)

- **Læringsmål**: Eleven skal forstå forskellen mellem naturlige tal, hele tal, rationale tal og reelle tal. Eleven skal kunne placere forskellige tal i de relevante talmængder og forstå, hvordan talmængderne hænger sammen. Eleven skal eksempelvis kunne forklare, hvorfor 5 er et helt tal, hvorfor ½ er et rationalt tal, og hvorfor √2 er et reelt, men ikke rationalt tal.

- **Built**: 6 interactive_exercise blocks (set_membership, visual_choice, card_select, sentence_completion, classification, ordering) — bespoke interaction types, not from the package.

### HF-MAT-C-05-06 — Ligninger med flere regnetrin (Lineære ligninger)

- **Læringsmål**: Eleven skal kunne løse førstegradsligninger, hvor flere ligningsregler skal anvendes efter hinanden. Eleven skal eksempelvis kunne løse 3x+7=22 ved først at trække 7 fra på begge sider og derefter dividere med 3. Eleven skal kunne dokumentere hvert trin.

- **Built**: 3 hand-authored `equation_steps` blocks (skills bridge: `demonstrated_supported` evidence) **plus 9 package-imported `structured_task` blocks** (componentKey: `balance`) added alongside them — `import-package-lesson.ts` preserves prior hand-authoring rather than overwriting it, per its own reconciliation rule.

### HF-MAT-C-16-02 — Pythagoras' sætning (Retvinklede trekanter og Pythagoras)

- **Læringsmål**: Eleven skal forstå sammenhængen
a^2+b^2=c^2
i en retvinklet trekant. Eleven skal forstå den geometriske betydning af kvadraterne på trekantens sider, og at c i denne notation er hypotenusen.

- **Built**: 1 interactive_explore (GeoGebra) + 1 quiz_set — bespoke, not from the package.

## Package-imported lessons (31, via `import-package-lesson.ts`)

Each below has exactly 9 `structured_task` blocks (worked example, exploration, guided practice, 6 independent drills — `verify.py`'s own `len(tasks)==9` check), rendered through one generic multi-field UI keyed by `componentKey`, not yet a bespoke visual per interaction type. Passed the deterministic structural/mathematical gate (`validateInteractiveExerciseContent`) and the package's own independent math cross-checks; **not yet individually pedagogically reviewed**.

**First batch (11), imported under v1 — published directly, left as-is (not retroactive):**

| Code | Underemne | componentKey |
|---|---|---|
| HF-MAT-C-02-01 | Hvad er en brøk? | fraction |
| HF-MAT-C-02-03 | Addition af brøker | fraction |
| HF-MAT-C-05-01 | Hvad er en ligning? | balance |
| HF-MAT-C-07-01 | Hvad betyder procent? | percent |
| HF-MAT-C-09-01 | Hvad er en funktion? | graph |
| HF-MAT-C-10-01 | Hvad er en lineær funktion? | graph |
| HF-MAT-C-14-01 | Geometriske grundbegreber | geometry |
| HF-MAT-C-14-13 | Cirklens areal og omkreds | geometry |
| HF-MAT-C-19-01 | Hvad er statistik? | statistics |
| HF-MAT-C-21-01 | Hvad er kombinatorik? | counting |
| HF-MAT-C-22-01 | Hvad er sandsynlighed? | probability |

**Second batch (20), imported under v2, 2026-11-29 — `awaiting_review`, not published; chapters 1–4, catalogue order. 2 of these (03-02, 03-03) failed on the first attempt and were fixed — see `MATHHUB_QA_REPORT.md`'s third addendum:**

| Code | Underemne | componentKey |
|---|---|---|
| HF-MAT-C-01-02 | Tallinjen og negative tal | numberline |
| HF-MAT-C-01-03 | De fire regningsarter | arithmetic |
| HF-MAT-C-01-04 | Regning med negative tal | numberline |
| HF-MAT-C-01-05 | Regningsarternes hierarki | arithmetic |
| HF-MAT-C-01-06 | Decimaltal og forskellige repræsentationer af tal | fraction |
| HF-MAT-C-01-07 | Afrunding og præcision | numberline |
| HF-MAT-C-02-02 | Forkortelse og forlængelse af brøker | fraction |
| HF-MAT-C-02-04 | Subtraktion af brøker | fraction |
| HF-MAT-C-02-05 | Multiplikation af brøker | fraction |
| HF-MAT-C-02-06 | Division af brøker | fraction |
| HF-MAT-C-02-07 | Brøker med bogstaver | algebra |
| HF-MAT-C-03-01 | Hvad er en potens? | arithmetic |
| HF-MAT-C-03-02 | Potensregneregler | algebra |
| HF-MAT-C-03-03 | Nulte og negative eksponenter | algebra |
| HF-MAT-C-03-04 | Kvadratrødder | geometry |
| HF-MAT-C-03-05 | Kubikrødder og n-te rødder | geometry |
| HF-MAT-C-03-06 | Potensligninger | algebra |
| HF-MAT-C-03-07 | Videnskabelig notation | arithmetic |
| HF-MAT-C-04-01 | Hvad er en variabel? | algebra |
| HF-MAT-C-04-02 | Algebraiske udtryk | algebra |

## Domain-proof lessons (first real use of a new interaction kind, 4)

Each proves out one new bespoke interaction kind against a real lesson (per the master prompt's own Phase 6 "prove narrow, then generalize" instruction), independent of the package.

| Code | Underemne | Kind |
|---|---|---|
| HF-MAT-C-10-09 | Bestemmelse af forskrift ud fra to punkter | graph_task + structured_task |
| HF-MAT-C-17-07 | Sinus i en retvinklet trekant | triangle_task × 2 |
| HF-MAT-C-19-11 | Nedre og øvre kvartil | statistics_task × 2 |
| HF-MAT-C-22-10 | Teoretisk og frekventiel sandsynlighed | probability_task × 2 |

## Published, resolved from a prior `validation_failed` state (3)

All three were previously `validation_failed` for an operational reason (a missing `ANTHROPIC_API_KEY`, not a math problem — see `MATHHUB_QA_REPORT.md`), which also surfaced and fixed a real bug in `generate-equation-steps.ts` (it read `response.content[0]` unconditionally, which is the `claude-sonnet-5-5` extended-thinking block, not the text block). Regenerated after the fix, passed the deterministic gate, independently re-verified by hand, and **published by the user directly** on 2026-11-29 (the agent could not self-approve its own generated content — a hard system boundary, not a choice).

| Code | Underemne | Exercises |
|---|---|---|
| HF-MAT-C-05-07 | Ligninger med x på begge sider | 2 equation_steps (5x-1=3x+17 → x=9; 7x-5=3x+19 → x=6) |
| HF-MAT-C-05-08 | Ligninger med parenteser | 2 equation_steps (5(x+2)=3x-4 → x=-7; 8-2(x-3)=x+2 → x=4) |
| HF-MAT-C-05-09 | Ligninger med brøker | 2 equation_steps (x/3+x/4=14 → x=24; x/5+2=x/2-1 → x=10) |

## Awaiting human publish approval (20 — the second package-import batch)

See the "Second batch" table above for the full list (chapters 1–4, componentKey per lesson). All passed the deterministic gate and `submitForReview`; none have been individually pedagogically reviewed yet.

## Full structural inventory (all 287 lessons)

### 1. Tal og grundlæggende regning (7 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-01-01 | Talmængder | ✅ published |
| HF-MAT-C-01-02 | Tallinjen og negative tal |  |
| HF-MAT-C-01-03 | De fire regningsarter |  |
| HF-MAT-C-01-04 | Regning med negative tal |  |
| HF-MAT-C-01-05 | Regningsarternes hierarki |  |
| HF-MAT-C-01-06 | Decimaltal og forskellige repræsentationer af tal |  |
| HF-MAT-C-01-07 | Afrunding og præcision |  |

### 2. Brøkregning (7 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-02-01 | Hvad er en brøk? | ✅ published (package) |
| HF-MAT-C-02-02 | Forkortelse og forlængelse af brøker |  |
| HF-MAT-C-02-03 | Addition af brøker | ✅ published (package) |
| HF-MAT-C-02-04 | Subtraktion af brøker |  |
| HF-MAT-C-02-05 | Multiplikation af brøker |  |
| HF-MAT-C-02-06 | Division af brøker |  |
| HF-MAT-C-02-07 | Brøker med bogstaver |  |

### 3. Potenser og rødder (7 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-03-01 | Hvad er en potens? |  |
| HF-MAT-C-03-02 | Potensregneregler |  |
| HF-MAT-C-03-03 | Nulte og negative eksponenter |  |
| HF-MAT-C-03-04 | Kvadratrødder |  |
| HF-MAT-C-03-05 | Kubikrødder og n-te rødder |  |
| HF-MAT-C-03-06 | Potensligninger |  |
| HF-MAT-C-03-07 | Videnskabelig notation |  |

### 4. Algebra og bogstavregning (7 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-04-01 | Hvad er en variabel? |  |
| HF-MAT-C-04-02 | Algebraiske udtryk |  |
| HF-MAT-C-04-03 | Reduktion af algebraiske udtryk |  |
| HF-MAT-C-04-04 | Multiplikation ind i parenteser |  |
| HF-MAT-C-04-05 | Minus foran parenteser |  |
| HF-MAT-C-04-06 | Multiplikation af to parenteser |  |
| HF-MAT-C-04-07 | Indsættelse af tal i algebraiske udtryk |  |

### 5. Lineære ligninger (13 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-05-01 | Hvad er en ligning? | ✅ published (package) |
| HF-MAT-C-05-02 | Hvad er en førstegradsligning? |  |
| HF-MAT-C-05-03 | Ligningsregler og balanceprincippet |  |
| HF-MAT-C-05-04 | Ligninger med addition og subtraktion |  |
| HF-MAT-C-05-05 | Ligninger med multiplikation og division |  |
| HF-MAT-C-05-06 | Ligninger med flere regnetrin | ✅ published (hand-authored + package) |
| HF-MAT-C-05-07 | Ligninger med x på begge sider | ⏳ awaiting publish approval |
| HF-MAT-C-05-08 | Ligninger med parenteser | ⏳ awaiting publish approval |
| HF-MAT-C-05-09 | Ligninger med brøker | ⏳ awaiting publish approval |
| HF-MAT-C-05-10 | Kontrol af ligningens løsning |  |
| HF-MAT-C-05-11 | Grafisk ligningsløsning |  |
| HF-MAT-C-05-12 | Ligningsløsning med CAS |  |
| HF-MAT-C-05-13 | Opstilling af ligninger ud fra tekst |  |

### 6. Formler og formelomskrivning (6 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-06-01 | Hvad er en formel? |  |
| HF-MAT-C-06-02 | Indsættelse i formler |  |
| HF-MAT-C-06-03 | Isolering af en variabel |  |
| HF-MAT-C-06-04 | Formler med brøker |  |
| HF-MAT-C-06-05 | Formler med potenser og rødder |  |
| HF-MAT-C-06-06 | Opstilling af formler fra virkeligheden |  |

### 7. Procentregning (10 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-07-01 | Hvad betyder procent? | ✅ published (package) |
| HF-MAT-C-07-02 | Beregning af en procentdel |  |
| HF-MAT-C-07-03 | Beregning af procentandelen |  |
| HF-MAT-C-07-04 | Beregning af den oprindelige størrelse |  |
| HF-MAT-C-07-05 | Vækstrate |  |
| HF-MAT-C-07-06 | Fremskrivningsfaktor |  |
| HF-MAT-C-07-07 | Procentvis stigning og fald |  |
| HF-MAT-C-07-08 | Beregning af procentvis ændring |  |
| HF-MAT-C-07-09 | Gentagne procentvise ændringer |  |
| HF-MAT-C-07-10 | Procent og procentpoint |  |

### 8. Rentesregning (10 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-08-01 | Hvad er rente? |  |
| HF-MAT-C-08-02 | Rentes rente |  |
| HF-MAT-C-08-03 | Kapitalfremskrivningsformlen |  |
| HF-MAT-C-08-04 | Udledning af renteformlen |  |
| HF-MAT-C-08-05 | Beregning af startkapital |  |
| HF-MAT-C-08-06 | Beregning af renten |  |
| HF-MAT-C-08-07 | Beregning af antal terminer |  |
| HF-MAT-C-08-08 | Omregning mellem månedlig og årlig rente |  |
| HF-MAT-C-08-09 | Negativ rente |  |
| HF-MAT-C-08-10 | Sammenligning af to opsparinger |  |

### 9. Funktionsforståelse (13 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-09-01 | Hvad er en funktion? | ✅ published (package) |
| HF-MAT-C-09-02 | Uafhængig og afhængig variabel |  |
| HF-MAT-C-09-03 | Funktionsnotation og forskrifter |  |
| HF-MAT-C-09-04 | Koordinatsystemet |  |
| HF-MAT-C-09-05 | Beregning af funktionsværdier |  |
| HF-MAT-C-09-06 | Værditabeller |  |
| HF-MAT-C-09-07 | Fra funktionsforskrift til graf |  |
| HF-MAT-C-09-08 | Aflæsning af funktionsværdier |  |
| HF-MAT-C-09-09 | Bestemmelse af x ud fra en funktionsværdi |  |
| HF-MAT-C-09-10 | Repræsentationsformer |  |
| HF-MAT-C-09-11 | Relevante intervaller og grafvinduer |  |
| HF-MAT-C-09-12 | Nulpunkter og skæring med akserne |  |
| HF-MAT-C-09-13 | Skæring mellem to funktioner |  |

### 10. Lineære funktioner (18 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-10-01 | Hvad er en lineær funktion? | ✅ published (package) |
| HF-MAT-C-10-02 | Hældningskoefficienten a |  |
| HF-MAT-C-10-03 | Begyndelsesværdien b |  |
| HF-MAT-C-10-04 | Voksende, aftagende og konstante funktioner |  |
| HF-MAT-C-10-05 | Aflæsning af a og b på grafen |  |
| HF-MAT-C-10-06 | Beregning af hældningskoefficient ud fra to punkter |  |
| HF-MAT-C-10-07 | Bevis for topunktsformlen |  |
| HF-MAT-C-10-08 | Beregning af begyndelsesværdien |  |
| HF-MAT-C-10-09 | Bestemmelse af forskrift ud fra to punkter | ✅ published (domain proof) |
| HF-MAT-C-10-10 | Bestemmelse af forskrift ud fra hældning og ét punkt |  |
| HF-MAT-C-10-11 | Tegning af lineære funktioner |  |
| HF-MAT-C-10-12 | Lineær vækst og tilvækster |  |
| HF-MAT-C-10-13 | Nulpunkt for en lineær funktion |  |
| HF-MAT-C-10-14 | Parallelle linjer |  |
| HF-MAT-C-10-15 | Undersøgelse af et punkt på en graf |  |
| HF-MAT-C-10-16 | Skæringspunkt mellem to lineære funktioner |  |
| HF-MAT-C-10-17 | Opstilling af lineære modeller |  |
| HF-MAT-C-10-18 | Sammenligning af lineære modeller |  |

### 11. Eksponentielle funktioner (21 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-11-01 | Hvad er en eksponentiel funktion? |  |
| HF-MAT-C-11-02 | Fremskrivningsfaktoren a |  |
| HF-MAT-C-11-03 | Begyndelsesværdien b |  |
| HF-MAT-C-11-04 | Voksende og aftagende eksponentielle funktioner |  |
| HF-MAT-C-11-05 | Sammenhæng mellem fremskrivningsfaktor og vækstrate |  |
| HF-MAT-C-11-06 | Beregning af funktionsværdier |  |
| HF-MAT-C-11-07 | Eksponentielle værditabeller |  |
| HF-MAT-C-11-08 | Grafen for en eksponentiel funktion |  |
| HF-MAT-C-11-09 | Beregning af fremskrivningsfaktor ud fra to punkter |  |
| HF-MAT-C-11-10 | Beregning af begyndelsesværdien |  |
| HF-MAT-C-11-11 | Bestemmelse af forskrift ud fra to punkter |  |
| HF-MAT-C-11-12 | Eksponentiel vækst over flere enheder |  |
| HF-MAT-C-11-13 | Hvad er en fordoblingskonstant? |  |
| HF-MAT-C-11-14 | Grafisk bestemmelse af fordoblingskonstanten |  |
| HF-MAT-C-11-15 | Beregning af fordoblingskonstanten |  |
| HF-MAT-C-11-16 | Hvad er en halveringskonstant? |  |
| HF-MAT-C-11-17 | Grafisk bestemmelse af halveringskonstanten |  |
| HF-MAT-C-11-18 | Beregning af halveringskonstanten |  |
| HF-MAT-C-11-19 | Udledning af fordoblings- og halveringsformler |  |
| HF-MAT-C-11-20 | Opstilling af eksponentielle modeller |  |
| HF-MAT-C-11-21 | Sammenligning af lineær og eksponentiel vækst |  |

### 12. Logaritmer (6 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-12-01 | Hvad er en logaritme? |  |
| HF-MAT-C-12-02 | Sammenhæng mellem potenser og logaritmer |  |
| HF-MAT-C-12-03 | Logaritmereglen for potenser |  |
| HF-MAT-C-12-04 | Løsning af eksponentialligninger |  |
| HF-MAT-C-12-05 | Eksponentialligninger med begyndelsesværdi |  |
| HF-MAT-C-12-06 | Logaritmer i praktiske modeller |  |

### 13. Regression og matematisk modellering (13 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-13-01 | Hvad er en matematisk model? |  |
| HF-MAT-C-13-02 | Data og punktplot |  |
| HF-MAT-C-13-03 | Hvad er regression? |  |
| HF-MAT-C-13-04 | Lineær regression |  |
| HF-MAT-C-13-05 | Eksponentiel regression |  |
| HF-MAT-C-13-06 | Valg mellem lineær og eksponentiel model |  |
| HF-MAT-C-13-07 | Observeret værdi og modelværdi |  |
| HF-MAT-C-13-08 | Absolut afvigelse |  |
| HF-MAT-C-13-09 | Relativ afvigelse |  |
| HF-MAT-C-13-10 | Vurdering af modellens kvalitet |  |
| HF-MAT-C-13-11 | Interpolation og ekstrapolation |  |
| HF-MAT-C-13-12 | Prognoser og fremskrivninger |  |
| HF-MAT-C-13-13 | Modellens anvendelighed og rækkevidde |  |

### 14. Grundlæggende geometri (15 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-14-01 | Geometriske grundbegreber | ✅ published (package) |
| HF-MAT-C-14-02 | Vinkler |  |
| HF-MAT-C-14-03 | Trekantens opbygning og notation |  |
| HF-MAT-C-14-04 | Forskellige typer trekanter |  |
| HF-MAT-C-14-05 | Vinkelsummen i en trekant |  |
| HF-MAT-C-14-06 | Bevis for trekantens vinkelsum |  |
| HF-MAT-C-14-07 | Trekantens omkreds |  |
| HF-MAT-C-14-08 | Trekantens areal |  |
| HF-MAT-C-14-09 | Trekantens højde |  |
| HF-MAT-C-14-10 | Medianen i en trekant |  |
| HF-MAT-C-14-11 | Vinkelhalveringslinjen |  |
| HF-MAT-C-14-12 | Midtnormalen |  |
| HF-MAT-C-14-13 | Cirklens areal og omkreds | ✅ published (package) |
| HF-MAT-C-14-14 | Areal af parallelogram og trapez |  |
| HF-MAT-C-14-15 | Rumfang og overfladeareal |  |

### 15. Ensvinklede trekanter (6 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-15-01 | Hvad er ensvinklede trekanter? |  |
| HF-MAT-C-15-02 | Tilsvarende sider |  |
| HF-MAT-C-15-03 | Skalafaktor |  |
| HF-MAT-C-15-04 | Beregning af ukendte sidelængder |  |
| HF-MAT-C-15-05 | Ensvinklede trekanter i virkeligheden |  |
| HF-MAT-C-15-06 | Skalafaktor, omkreds og areal |  |

### 16. Retvinklede trekanter og Pythagoras (7 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-16-01 | Den retvinklede trekant |  |
| HF-MAT-C-16-02 | Pythagoras' sætning | ✅ published (hand-authored) |
| HF-MAT-C-16-03 | Bevis for Pythagoras' sætning |  |
| HF-MAT-C-16-04 | Beregning af hypotenusen |  |
| HF-MAT-C-16-05 | Beregning af en katete |  |
| HF-MAT-C-16-06 | Pythagoras i sammensatte figurer |  |
| HF-MAT-C-16-07 | Praktiske anvendelser af Pythagoras |  |

### 17. Trigonometri (20 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-17-01 | Hvad er trigonometri? |  |
| HF-MAT-C-17-02 | Hosliggende og modstående katete |  |
| HF-MAT-C-17-03 | Hvad er enhedscirklen? |  |
| HF-MAT-C-17-04 | Cosinus i enhedscirklen |  |
| HF-MAT-C-17-05 | Sinus i enhedscirklen |  |
| HF-MAT-C-17-06 | Tangens i enhedscirklen |  |
| HF-MAT-C-17-07 | Sinus i en retvinklet trekant | ✅ published (domain proof) |
| HF-MAT-C-17-08 | Cosinus i en retvinklet trekant |  |
| HF-MAT-C-17-09 | Tangens i en retvinklet trekant |  |
| HF-MAT-C-17-10 | Hvorfor virker sinus, cosinus og tangens? |  |
| HF-MAT-C-17-11 | Valg mellem sinus, cosinus og tangens |  |
| HF-MAT-C-17-12 | Beregning af sidelængder med sinus |  |
| HF-MAT-C-17-13 | Beregning af sidelængder med cosinus |  |
| HF-MAT-C-17-14 | Beregning af sidelængder med tangens |  |
| HF-MAT-C-17-15 | Beregning af vinkler med invers sinus |  |
| HF-MAT-C-17-16 | Beregning af vinkler med invers cosinus |  |
| HF-MAT-C-17-17 | Beregning af vinkler med invers tangens |  |
| HF-MAT-C-17-18 | Aflæsning af trigonometriske tabelværdier |  |
| HF-MAT-C-17-19 | Løsning af en retvinklet trekant |  |
| HF-MAT-C-17-20 | Trigonometri i praktiske situationer |  |

### 18. Konstruktion af vilkårlige trekanter (11 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-18-01 | Skitsetegning af trekanter |  |
| HF-MAT-C-18-02 | Dynamiske geometriske konstruktioner |  |
| HF-MAT-C-18-03 | Tre kendte sider – SSS |  |
| HF-MAT-C-18-04 | To sider og den mellemliggende vinkel – SVS |  |
| HF-MAT-C-18-05 | En side og to hosliggende vinkler – VSV |  |
| HF-MAT-C-18-06 | To vinkler og en ikke-mellemliggende side – VVS |  |
| HF-MAT-C-18-07 | To sider og en ikke-mellemliggende vinkel – SSV |  |
| HF-MAT-C-18-08 | Måling af sider og vinkler |  |
| HF-MAT-C-18-09 | Måling af areal, højde og median |  |
| HF-MAT-C-18-10 | Sammensatte geometriske konstruktioner |  |
| HF-MAT-C-18-11 | Dokumentation af en geometrisk konstruktion |  |

### 19. Ugrupperet statistik (21 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-19-01 | Hvad er statistik? | ✅ published (package) |
| HF-MAT-C-19-02 | Ugrupperede observationer |  |
| HF-MAT-C-19-03 | Hyppighed |  |
| HF-MAT-C-19-04 | Frekvens |  |
| HF-MAT-C-19-05 | Kumuleret frekvens |  |
| HF-MAT-C-19-06 | Søjlediagram |  |
| HF-MAT-C-19-07 | Middelværdi og gennemsnit |  |
| HF-MAT-C-19-08 | Middelværdi ud fra en hyppighedstabel |  |
| HF-MAT-C-19-09 | Median |  |
| HF-MAT-C-19-10 | Forskellen mellem median og middelværdi |  |
| HF-MAT-C-19-11 | Nedre og øvre kvartil | ✅ published (domain proof) |
| HF-MAT-C-19-12 | Kvartilsæt |  |
| HF-MAT-C-19-13 | Udvidet kvartilsæt |  |
| HF-MAT-C-19-14 | Variationsbredde |  |
| HF-MAT-C-19-15 | Kvartilbredde |  |
| HF-MAT-C-19-16 | Outliers |  |
| HF-MAT-C-19-17 | Hvad er et boksplot? |  |
| HF-MAT-C-19-18 | Tegning af boksplot |  |
| HF-MAT-C-19-19 | Aflæsning og fortolkning af boksplot |  |
| HF-MAT-C-19-20 | Sammenligning af to boksplot |  |
| HF-MAT-C-19-21 | Statistik med digitale værktøjer |  |

### 20. Grupperet statistik (16 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-20-01 | Hvad er grupperede observationer? |  |
| HF-MAT-C-20-02 | Intervaller og intervalbredde |  |
| HF-MAT-C-20-03 | Intervalhyppighed |  |
| HF-MAT-C-20-04 | Intervalfrekvens |  |
| HF-MAT-C-20-05 | Kumuleret frekvens for grupperede observationer |  |
| HF-MAT-C-20-06 | Intervalmidtpunkt |  |
| HF-MAT-C-20-07 | Middelværdi for grupperede observationer |  |
| HF-MAT-C-20-08 | Histogram |  |
| HF-MAT-C-20-09 | Forskellen mellem histogram og søjlediagram |  |
| HF-MAT-C-20-10 | Hvad er en sumkurve? |  |
| HF-MAT-C-20-11 | Aflæsning af median på en sumkurve |  |
| HF-MAT-C-20-12 | Aflæsning af kvartiler på en sumkurve |  |
| HF-MAT-C-20-13 | Fraktiler |  |
| HF-MAT-C-20-14 | Bestemmelse af procentandele fra en sumkurve |  |
| HF-MAT-C-20-15 | Procentandel mellem to værdier |  |
| HF-MAT-C-20-16 | Undersøgelse af statistiske påstande |  |

### 21. Kombinatorik (12 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-21-01 | Hvad er kombinatorik? | ✅ published (package) |
| HF-MAT-C-21-02 | Systematisk optælling |  |
| HF-MAT-C-21-03 | Additionsprincippet |  |
| HF-MAT-C-21-04 | Multiplikationsprincippet |  |
| HF-MAT-C-21-05 | Kombination af additions- og multiplikationsprincippet |  |
| HF-MAT-C-21-06 | Fakultet |  |
| HF-MAT-C-21-07 | Rækkefølgens betydning |  |
| HF-MAT-C-21-08 | Hvad er en kombination? |  |
| HF-MAT-C-21-09 | Kombinationsformlen |  |
| HF-MAT-C-21-10 | Argumentation for kombinationsformlen |  |
| HF-MAT-C-21-11 | Pascals trekant |  |
| HF-MAT-C-21-12 | Kombinatoriske problemer i virkeligheden |  |

### 22. Sandsynlighedsregning (17 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-22-01 | Hvad er sandsynlighed? | ✅ published (package) |
| HF-MAT-C-22-02 | Tilfældige eksperimenter |  |
| HF-MAT-C-22-03 | Udfald og udfaldsrum |  |
| HF-MAT-C-22-04 | Hændelser |  |
| HF-MAT-C-22-05 | Sandsynlighedsfelt |  |
| HF-MAT-C-22-06 | Sandsynlighedstabeller |  |
| HF-MAT-C-22-07 | Beregning af en manglende sandsynlighed |  |
| HF-MAT-C-22-08 | Symmetrisk sandsynlighedsfelt |  |
| HF-MAT-C-22-09 | Gunstige og mulige udfald |  |
| HF-MAT-C-22-10 | Teoretisk og frekventiel sandsynlighed | ✅ published (domain proof) |
| HF-MAT-C-22-11 | Sandsynligheden for enten det ene eller det andet udfald |  |
| HF-MAT-C-22-12 | Den modsatte hændelse |  |
| HF-MAT-C-22-13 | Sandsynligheden for både det ene og det andet udfald |  |
| HF-MAT-C-22-14 | Gentagne tilfældige forsøg |  |
| HF-MAT-C-22-15 | Udfaldstabeller og sandsynlighedstræer |  |
| HF-MAT-C-22-16 | Kombinatorik i sandsynlighedsregning |  |
| HF-MAT-C-22-17 | Gennemsnitlig gevinst i et spil |  |

### 23. Matematiske metoder og eksamensforberedelse (16 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-23-01 | Matematisk symbolsprog |  |
| HF-MAT-C-23-02 | Brug af formelsamlingen |  |
| HF-MAT-C-23-03 | Matematisk problemløsning |  |
| HF-MAT-C-23-04 | Matematiske ræsonnementer |  |
| HF-MAT-C-23-05 | Hvad er et matematisk bevis? |  |
| HF-MAT-C-23-06 | Undersøgende matematik |  |
| HF-MAT-C-23-07 | Matematisk modellering trin for trin |  |
| HF-MAT-C-23-08 | Brug af CAS-værktøjer |  |
| HF-MAT-C-23-09 | Brug af regneark |  |
| HF-MAT-C-23-10 | Korrekt skriftlig matematikbesvarelse |  |
| HF-MAT-C-23-11 | Skriftlig eksamen – delprøve 1 |  |
| HF-MAT-C-23-12 | Skriftlig eksamen – delprøve 2 |  |
| HF-MAT-C-23-13 | Mundtlig eksamen |  |
| HF-MAT-C-23-14 | Forståelse af matematiske opgaveformuleringer |  |
| HF-MAT-C-23-15 | Typiske matematiske fejl |  |
| HF-MAT-C-23-16 | Matematikkens anvendelse i andre fag og professioner |  |

### 24. Supplerende stof (8 lessons)

| Code | Underemne | Authored |
|---|---|---|
| HF-MAT-C-24-01 | Budget og privatøkonomi |  |
| HF-MAT-C-24-02 | Lån, renter og afdrag |  |
| HF-MAT-C-24-03 | Annuitetsopsparing |  |
| HF-MAT-C-24-04 | Annuitetslån |  |
| HF-MAT-C-24-05 | Det gyldne snit |  |
| HF-MAT-C-24-06 | Indsamling og analyse af egne data |  |
| HF-MAT-C-24-07 | Befolkningsvækst og samfundsudvikling |  |
| HF-MAT-C-24-08 | Matematik i naturvidenskaben |  |
