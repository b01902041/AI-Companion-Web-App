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

The Playwright suite starts the production server, so build first. It uses `/usr/bin/chromium` on this cloud machine; set `CHROMIUM_PATH` to your installed Chromium executable elsewhere. For example, install a browser with `npx playwright install chromium` and use its executable path. Five browser scenarios exercise companion interactions, collection and outfits, visits and notes, creation, and mobile overflow/navigation.

## Explore

- **Home:** illustrated day/evening room, animated companion, chat sheet with simulated replies and typing, gifts, snacks, mood, wardrobe, memories, friendship progress, and daily streak.
- **Shelf:** four distinct companions, favorite toggles, character profiles, friendship milestones, topic affinity, locked outfit requirements, and selectable unlocked outfit themes. Make any buddy your home companion.
- **Map:** illustrated fictional neighborhood, three selectable houses, friend rooms, and a guestbook with selectable stickers and locally added notes.
- **Create:** three mock stages, explicit sample-artwork disclosures, buddy naming, and a new companion added to the shelf.

Conversations, outfit choices, favorites, active buddy, and guestbook notes survive client navigation through a shared React provider. Everything resets on refresh. Newly created buddies also exist only for the current session; their direct detail URLs cannot be restored after refresh.

Friendship and topic affinity are separate mock concepts. Messages grant friendship XP and the matched topic affinity; gifts/snacks grant friendship XP. Outfit requirements are evaluated against both friendship level and topic affinity. Dates, memories, friends, and streaks are illustrative data, not a live activity record.

## Architecture

```text
src/app/              App Router pages and global design tokens/styles
  shelf/[id]/         Individual companion profiles
  map/[id]/           Friend rooms
  create/             Mock creation journey
src/components/       Shared shell, room, plush animation, dialogs, flows
src/data/             Typed, replaceable local data
public/plushies/      Four local PNG placeholders and SVG illustration sources
scripts/              Reproducible placeholder artwork generator
tests/               Playwright interaction and responsive checks
```

`BuddyProvider` owns session state. `AnimatedPlush` transforms a single transparent PNG as a whole for idle, happy, excited, shy, sleepy, and tap states. No blinking, body rigging, or generated character assets are simulated. Motion respects the user's reduced-motion setting; CSS transitions also have a reduced-motion override. Dialogs support Escape, focus trapping, and focus restoration. Forms have labels; selections use pressed states; status feedback uses live regions.

## Replace these placeholder assets

All character art is original **placeholder illustration**, not supplied plush art:

| File                         | Character                |
| ---------------------------- | ------------------------ |
| `public/plushies/pooh.png`   | Pooh, the gentle bear    |
| `public/plushies/clover.png` | Clover, the dreamy bunny |
| `public/plushies/moss.png`   | Moss, the unhurried frog |
| `public/plushies/miso.png`   | Miso, the curious cat    |

Replace the PNGs directly or update the centralized paths in `src/data/plushies.ts`. Transparent PNGs with comfortable padding work best. The SVGs alongside them are editable illustration sources. Run `node scripts/create-placeholders.mjs` to regenerate the supplied sample PNGs (this overwrites those four placeholders).

Outfits currently reuse the base PNG with a decorative theme and explicit preview disclosure. Add `image` paths to entries in `src/data/skins.ts` for outfit-specific art. The room and neighborhood are code-drawn SVG scenes in `RoomScene.tsx` and `FriendMap.tsx`; no external image hosts are used. The creation flow deliberately shows illustrated sample frames instead of pretending to transform a real photo.

## Remaining placeholders

Real plush photos and character PNGs; outfit-specific artwork; real memories, streaks and friendship rules; photo transformation; real AI responses; persistent storage and social delivery are outside this prototype. Friend rooms share the reusable room illustration. Creation sample and newly added buddies use Clover's placeholder art until replaced.
