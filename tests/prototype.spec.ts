import { test, expect } from "@playwright/test";
test("room poses change automatically, and clicking makes the buddy speak", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "ME", exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator(".toast")).toHaveText("");
  const bear = page.getByRole("button", {
    name: "Talk to Chocolate",
    exact: true,
  });
  const initial = await bear.locator("img").getAttribute("src");
  await bear.click();
  await expect(page.locator(".buddy-speech")).toBeVisible();
  await expect(bear.locator("img")).toHaveAttribute("src", initial!);
  await expect(bear.locator("img")).not.toHaveAttribute("src", initial!, {
    timeout: 10000,
  });
  const chatWithMe = page.getByRole("button", { name: "Chat with me", exact: true });
  await chatWithMe.hover();
  await expect(chatWithMe).toHaveCSS("background-color", "rgb(233, 213, 181)");
  await chatWithMe.click();
  await expect(
    page.getByRole("region", {
      name: "Conversation with Chocolate",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Close conversation" })
    .first()
    .click();
  await expect(page.getByRole("textbox", { name: "Your message" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Expand conversation" }).click();
  await expect(
    page.getByRole("textbox", { name: "Your message" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close conversation" }).click();
  await expect(
    page.getByRole("complementary", { name: "Chats" }),
  ).toBeVisible();
});
test("chat switching preserves conversations and finishes pending replies", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page
    .getByRole("button", { name: "Talk to Chocolate", exact: true })
    .click();
  await page.getByRole("button", { name: "Chat with me", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Your message" })
    .fill("I finished my work presentation!");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByRole("button", { name: "Select Pebble chat" }).click();
  await expect(page.getByText("Hello, my name is Pebble")).toBeVisible();
  await expect(page.getByText("I finished my work presentation!")).toHaveCount(
    0,
  );
  await page.getByRole("textbox", { name: "Your message" }).fill("Hi penguin!");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByRole("button", { name: "Select Chocolate chat" }).click();
  await expect(
    page.getByText("You’ve put so much heart into your work.", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("I finished my work presentation!"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Select Pebble chat" }).click();
  await expect(page.getByText("Hi penguin!")).toBeVisible();
  await expect(
    page.getByText("Come sit with me for a moment.", { exact: false }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("textbox", { name: "Your message" })).toHaveCount(
    0,
  );
  expect(errors).toEqual([]);
});
test("Buddy shelf opens the scrapbook profile", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "BUDDIES", exact: true }).click();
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
test("direct house visits and notes pinned to the friend's room", async ({ page }) => {
  await page.goto("/map");
  await expect(page.getByRole("heading", { name: "Visit your friends", exact: true })).toBeVisible();
  await expect(page.locator(".visit-preview")).toHaveCount(0);
  await page.getByRole("link", { name: "Visit Emma's Home", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Emma's Home", exact: true })).toBeVisible();
  await expect(page.locator(".visit-guestbook")).toHaveCount(0);
  const nav = await page.locator(".design-nav").boundingBox();
  const room = await page.locator(".visit-room-art").boundingBox();
  expect(room!.x).toBeGreaterThan(nav!.x + nav!.width);
  await page.getByRole("button", { name: "Leave a note", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Your message for Emma" })).toBeFocused();
  await page.getByRole("textbox").fill("   ");
  await expect(page.getByRole("button", { name: "Post note", exact: true })).toBeDisabled();
  await page.getByRole("textbox").fill("A little sunshine for your cozy room!");
  await page.getByRole("button", { name: "Post note", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".visit-sticky-note")).toHaveText("A little sunshine for your cozy room!");
  await page.getByRole("link", { name: "Back to the neighborhood", exact: true }).click();
  await page.getByRole("link", { name: "Visit Mia's Home", exact: true }).click();
  await expect(page.locator(".visit-sticky-note")).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the neighborhood", exact: true }).click();
  await page.getByRole("link", { name: "Visit Emma's Home", exact: true }).click();
  await expect(page.locator(".visit-sticky-note")).toHaveText("A little sunshine for your cozy room!");
});
test("renaming a buddy updates the book, shelf, and chat", async ({ page }) => {
  await page.goto("/shelf/pooh");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  const edit = page.getByRole("button", { name: "Edit buddy name", exact: true });
  await edit.click();
  const name = page.getByRole("textbox", { name: "Buddy name", exact: true });
  await expect(name).toBeFocused();
  await name.fill("   ");
  await expect(page.getByRole("button", { name: "Save name", exact: true })).toBeDisabled();
  await name.fill("Unsaved name");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Chocolate", exact: true })).toBeVisible();
  await edit.click();
  await expect(name).toHaveValue("Chocolate");
  await name.fill("  Coco  ");
  await name.press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Coco", exact: true })).toBeVisible();
  await expect(page.locator(".design-hand")).toContainText("Coco");
  await page.getByRole("link", { name: "Back to the buddy shelf" }).click();
  await expect(page.getByRole("link", { name: "Meet Coco", exact: true })).toContainText("Coco");
  await page.getByRole("link", { name: "HOME", exact: true }).click();
  await page.getByRole("button", { name: "Select Coco chat", exact: true }).click();
  await expect(page.getByRole("region", { name: "Conversation with Coco", exact: true })).toBeVisible();
  const avatar = page.getByRole("link", { name: "View Coco's profile", exact: true });
  const chatName = avatar.getByRole("heading", { name: "Coco", exact: true });
  await chatName.hover();
  await expect(avatar).toHaveCSS("background-color", "rgb(233, 213, 181)");
  await chatName.click();
  await expect(page.getByRole("heading", { name: "Coco", exact: true })).toBeVisible();
  const back = page.getByRole("link", { name: "Back to room", exact: true });
  const backColor = await back.evaluate((el) => getComputedStyle(el).backgroundColor);
  await back.hover();
  await expect(back).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -3)");
  await expect(back).toHaveCSS("background-color", backColor);
  await back.click();
  await expect(page.getByRole("button", { name: "Talk to Coco", exact: true })).toBeVisible();
});
test("plus opens the photo upload form and has hover feedback", async ({
  page,
}) => {
  await page.goto("/shelf");
  const add = page
    .locator(".design-shelf-grid")
    .getByRole("link", { name: "Add a new buddy" });
  await expect(page.locator(".design-add")).toHaveCount(0);
  const before = await add.evaluate((el) => getComputedStyle(el).transform);
  await add.hover();
  await expect
    .poll(() => add.evaluate((el) => getComputedStyle(el).transform))
    .not.toBe(before);
  await add.click();
  await expect(
    page.getByRole("heading", {
      name: "Bring your buddy to life.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Upload a photo of your plush",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator("input[type=file]")).toHaveCount(1);
  await page.getByLabel("Plush photo").setInputFiles({ name:"plush.png", mimeType:"image/png", buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4l8AAAAASUVORK5CYII=", "base64") });
  await expect(page.getByAltText("Your plush preview")).toBeVisible();
  await page.getByLabel("What’s your buddy’s name?").fill("My plush");
  await expect(page.getByRole("button", {name:"Bring my buddy home"})).toBeDisabled();
  await expect(page.getByRole("status").filter({hasText:"You’re in demo mode."})).toBeVisible();
  await page.getByRole("link", { name: "Back to your buddies" }).click();
  await expect(page.getByRole("link", { name: /^Meet / })).toHaveCount(11);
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
  await page.getByRole("button", { name: /^Talk to / }).click();
  await page.getByRole("button", { name: "Chat with me", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "Your message" }),
  ).toBeVisible();
});

test("switching buddies and rooms survives navigation", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Change buddy", exact: true }).click();
  await page
    .getByRole("button", { name: "Choose Stella", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Talk to Stella" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Change room", exact: true }).click();
  await page.getByRole("button", { name: "Choose Sage lounge" }).click();
  await expect(page.getByRole("region", { name: "Stella’s room" })).toHaveClass(
    /room-sage/,
  );
  await page.getByRole("link", { name: "BUDDIES", exact: true }).click();
  await page.getByRole("link", { name: "Meet Butter", exact: true }).click();
  await page.getByRole("link", { name: "Back to the buddy shelf" }).click();
  await page.getByRole("link", { name: "HOME", exact: true }).click();
  await page.getByRole("button", { name: "Change buddy", exact: true }).click();
  await page
    .getByRole("button", { name: "Choose Butter", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Talk to Butter" }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: "Butter’s room" })).toHaveClass(
    /room-sage/,
  );
  await page.getByRole("button", { name: /^Talk to / }).click();
  await page.getByRole("button", { name: "Chat with me", exact: true }).click();
  await expect(page.getByText("Hello, my name is Butter")).toBeVisible();
  await page.getByRole("textbox", { name: "Your message" }).fill("Hello!");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(
    page.getByText("Come sit with me for a moment.", { exact: false }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "BUDDIES", exact: true }).click();
  await page.getByRole("link", { name: "Meet Butter", exact: true }).click();
  await expect(page.getByText("Self-care", { exact: true })).toHaveCount(0);
  await page.getByRole("link", { name: "Back to the buddy shelf" }).click();
  await page.getByRole("link", { name: "HOME", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Change room", exact: true }).click();
  await page.getByRole("button", { name: "Choose Sunlit nook" }).click();
  await expect(page.getByRole("region", { name: "Butter’s room" })).toHaveClass(
    /room-sunny/,
  );
  await page.getByRole("button", { name: "Change buddy", exact: true }).click();
  await page
    .getByRole("button", { name: "Choose Chocolate", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Talk to Chocolate" }),
  ).toBeVisible();
});

test("book tabs, clothing selection, and memory preview", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Dress up", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "Clothes", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await page
    .getByRole("button", { name: "Wear Basketball jersey", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Remove Basketball jersey", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", { name: "Level 3, coming soon" }),
  ).toBeDisabled();
  await page.getByRole("tab", { name: "Memories", exact: true }).click();
  await page
    .getByRole("button", { name: "Open memory Original plush" })
    .click();
  await expect(page.getByRole("dialog")).toHaveAccessibleName("Apr 23, 2024");
  await expect(page.getByRole("dialog").locator("p")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Profile", exact: true }).click();
  await expect(page.getByText("What We Talk About")).toBeVisible();
  await page.getByRole("link", { name: "Back to room", exact: true }).click();
  await expect(page.locator(".design-room-bear img")).toHaveAttribute(
    "src",
    /bear-jersey/,
  );
  await page.getByRole("link", { name: "Dress up", exact: true }).click();
  await page
    .getByRole("button", { name: "Remove Basketball jersey", exact: true })
    .click();
  await expect(page.locator(".book-buddy-display img")).not.toHaveAttribute(
    "src",
    /bear-jersey/,
  );
  await page.getByRole("link", { name: "Back to room", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Talk to Chocolate", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "BUDDIES", exact: true }).click();
  await page.getByRole("link", { name: "Meet Chocolate", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Back to the buddy shelf" }),
  ).toHaveAttribute("href", "/shelf");
});

test("conversation entry points and low friendship values", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Expand conversation" }).click();
  await expect(
    page.getByRole("region", {
      name: "Conversation with Chocolate",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page
      .locator(".room-conversation")
      .getByRole("button", { name: "Close conversation" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Close conversation" }).click();
  await page.getByRole("button", { name: "Select Peaches chat" }).click();
  await expect(
    page.getByRole("region", {
      name: "Conversation with Peaches",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "View Peaches's profile", exact: true })).toHaveAttribute("href", "/shelf/peach?from=home");
  await page.setViewportSize({ width: 390, height: 844 });
  const low = page.locator(".conversation-friendship .meter-trailing-value");
  await expect(low).toHaveText("35%");
  await expect(low).toHaveCSS("color", "rgb(214, 47, 56)");
  const labelBox = await low.boundingBox();
  const trackBox = await page
    .locator(".conversation-friendship .design-progress")
    .boundingBox();
  const fillBox = await page.locator(".conversation-friendship .design-progress > span").boundingBox();
  expect(labelBox!.x).toBeGreaterThan(fillBox!.x + fillBox!.width);
  expect(labelBox!.x + labelBox!.width).toBeLessThan(trackBox!.x + trackBox!.width);
  await page.getByRole("button", { name: "Close conversation" }).click();
  await page
    .getByRole("button", { name: "Talk to Peaches", exact: true })
    .click();
  await page.getByRole("button", { name: "Chat with me", exact: true }).click();
  await expect(
    page.getByRole("region", {
      name: "Conversation with Peaches",
      exact: true,
    }),
  ).toBeVisible();
});

test("profile content scrolls inside the book page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/shelf/moss");
  const panel = page.getByRole("tabpanel", { name: "Profile", exact: true });
  await expect(panel).toHaveCSS("overflow-y", "auto");
  expect(await panel.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(
    true,
  );
  await panel.evaluate((el) => (el.scrollTop = el.scrollHeight));
  const wellness = page.getByRole("progressbar", {
    name: "Wellness",
    exact: true,
  });
  await expect(wellness).toBeVisible();
  const bounds = await panel.boundingBox(),
    bar = await wellness.boundingBox();
  expect(bar!.y + bar!.height).toBeLessThanOrEqual(bounds!.y + bounds!.height);
  await page.setViewportSize({ width: 390, height: 844 });
  await panel.evaluate((el) => (el.scrollTop = el.scrollHeight));
  expect(await panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
});

test("shared photos appear only in that buddy’s memories", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Expand conversation" }).click();
  const input = page.getByRole("textbox", { name: "Your message" });
  await input.focus();
  await expect(input).toHaveCSS("outline-style", "none");
  const attach = page.getByRole("button", {
    name: "Send a photo",
    exact: true,
  });
  await expect
    .poll(async () => {
      const iconBox = await attach.boundingBox();
      const inputBox = await input.boundingBox();
      return iconBox!.x + iconBox!.width <= inputBox!.x;
    })
    .toBe(true);
  const chooser = page.waitForEvent("filechooser");
  await attach.click();
  await (await chooser).setFiles("public/photos/peach.webp");
  await expect(
    page.getByRole("img", {
      name: "Photo shared with Chocolate: peach.webp",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Select Peaches chat" }).click();
  await expect(
    page.getByRole("img", {
      name: "Photo shared with Chocolate: peach.webp",
      exact: true,
    }),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "BUDDIES", exact: true }).click();
  await page.getByRole("link", { name: "Meet Chocolate", exact: true }).click();
  await page.getByRole("tab", { name: "Memories", exact: true }).click();
  await expect(page.locator(".memory-photo-grid button")).toHaveCount(2);
  const original = page
    .getByRole("button", { name: "Open memory Original plush", exact: true })
    .locator("img");
  expect(decodeURIComponent((await original.getAttribute("src"))!)).toContain(
    "/photos/bear.webp",
  );
  await page
    .getByRole("button", { name: "Open memory peach.webp", exact: true })
    .click();
  await expect(
    page
      .getByRole("dialog")
      .getByRole("img", { name: "peach.webp", exact: true }),
  ).toBeVisible();
  const sharedDate = await page.evaluate(() =>
    new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  );
  await expect(page.getByRole("dialog")).toHaveAccessibleName(sharedDate);
  await expect(page.getByRole("dialog").locator("p")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Back to the buddy shelf" }).click();
  await page.getByRole("link", { name: "Meet Peaches", exact: true }).click();
  await page.getByRole("tab", { name: "Memories", exact: true }).click();
  await expect(page.locator(".memory-photo-grid button")).toHaveCount(1);
  await expect(page.locator(".future-memory")).toHaveCount(5);
});

test("only Chocolate can wear the supplied blue jersey", async ({ page }) => {
  await page.goto("/shelf/pooh?tab=clothes");
  await expect(
    page.getByRole("button", { name: "Wear Basketball jersey", exact: true }),
  ).toBeEnabled();
  await expect(
    page.getByRole("button", {
      name: "Wear Garden shirt, locked",
      exact: true,
    }),
  ).toBeDisabled();
  await expect(
    page.locator(".clothes-grid button:not([disabled])"),
  ).toHaveCount(1);
  await expect(
    page.getByRole("img", { name: "Basketball jersey", exact: true }),
  ).toHaveAttribute("src", /shirt1/);
  await expect(
    page.getByRole("img", { name: "Garden shirt", exact: true }),
  ).toHaveAttribute("src", /shirt2/);
  await page
    .getByRole("button", { name: "Wear Basketball jersey", exact: true })
    .click();
  await expect(page.locator(".book-buddy-display img")).toHaveAttribute(
    "src",
    /bear-jersey/,
  );
  await page.getByRole("tab", { name: "Profile", exact: true }).click();
  await expect(page.locator(".design-photo img")).toHaveAttribute(
    "src",
    /bear-jersey/,
  );
  for (const id of [
    "clover",
    "penguin",
    "cake-bunny",
    "moss",
    "lion",
    "miso",
    "pistachio",
    "egg",
    "croissant",
    "peach",
  ]) {
    await page.goto(`/shelf/${id}?tab=clothes`);
    await expect(
      page.locator(".clothes-grid button:not([disabled])"),
    ).toHaveCount(0);
    await expect(
      page.getByRole("img", { name: "Basketball jersey", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("img", { name: "Garden shirt", exact: true }),
    ).toBeVisible();
  }
});
