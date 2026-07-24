import { test, expect, type Page } from "@playwright/test";

/**
 * The core promise of the app is that the numbers are real. This exercises the
 * memo lab end to end: on the optimized side React.memo makes the child bail
 * out, so its render count must FREEZE when the parent re-renders; on the
 * unoptimized side the same clicks must keep pushing the count up. The second
 * assertion is the control — it proves the first isn't a false pass (e.g. a
 * dead button).
 */

async function openMemoView(page: Page, view: "optimized" | "unoptimized") {
  // Tab labels are capitalized; exact match is case-sensitive and keeps
  // "Optimized" from also matching "Unoptimized".
  const label = view === "optimized" ? "Optimized" : "Unoptimized";
  await page.goto("/labs/memo");
  await page.getByRole("tab", { name: label, exact: true }).click();
  const stat = page.getByTestId("stat-Item");
  await expect(stat).toBeVisible();
  return stat;
}

async function clickRerender(page: Page, times: number) {
  const button = page.getByRole("button", { name: /Re-render parent/ });
  for (let i = 0; i < times; i++) await button.click();
}

test("optimized memo variant freezes the child render count", async ({
  page,
}) => {
  const stat = await openMemoView(page, "optimized");
  const before = (await stat.textContent())?.trim() ?? "";
  expect(Number(before)).toBeGreaterThan(0); // children mounted at least once

  await clickRerender(page, 5);

  // React.memo bails out: the count must not have moved after 5 parent renders.
  await expect(stat).toHaveText(before);
});

test("unoptimized variant keeps re-rendering the child (control)", async ({
  page,
}) => {
  const stat = await openMemoView(page, "unoptimized");
  const before = Number((await stat.textContent())?.trim() ?? "0");

  await clickRerender(page, 3);

  await expect
    .poll(async () => Number((await stat.textContent())?.trim() ?? "0"))
    .toBeGreaterThan(before);
});
