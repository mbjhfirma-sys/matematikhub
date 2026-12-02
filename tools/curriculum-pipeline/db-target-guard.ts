/**
 * "COMPLETE MATHEMATICAL VERIFICATION COVERAGE" directive §3: "require an
 * explicit, validated database environment for publication operations
 * rather than merely printing the database hostname." Printing the
 * hostname (the prior safeguard) only helps an operator who actually
 * reads it before every run — it does nothing to stop an unattended or
 * careless invocation from writing to whatever `DATABASE_URL` happens to
 * be loaded. Shared by every write-capable curriculum-pipeline tool so
 * the same bar applies consistently, not reimplemented per tool.
 */

export function maskedDatabaseTarget(): string {
  const url = process.env.DATABASE_URL;
  if (!url) return "(DATABASE_URL not set)";
  try {
    return new URL(url).hostname;
  } catch {
    return "(unparseable DATABASE_URL)";
  }
}

/**
 * Throws (never silently returns false) unless the caller has explicitly
 * confirmed the live target database by passing `--confirm-db=<hostname
 * or fragment>` that actually matches the current `DATABASE_URL`'s
 * hostname. `--dry-run` tools never need this — they write nothing — so
 * callers pass `dryRun` through and this is a no-op in that case.
 */
export function requireExplicitDatabaseConfirmation(args: readonly string[], dryRun: boolean): void {
  if (dryRun) return;
  const actual = maskedDatabaseTarget();
  const confirmArg = args.find((a) => a.startsWith("--confirm-db="));
  const expected = confirmArg?.slice("--confirm-db=".length);
  if (!expected) {
    throw new Error(
      `Refusing to write without an explicit database confirmation. The current target database is "${actual}". Pass --confirm-db=${actual} to confirm you intend to write to THIS database, or pass --dry-run to preview without writing.`,
    );
  }
  if (!actual.includes(expected)) {
    throw new Error(`--confirm-db="${expected}" does not match the actual target database "${actual}" — refusing to write to an unconfirmed database.`);
  }
}
