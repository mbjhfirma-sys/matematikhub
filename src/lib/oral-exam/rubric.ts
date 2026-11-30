/**
 * The real oral-exam karakterbeskrivelse (grade descriptor) matrix — not a
 * generic rubric, the actual official text, condensed for on-screen
 * self-assessment. Source: A-niveau vejledning §5.1.3 (the same 3-dimension
 * shape is used at every level; the guidance itself notes the *expected
 * level* reading each description scales up from C to A — see the
 * synthesized report's "Grading uses one scale" section — this UI shows
 * the same text at every level rather than three separately-worded sets,
 * since the official guidance doesn't give level-specific wording, only a
 * stricter reading of the same words at higher levels).
 */
export type SelfGrade = "12" | "7" | "02";

export const SELF_GRADE_LABELS: Record<SelfGrade, string> = {
  "12": "12 · Fremragende",
  "7": "7 · God",
  "02": "02 · Tilstrækkelig",
};

export type RubricDimension = {
  id: "dybde" | "sprog" | "bredde";
  title: string;
  descriptions: Record<SelfGrade, string>;
};

export const ORAL_RUBRIC: RubricDimension[] = [
  {
    id: "dybde",
    title: "Dybde, kompleksitet og ræsonnement",
    descriptions: {
      "12": "Du kan bevæge dig mellem fagets teoretiske og praktiske sider, og du forholder dig reflekterende til idealiseringer og modellers rækkevidde.",
      "7": "Du kan redegøre for karakteristiske træk ved matematiske modeller og diskutere deres rækkevidde.",
      "02": "Du kan, med en del usikkerhed, indgå i en faglig dialog om simple matematiske modeller.",
    },
  },
  {
    id: "sprog",
    title: "Sprog, terminologi og fremlæggelse",
    descriptions: {
      "12": "Du fremlægger velstruktureret og anvender matematisk terminologi ubesværet.",
      "7": "Du fremlægger sammenhængende og har et godt kendskab til matematisk terminologi.",
      "02": "Du kan anvende simple matematiske formler, men din fremlæggelse er noget usammenhængende og mangler præcision.",
    },
  },
  {
    id: "bredde",
    title: "Bredde, overblik og perspektiv",
    descriptions: {
      "12": "Du demonstrerer overblik over hele det undersøgte område af matematik.",
      "7": "Du demonstrerer viden om det undersøgte område af matematik.",
      "02": "Du demonstrerer kendskab til området eller til simple anvendelser af det.",
    },
  },
];
