import { expect, test } from "@playwright/test";

test("learn map lets the learner select a lesson and mark it learned", async ({ page }) => {
  await page.goto("/learn");

  await expect(page.getByRole("heading", { name: "Learning map" })).toBeVisible();
  const firstNode = page.locator("#learn-node-prompts");
  await firstNode.click();
  await expect(firstNode).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("aside footer").getByText(/Last checked: \d{4}-\d{2}-\d{2}/)).toBeVisible();
  await expect(page.locator("aside footer").getByRole("heading", { name: "Sources" })).toBeVisible();
  await expect(page.locator("aside footer").getByRole("link", { name: "Prompt files in Copilot" })).toHaveAttribute(
    "rel",
    "noopener noreferrer",
  );

  await page.getByRole("button", { name: "Mark as learned" }).click();
  await expect(page.getByText("1 of ")).toBeVisible();
  await expect(page.getByRole("button", { name: /Prompts & context, learned/ })).toBeVisible();

  await page.reload();
  await expect(page.getByText("1 of ")).toBeVisible();
});

test("learner answers a check-your-understanding question and the answer persists", async ({ page }) => {
  await page.goto("/learn");

  await page.locator("#learn-node-prompts").click();
  await expect(page.getByRole("heading", { name: "Check your understanding" })).toBeVisible();

  const firstQuestion = page.locator("fieldset").first();
  await firstQuestion.getByRole("radio").nth(0).check();
  await expect(page.getByRole("status").first()).toContainText(/Correct\.|Not quite\./);

  await page.reload();
  await page.locator("#learn-node-prompts").click();
  await expect(page.getByRole("status").first()).toContainText(/Correct\.|Not quite\./);
  await expect(page.locator("fieldset").first().getByRole("radio").nth(0)).toBeChecked();
});

test("home page links to the learn page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Learn to build agents", exact: true }).click();
  await expect(page).toHaveURL(/\/learn\/?$/);
});

test("learner practices rewrite, spot-the-mistake, order, and scenario panels", async ({ page }) => {
  await page.goto("/learn");

  await page.locator("#learn-node-prompts").click();
  await expect(page.getByRole("heading", { name: "Practice" })).toBeVisible();

  await page.getByRole("button", { name: "Reveal example rewrite" }).click();
  await expect(page.getByRole("button", { name: "Hide example rewrite" })).toBeVisible();

  await page.getByRole("button", { name: /Check order/ }).first().click();
  await expect(page.getByText(/Not the right order yet|Correct order/).first()).toBeVisible();

  await page.getByRole("button", { name: /Move .* up/ }).nth(1).click();
  await expect(page.getByText(/moved to position/).first()).toBeVisible();

  await expect(page.getByRole("heading", { name: "Scenarios" })).toBeVisible();
  await page.locator("fieldset").last().getByRole("radio").nth(0).check();
  await expect(page.locator("section").filter({ hasText: "Source:" }).first()).toBeVisible();
});

test("keyboard focus stays on the order controls when an item reaches the end", async ({ page }) => {
  await page.goto("/learn");
  await page.locator("#learn-node-prompts").click();

  const down = page.getByRole("button", { name: /Move .* down/ }).first();
  await down.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Move Attach the relevant file down" })).toBeFocused();
});
