import { test, expect } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const HOME_URL = BASE_URL.endsWith("/") ? BASE_URL : `${BASE_URL}/`;

async function signUp(page, { username, email, password }) {
  await page.goto(`${BASE_URL}/signup`);
  await page.fill("input[name=\"username\"]", username);
  await page.fill("input[name=\"email\"]", email);
  await page.fill("input[name=\"password\"]", password);
  await page.click("button[type=\"submit\"]");
  await expect(page).toHaveURL(/signin/);
}

async function signIn(page, { username, password }) {
  await page.goto(`${BASE_URL}/signin`);
  await page.fill("input[name=\"username\"]", username);
  await page.fill("input[name=\"password\"]", password);
  await page.click("button[type=\"submit\"]");
  await expect(page).toHaveURL(/dashboard/);
}

function essayCard(page, title) {
  return page.locator("article", { hasText: title });
}

test("Author covers all sharing, editing, deleting requirements", async ({ page }) => {
  const timestamp = Date.now();
  const author = {
    username: `author${timestamp}`,
    email: `author${timestamp}@example.com`,
    password: "Playwright#1",
  };
  const reviewer = {
    username: `reviewer${timestamp}`,
    email: `reviewer${timestamp}@example.com`,
    password: "Playwright#1",
  };
  const essayTitle = `Playwright Review Flow ${timestamp}`;
  const essayBody = "This essay walks through the end-to-end Playwright flow.";
  const updatedEssayBody = `${essayBody} (updated)`;
  const commentText = "Loved the structure from automated reviewer.";

  await test.step("✅ Author signup", async () => {
    await signUp(page, author);
  });

  await test.step("✅ Author sign in", async () => {
    await signIn(page, author);
  });

  await test.step("✅ Add essay", async () => {
    await page.goto(`${BASE_URL}/essays/add`);
    await page.fill("input[name=\"title\"]", essayTitle);
    await page.fill("textarea[name=\"content\"]", essayBody);
    await page.click("button[type=\"submit\"]");
    await expect(page).toHaveURL(/\/essays\/my/);
    await expect(essayCard(page, essayTitle)).toBeVisible();
  });

  await test.step("✅ Share to public", async () => {
    await page.goto(`${BASE_URL}/essays/my`);
    const card = essayCard(page, essayTitle);
    await card.getByRole("button", { name: "Share" }).click();
    await expect(page).toHaveURL(/\/essays\/share/);
    await page.selectOption("#visibility", "public");
    await page.selectOption("#permission", "comment");
    await page.click("button[type=\"submit\"]");
    await expect(page).toHaveURL(/dashboard/);
  });

  await test.step("✅ Logout author", async () => {
    await page.goto(`${BASE_URL}/logout`);
    await expect(page).toHaveURL(HOME_URL);
  });

  await test.step("✅ Reviewer signup", async () => {
    await signUp(page, reviewer);
  });

  await test.step("✅ Reviewer sign in", async () => {
    await signIn(page, reviewer);
  });

  await test.step("✅ Reviewer comments on public essay", async () => {
    await page.goto(`${BASE_URL}/essays/public`);
    const publicCard = essayCard(page, essayTitle);
    await expect(publicCard).toBeVisible();
    await publicCard.locator("select[name=\"rating\"]").selectOption("5");
    await publicCard.locator("textarea[name=\"comment\"]").fill(commentText);
    await publicCard.locator("button[type=\"submit\"]").click();
    await expect(publicCard).toContainText(commentText);
  });

  await test.step("✅ Logout reviewer", async () => {
    await page.goto(`${BASE_URL}/logout`);
    await expect(page).toHaveURL(HOME_URL);
  });

  await test.step("✅ Share to selected users", async () => {
    await signIn(page, author);
    await page.goto(`${BASE_URL}/essays/my`);
    const card = essayCard(page, essayTitle);
    await card.getByRole("button", { name: "Share" }).click();
    await expect(page).toHaveURL(/\/essays\/share/);
    await page.selectOption("#visibility", "shared");
    await page.fill("#users", reviewer.username);
    await page.selectOption("#permission", "edit");
    await page.click("button[type=\"submit\"]");
    await expect(page).toHaveURL(/dashboard/);
    await page.goto(`${BASE_URL}/logout`);
    await expect(page).toHaveURL(HOME_URL);
  });

  await test.step("✅ Reviewer sees shared essay", async () => {
    await signIn(page, reviewer);
    await page.goto(`${BASE_URL}/essays/shared`);
    await expect(essayCard(page, essayTitle)).toBeVisible();
    await page.goto(`${BASE_URL}/logout`);
    await expect(page).toHaveURL(HOME_URL);
  });

  await test.step("✅ Edit essay", async () => {
    await signIn(page, author);
    await page.goto(`${BASE_URL}/essays/my`);
    const card = essayCard(page, essayTitle);
    await card.getByRole("button", { name: "Edit" }).click();
    await expect(page).toHaveURL(/\/essays\/edit/);
    await page.fill("textarea[name=\"content\"]", updatedEssayBody);
    await page.click("button[type=\"submit\"]");
    await expect(page).toHaveURL(/\/essays\/my/);
    await expect(essayCard(page, essayTitle)).toContainText(updatedEssayBody);
  });

  await test.step("✅ Delete essay", async () => {
    const card = essayCard(page, essayTitle);
    page.once("dialog", (dialog) => dialog.accept());
    await card.getByRole("button", { name: "Delete" }).click();
    await expect(page).toHaveURL(/\/essays\/my/);
    const titles = await page.locator("article h2").allInnerTexts();
    const stillPresent = titles.some((text) => text.includes(essayTitle));
    expect(stillPresent).toBeFalsy();
  });

  await test.step("✅ Logout", async () => {
    await page.goto(`${BASE_URL}/logout`);
    await expect(page).toHaveURL(HOME_URL);
  });
});
