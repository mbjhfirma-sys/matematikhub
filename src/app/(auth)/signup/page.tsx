import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tracks } from "@/lib/db/schema";
import { SignUpForm } from "./SignUpForm";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const { track: trackId } = await searchParams;

  let trackDisplayName: string | null = null;
  if (trackId) {
    const [row] = await db
      .select({ displayName: tracks.displayName })
      .from(tracks)
      .where(eq(tracks.id, trackId))
      .limit(1);
    trackDisplayName = row?.displayName ?? null;
  }

  // A track is required — arriving here without a ?track= link (typed URL,
  // bookmark, back button) used to leave trackId silently null, which the
  // dashboard's "no track" fallback then showed as every lesson duplicated
  // once per track. Offer the full list so signup can't skip it.
  const allTracks = trackDisplayName
    ? []
    : await db
        .select({ id: tracks.id, displayName: tracks.displayName })
        .from(tracks)
        .orderBy(tracks.displayName);

  return (
    <SignUpForm
      trackId={trackId ?? null}
      trackDisplayName={trackDisplayName}
      allTracks={allTracks}
    />
  );
}
