import { redirect } from "next/navigation";
import { getCurrentUser } from "./session";

/**
 * Authorization for the internal Exercise Studio — distinct from
 * `requireUser` (any signed-in student). No role/admin concept exists
 * anywhere else in this app yet (checked: `users` has no role column), so
 * this introduces the smallest possible one: a server-only email allowlist
 * read from `EXERCISE_STUDIO_REVIEWER_EMAILS` (comma-separated, matched
 * case-insensitively), not a new database column or a stored role. If this
 * tool grows real write actions (approvals, publication), revisit this for
 * a proper roles table with auditability — a plain allowlist is adequate
 * for a read-only internal inspector, not necessarily beyond that.
 */
function reviewerEmails(): string[] {
  return (process.env.EXERCISE_STUDIO_REVIEWER_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function requireReviewer() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  const allowed = reviewerEmails();
  if (!user.email || !allowed.includes(user.email.toLowerCase())) {
    redirect("/dashboard");
  }
  return user;
}

/**
 * A non-redirecting version of the same allowlist check — for the normal,
 * student-servable lesson pages (/explore, /practise, /demonstrate), which
 * must keep rendering normally for an ordinary student and only
 * conditionally show reviewer-only preview content. `requireReviewer`
 * itself stays redirect-based for the dedicated internal Exercise Studio
 * route, where anyone who isn't a reviewer genuinely has nothing to do.
 */
export function isReviewer(email: string | null | undefined): boolean {
  if (!email) return false;
  return reviewerEmails().includes(email.toLowerCase());
}
