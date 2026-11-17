# Pocket Buddy

A cozy, frontend-only plush companion prototype built with Next.js App Router, React, TypeScript, Tailwind CSS, Motion for React, and Lucide. No accounts, backend, APIs, camera access, uploads, or credentials are needed.

## 在本機一鍵同步並開啟

首次使用先安裝 [Node.js 24 LTS](https://nodejs.org/) 與 [Git](https://git-scm.com/)，然後執行：

```sh
git clone https://github.com/b01902041/AI-Companion-Web-App.git
cd AI-Companion-Web-App
npm run open
```

之後每次要看最新版本，可在專案資料夾執行 `npm run open`，或雙擊：

- **macOS：** `Open Pocket Buddy.command`。若系統阻擋，先在終端機執行 `npm run open`。
- **Windows：** `Open Pocket Buddy.cmd`。

啟動器會從 GitHub 的 `main` 分支安全地同步最新提交、安裝鎖定版本的套件、啟動開發伺服器，並自動開啟本機瀏覽器。請保持終端機開啟，按 Ctrl+C 停止。若 3000 埠已占用，會使用 3001–3010 的空閒埠。

若有本機修改、目前不是 `main` 分支、或無法快轉合併，啟動器會停止並提示，不會重設或覆蓋你的工作。請先自行提交或暫存修改。若 GitHub 要求登入，使用你現有的 GitHub 登入方式。

雲端與本機是兩個不同環境。雲端修改推送到 GitHub 後，本機要重新執行啟動器才會同步；開著網頁不會自動下載新的 GitHub 提交。只想執行目前本機版本、不從 GitHub 同步，可使用下方的 `npm run dev`。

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

The Playwright suite starts the production server, so build first. Install its browser with `npx playwright install chromium`, or set `CHROMIUM_PATH` to an installed Chrome/Chromium executable. Set `PORT` to use a different test port. Six browser scenarios cover random bear poses, chat opening/collapsing and conversation retention, the shelf and scrapbook, friend visits and notes, creation with low progress labels, room/buddy switching across navigation, and mobile navigation/overflow.

## Explore

- **Home:** Claire’s illustrated room with Chocolate. Use **Change buddy** or **Change room** to choose any companion and one of two illustrated rooms. Click the bear to randomly change its pose. Open **CHAT WITH ME** to talk, then collapse with the header arrow or Escape. Replies and friendship changes are local mock behavior.
- **Buddy:** eleven illustrated companions on wooden shelves. Click a companion to open its scrapbook profile, with a Polaroid, friendship level, and conversation topics. The plus button opens a simple selection and naming screen. Low topic values are shown outside the progress track.
- **Friend:** a neighborhood with three homes, illustrated room visits, a wave button, and a paper guestbook.
- **Create:** choose an illustrated plush and give it a name. New buddies are added to the collection for the current session.

The active buddy, selected room, conversations, friendship progress, and guestbook notes survive client navigation through a shared React provider. Everything resets on refresh. New buddies exist only for the current session; their detail URLs cannot be restored after refresh. The wardrobe feature has been removed from the interface.

## Design assets and typography

Artwork in `public/art` comes from the supplied local illustrations; `room.webp` uses **image 5.png**, and `room-sage.webp` uses **image 7.png**. The six MacBook Air references guide the interactive layout and are not embedded as page screenshots. Images are optimized as WebP.

Nunito is bundled locally with its OFL license. The Polaroid caption requests **Figma Hand**, with system handwriting fallbacks (Bradley Hand / Segoe Print). A Figma Hand webfont was not supplied; provide a licensed webfont to reproduce that lettering on every device.

The Home icon (**Solar home-bold**), Friend icon (**Solar signpost-2-bold**), and heart (**Solar heart-linear**, adapted with a white fill and finer outline) are by [480 Design](https://www.figma.com/community/file/1166831539721848736), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its attribution is also included in `public/art/Solar-LICENSE.txt`.

The Buddy icon is **mdi:teddy-bear** from Material Design Icons (Apache 2.0). All three navigation icons use a 24 × 24 source viewBox and use compact display sizes. Buttons use Nunito Black (900), 0.02em tracking, and subtle text/icon shadows.
