import { redirect, notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getUdforskTopics, pickRandomTopic } from "@/lib/udforsk/session";

/**
 * A thin picker, not a page — immediately redirects to a freshly chosen
 * Udforsk topic's own Demonstrate page. `?exclude=<lessonId>` avoids
 * immediately re-offering the lesson the student just came from
 * (masterplan consolidation directive §12's "avoid repetitive exercise
 * selection"); the Demonstrate page itself is the real activity, reused
 * exactly as-is — see `src/lib/udforsk/session.ts` for why there's no
 * separate Udforsk generation/grading path.
 */
export default async function UdforskNextPage({ searchParams }: { searchParams: Promise<{ exclude?: string }> }) {
  const { exclude } = await searchParams;
  await requireUser();
  const topics = await getUdforskTopics();
  const next = pickRandomTopic(topics, exclude);
  if (!next) notFound();
  redirect(`/lessons/${next.lessonId}/demonstrate?udforsk=1`);
}
