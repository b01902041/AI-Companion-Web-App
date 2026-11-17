import { test, expect } from "@playwright/test";
test("Figma room interactions, collapsible chat, and pose changes", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const bear = page.getByRole("button", { name: "Play with Chocolate" });
  const initial = await bear.locator("img").getAttribute("alt");
  await bear.click();
  await expect(bear.locator("img")).not.toHaveAttribute("alt", initial!);
  await expect(
    page.getByRole("button", { name: "Dress up", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "CHAT WITH ME" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByText("Hello, my name is Chocolate")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Your message" })
    .fill("I finished my work presentation!");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(
    page.getByText("You’ve put so much heart into your work.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "CHAT WITH ME" }).click();
  await expect(
    page.getByText("I finished my work presentation!"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("Buddy shelf opens the scrapbook profile", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "BUDDY", exact: true }).click();
  await expect(page.getByRole("link", { name: /^Meet / })).toHaveCount(11);
  await page.getByRole("link", { name: "Meet Chocolate", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Chocolate", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("What We Talk About")).toBeVisible();
  await expect(page.getByText("73%")).toBeVisible();
  await expect(page.getByText("Wellness", { exact: true })).toBeVisible();
  await expect(page.getByText("Wardrobe", { exact: false })).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the buddy shelf" }).click();
  await expect(
    page.getByRole("link", { name: "Meet Chocolate" }),
  ).toBeVisible();
});
test("neighborhood, friend visit, and guestbook note", async ({ page }) => {
  await page.goto("/map");
  await page.getByRole("button", { name: "Select Emma’s Room" }).click();
  await page.getByRole("link", { name: "Pop in for a visit" }).click();
  await expect(
    page.getByRole("heading", { name: "Emma’s Room" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Leave a little note" }).click();
  await page.getByRole("textbox").fill("A little sunshine for your cozy room!");
  await page.getByRole("button", { name: "heart sticker" }).click();
  await page.getByRole("button", { name: "Leave my note" }).click();
  await expect(
    page.getByText("“A little sunshine for your cozy room!”"),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to the neighborhood" }).click();
  await page.getByRole("button", { name: "Select Emma’s Room" }).click();
  await page.getByRole("link", { name: "Pop in for a visit" }).click();
  await expect(
    page.getByText("“A little sunshine for your cozy room!”"),
  ).toBeVisible();
});
test("mock creation welcomes a named buddy to the collection", async ({
  page,
}) => {
  await page.goto("/create");
  await page.getByRole("button", { name: "Try a sample photo" }).click();
  await expect(
    page.getByText("No image has been generated.", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Meet your little buddy" }).click();
  await page.getByRole("textbox", { name: "My buddy’s name" }).fill("Peanut");
  await page.getByRole("button", { name: "Welcome Peanut home" }).click();
  await expect(
    page.getByRole("heading", { name: "Peanut", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to the buddy shelf" }).click();
  await expect(page.getByRole("link", { name: /^Meet / })).toHaveCount(12);
  await expect(page.getByRole("link", { name: "Meet Peanut" })).toBeVisible();
});
test("mobile layouts fit the viewport and navigation works", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    "/",
    "/shelf",
    "/shelf/pooh",
    "/map",
    "/map/mia",
    "/create",
  ]) {
    await page.goto(path);
    if (path.startsWith("/shelf/")) {
      await expect(
        page.getByRole("link", { name: "Back to the buddy shelf" }),
      ).toBeVisible();
    } else {
      await expect(
        page.getByRole("navigation", { name: "Main navigation" }),
      ).toBeVisible();
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByRole("link", { name: "HOME", exact: true }).click();
  await page.getByRole("button", { name: "CHAT WITH ME" }).click();
  await expect(
    page.getByRole("textbox", { name: "Your message" }),
  ).toBeVisible();
});
