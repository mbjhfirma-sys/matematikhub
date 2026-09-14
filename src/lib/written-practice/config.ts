import type { WrittenPracticeConfig } from "@/lib/db/schema";

export type ClientWrittenPracticeField =
  | { key: string; labelDa: string; kind: "text" }
  | { key: string; labelDa: string; kind: "equation"; equationLatex: string };

export type ClientWrittenPracticeConfig = {
  promptDa: string;
  fields: ClientWrittenPracticeField[];
  selfCheckItemsDa: string[];
};

/** Strips solutionX before the config reaches the client — same rule as
 * toClientQuestion for question_versions.answerKey. Not a server action
 * (no DB access, no auth needed), so it can't live in actions.ts — every
 * export from a "use server" file must itself be an async server action. */
export function toClientWrittenPracticeConfig(
  config: WrittenPracticeConfig,
): ClientWrittenPracticeConfig {
  return {
    promptDa: config.promptDa,
    selfCheckItemsDa: config.selfCheckItemsDa,
    fields: config.fields.map((f): ClientWrittenPracticeField =>
      f.kind === "equation"
        ? { key: f.key, labelDa: f.labelDa, kind: "equation", equationLatex: f.equationLatex }
        : f,
    ),
  };
}
