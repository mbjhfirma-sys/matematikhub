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

  return <SignUpForm trackId={trackId ?? null} trackDisplayName={trackDisplayName} />;
}
