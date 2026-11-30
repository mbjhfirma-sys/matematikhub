import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { validateGraphTaskParameters } from "@/lib/validation/graph-task";
import { solveTriangleTask } from "@/lib/validation/triangle-task";
import { computeStat } from "@/lib/validation/statistics-task";
import { computeProbabilityStat } from "@/lib/validation/probability-task";
import type { InteractiveExerciseContent, KnowledgeCheckOption, QuizSetQuestion } from "@/lib/db/schema";
import { answerFieldStructuralIssues } from "./answer-kinds";

/**
 * Deterministic structural + mathematical validation for authored content —
 * the gate the master prompt asks for ("AI must not be the sole authority
 * for objectively gradable mathematical answers... use deterministic
 * mathematical validation wherever possible"). Every check here is a plain
 * assertion over the content's own data, or a call into an already-trusted
 * validator (`validateLinearEquationStep`) — nothing here calls an LLM, and
 * nothing here should ever need to. Used by:
 *  - `tests/curriculum-validation.test.ts`, as a regression test over every
 *    currently-published lesson's content;
 *  - the curriculum pipeline's publish-gate (`tools/curriculum-pipeline/`),
 *    which must not publish a lesson this rejects.
 */

export type ContentValidationIssue = { field: string; message: string };
export type ContentValidationResult = { valid: boolean; issues: ContentValidationIssue[] };

function ok(): ContentValidationResult {
  return { valid: true, issues: [] };
}
function fail(issues: ContentValidationIssue[]): ContentValidationResult {
  return { valid: false, issues };
}

function exactlyOneCorrect(options: { id: string; isCorrect: boolean }[], field: string): ContentValidationIssue[] {
  const correct = options.filter((o) => o.isCorrect);
  if (correct.length === 1) return [];
  return [{ field, message: `expected exactly 1 correct option, found ${correct.length}` }];
}

export function validateKnowledgeCheckOptions(options: KnowledgeCheckOption[]): ContentValidationResult {
  const issues = exactlyOneCorrect(options, "options");
  return issues.length ? fail(issues) : ok();
}

export function validateQuizSetQuestions(questions: QuizSetQuestion[]): ContentValidationResult {
  const issues: ContentValidationIssue[] = [];
  const seenPrompts = new Set<string>();
  for (const q of questions) {
    issues.push(...exactlyOneCorrect(q.options, `questions.${q.id}.options`));
    const normalized = q.promptDa.trim().toLowerCase();
    if (seenPrompts.has(normalized)) {
      issues.push({ field: `questions.${q.id}`, message: "duplicate question prompt within this quiz_set" });
    }
    seenPrompts.add(normalized);
  }
  return issues.length ? fail(issues) : ok();
}

export function validateInteractiveExerciseContent(content: InteractiveExerciseContent): ContentValidationResult {
  const issues: ContentValidationIssue[] = [];

  switch (content.kind) {
    case "equation_steps": {
      // Re-solving the stated equation via the same trusted validator the
      // student's own submissions go through is the deterministic check —
      // if it comes back arithmetic_slip/invalid/uncertain, the authored
      // solutionX doesn't actually match startEquationLatex.
      const check = validateLinearEquationStep({
        studentStepLatex: content.startEquationLatex,
        correctSolutionX: content.solutionX,
      });
      if (check.result === "arithmetic_slip" || check.result === "invalid_transformation" || check.result === "uncertain") {
        issues.push({
          field: "solutionX",
          message: `"${content.startEquationLatex}" does not solve to solutionX=${content.solutionX} (${check.result}: ${check.detailDa})`,
        });
      }
      break;
    }

    case "set_membership":
      if (!content.sets.some((s) => s.id === content.correctSetId)) {
        issues.push({ field: "correctSetId", message: `"${content.correctSetId}" is not one of the listed sets` });
      }
      break;

    case "card_select":
      if (!content.cards.some((c) => c.id === content.correctCardId)) {
        issues.push({ field: "correctCardId", message: `"${content.correctCardId}" is not one of the listed cards` });
      }
      break;

    case "visual_choice": {
      issues.push(...exactlyOneCorrect(content.options, "options"));
      for (const o of content.options) {
        if (!content.explanationsDa[o.id]?.trim()) {
          issues.push({ field: "explanationsDa", message: `missing explanation for option "${o.id}"` });
        }
      }
      break;
    }

    case "sentence_completion":
      for (const s of content.sentences) {
        issues.push(...exactlyOneCorrect(s.options, `sentences.${s.id}.options`));
      }
      break;

    case "classification":
      for (const item of content.items) {
        if (!content.sets.some((s) => s.id === item.correctSetId)) {
          issues.push({ field: `items.${item.id}`, message: `correctSetId "${item.correctSetId}" is not one of the listed sets` });
        }
      }
      break;

    case "ordering": {
      const itemIds = new Set(content.items.map((i) => i.id));
      const correctIsPermutation =
        content.correctOrder.length === content.items.length &&
        new Set(content.correctOrder).size === content.items.length &&
        content.correctOrder.every((id) => itemIds.has(id));
      if (!correctIsPermutation) {
        issues.push({ field: "correctOrder", message: "correctOrder is not a permutation of every item's id" });
      }
      const initialIsPermutation =
        content.initialOrder.length === content.items.length &&
        new Set(content.initialOrder).size === content.items.length &&
        content.initialOrder.every((id) => itemIds.has(id));
      if (!initialIsPermutation) {
        issues.push({ field: "initialOrder", message: "initialOrder is not a permutation of every item's id" });
      }
      break;
    }

    // Structural soundness only (parseable equations/expressions,
    // non-degenerate fractions, non-empty collections) — this does not
    // re-derive the authored answer from its generating parameters, which
    // this module has no access to; that deeper mathematical cross-check is
    // the supplied package's own verify.py, already run independently
    // (see MATHHUB_QA_REPORT.md).
    case "structured_task": {
      if (content.fields.length === 0) {
        issues.push({ field: "fields", message: "structured_task has no fields" });
        break;
      }
      for (const f of content.fields) {
        for (const message of answerFieldStructuralIssues(f.field, f.label)) {
          issues.push({ field: f.label, message });
        }
      }
      break;
    }

    case "graph_task": {
      if (content.parameters.length === 0) issues.push({ field: "parameters", message: "no parameters defined" });
      if (content.targetPoints.length === 0) issues.push({ field: "targetPoints", message: "no target points defined" });
      for (const p of content.parameters) {
        if (!(p.min < p.max)) issues.push({ field: `parameters.${p.name}`, message: "min must be less than max" });
        if (!(p.step > 0)) issues.push({ field: `parameters.${p.name}`, message: "step must be positive" });
      }
      if (issues.length > 0) break;

      // Not just "does this parse" — actually confirms the task is
      // solvable within the authored slider ranges, by brute-forcing every
      // combination through the same function the student's own submission
      // is checked against (validateGraphTaskParameters). Small grids only
      // (a handful of parameters, each with a bounded range/step) — this is
      // not meant to scale to many parameters, matching the task's own
      // "drag a couple of sliders" design.
      const grids = content.parameters.map((p) => {
        const values: number[] = [];
        for (let v = p.min; v <= p.max + 1e-9; v += p.step) values.push(Math.round(v / p.step) * p.step);
        return { name: p.name, values };
      });
      const totalCombinations = grids.reduce((acc, g) => acc * g.values.length, 1);
      if (totalCombinations > 200_000) {
        issues.push({ field: "parameters", message: `parameter grid too large to verify solvability (${totalCombinations} combinations)` });
        break;
      }

      function* combinations(index: number, acc: Record<string, number>): Generator<Record<string, number>> {
        if (index === grids.length) {
          yield { ...acc };
          return;
        }
        for (const v of grids[index].values) {
          acc[grids[index].name] = v;
          yield* combinations(index + 1, acc);
        }
      }

      let solvable = false;
      for (const candidate of combinations(0, {})) {
        if (validateGraphTaskParameters(content.functionTemplate, candidate, content.targetPoints)) {
          solvable = true;
          break;
        }
      }
      if (!solvable) {
        issues.push({
          field: "targetPoints",
          message: "no combination of parameter values within the authored slider ranges satisfies every target point",
        });
      }
      break;
    }

    case "triangle_task": {
      if (content.rightAngleVertex === content.givenAngleVertex) {
        issues.push({ field: "givenAngleVertex", message: "must differ from rightAngleVertex" });
      }
      if (content.knownSideRole === content.unknownSideRole) {
        issues.push({ field: "unknownSideRole", message: "must differ from knownSideRole" });
      }
      if (!(content.givenAngleDegrees > 0 && content.givenAngleDegrees < 90)) {
        issues.push({ field: "givenAngleDegrees", message: "must be strictly between 0 and 90" });
      }
      if (!(content.knownSideValue > 0)) {
        issues.push({ field: "knownSideValue", message: "must be a positive number" });
      }
      if (issues.length > 0) break;

      // A right triangle is fully determined by its right angle, one more
      // angle, and one side (ASA) — if solveTriangleTask can't derive a
      // real, finite, positive triangle from these exact givens, the
      // content is broken (not just "hard"), unlike graph_task's grid
      // search over a range of possible values.
      if (!solveTriangleTask(content)) {
        issues.push({ field: "knownSideValue", message: "the given angle and side do not determine a valid triangle" });
      }
      break;
    }

    case "statistics_task": {
      if (content.dataset.length === 0) {
        issues.push({ field: "dataset", message: "dataset is empty" });
      } else if (!content.dataset.every((v) => Number.isFinite(v))) {
        issues.push({ field: "dataset", message: "dataset contains a non-finite value" });
      }
      if (content.askFor.length === 0) {
        issues.push({ field: "askFor", message: "askFor is empty — nothing for the student to do" });
      }
      if (issues.length > 0) break;

      // Every requested statistic must actually compute to a finite
      // number from this dataset — catches e.g. an iqr/quartile request
      // on too small a dataset producing NaN.
      for (const stat of content.askFor) {
        if (!Number.isFinite(computeStat(content.dataset, stat))) {
          issues.push({ field: "askFor", message: `"${stat}" does not compute to a finite value for this dataset` });
        }
      }
      break;
    }

    case "probability_task": {
      if (content.trials.length === 0) {
        issues.push({ field: "trials", message: "trials is empty" });
      } else if (!content.trials.includes(content.successLabel)) {
        issues.push({ field: "successLabel", message: `"${content.successLabel}" never occurs in trials` });
      }
      if (!(content.theoreticalProbability >= 0 && content.theoreticalProbability <= 1)) {
        issues.push({ field: "theoreticalProbability", message: "must be between 0 and 1" });
      }
      if (content.askFor.length === 0) {
        issues.push({ field: "askFor", message: "askFor is empty — nothing for the student to do" });
      }
      if (issues.length > 0) break;

      for (const stat of content.askFor) {
        if (!Number.isFinite(computeProbabilityStat(content, stat))) {
          issues.push({ field: "askFor", message: `"${stat}" does not compute to a finite value` });
        }
      }
      break;
    }
  }

  return issues.length ? fail(issues) : ok();
}
