import { expect, test, type Page } from "@playwright/test";

const E2E_EMAIL = process.env.ASTER_E2E_EMAIL;
const E2E_PASSWORD = process.env.ASTER_E2E_PASSWORD;

async function signIn(page: Page) {
  if (!E2E_EMAIL || !E2E_PASSWORD) {
    throw new Error(
      "ASTER_E2E_EMAIL and ASTER_E2E_PASSWORD are required for authenticated tests.",
    );
  }
  await page.goto("/login");
  await page.getByLabel("Email or handle").fill(E2E_EMAIL);
  await page.getByLabel("Password", { exact: true }).fill(E2E_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/(home|onboarding)/);
}

test.describe("Aster", () => {
  test("landing page introduces the product", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Your people, in orbit/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Create your account" }),
    ).toBeVisible();
    await expect(page.getByText(/preview/i)).toHaveCount(0);
  });

  test("sign in and sign up forms are available", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel("Email or handle")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Sign in" }),
    ).toBeVisible();

    await page.goto("/signup");
    await expect(page.getByLabel("What should we call you?")).toBeVisible();
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Create your account" }),
    ).toBeVisible();
  });

  test("private pages redirect signed-out visitors to sign in", async ({
    page,
  }) => {
    await page.goto("/home");
    await page.waitForURL("**/login");
    await expect(page.getByLabel("Email or handle")).toBeVisible();
  });

  test("a real account can sign in, navigate, and sign out", async ({ page }) => {
    test.skip(
      !E2E_EMAIL || !E2E_PASSWORD,
      "Set ASTER_E2E_EMAIL and ASTER_E2E_PASSWORD to run authenticated checks.",
    );

    await signIn(page);
    if (page.url().includes("/onboarding")) return;

    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();

    await page.goto("/explore");
    await expect(
      page.getByRole("heading", { level: 1, name: "Explore" }),
    ).toBeVisible();

    await page.goto("/messages");
    await expect(
      page.getByRole("heading", { level: 1, name: "Messages" }),
    ).toBeVisible();

    await page.goto("/settings?section=account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL("**/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Your people, in orbit/i }),
    ).toBeVisible();
  });
});
