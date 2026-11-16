import { test, expect } from "@playwright/test";
test("room, chat, affinity, and all companion interactions", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome home, Jamie." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Chat with Pooh" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Your message" })
    .fill("I finished my work presentation!");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(
    page.getByText("You’ve put so much heart into your work.", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(page.getByText("Work +2 · Friendship +4")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Give a gift", exact: true }).click();
  await page.getByRole("button", { name: "Wildflower", exact: false }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "loved the wildflower" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Snack time" }).click();
  await page
    .getByRole("button", { name: "Honey biscuit", exact: false })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "loved the honey biscuit" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Check mood" }).click();
  await expect(page.getByRole("dialog")).toContainText("I’m a little happier");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Dress up", exact: true }).click();
  await page
    .getByRole("button", { name: "Little Professional", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Little Professional", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Lovebug, locked" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "35% Love" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Our memories" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "The start of our story",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Switch to evening" }).click();
  await expect(page.getByText("Soft evening")).toBeVisible();
  expect(errors).toEqual([]);
});
test("collection, profile, favorites, outfits, and room companion", async ({
  page,
}) => {
  await page.goto("/shelf");
  await expect(page.getByText("4 little companions")).toBeVisible();
  await page
    .getByRole("button", { name: "Favorite Clover", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Unfavorite Clover", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Meet Clover", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Clover", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Sleepy Buddy", exact: true }).click();
  await expect(page.getByText("Wearing Sleepy Buddy")).toBeVisible();
  await page.getByRole("button", { name: "Make room buddy" }).click();
  await page.getByRole("link", { name: "My room", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Chat with Clover" }),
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
  await expect(page.getByText("5 little companions")).toBeVisible();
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
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await page.getByRole("button", { name: "Chat with Pooh" }).click();
  await expect(
    page.getByRole("textbox", { name: "Your message" }),
  ).toBeVisible();
});
