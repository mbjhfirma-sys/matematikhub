import { test, expect } from "@playwright/test";
import { signUpTestUser } from "./helpers";

// Regression test for a real, confirmed bug this session: the app shell had
// zero responsive handling and squeezed content into a narrow column at
// phone width. Exercises both breakpoints explicitly rather than relying on
// a project's default device, so it means the same thing under any project.
test.describe("responsive app shell", () => {
  test("sidebar is visible at desktop width, replaced by a drawer below lg, and drawer navigation/Escape work", async ({
    page,
  }) => {
    await signUpTestUser(page, "nav-e2e");
    await page.goto("/dashboard");
    await expect(page.getByRole("heading").first()).toBeVisible();

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator("aside")).toBeVisible();
    await expect(page.locator("header")).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1),
    ).toBe(false);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator("aside")).toBeHidden();
    await expect(page.locator("header")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1),
    ).toBe(false);

    await page.getByRole("button", { name: "Åbn menu" }).click();
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer).toBeVisible();

    await drawer.getByRole("link", { name: /Øvelser/ }).click();
    await page.waitForURL(/\/practice/);
    await expect(drawer).toBeHidden();

    await page.getByRole("button", { name: "Åbn menu" }).click();
    await expect(drawer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
  });
});
