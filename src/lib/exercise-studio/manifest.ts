import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * The real, original 287-lesson manuscript source
 * (`tools/data/hf-matematik-c-287.json`) — the same file the curriculum-
 * context extraction pipeline reads from. Read once per server process
 * (module-level cache), not per request; the file is ~800KB and never
 * changes at runtime, so re-parsing it on every Exercise Studio page view
 * would be pure waste.
 */
export type ManuscriptEntry = {
  videoId: string;
  hovedemneNr: number;
  hovedemne: string;
  underemne: string;
  laeringsmaal: string;
  manuskrift: string;
};

let cached: ManuscriptEntry[] | null = null;

export function getManuscriptManifest(): ManuscriptEntry[] {
  if (!cached) {
    const filePath = path.join(process.cwd(), "tools/data/hf-matematik-c-287.json");
    cached = JSON.parse(readFileSync(filePath, "utf-8"));
  }
  return cached!;
}

export function getManuscriptEntry(catalogueCode: string): ManuscriptEntry | null {
  return getManuscriptManifest().find((m) => m.videoId === catalogueCode) ?? null;
}

export function groupByChapter(manifest: ManuscriptEntry[]): { hovedemneNr: number; hovedemne: string; lessons: ManuscriptEntry[] }[] {
  const chapters = new Map<number, { hovedemneNr: number; hovedemne: string; lessons: ManuscriptEntry[] }>();
  for (const entry of manifest) {
    const existing = chapters.get(entry.hovedemneNr);
    if (existing) existing.lessons.push(entry);
    else chapters.set(entry.hovedemneNr, { hovedemneNr: entry.hovedemneNr, hovedemne: entry.hovedemne, lessons: [entry] });
  }
  return [...chapters.values()].sort((a, b) => a.hovedemneNr - b.hovedemneNr);
}
