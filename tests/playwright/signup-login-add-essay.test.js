import { test, expect } from "@playwright/test";

test("User can sign up, log in, and add a new essay", async ({ page }) => {
  const baseURL = process.env.BASE_URL || "http://localhost:3000";
  const uniqueUser = `user${Date.now()}`; // ensures unique username for every run

  // 🧩 Step 1: Sign up
  await page.goto(`${baseURL}/signup`);
  await page.fill("input[name=\"username\"]", uniqueUser);
  await page.fill("input[name=\"email\"]", `${uniqueUser}@example.com`);
  await page.fill("input[name=\"password\"]", "12345");
  await page.click("button[type=\"submit\"]");

  // Expect redirect to sign-in page
  await expect(page).toHaveURL(/signin/);

  // 🧩 Step 2: Log in
  await page.fill("input[name=\"username\"]", uniqueUser);
  await page.fill("input[name=\"password\"]", "12345");
  await page.click("button[type=\"submit\"]");

  // Expect dashboard to load
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.locator("header")).toContainText(uniqueUser);

  // 🧩 Step 3: Add Essay
  await page.click("a[href=\"/essays/add\"]");
  await page.fill("input[name=\"title\"]", "Functional Testing with Playwright");
  await page.fill("textarea[name=\"content\"]", "This essay was added by Playwright test.");
  await page.click("button[type=\"submit\"]");

  // ✅ Verify the new essay shows up in My Essays
  await expect(page).toHaveURL(/\/essays\/my/);
  await expect(page.locator("article")).toContainText("Functional Testing with Playwright");
});
