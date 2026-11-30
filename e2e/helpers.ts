import type { Page } from "@playwright/test";

// Every E2E test needs its own signed-up user (no shared fixture/auth-state
// yet — see playwright.config.ts's own note; worth revisiting once this
// suite is bigger than a handful of files). Mirrors the real signup flow
// exactly, including the track select the server action requires.
export async function signUpTestUser(page: Page, namePrefix: string) {
  const email = `${namePrefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto("/signup");
  await page.fill("#name", namePrefix);
  await page.fill("#email", email);
  await page.fill("#password", "testpassword123");
  await page.selectOption("#track", { index: 1 });
  await page.getByRole("button", { name: /opret|tilmeld|sign up/i }).click();
  // Generous on purpose: a single shared `next dev` process can be visibly
  // slower on the Nth test in a run than in isolation (confirmed) — this
  // absorbs that rather than chasing a phantom app bug.
  await page.waitForURL(/dashboard|courses|lessons/, { timeout: 30000 });
  return email;
}

// Waits for the transcript to actually grow rather than a fixed sleep — a
// fresh `next dev` process can take longer to compile a route/action on its
// first hit than a fixed timeout allows (hit for real during this session).
export async function checkStep(page: Page) {
  const before = await page.locator("ol li").count().catch(() => 0);
  await page.getByRole("button", { name: "Tjek trin" }).click();
  await page.waitForFunction((n) => document.querySelectorAll("ol li").length > n, before, {
    timeout: 20000,
  });
}
