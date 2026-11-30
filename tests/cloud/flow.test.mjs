// Runs the real Next.js client/API against deterministic local Auth, Storage and AI adapters.
// PostgreSQL RLS and quota behavior are independently tested by test:backend.
import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
const PORT = 3217,
  SERVICE = 4317;
const users = {
  alice: {
    id: "11111111-1111-4111-8111-111111111111",
    email: "alice@example.com",
  },
  anonymous: { id: "33333333-3333-4333-8333-333333333333", is_anonymous: true },
  bob: { id: "22222222-2222-4222-8222-222222222222", email: "bob@example.com" },
};
const callbackToken = [
  Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64url",
  ),
  Buffer.from(
    JSON.stringify({
      sub: users.alice.id,
      aud: "authenticated",
      role: "authenticated",
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  ).toString("base64url"),
  "fixture-signature",
].join(".");
const photo = await readFile(
  new URL("../../public/photos/bear.webp", import.meta.url),
);
const generated = await sharp(
  await readFile(new URL("../../public/art/bear.webp", import.meta.url)),
)
  .png()
  .toBuffer();
const imageRequests = [];
let failImage = false;
const storedImages = new Map();
const rows = {
  companion_buddies: [],
  companion_messages: [],
  companion_memories: [],
  companion_settings: [],
};
const prompts = [];
let failAI = false,
  denyQuota = false;
let otpCooldownOnce = true;
let googleEnabled = false;
const authRequests = [];
const sessionFor = (user) => ({
  access_token: user === users.alice ? "alice" : "bob",
  refresh_token: user === users.alice ? "refresh-alice" : "refresh-bob",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: {
    ...user,
    aud: "authenticated",
    role: "authenticated",
    app_metadata: {},
    user_metadata: {},
    created_at: new Date().toISOString(),
  },
});
const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "authorization,apikey,content-type,x-client-info,x-supabase-api-version,prefer,range,accept-profile,content-profile,x-upsert",
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  );
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  const url = new URL(req.url, `http://localhost:${SERVICE}`),
    path = url.pathname;
  const key = (req.headers.authorization || "").replace("Bearer ", "");
  const who = key === callbackToken ? users.alice : users[key];
  let raw = Buffer.alloc(0);
  for await (const chunk of req) raw = Buffer.concat([raw, chunk]);
  let body = {};
  try {
    body = JSON.parse(raw.toString() || "{}");
  } catch {}
  const send = (data, status = 200) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (path.startsWith("/auth/v1/"))
    authRequests.push({
      path,
      grant: url.searchParams.get("grant_type"),
      redirect: url.searchParams.get("redirect_to"),
      email: body.email,
      hasPassword: !!body.password,
    });
  if (path === "/auth/v1/settings")
    return send({ external: { google: googleEnabled } });
  if (path === "/auth/v1/authorize") {
    assert.equal(url.searchParams.get("provider"), "google");
    assert.equal(
      url.searchParams.get("redirect_to"),
      `http://localhost:${PORT}/`,
    );
    res.writeHead(302, {
      location: `http://localhost:${PORT}/#access_token=${callbackToken}&refresh_token=refresh-alice&expires_in=3600&token_type=bearer`,
    });
    return res.end();
  }
  if (path === "/auth/v1/signup")
    return send({
      ...users.alice,
      identities: [],
      confirmation_sent_at: new Date().toISOString(),
    });
  if (path === "/auth/v1/recover") {
    assert.equal(
      url.searchParams.get("redirect_to"),
      `http://localhost:${PORT}/auth/reset-password`,
    );
    return send({});
  }
  if (path === "/auth/v1/token") {
    if (url.searchParams.get("grant_type") === "refresh_token")
      return send(
        sessionFor(
          body.refresh_token === "refresh-bob" ? users.bob : users.alice,
        ),
      );
    if (body.password !== "cozy-password-123")
      return send(
        { code: "invalid_credentials", msg: "Invalid login credentials" },
        400,
      );
    return send(
      sessionFor(body.email === users.bob.email ? users.bob : users.alice),
    );
  }
  if (path === "/auth/v1/user" && req.method === "PUT") {
    assert.ok(who);
    assert.ok(body.password?.length >= 8);
    return send({ ...who, app_metadata: {}, user_metadata: {} });
  }
  if (path === "/auth/v1/otp") {
    if (otpCooldownOnce) {
      otpCooldownOnce = false;
      return send(
        {
          code: "over_email_send_rate_limit",
          msg: "For security purposes, you can only request this after 2 seconds.",
        },
        429,
      );
    }
    assert.equal(
      url.searchParams.get("redirect_to"),
      `http://localhost:${PORT}`,
    );
    return send({});
  }
  if (path === "/auth/v1/verify") {
    if (body.token !== "123456") return send({ msg: "Invalid code" }, 400);
    const user = body.email === "bob@example.com" ? users.bob : users.alice;
    return send({
      access_token: user === users.alice ? "alice" : "bob",
      refresh_token: "fixture-refresh",
      token_type: "bearer",
      expires_in: 3600,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      user: {
        ...user,
        aud: "authenticated",
        role: "authenticated",
        app_metadata: {},
        user_metadata: {},
        created_at: new Date().toISOString(),
      },
    });
  }
  if (path === "/auth/v1/user")
    return who ? send(who) : send({ message: "Invalid token" }, 401);
  if (path === "/auth/v1/logout") return send({});
  if (path === "/v1/images/edits") {
    imageRequests.push(raw.toString("latin1"));
    if (failImage)
      return send(
        { error: { message: "Image fixture outage", type: "server_error" } },
        500,
      );
    return send({ data: [{ b64_json: generated.toString("base64") }] });
  }
  if (path === "/v1/responses") {
    prompts.push(body);
    if (failAI)
      return send(
        {
          error: { message: "Temporary fixture outage", type: "server_error" },
        },
        500,
      );
    const text = body.instructions.includes("My exam is on Monday")
      ? "I remember your Monday exam. One small step at a time."
      : "Hello! I’m here with a little encouragement.";
    return send({
      id: "resp_fixture",
      object: "response",
      created_at: Math.floor(Date.now() / 1000),
      status: "completed",
      model: "gpt-4.1-mini",
      output: [
        {
          id: "msg_fixture",
          type: "message",
          role: "assistant",
          status: "completed",
          content: [{ type: "output_text", text, annotations: [] }],
        },
      ],
    });
  }
  if (path.startsWith("/storage/v1/object/sign/")) {
    if (req.method === "GET") {
      res.writeHead(200, { "content-type": "image/webp" });
      return res.end(
        storedImages.get(path.replace("/storage/v1/object/sign/", "")) || photo,
      );
    }
    return send({
      signedURL: path.replace("/storage/v1", "") + "?token=fixture",
    });
  }
  if (path.startsWith("/storage/v1/object/")) {
    if (req.method === "GET") {
      res.writeHead(200, { "content-type": "image/webp" });
      return res.end(photo);
    }
    if (req.method === "POST") storedImages.set(path.split("/object/")[1], raw);
    return send({ Key: path.split("/object/")[1] });
  }
  if (!who) return send({ message: "Unauthorized" }, 401);
  if (path === "/rest/v1/rpc/claim_character_art") {
    const buddy = rows.companion_buddies.find(
      (b) => b.id === body.buddy_id && b.user_id === who.id,
    );
    if (!buddy) return send("missing");
    if (buddy.art_path) return send("ready");
    if (buddy.art_status === "processing") return send("busy");
    buddy.art_job = body.job_id;
    buddy.art_status = "processing";
    return send("claimed");
  }
  if (path === "/rest/v1/rpc/reserve_companion_chat") return send(!denyQuota);
  if (path === "/rest/v1/rpc/complete_companion_reply") {
    const msg = rows.companion_messages.find(
      (m) => m.id === body.message_id && m.user_id === who.id,
    );
    if (!msg) return send({ message: "Missing" }, 404);
    let reply = rows.companion_messages.find((m) => m.reply_to === msg.id);
    if (!reply) {
      reply = {
        id: randomUUID(),
        user_id: who.id,
        buddy_id: msg.buddy_id,
        role: "assistant",
        content: body.reply_text,
        reply_to: msg.id,
        created_at: new Date().toISOString(),
      };
      rows.companion_messages.push(reply);
      const buddy = rows.companion_buddies.find((b) => b.id === msg.buddy_id);
      buddy.state.friendshipXP += 4;
    }
    return send(reply);
  }
  const table = path.split("/").pop();
  if (!rows[table]) return send({ message: "Unknown endpoint" }, 404);
  let found = rows[table].filter((row) => row.user_id === who.id);
  for (const [field, condition] of url.searchParams) {
    if (condition.startsWith("eq."))
      found = found.filter((row) => String(row[field]) === condition.slice(3));
  }
  if (req.method === "POST") {
    const data = Array.isArray(body) ? body : [body];
    const added = data.map((row) => ({
      id: randomUUID(),
      user_id: who.id,
      created_at: new Date().toISOString(),
      ...row,
    }));
    if (table === "companion_settings")
      rows[table] = rows[table].filter((row) => row.user_id !== who.id);
    rows[table].push(...added);
    return send(
      req.headers.accept?.includes("object+json") ? added[0] : added,
      201,
    );
  }
  if (req.method === "DELETE") {
    rows[table] = rows[table].filter((row) => !found.includes(row));
    return send(null);
  }
  if (req.method === "PATCH") {
    found.forEach((row) => Object.assign(row, body));
    return send(
      req.headers.accept?.includes("object+json") ? found[0] || null : found,
    );
  }
  if (url.searchParams.get("order")?.includes("desc"))
    found = found.toReversed();
  found = found.slice(0, Number(url.searchParams.get("limit") || 10000));
  return send(
    req.headers.accept?.includes("object+json") ? found[0] || null : found,
  );
});
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
test(
  "sign in, create, real API chat, explicit memory, retry, reload, and account isolation",
  { timeout: 180000 },
  async () => {
    await new Promise((resolve) =>
      server.listen(SERVICE, "127.0.0.1", resolve),
    );
    await writeFile(
      ".tsconfig.cloud-test.json",
      await readFile("tsconfig.json", "utf8"),
    );
    let logs = "";
    const app = spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", "dev", "--port", String(PORT)],
      {
        env: {
          ...process.env,
          NEXT_DIST_DIR: ".next-cloud-test",
          NEXT_TEST_TSCONFIG: ".tsconfig.cloud-test.json",
          NEXT_PUBLIC_AUTH_REDIRECT_URL: `http://localhost:${PORT}`,
          NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${SERVICE}`,
          NEXT_PUBLIC_SUPABASE_ANON_KEY: "fixture-public-key",
          OPENAI_API_KEY: "fixture-server-key",
          OPENAI_BASE_URL: `http://127.0.0.1:${SERVICE}/v1`,
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    app.stdout.on("data", (d) => {
      logs += d;
    });
    app.stderr.on("data", (d) => {
      logs += d;
    });
    let browser;
    try {
      for (let i = 0; i < 90; i++) {
        if (app.exitCode !== null)
          throw new Error(`Test server exited: ${logs}`);
        try {
          if ((await fetch(`http://localhost:${PORT}`)).ok) break;
        } catch {}
        await wait(500);
      }
      browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH || undefined,
        args: ["--no-sandbox"],
      });
      const page = await browser.newPage({
        viewport: { width: 1280, height: 900 },
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`http://localhost:${PORT}`);
      const signIn = async (email) => {
        await page.getByLabel("Email", { exact: true }).fill(email);
        await page
          .getByLabel("Password", { exact: true })
          .fill("cozy-password-123");
        await page
          .getByRole("button", { name: "Sign In", exact: true })
          .click();
      };
      await page
        .getByRole("heading", {
          name: "Chat with your favorite plush.",
          exact: true,
        })
        .waitFor();
      assert.equal(
        await page
          .getByRole("button", {
            name: "Use an email sign-in link instead",
            exact: true,
          })
          .count(),
        0,
      );
      await page
        .getByText(
          "Guest progress may be lost unless you save it to an account.",
          { exact: true },
        )
        .waitFor();
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector(".demo-message-four"))
              .opacity,
          ) > 0.99 &&
          Math.abs(
            new DOMMatrixReadOnly(
              getComputedStyle(document.querySelector(".demo-message-four"))
                .transform,
            ).a - 1,
          ) < 0.001 &&
          Number(
            getComputedStyle(document.querySelector(".welcome-pose-happy"))
              .opacity,
          ) > 0.99 &&
          Number(
            getComputedStyle(document.querySelector(".welcome-pose-base"))
              .opacity,
          ) < 0.01,
      );
      const preview = page.getByRole("region", {
        name: "Sample chat with Chocolate",
        exact: true,
      });
      await preview
        .getByText("Hello, my name is Chocolate", { exact: true })
        .waitFor();
      assert.equal(await preview.locator(".conversation-heading").count(), 0);
      assert.equal(await preview.getByRole("progressbar").count(), 0);
      const formBox = await page.locator(".welcome-content").boundingBox();
      const sceneBox = await page
        .locator(".welcome-illustration")
        .boundingBox();
      assert.ok(formBox.x > sceneBox.x + sceneBox.width);
      assert.ok(formBox.width <= 580, "Desktop login card should stay compact");
      const fourthBubble = await preview
        .locator(".demo-message-four")
        .boundingBox();
      const helloBubble = await preview
        .locator(".demo-message-three")
        .boundingBox();
      assert.ok(
        helloBubble.x > fourthBubble.x + fourthBubble.width * 0.6 &&
          helloBubble.x < fourthBubble.x + fourthBubble.width + 40,
        "Hello should sit near the fourth message’s right edge",
      );
      assert.ok(
        helloBubble.y + helloBubble.height <= fourthBubble.y + 1,
        "Hello should sit immediately above the fourth message",
      );
      assert.equal(
        await page.locator(".welcome-guest img").getAttribute("src"),
        "/art/fluent-polar-bear.svg",
      );
      for (const size of [
        { width: 1280, height: 768 },
        { width: 1440, height: 900 },
      ]) {
        await page.setViewportSize(size);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollHeight <= innerHeight,
          ),
          "Login page should fit without vertical page scrolling",
        );
        const alignedCard = await page
          .locator(".welcome-content")
          .boundingBox();
        const firstMessage = await page
          .locator(".demo-message-one")
          .boundingBox();
        const alignedBear = await page.locator(".welcome-bear").boundingBox();
        assert.ok(
          Math.abs(alignedCard.y - firstMessage.y) < 2,
          "Card top should align with the first message",
        );
        assert.ok(
          Math.abs(
            alignedCard.y +
              alignedCard.height -
              alignedBear.y -
              alignedBear.height,
          ) < 2,
          "Card bottom should align with the bear base",
        );
        const title = await page
          .locator(".welcome-heading h1")
          .evaluate((e) => ({
            height: e.getBoundingClientRect().height,
            lineHeight: parseFloat(getComputedStyle(e).lineHeight),
          }));
        assert.ok(
          title.height <= title.lineHeight + 1,
          "Desktop headline should fit on one line",
        );
        assert.ok(
          await page
            .locator(".welcome-content")
            .evaluate((e) => e.scrollHeight <= e.clientHeight + 1),
          "Normal login card should fit without internal scrolling",
        );
      }
      await page.setViewportSize({ width: 1280, height: 768 });
      await page.screenshot({
        path: "/tmp/ai-companion-login-desktop.png",
        fullPage: true,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      const mobileMessages = await page
        .locator(".welcome-demo-chat")
        .boundingBox();
      const mobileBear = await page.locator(".welcome-bear").boundingBox();
      const mobileCard = await page.locator(".welcome-content").boundingBox();
      const mobileScene = await page
        .locator(".welcome-illustration")
        .boundingBox();
      assert.ok(
        mobileScene.y >= mobileCard.y + mobileCard.height,
        "Mobile demo should follow the login card",
      );
      assert.ok(
        mobileBear.x < mobileMessages.x && mobileBear.height > 150,
        "Mobile bear should be larger and sit left of the messages",
      );
      await page.screenshot({
        path: "/tmp/ai-companion-login-mobile.png",
        fullPage: true,
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollHeight <= innerHeight,
        ),
        "Mobile login page should fit the viewport",
      );
      await page.setViewportSize({ width: 390, height: 667 });
      await page.locator(".welcome-illustration").waitFor({ state: "visible" });
      const shortCard = await page.locator(".welcome-content").boundingBox();
      const shortDemo = await page
        .locator(".welcome-illustration")
        .boundingBox();
      assert.ok(
        shortDemo.y >= shortCard.y + shortCard.height &&
          shortDemo.height >= 200,
        "Short phones must keep the larger demo accessible below the card",
      );
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      assert.equal(
        await page
          .locator(".demo-message-three")
          .evaluate((e) => getComputedStyle(e).animationName),
        "none",
      );
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page
        .getByRole("button", { name: "Continue with Google", exact: true })
        .click();
      await page
        .getByRole("alert")
        .filter({ hasText: "Google sign-in isn’t connected yet" })
        .waitFor();
      await page
        .getByRole("button", { name: "Try as Guest", exact: true })
        .click();
      await page
        .getByRole("complementary", { name: "Guest adventure" })
        .waitFor();
      await page
        .getByRole("button", { name: "Expand conversation", exact: true })
        .click();
      await page
        .getByRole("textbox", { name: "Your message" })
        .fill("A guest hello");
      await page
        .getByRole("button", { name: "Send message", exact: true })
        .click();
      await page
        .getByText(
          "Come sit with me for a moment. You don’t have to figure everything out today. I’m right here, and I’d love to hear more.",
          { exact: true },
        )
        .waitFor();
      assert.equal(prompts.length, 0);
      assert.equal(imageRequests.length, 0);
      assert.equal(rows.companion_messages.length, 0);
      await page
        .getByRole("button", { name: "Close conversation", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Change room", exact: true })
        .click();
      await page.getByRole("button", { name: /Sage lounge/ }).click();
      await page.locator(".room-sage").waitFor();
      await page.getByRole("link", { name: "Dress up", exact: true }).click();
      await page
        .getByRole("button", { name: "Wear Basketball jersey", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Remove Basketball jersey", exact: true })
        .waitFor();
      await page.getByRole("link", { name: "BUDDIES", exact: true }).click();
      await page.locator(".design-shelf-buddy").first().waitFor();
      await page.getByRole("link", { name: "FRIENDS", exact: true }).click();
      await page
        .getByRole("link", { name: "Visit Mia's Home", exact: true })
        .click();
      await page
        .getByRole("heading", { name: "Mia's Home", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: /^Create an account$/i, exact: true })
        .click();
      await page
        .getByText("Create your own saved adventure.", { exact: false })
        .waitFor();
      await page
        .getByRole("button", { name: "Back to Guest Adventure", exact: true })
        .click();
      await page
        .getByRole("heading", { name: "Mia's Home", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: "Leave demo", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Sign In", exact: true })
        .waitFor();
      await page.reload();
      assert.equal(
        await page
          .getByRole("complementary", { name: "Guest adventure" })
          .count(),
        0,
      );
      assert.equal(rows.companion_buddies.length, 0);
      await signIn("alice@example.com");
      await page.getByRole("link", { name: "HOME", exact: true }).click();
      assert.equal(
        authRequests.some((r) => r.path === "/auth/v1/otp"),
        false,
      );

      await page.getByRole("link", { name: "Create your first buddy" }).click();
      await page.getByLabel("Plush photo").setInputFiles({
        name: "bear.webp",
        mimeType: "image/webp",
        buffer: photo,
      });
      await page.getByLabel("What’s your buddy’s name?").fill("Moon");
      await page.getByLabel("Their personality").selectOption("quiet");
      await page.getByRole("button", { name: "Bring my buddy home" }).click();
      await page.getByRole("button", { name: "Expand conversation" }).click();
      assert.equal(imageRequests.length, 1);
      assert.match(imageRequests[0], /gpt-image-2\.6-flare/);
      assert.match(imageRequests[0], /transparent/);
      for (const name of [
        "subject.png",
        "bear.webp",
        "star-bunny.webp",
        "pistachio.webp",
      ])
        assert.ok(imageRequests[0].includes(name));
      const created = rows.companion_buddies[0];
      assert.equal(created.art_status, "ready");
      assert.notEqual(created.art_path, created.photo_path);
      const art = storedImages.get(`companion-photos/${created.art_path}`);
      assert.ok(art);
      assert.equal((await sharp(art).metadata()).hasAlpha, true);
      assert.match(
        await page
          .locator(".design-room .buddy-artwork img")
          .first()
          .getAttribute("src"),
        /characters/,
      );
      const already = await fetch(`http://localhost:${PORT}/api/character`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer alice",
        },
        body: JSON.stringify({ buddyId: created.id }),
      });
      assert.equal(already.status, 200);
      assert.equal(imageRequests.length, 1); // Retry reuses art, never charges again.
      const intrusion = await fetch(`http://localhost:${PORT}/api/character`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer bob",
        },
        body: JSON.stringify({ buddyId: created.id }),
      });
      assert.equal(intrusion.status, 404);
      const anonymous = await fetch(`http://localhost:${PORT}/api/character`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ buddyId: created.id }),
      });
      assert.equal(anonymous.status, 401);
      // An older photo-only buddy can convert in place, survive failure, and retry.
      created.art_path = null;
      created.art_status = "pending";
      failImage = true;
      await page.reload();
      await page
        .getByRole("button", { name: "Create illustrated character" })
        .click();
      await page
        .getByText("Your character could not be drawn this time.", {
          exact: false,
        })
        .waitFor();
      assert.equal(rows.companion_buddies.length, 1);
      assert.equal(created.art_status, "failed");
      assert.match(
        await page
          .locator(".design-room .buddy-artwork img")
          .first()
          .getAttribute("src"),
        /character-pending/,
      );
      failImage = false;
      await page
        .getByRole("button", { name: "Create illustrated character" })
        .click();
      await page
        .locator(".character-generation")
        .waitFor({ state: "detached" });
      assert.equal(created.art_status, "ready");
      assert.equal(imageRequests.length, 3);
      await page.getByRole("button", { name: "Expand conversation" }).click();
      await page
        .getByRole("textbox", { name: "Your message" })
        .fill("Hello Moon");
      await page
        .getByRole("button", { name: "Send message", exact: true })
        .click();
      await page
        .getByText("Hello! I’m here with a little encouragement.", {
          exact: true,
        })
        .waitFor();
      assert.equal(prompts[0].store, false);
      assert.match(prompts[0].instructions, /Quiet, steady, reassuring/);
      // Memory is an explicit action, never automatically extracted from chat.
      assert.equal(rows.companion_memories.length, 0);
      await page
        .getByRole("button", { name: "Remember: Hello Moon", exact: true })
        .click();
      await page
        .getByLabel("Memory", { exact: true })
        .fill("My exam is on Monday");
      await page
        .getByRole("dialog", { name: "Remember this" })
        .getByRole("button", { name: "Save memory", exact: true })
        .click();
      await page
        .getByRole("dialog", { name: "Remember this" })
        .waitFor({ state: "hidden" });
      await page.getByRole("link", { name: "Memories", exact: true }).click();
      await page.getByText("My exam is on Monday", { exact: true }).waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("link", { name: "HOME", exact: true }).click();
      await page.getByRole("button", { name: "Expand conversation" }).click();
      await page
        .getByRole("textbox", { name: "Your message" })
        .fill("Any encouragement?");
      await page
        .getByRole("button", { name: "Send message", exact: true })
        .click();
      await page
        .getByText("I remember your Monday exam. One small step at a time.", {
          exact: true,
        })
        .waitFor();
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(500);
      const pane = await page.locator(".room-conversation").boundingBox();
      assert.ok(
        pane.x + pane.width <= 390,
        `Conversation overflows mobile: ${JSON.stringify(pane)}`,
      );
      await page.screenshot({
        path: "/tmp/ai-companion-chat-mobile.png",
        fullPage: true,
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const heading = await page.locator(".conversation-heading").boundingBox();
      const meter = await page
        .locator(".conversation-friendship")
        .boundingBox();
      assert.ok(meter.x + meter.width <= heading.x + heading.width + 1);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.reload();
      await page.getByRole("button", { name: "Expand conversation" }).click();
      await page.getByText("Hello Moon", { exact: true }).waitFor();
      await page.getByLabel("Choose a photo", { exact: true }).setInputFiles({
        name: "memory.webp",
        mimeType: "image/webp",
        buffer: photo,
      });
      await page.locator(".conversation-photo").waitFor();
      await page.getByText("Moon is thinking…").waitFor({ state: "hidden" });
      failAI = true;
      await page
        .getByRole("textbox", { name: "Your message" })
        .fill("Try again later");
      await page
        .getByRole("button", { name: "Send message", exact: true })
        .click();
      await page.getByRole("button", { name: "Retry reply" }).waitFor();
      assert.equal(
        rows.companion_messages.filter((m) => m.content === "Try again later")
          .length,
        1,
      );
      await page.reload();
      await page.getByRole("button", { name: "Expand conversation" }).click();
      await page.getByRole("button", { name: "Retry reply" }).waitFor();
      failAI = false;
      await page.getByRole("button", { name: "Retry reply" }).click();
      await page
        .getByRole("button", { name: "Retry reply" })
        .waitFor({ state: "hidden" });
      await page.getByRole("link", { name: "Memories", exact: true }).click();
      await page
        .getByRole("button", {
          name: "Delete memory: My exam is on Monday",
          exact: true,
        })
        .click();
      await page
        .getByText("My exam is on Monday", { exact: true })
        .waitFor({ state: "hidden" });
      await page.screenshot({
        path: "/tmp/ai-companion-memories.png",
        fullPage: true,
      });
      await page.keyboard.press("Escape");
      await page.getByRole("link", { name: "FRIENDS", exact: true }).click();
      await page.getByRole("link", { name: "Visit Mia's Home" }).click();
      await page.getByRole("heading", { name: "Mia's Home" }).waitFor();
      await page.getByRole("button", { name: "ME", exact: true }).click();
      await page
        .getByRole("heading", { name: "A little about you", exact: true })
        .waitFor();
      assert.equal(
        await page.getByLabel("What would you like them to remember?").count(),
        0,
      );
      await page.getByText("Not connected yet", { exact: true }).waitFor();
      await page
        .getByRole("button", { name: "Edit Profile", exact: true })
        .click();
      await page
        .getByLabel("Display name", { exact: true })
        .fill("A little Alice");
      await page
        .getByRole("button", { name: "flower avatar", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Save changes", exact: true })
        .click();
      await page
        .getByRole("heading", { name: "A little Alice", exact: true })
        .waitFor();
      await page.reload();
      await page
        .getByRole("heading", { name: "A little Alice", exact: true })
        .waitFor();
      await page
        .getByRole("button", { name: "Account Settings", exact: true })
        .click();
      await page
        .getByRole("dialog", { name: "Account Settings", exact: true })
        .getByText("alice@example.com", { exact: true })
        .waitFor();
      await page.getByRole("button", { name: "All done", exact: true }).click();
      await page.screenshot({
        path: "/tmp/ai-companion-profile-desktop.png",
        fullPage: true,
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: "/tmp/ai-companion-profile-mobile.png",
        fullPage: true,
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page
        .getByRole("button", { name: "Manage Memories", exact: true })
        .click();
      await page
        .getByLabel("What would you like them to remember?")
        .fill("I love rainy afternoons.");
      await page
        .getByRole("button", { name: "Save memory", exact: true })
        .click();
      await page
        .getByText("I love rainy afternoons.", { exact: true })
        .waitFor();
      assert.equal(rows.companion_memories.length, 1);
      await page.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector('[role="dialog"]')).opacity,
          ) > 0.99,
      );
      await page.screenshot({
        path: "/tmp/ai-companion-profile-memories-mobile.png",
        fullPage: true,
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.keyboard.press("Escape");
      await page
        .getByRole("button", { name: "Manage Memories", exact: true })
        .waitFor();
      await page.setViewportSize({ width: 1280, height: 900 });
      const secondBuddy = {
        ...rows.companion_buddies[0],
        id: randomUUID(),
        name: "Sunny",
      };
      rows.companion_buddies.push(secondBuddy);
      await page.reload();
      await page
        .getByRole("button", { name: "Manage Memories", exact: true })
        .click();
      await page
        .getByLabel("Buddy", { exact: true })
        .selectOption(secondBuddy.id);
      assert.equal(
        await page
          .getByText("I love rainy afternoons.", { exact: true })
          .count(),
        0,
      );
      await page
        .getByLabel("What would you like them to remember?")
        .fill("Tea is my favorite.");
      await page
        .getByRole("button", { name: "Save memory", exact: true })
        .click();
      await page.getByText("Tea is my favorite.", { exact: true }).waitFor();
      assert.equal(
        rows.companion_memories.find((m) => m.content === "Tea is my favorite.")
          .buddy_id,
        secondBuddy.id,
      );
      await page
        .getByLabel("Buddy", { exact: true })
        .selectOption(rows.companion_buddies[0].id);
      await page
        .getByText("I love rainy afternoons.", { exact: true })
        .waitFor();
      await page
        .getByRole("button", {
          name: "Delete memory: I love rainy afternoons.",
          exact: true,
        })
        .click();
      await page
        .getByText("I love rainy afternoons.", { exact: true })
        .waitFor({ state: "hidden" });
      assert.equal(rows.companion_memories.length, 1);
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Sign Out", exact: true }).click();
      await page
        .getByRole("button", { name: "Sign In", exact: true })
        .waitFor();
      await page.reload();
      await page
        .getByRole("button", { name: "Sign In", exact: true })
        .waitFor();
      await signIn("bob@example.com");
      await page.getByRole("button", { name: "ME", exact: true }).click();
      await page.getByRole("heading", { name: "bob", exact: true }).waitFor();
      assert.equal(
        await page.getByText("A little Alice", { exact: true }).count(),
        0,
      );
      await page.getByRole("link", { name: "HOME", exact: true }).click();
      await page
        .getByRole("link", { name: "Create your first buddy" })
        .waitFor();
      assert.equal(await page.getByText("Moon", { exact: true }).count(), 0);
      const anon = await fetch(`http://localhost:${PORT}/api/chat`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messageId: randomUUID() }),
      });
      assert.equal(anon.status, 401);
      const cross = await fetch(`http://localhost:${PORT}/api/chat`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer bob",
        },
        body: JSON.stringify({ messageId: rows.companion_messages[0].id }),
      });
      assert.equal(cross.status, 404);
      for (const endpoint of ["chat", "character"]) {
        const refused = await fetch(
          `http://localhost:${PORT}/api/${endpoint}`,
          {
            method: "POST",
            headers: {
              "content-type": "application/json",
              authorization: "Bearer anonymous",
            },
            body: JSON.stringify({
              messageId: rows.companion_messages[0].id,
              buddyId: rows.companion_buddies[0].id,
            }),
          },
        );
        assert.equal(refused.status, 403);
      }
      await page.getByRole("button", { name: "ME", exact: true }).click();
      await page.getByRole("button", { name: "Sign Out", exact: true }).click();
      await page
        .getByRole("button", { name: /^Create an account$/i, exact: true })
        .click();
      await page.getByLabel("Email", { exact: true }).fill("new@example.com");
      await page
        .getByLabel("Password", { exact: true })
        .fill("cozy-password-123");
      await page
        .getByRole("button", { name: "Create Account", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "confirm your email" })
        .waitFor();
      assert.equal(rows.companion_buddies.length, 2); // Signup never creates or merges app records.
      await page
        .getByRole("button", { name: "Back to Sign In", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Forgot Password?", exact: true })
        .click();
      await page.getByLabel("Email", { exact: true }).fill("alice@example.com");
      await page
        .getByRole("button", { name: "Send Reset Link", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "If an account uses this address" })
        .waitFor();
      assert.ok(authRequests.some((r) => r.path === "/auth/v1/recover"));
      await page.goto(
        `http://localhost:${PORT}/auth/reset-password#access_token=${callbackToken}&refresh_token=refresh-alice&expires_in=3600&token_type=bearer&type=recovery`,
      );
      await page
        .getByLabel("New password", { exact: true })
        .fill("cozy-password-123");
      await page
        .getByLabel("Confirm password", { exact: true })
        .fill("cozy-password-123");
      await page
        .getByRole("button", { name: "Save new password", exact: true })
        .click();
      await page
        .getByRole("status")
        .filter({ hasText: "Your password is updated" })
        .waitFor();
      await page
        .getByRole("button", { name: "Back to my buddies", exact: true })
        .click();
      await page.getByRole("button", { name: "Sign Out", exact: true }).click();
      const emailsBefore = authRequests.filter(
        (r) => r.path === "/auth/v1/otp",
      ).length;
      await page.getByLabel("Email", { exact: true }).fill("alice@example.com");
      await page.getByLabel("Password", { exact: true }).fill("wrong-password");
      await page.getByRole("button", { name: "Sign In", exact: true }).click();
      await page
        .getByRole("alert")
        .filter({ hasText: "We couldn’t sign you in" })
        .waitFor();
      await page
        .getByLabel("Password", { exact: true })
        .fill("cozy-password-123");
      await page.getByRole("button", { name: "Sign In", exact: true }).click();
      await page
        .getByRole("button", { name: "Sign Out", exact: true })
        .waitFor();
      assert.equal(
        authRequests.filter((r) => r.path === "/auth/v1/otp").length,
        emailsBefore,
      );
      await page.reload();
      await page
        .getByRole("heading", { name: "A little Alice", exact: true })
        .waitFor();
      // A new browser context restores the SDK session from persisted storage.
      const state = await page.context().storageState();
      const persisted = state.origins
        .flatMap((o) => o.localStorage)
        .find((v) => v.name.endsWith("-auth-token"));
      assert.ok(persisted);
      const persistedSession = JSON.parse(persisted.value);
      persistedSession.expires_at = Math.floor(Date.now() / 1000) - 60;
      persisted.value = JSON.stringify(persistedSession);
      const refreshesBefore = authRequests.filter(
        (r) => r.grant === "refresh_token",
      ).length;
      const reopened = await browser.newContext({ storageState: state });
      const reopenedPage = await reopened.newPage();
      await reopenedPage.goto(`http://localhost:${PORT}/account`);
      await reopenedPage
        .getByRole("heading", { name: "A little Alice", exact: true })
        .waitFor();
      assert.ok(
        authRequests.filter((r) => r.grant === "refresh_token").length >
          refreshesBefore,
      );
      await reopenedPage
        .getByRole("button", { name: "Sign Out", exact: true })
        .click();
      await reopenedPage
        .getByRole("button", { name: "Sign In", exact: true })
        .waitFor();
      await reopenedPage.reload();
      await reopenedPage
        .getByRole("button", { name: "Sign In", exact: true })
        .waitFor();
      await reopened.close();
      await page.getByRole("button", { name: "Sign Out", exact: true }).click();
      googleEnabled = true;
      await page
        .getByRole("button", { name: "Continue with Google", exact: true })
        .click();
      await page.getByRole("button", { name: "ME", exact: true }).click();
      await page
        .getByRole("heading", { name: "A little Alice", exact: true })
        .waitFor();
      assert.ok(authRequests.some((r) => r.path === "/auth/v1/authorize"));
      assert.equal(rows.companion_buddies.length, 2);
      denyQuota = true;
      const pending = {
        id: randomUUID(),
        buddy_id: rows.companion_buddies[0].id,
        user_id: users.alice.id,
        role: "user",
        content: "Quota",
        created_at: new Date().toISOString(),
      };
      rows.companion_messages.push(pending);
      const limited = await fetch(`http://localhost:${PORT}/api/chat`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer alice",
        },
        body: JSON.stringify({ messageId: pending.id }),
      });
      assert.equal(limited.status, 429);
      assert.deepEqual(errors, []);
      await page.screenshot({
        path: "/tmp/ai-companion-account.png",
        fullPage: true,
      });
    } catch (error) {
      console.error(logs.slice(-8000));
      throw error;
    } finally {
      if (browser) await browser.close();
      app.kill("SIGTERM");
      await new Promise((resolve) => server.close(resolve));
    }
  },
);
