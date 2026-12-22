import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

function collectCspErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /Content Security Policy/i.test(message.text())) errors.push(message.text());
  });
  return errors;
}

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.filter((item) => item.impact === "serious" || item.impact === "critical").map((item) => item.id);
}

test("home explains the design offer and has no serious accessibility violations", async ({ page }) => {
  const csp = collectCspErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("bill you pay");
  await expect(page.getByRole("link", { name: "Request a design" }).first()).toBeVisible();
  await expect(page.getByRole("region", { name: "Equipment brands we specify and explain" })).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  expect(csp).toEqual([]);
});

test("content stays visible with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "From bill to written design in four steps." });
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toBeVisible();
  await expect(page.getByRole("heading", { name: "Usage and tariff" })).toBeVisible();
});

test("interior pages show an image hero, icon cards and an illustrative label", async ({ page }) => {
  const csp = collectCspErrors(page);
  await page.goto("/batteries/tesla-powerwall-3/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Tesla Powerwall 3");
  const hero = page.locator("main picture img").first();
  await expect(hero).toHaveAttribute("alt", /battery/i);
  await expect.poll(() => hero.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(page.getByText("Illustrative image").first()).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
  expect(csp).toEqual([]);
});

test("calculator tabs switch panels", async ({ page }) => {
  await page.goto("/tools/");
  await page.getByRole("tab", { name: "Battery payback" }).click();
  await expect(page.getByRole("heading", { name: "Simple battery payback" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Battery payback" })).toHaveAttribute("aria-selected", "true");
});

test("the two-step design form keeps consent unticked and lodges a verified lead", async ({ page }) => {
  await page.goto("/get-a-quote/");
  const honeypot = page.locator("input[name='company_website']");
  await expect(honeypot).toHaveAttribute("tabindex", "-1");
  await expect(page.locator("div[aria-hidden='true']").filter({ has: honeypot })).toHaveCount(1);
  await page.getByLabel("Name", { exact: true }).fill("Playwright Tester");
  await page.getByLabel("Mobile or landline", { exact: true }).fill("0412333444");
  await page.getByLabel("Email", { exact: true }).fill("playwright.tester@example.com");
  await page.getByLabel("Suburb", { exact: true }).fill("Sydney");
  await page.getByLabel("Postcode", { exact: true }).fill("2000");
  await page.getByRole("button", { name: "Continue" }).click();
  const consent = page.getByRole("checkbox");
  await expect(consent).not.toBeChecked();
  await consent.check();
  await page.waitForTimeout(4200);
  await page.getByRole("button", { name: /Send the enquiry/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Enquiry received" })).toBeVisible();
});
