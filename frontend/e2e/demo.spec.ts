import { test, expect } from "@playwright/test";
test("sample comparisons, validation, CSV import and export", async ({
  page,
}) => {
  await page.goto("/?demo=1");
  await expect(page.getByRole("heading", { name: "Demo Coast" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Demo Inland" }),
  ).toBeVisible();
  await expect(page.getByText("2 locations · 12 observations")).toBeVisible();
  await expect(
    page.getByText(
      "Synthetic example — not observed weather or projected climate.",
    ),
  ).toBeVisible();
  await page.getByLabel("Observation CSV").fill("invalid");
  await page.getByRole("button", { name: "Analyze observations" }).click();
  await expect(page.getByRole("alert")).toContainText("Expected header");
  const csv =
    "location,date,tmax_c,precipitation_mm,source\nTest location,2026-07-01,31,2,Test input\nTest location,2026-07-02,29,0,Test input";
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "test.csv",
      mimeType: "text/csv",
      buffer: Buffer.from(csv),
    });
  await expect(
    page.getByRole("heading", { name: "Test location" }),
  ).toBeVisible();
  await expect(page.getByText("1 locations · 2 observations")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  expect((await download).suggestedFilename()).toBe("resilience-summary.csv");
  await page.getByRole("button", { name: "Load sample" }).click();
  await expect(page.getByRole("heading", { name: "Demo Coast" })).toBeVisible();
});
