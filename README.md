# AI Companion

A cozy, frontend-only plush companion prototype built with Next.js App Router, React, TypeScript, Tailwind CSS, Motion for React, and Lucide. No accounts, backend, APIs, camera access, or credentials are needed. Photo sharing stays local in the current browser session.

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

## Published prototype

Production: https://ai-companion-web-app-lake.vercel.app

Hosted on Vercel as `ai-companion-web-app`, using the Next.js preset in `vercel.json`. The source remains in the original `b01902041/AI-Companion-Web-App` GitHub repository. The initial release was deployed with the Vercel CLI; the Vercel GitHub repository connection has not succeeded, so pushing to GitHub does not automatically publish changes yet.

To publish from an authenticated, linked checkout:

```sh
npx vercel deploy --prod
```

Local Vercel project metadata and downloaded environment files stay ignored by Git.

## Run locally

Requires Node.js 20.9+ (developed with Node 24) and npm.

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
npm run test:e2e
```

The Playwright suite starts the production server, so build first. Install its browser with `npx playwright install chromium`, or set `CHROMIUM_PATH` to an installed Chrome/Chromium executable. Set `PORT` to use a different test port. Thirteen browser scenarios cover automatic idle poses and tap-to-speak bubbles, chat opening/collapsing and conversation retention, the shelf and scrapbook, direct house visits and sticky notes, creation with low progress labels, room/buddy switching, book tabs and clothing, pending replies across chats, and mobile navigation/overflow.

## Explore

Navigation, scrapbook tabs, and switching the active chat/buddy use brief fade-only transitions. They respect the system’s reduced-motion preference; companion and conversation state remains in the shared provider.

- **Home:** buddies change poses automatically every 5–9 seconds. Tapping a buddy shows a short speech bubble; **Chat with me** opens the conversation beside the Chats list. Select another avatar to change the room buddy or active conversation. The Chats header arrow, each character preview, and **Chat with me** all open the same full conversation. The Chats list stays visible as the right-hand conversation area expands and retracts. The header arrow closes it; the friendship header has no separate close arrow. The lower-left tray contains **Switch buddy**, **Dress up**, and **Change room**; while chatting, use **Actions** to reopen it. Escape closes the conversation. Use the photo icon on the left of the message field to choose and send a local image. Dress up opens the Clothes tab, whose back arrow returns to the room; books opened from Buddies return to the shelf.
- **Buddies:** eleven illustrated companions on shorter wooden shelves with extra right-hand space and heart badges beside each plush. Each scrapbook has **Profile**, **Clothes**, and **Memories** tabs. The first two clothing slots show the supplied shirt icons. Only Chocolate’s blue jersey is enabled; selecting it uses the supplied dressed-bear artwork in the book, room, and shelf. The green shirt, later slots, and every other character’s wardrobe are disabled for now. Tap a selected outfit to remove it. Memories start with the character’s original plush photograph. Other slots show photos sent through that buddy’s chat. Low topic values are shown outside the progress track. When the red friendship fill is too short to fit a percentage beside the heart, its value appears in red immediately after the fill, within the progress bar outline. The Profile page scrolls inside the book so its lower content stays within the paper. The large plus symbol fills the next empty shelf slot and opens the photo upload mockup, which asks for a clear full-body photograph of one plush.

- **Friends:** choose a labeled house on the map to visit directly. Each friend’s room keeps the navigation visible on a plain background, has a matching round back button, and offers **Leave a note**. Write a message and post it as a taped sticky note in that room. Notes stay with their own friend during client navigation and reset on refresh.
- **Create:** a photo upload screen mockup. Its Choose a photo button shows a preview notice; no file selection, upload, or buddy creation is connected on this screen. Photo sharing inside chats is available separately.

The active buddy, selected room, outfits, conversations, shared photos, friendship progress, and guestbook notes survive client navigation through a shared React provider. Everything resets on refresh. New buddies exist only for the current session; their detail URLs cannot be restored after refresh. Replies continue arriving for their own buddy when another conversation is selected.

## Design assets and typography

Artwork in `public/art` comes from the supplied local illustrations; `room.webp` uses **image 5.png**, and `room-sage.webp` uses **image 7.png**. The six MacBook Air references guide the interactive layout and are not embedded as page screenshots. Images are optimized as WebP.

Nunito is bundled locally with its OFL license. The Polaroid caption requests **Figma Hand**, with system handwriting fallbacks (Bradley Hand / Segoe Print). A Figma Hand webfont was not supplied; provide a licensed webfont to reproduce that lettering on every device.

The Home icon (**Solar home-bold**), Friend icon (**Solar signpost-2-bold**), ME icon (**Solar user-bold**), and heart (**Solar heart-linear**, adapted with a white fill and finer outline) are by [480 Design](https://www.figma.com/community/file/1166831539721848736), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its attribution is also included in `public/art/Solar-LICENSE.txt`.

The Buddy icon is **mdi:teddy-bear** from Material Design Icons (Apache 2.0). All three navigation icons use a 24 × 24 source viewBox and use compact display sizes. Buttons use Nunito Black (900), 0.02em tracking, and subtle text/icon shadows.

The updated scrapbook and room use the supplied reference screenshots as visual targets. Clothing icons use `shirt1.png` and `shirt2.png`. The dressed bear uses the supplied **Teddy Bear in Blue Number 30 Jersey.png**, optimized as WebP. Original plush photographs are optimized copies of the supplied local photos in `public/photos`; shared images use browser object URLs and are released when the session ends.

The lower-left room controls use **coolicons:bear-fill**, **coolicons:shirt-fill** (Kryston Schwarze), and **bitcoin-icons:photo-filled** (Bitcoin Design Community), under the MIT licenses included in `public/art`.
