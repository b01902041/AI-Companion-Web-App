# AI Companion

A cozy plush companion app built with Next.js App Router, React, TypeScript, Supabase, and OpenAI APIs. The account-backed version supports Google OAuth and email/password sign-in, a local guest adventure, private plush photos, names and stable personalities, real AI conversations, and user-approved memories.

Without Supabase configuration, the existing illustrated demo remains available. With guest AI disabled, demo chat uses scripted replies. Guest progress is cached in IndexedDB in the current browser. Cloud functionality is enabled only after the setup below; deploying the code alone does not connect external services.

## Sync and launch locally

For first-time setup, install [Node.js 24 LTS](https://nodejs.org/) and [Git](https://git-scm.com/), then run:

```sh
git clone https://github.com/b01902041/AI-Companion-Web-App.git
cd AI-Companion-Web-App
npm run open
```

To open the latest version later, run `npm run open` from the project folder, or double-click the launcher for your operating system:

- **macOS:** `Open AI Companion.command`. If macOS blocks the launcher, run `npm run open` in Terminal instead.
- **Windows:** `Open AI Companion.cmd`.

The launcher safely syncs the latest commits from GitHub's `main` branch, installs the locked dependency versions, starts the development server, and opens the site in your browser. Keep the terminal window open while using the app. Press Ctrl+C to stop the server. If port 3000 is already in use, the launcher selects an available port between 3001 and 3010.

If the checkout has local changes, is on a branch other than `main`, or cannot be updated with a fast-forward merge, the launcher stops and explains the issue without resetting or overwriting your work. Commit or stash local changes before trying again. If GitHub requests authentication, use your existing GitHub sign-in method.

Remote and local environments are separate. After changes are pushed to GitHub, run the launcher again to sync your local checkout. An open browser tab does not automatically download new GitHub commits. To run the current local version without syncing from GitHub, use `npm run dev` as described below.

## Showcase and test app

Original public showcase: https://ai-companion-web-app-lake.vercel.app

Preferred public URL: https://plush-companion.vercel.app

Legacy test URL (redirects to the preferred public URL): https://ai-companion-web-app-test.vercel.app

On December 1, 2026, the owner explicitly authorized moving the lake website to the current guest AI and browser-cache release. Both URLs now serve the same deployment. Future changes still require an explicit deployment request.

The current app uses Preview deployment `dpl_9wAo6UnNaDigBgQxPyHAvzgJ1zQY` (source `472df43`). Preview has its own Supabase and server-only OpenAI configuration. Supabase's Site URL is the fixed test address; localhost remains an allowed redirect. A domain-specific protection exception makes this test alias accessible while retaining the project's other deployment protections. The current test release presents the guest-only demo, with sign-up and sign-in entry points disabled. Existing account data and backend integrations remain intact. This release enables real guest chat and plush photo conversion with both guest AI flags enabled in Preview. Earlier AI integration checks used one live OpenAI request per feature; the generated guest buddy was displayed in the room. The browser-cache update was verified live with guest entry, background customization, IndexedDB save, and restoration after refresh, without paid AI requests. No Redis or daily request counter is configured. Older generated deployment URLs are immutable and may still show older code. The lake alias was subsequently moved to this same deployment at the owner’s request. Future test-only releases should move only the test alias; do not update lake without explicit authorization.

Hosted on Vercel as `ai-companion-web-app`, using the Next.js preset in `vercel.json`. The source remains in the original `b01902041/AI-Companion-Web-App` GitHub repository. The initial release was deployed with the Vercel CLI; the Vercel GitHub repository connection has not succeeded, so pushing to GitHub does not automatically publish changes yet.

Only after the owner explicitly requests a production release, publish from an authenticated, linked checkout:

```sh
npx vercel deploy --prod
```

Local Vercel project metadata and downloaded environment files stay ignored by Git.

## Run locally

Requires Node.js 22+ (Node 24 LTS recommended) and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For a production server:

```sh
npm run build
npm start
```

## Validation

```sh
npm run lint
npm run typecheck
npm run build
npm run test:backend
npm run test:cloud
npm run test:e2e
```

The PostgreSQL tests execute the real migration in PGlite and verify account isolation, private storage policies, memory limits, idempotent progress and quotas. The cloud-flow test starts an isolated Next.js development server with deterministic local Auth, Storage and AI adapters; it checks sign-in, character generation through the app API with style-reference uploads and transparent PNG storage, conversion of existing photo-only buddies, image failures and retries, chat, memory, reload and account isolation. The AI adapters are fixtures, so this test does not verify real OpenAI credentials or image quality. It requires ports 3217 and 4317. The Playwright suite starts the production server in demo mode, so build without Supabase environment variables first. Install its browser with `npx playwright install chromium`, or set `CHROMIUM_PATH` to an installed Chrome/Chromium executable. Set `PORT` to use a different test port. Thirteen browser scenarios cover automatic idle poses and tap-to-speak bubbles, chat opening/collapsing and conversation retention, the shelf and scrapbook, direct house visits and sticky notes, creation with low progress labels, room/buddy switching, book tabs and clothing, pending replies across chats, and mobile navigation/overflow.

## Account-backed MVP setup

1. Create a Supabase project. In its SQL editor, run all files in `supabase/migrations/` in filename order, once each. It creates the tables, row-level security policies, private `companion-photos` bucket, chat quota, memory limit, and transactional reply/progress function. For CLI-managed projects, use `supabase db push` instead. Do not rerun the initial migration over existing tables.
2. Follow [Authentication setup](docs/auth-setup.md) to enable Email/password and Google, keep email confirmation on, configure root/recovery redirect URLs, and set up production SMTP. Keep anonymous sign-in disabled: guests use the existing local demo. The email Magic Link/OTP sign-in UI has been removed; email confirmation and password recovery remain supported.
3. Create a server-side OpenAI project API key and configure billing and project budget alerts. A ChatGPT subscription does not provide API credits.
4. Copy `.env.example` to `.env.local` and replace its placeholders. `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are Supabase's project URL and public publishable key (a legacy anon key is also supported; the existing environment variable name is retained for compatibility). `OPENAI_API_KEY` is server-only. Never put a Supabase secret/service-role key or OpenAI key in a `NEXT_PUBLIC_` variable. No service-role key is required by this app.
5. Restart `npm run dev`. The welcome page offers **Try as Guest**, **Continue with Google**, and email/password sign-in, with sign-up and password recovery. Sign in to create a buddy with a JPG/PNG/WEBP photo (up to 5 MB), choose a name and personality, then start chatting.
6. For Vercel, add these environment variables through the project's **Settings → Environment Variables** for the intended environment, run the migration against that same Supabase project, and redeploy. Public environment variables are embedded at build time, so a redeploy is required when they change. Keep real credentials out of Git and chat messages.

Use separate Supabase projects and OpenAI project keys for development and production. The bundled tests use local adapters and never require real credentials or send paid API requests. Check real email delivery and a real AI reply with your own account after connecting the services; local tests do not verify external account setup.

## What persists

In configured mode, the welcome page offers a local guest adventure or Supabase sign-in. Private account content still requires a permanent signed-in identity. Each account has its own buddies, messages, saved memories, active buddy, and room background. The private photo bucket uses user-prefixed paths and signed URLs, refreshed periodically while the app is open. Uploaded plush photographs are transformed by the server-side OpenAI Images edit API into transparent illustrated characters, using the supplied bear, star bunny, and pistachio illustrations as style references. Original photos remain separate in the album. Generated characters are still images; custom idle poses and outfits are not generated.

- **Create:** select a photo, preview it, name the plush, and choose Gentle & thoughtful, Playful & curious, or Quiet & reassuring. The chosen personality is saved with the buddy and supplied to every AI chat request. Creation also draws a character using `gpt-image-2.6-flare`, medium quality, a 1024×1536 PNG and transparent background. This can take a few minutes. Existing photo-only buddies show **Create illustrated character** in their room and profile, so they can be converted without losing their conversations.
- **Chat:** user messages are saved before calling AI. A successful reply and friendship progress are committed together. If AI fails, the saved message can be retried without duplicating it or awarding progress twice. Unanswered latest messages can also be retried after a refresh. The newest 100 messages per buddy load initially; **Load earlier messages** retrieves older history.
- **Remember:** choose **Remember** below a message, edit the exact wording, and confirm it. Alternatively, open **Memories** or **ME** to add a memory directly. Each buddy can keep up to 50 memories of 500 characters each. Users can delete them at any time. Memories are never automatically extracted or silently saved.
- **Return:** sign in to the same account to restore buddies, conversations, saved memories and room preferences, including on another device. **ME** provides account and memory management and sign-out.

The AI receives the buddy's saved personality, the latest 30 messages, and up to 50 user-approved memories. `store: false` is sent to the OpenAI Responses API; this does not override the provider's separate abuse-monitoring retention policies. The original plush photo and three app-owned style reference images are sent to OpenAI for character generation. Photos shared in chat are stored in Supabase for the album and are not sent to the chat model for visual understanding. Deleting a saved memory excludes it from future memory context; its original chat message may still appear in recent conversation context. In-flight replies may already have received the prior context.

An authenticated database quota allows up to 5 chat attempts per minute and 80 per rolling 24 hours per account, including failed attempts. Replies have a 600-token output cap. These controls reduce accidental spending but do not replace billing monitoring and provider budget alerts. The first version is suitable for controlled testing; billing, account deletion/export, moderation operations, abuse management and a production privacy policy remain future product work.

## Personal profile

The ME / account route is a cozy Profile page with an avatar, display name, email, live buddy and saved-memory totals, and a separate **Manage Memories** dialog. Friends are marked **Not connected yet**, rather than showing a fictional count. The dialog retains buddy selection, adding memories, the 50-memory limit, and deletion through the existing account methods. Chat's **Memories** link opens this dialog directly.

**Edit Profile** saves the chosen name and avatar only on the current device, separately for each signed-in email; this limitation is shown in the editor and account details. No authentication or memory APIs were changed. Account Settings shows the current email and sign-in information. Demo profiles are explicitly labeled and do not present demo memories or friends as real account data.

## Character generation

`POST /api/character` requires the signed-in user's bearer token and a buddy ID. The server downloads that user's original photo from private storage, sends it with three app-owned style references to OpenAI, validates real alpha transparency, trims empty margins, and stores the PNG separately under the user's private folder. The room, shelf, profile and chat avatar use the illustration; the album keeps the original photo. Failed generation shows an explicit retry and never treats a raw photo as finished character artwork. An unsupported image model/access/transparent output produces an error; there is no silent model fallback.

Apply all migrations, including `20261122093642_companion_character_art.sql`, before running this version. The schema retains original `photo_path` and adds `art_path` plus a leased generation job. A database lock deduplicates concurrent calls; completed art is reused without another image request. Interrupted jobs can be retried after ten minutes. Generation attempts, including failures, are limited to 3 per rolling hour and 10 per rolling 24 hours per account. These are separate from chat quotas. The endpoint allows up to 300 seconds and the OpenAI call up to 240 seconds; confirm the hosting plan supports that duration. Sharp and the three reference assets are included in the server deployment.

For local generation, set the server-only `OPENAI_API_KEY` in the ignored `.env.local` file and restart the development server. A sensitive key stored only in Vercel Production cannot be downloaded to localhost. It must be configured independently for the local or preview environment. Never paste a key into chat, Git, or a `NEXT_PUBLIC_` variable. This feature is deployed to the separate test site, not the original showcase.

## Existing illustrated demo

The unconfigured demo preserves the supplied design: automatic bear poses, tap-to-speak, expanding chat, buddy/room switching, compact wooden shelves, scrapbook profiles, clothing, photo memories, friend house visits and sticky notes. Demo data and scripted conversations are separate from authenticated account data and are not migrated into new accounts. Without services, the creation form allows a local preview but explicitly disables saving.

The Friends neighborhood and visit notes remain a demonstration, including in configured mode. Visit notes and favorites are temporary. Clothing artwork remains available only for the original demo bear; custom illustrated buddies do not have generated outfits or idle poses. Existing route transitions and reduced-motion support remain in place.

## Design assets and typography

Artwork in `public/art` comes from the supplied local illustrations; `room.webp` uses **image 5.png**, and `room-sage.webp` uses **image 7.png**. The six MacBook Air references guide the interactive layout and are not embedded as page screenshots. Images are optimized as WebP.

Nunito is bundled locally with its OFL license. The Polaroid caption requests **Figma Hand**, with system handwriting fallbacks (Bradley Hand / Segoe Print). A Figma Hand webfont was not supplied; provide a licensed webfont to reproduce that lettering on every device.

The Home icon (**Solar home-bold**), Friend icon (**Solar signpost-2-bold**), ME icon (**Solar user-bold**), and heart (**Solar heart-linear**, adapted with a white fill and finer outline) are by [480 Design](https://www.figma.com/community/file/1166831539721848736), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its attribution is also included in `public/art/Solar-LICENSE.txt`.

The Buddy icon is **mdi:teddy-bear** from Material Design Icons (Apache 2.0). All four navigation icons use a 24 × 24 source viewBox and use compact display sizes. Buttons use Nunito Black (900), 0.02em tracking, and subtle text/icon shadows.

The updated scrapbook and room use the supplied reference screenshots as visual targets. Clothing icons use `shirt1.png` and `shirt2.png`. The dressed bear uses the supplied **Teddy Bear in Blue Number 30 Jersey.png**, optimized as WebP. Original plush photographs are optimized copies of the supplied local photos in `public/photos`; demo shared images use browser object URLs and are released when the session ends. Authenticated photos use private Supabase storage.

The lower-left room controls use **coolicons:bear-fill**, **coolicons:shirt-fill** (Kryston Schwarze), and **bitcoin-icons:photo-filled** (Bitcoin Design Community), under the MIT licenses included in `public/art`.

## Implementation references

- [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart)
- [OpenAI data controls](https://developers.openai.com/api/docs/guides/your-data)
- [Supabase passwordless email sign-in](https://supabase.com/docs/guides/auth/auth-email-passwordless)
- [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

## Connected Supabase project

The initial hosted setup uses the **CC** organization, project **ai-companion**, region **us-east-1**. The initial project creation quote was **US$0/month**. Supabase credentials are stored in ignored local environment files and Vercel environment variables, never in this repository.

The project's authentication Site URL is `https://ai-companion-web-app-test.vercel.app`, with `http://localhost:3000` allowed for local email redirects. Email authentication and email confirmation remain enabled. Default Supabase mail delivery is intended for testing with organization-member email addresses; configure custom SMTP before inviting other users. The app uses password sign-in; confirmation and password recovery still require email delivery.

The existing account-backed test deployment has Supabase configuration and a server-only `OPENAI_API_KEY` stored as a Vercel Secret. The test app opens the email sign-in page; the original showcase remains the demo. The OpenAI secret is not downloaded into local development files; configure a separate development key when testing live AI locally. The first live conversation check requires the owner to sign in through the email link.

Local sign-in can return to the isolated test app by setting `NEXT_PUBLIC_AUTH_REDIRECT_URL` to that app's origin. Leaving it empty returns to `window.location.origin`. A link already sent keeps its original destination; request a new link after the mail cooldown to use the updated destination. The sign-in form shows an explicit wait after rate-limit errors and prevents rapid resends. These local fixes are not published automatically.

The public welcome page introduces the app with the existing illustrated room, a waving bear, three getting-started steps, and cards for conversations, outfits, and friend visits. **Try for Free** opens the local guest adventure. **Sign In** opens a keyboard-accessible dialog with the existing Google, email/password, registration, and password recovery flows. The layout stacks naturally on phones. Marketing artwork reuses local character and plush-photo assets; no paid generation runs on this page. The guest button uses the existing coolicons `bear-fill` icon (MIT; license in `public/art/coolicons-LICENSE.txt`).

## Public demo account access

The public UI defaults to guest-only: Sign In and Sign up remain visible but disabled. The existing handlers, Supabase authentication, and account database are retained. Set `NEXT_PUBLIC_ACCOUNT_ACCESS_ENABLED=true` and rebuild to reopen account entry points. This is a presentation switch, not an API authorization control; existing valid accounts and their data remain intact.

The demo Me page contains a local profile, collection shortcut, and confirmed Reset Demo action. Reset Demo clears the current in-memory demo state and temporary photo URLs, without calling Supabase. About links to the in-app Privacy & Data page, which distinguishes local scripted demo behavior from existing account services. There is no sound toggle because the app has no sound engine.

Run `PUBLIC_DEMO_TEST=1 npm run test:cloud` to exercise the guest-only public flow. The standard cloud suite explicitly enables account UI in its isolated test server to verify retained authentication and account data behavior.

About includes a subtle **Visit Website** footer link, which opens the standalone `/welcome` introduction without the game navigation. **Try for Free** returns to the demo. The guest notice collapses to a sparkle icon and can be reopened at any time.

## Real AI guest trial

Set both `NEXT_PUBLIC_GUEST_AI_ENABLED=true` and server-only `GUEST_AI_ENABLED=true` to enable guest AI chat and plush photo conversion, then rebuild/redeploy. Keep `OPENAI_API_KEY` server-only. These flags do not enable account registration or sign-in. Set both flags to false to return to scripted replies and disable guest image conversion.

Guest chat uses `/api/guest/chat`, sends the companion name and at most 12 recent text messages, and caps output at 250 tokens with `store: false`. Chat attachments are local album photos; the chatbot does not analyze them. Image conversion uses `/api/guest/character`, accepts JPG/PNG/WEBP files up to 3 MB, and reuses the existing illustrated style references. Guest originals and generated characters use temporary display URLs, with their Blob data saved in IndexedDB so they can be restored after refresh and return visits. Reset Demo clears the saved guest snapshot. Neither route stores guest records in Supabase. Content explicitly submitted for AI chat or photo conversion is sent to OpenAI.

Both guest routes are public trial endpoints with same-origin browser checks, payload validation, timeouts, and **zero automatic OpenAI retries**. They do not implement per-user or global daily quotas. No Redis integration is installed. Cost control relies on the owner's separately configured **OpenAI Project monthly hard spend limit**. Application code cannot verify that setting; confirm the deployed key belongs to the intended Project. Provider enforcement can have a delay, and image requests cost differently from text requests. An OpenAI 429 shows a temporary usage/budget-limit message rather than a simulated AI answer. Existing signed-in API routes and database policies remain intact.

`GUEST_REAL_AI_TEST=1 npm run test:cloud` exercises real application guest routes with local OpenAI fixtures: contextual chat, image conversion, invalid input rejection, and no automatic retry on upstream failure. Tests incur no OpenAI charges. `PUBLIC_DEMO_TEST=1 npm run test:cloud` and the standard account suite explicitly disable guest AI to retain offline-demo and account regression coverage.

## Browser-cached guest progress

Guest buddies, names, outfits, active buddy, room, favorites, chats, chat photos, original plush photos, generated character Blobs, and friend notes are stored in `companion-guest-progress` IndexedDB, separate from Supabase account data. Object URLs are recreated on restore and released on unmount/reset. Writes are serialized so old saves cannot overwrite a reset. Loading cached progress never triggers AI requests. Pending AI calls themselves do not resume automatically after closing the page.

Reset Demo clears the old saved snapshot and writes the starting demo state. Private browsing, unavailable storage, quota limits, or clearing browser site data can remove guest progress; a save failure displays a notice. The cache is browser-local, not an account backup or cross-device sync. Use Reset Demo before leaving a shared computer.

Chat previews show the age of the latest sent or received message (including photos), updating every 30 seconds and when returning to the tab. Guest message timestamps persist with browser progress. Older cached messages without a date display their recorded time or “Earlier”; sample greetings display “Say hello.”

Guest API origin checks compare the browser Origin with the requested Host and protocol, rather than Next.js’s internal bind hostname. This allows the local launcher (`0.0.0.0`) to serve `localhost` without rejecting legitimate requests; cross-site requests remain blocked.

Inside each conversation, centered timestamps group consecutive messages. The first dated message, a new local calendar day, or a gap greater than 15 minutes starts a new time group. Times use the viewer’s local timezone; undated legacy messages and sample greetings do not receive invented dates.

The Plush Companion logo above Home is a white circular bear icon; hover or keyboard focus extends the white background and reveals its two-line name. It links to `/welcome`, the public landing page, in the same tab. Guest progress remains in browser storage when returning to the game.

The clothes book currently shows two selectable outfits for Chocolate (the blue jersey and green-collar shirt), followed by a disabled Lv. 3 question-mark placeholder, and one disabled Lv. 1 question-mark placeholder for every other buddy. Other buddies do not show clothing artwork.

Non-bear demo companions start at friendship Lv. 1. A one-time local cache correction resets older non-bear levels to 1 while preserving Chocolate, chats, photos, names, and customization. Later friendship earned through chatting remains persisted. Account-backed Supabase records are unaffected.

The guest notice appears for 3.5 seconds on entering guest mode, then fades out as the upper-right reminder icon fades in. There is no shape or size morph. Reopening manually keeps it open; keyboard focus cancels auto-dismiss. Reduced-motion preferences disable the fade. Selected outfit cards use their border and background without a checkmark.

Selecting a chat switches the room buddy with a quick 0.28-second opacity fade and a subtle 3px hop, with no brightness change, glow, or blur, without reordering the chat list. Only a newly sent user message or photo moves that conversation to the top, using its saved timestamp. Reduced-motion preferences keep the existing fade.

The December 2, 2026 release (source `472df43`) was explicitly deployed to both lake and test. Both URLs passed live checks for guest entry, automatic notice dismissal, stable chat order and buddy fade, outfit placeholders, the green-collar bear, and same-origin validation. No paid AI calls were used for these deployment checks.

On December 2, 2026, the owner requested the shorter `plush-companion.vercel.app` address. It points to the same current deployment as lake and test, with an alias-specific public-access exception; project-wide deployment protection is unchanged. The previous URLs remain available. The new URL passed unauthenticated landing/guest entry and same-origin API validation checks without paid AI calls. Browser-local progress is origin-scoped and does not automatically transfer between these URLs. Account entry remains disabled; configure the new authentication redirect allowlist before re-enabling account access on this domain.

The legacy test address now sends a 307 redirect to `https://plush-companion.vercel.app`, preserving page paths and query strings. This is alias-level configuration and requires no application redeployment. Lake continues to serve the app directly. Do not overwrite the legacy redirect when assigning future deployments.
