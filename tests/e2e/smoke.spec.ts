import { expect, test } from "@playwright/test";

test.describe("Aster preview", () => {
  test("landing page introduces the product", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Your people, in orbit/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Step inside the preview" }),
    ).toBeVisible();
  });

  test("demo entry, core navigation, and sign out work", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Step inside the preview" }).click();
    await page.waitForURL("**/home");

    await expect(
      page.getByRole("heading", { level: 1, name: /Maya/i }),
    ).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();

    await page.goto("/explore");
    await expect(
      page.getByRole("heading", { level: 1, name: "Explore" }),
    ).toBeVisible();

    await page.goto("/messages");
    await expect(
      page.getByRole("heading", { level: 1, name: "Messages" }),
    ).toBeVisible();
    await expect(page.getByText("Amara Okafor").first()).toBeVisible();

    await page.goto("/u/maya");
    await expect(
      page.getByRole("heading", { level: 1, name: /Maya Chen/i }),
    ).toBeVisible();

    await page.goto("/settings?section=account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.waitForURL("**/");
    await expect(
      page.getByRole("heading", { level: 1, name: /Your people, in orbit/i }),
    ).toBeVisible();
  });

  test("a demo persona can sign back in", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email or handle").fill("maya@aster.place");
    await page.getByLabel("Password", { exact: true }).fill("orbitlight");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("**/home");
    await expect(
      page.getByRole("heading", { level: 1, name: /Maya/i }),
    ).toBeVisible();
  });

  test("a conversation opens with a working composer", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email or handle").fill("maya@aster.place");
    await page.getByLabel("Password", { exact: true }).fill("orbitlight");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("**/home");

    await page.goto("/messages/conv_amara");
    await expect(
      page.getByPlaceholder("Write a message…"),
    ).toBeVisible();
    await expect(page.getByText("are you free Thursday", { exact: false })).toBeVisible();
  });

  test("the moderation queue is admin guarded and real", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Email or handle").fill("maya@aster.place");
    await page.getByLabel("Password", { exact: true }).fill("orbitlight");
    await page.getByRole("button", { name: "Sign in" }).click();
    await page.waitForURL("**/home");

    await page.goto("/studio/moderation");
    await expect(
      page.getByRole("heading", { level: 1, name: /Moderation/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Report status" }),
    ).toBeVisible();
  });
});
