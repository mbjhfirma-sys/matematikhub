/**
 * Extracts the number-line parameters a legacy, package-imported
 * `structured_task` block's own `promptDa` describes in prose — engineering-
 * efficiency-and-architecture-correction directive §1's own named example
 * ("a number-line exercise should contain an actual interactive number
 * line rather than three generic answer fields").
 *
 * These blocks have no structured params to render from (unlike a
 * generated family's own `params` object) — only the Danish sentence a
 * human/import script originally wrote. A real sample of the live
 * "numberline" componentKey content in the database shows the large
 * majority follow one consistent template ("Start ved X på tallinjen.
 * Flyt A enheder til <retning> og derpå B [enheder] til <retning>.") and a
 * minority do not (e.g. a pure reasoning/rubric prompt about temperature
 * change, with no number-line geometry to draw at all). Returning `null`
 * for anything that doesn't match this exact template is deliberate and
 * final — never guess a start/move from a differently-worded prompt, since
 * a wrong guess would show the student an actively misleading diagram,
 * worse than showing none.
 */
export type NumberLineMovementSequence = { start: number; moves: number[] };

const MOVEMENT_PROMPT_PATTERN =
  /Start ved (-?\d+) på tallinjen\.\s*Flyt (\d+)\s*enheder?\s*til (højre|venstre) og derpå (\d+)\s*(?:enheder?\s*)?til (højre|venstre)\./i;

function signedMove(amount: string, direction: string): number {
  const magnitude = Number(amount);
  return direction.toLowerCase() === "venstre" ? -magnitude : magnitude;
}

export function parseNumberLineMovementPrompt(promptDa: string): NumberLineMovementSequence | null {
  const match = MOVEMENT_PROMPT_PATTERN.exec(promptDa);
  if (!match) return null;
  const [, startText, amount1, direction1, amount2, direction2] = match;
  const start = Number(startText);
  if (!Number.isFinite(start)) return null;
  return { start, moves: [signedMove(amount1, direction1), signedMove(amount2, direction2)] };
}
