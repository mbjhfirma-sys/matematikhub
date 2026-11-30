// Flat award per correctly solved question, every activity type — a
// cosmetic starting number (same "tunable, not a validated model" spirit as
// FREEZE_EVERY_N_DAYS/INDEPENDENT_CORRECT_THRESHOLD), easy to retune later
// since xp_events is summed on read rather than baked into stored totals.
// Lives in its own plain module (not inside the "use server" actions.ts)
// so the client UI can show the same number optimistically without
// re-fetching the authoritative sum on every correct answer.
export const XP_PER_CORRECT_ANSWER = 10;
