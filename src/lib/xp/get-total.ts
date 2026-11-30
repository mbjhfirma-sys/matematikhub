import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { xpEvents } from "@/lib/db/schema";

/** Summed on read rather than cached — xp_events is the only source of
 * truth (see finalizeAndAdvance in practice/actions.ts for the write side).
 * Cast to int4 since Postgres SUM(integer) is bigint, which node-postgres
 * drivers otherwise return as a string. */
export async function getTotalXp(userId: string): Promise<number> {
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${xpEvents.amount}), 0)::int4` })
    .from(xpEvents)
    .where(eq(xpEvents.userId, userId));
  return row?.total ?? 0;
}
