# Delivery preferences

The user has authorized committing completed work and pushing it directly to this repository's `main` branch. After making and validating changes, commit and push to `origin main` without asking again. Inspect remote changes first, preserve others' work, and never force-push or discard local edits. Report any push failure precisely.

Keep the local launchers and README current. `npm run open` is the user's workflow to pull the latest main branch, install dependencies, start the app, and open the browser. The macOS `.command` and Windows `.cmd` files invoke that launcher. Never claim that pushing to GitHub has updated the user's physical computer: that computer must run the launcher or pull changes itself.

Preserve the local demo when Supabase is not configured. The user has requested a real account-backed MVP: use authenticated Supabase data and server-side AI for configured environments. Never commit secrets. Validate relevant changes with lint, type checking, and a production build; use the existing browser suite when UI behavior changes. Do not publish cloud environment configuration as part of repository delivery unless requested.

# Deployment preferences

The user previously kept the original public showcase separate, then explicitly authorized updating the lake alias to the current release on December 1, 2026. Do not deploy to production, promote a deployment, change the original production alias, or enable automatic production deployment without a new explicit user request. GitHub commits and pushes remain authorized, but do not treat them as permission to publish to production. Keep feature work local or on a separate test/preview URL.

The public website is https://ai-companion-web-app-lake.vercel.app. The current guest-only AI trial is available separately at https://ai-companion-web-app-test.vercel.app. The legacy test URL now redirects (307) to https://plush-companion.vercel.app, preserving paths and query strings. Preserve this redirect unless explicitly requested otherwise. The current app deployment is `dpl_9wAo6UnNaDigBgQxPyHAvzgJ1zQY` (source `472df43`). The test alias has its own deployment-protection exception; do not disable protection across the project. The `lake` alias now also points to `dpl_9wAo6UnNaDigBgQxPyHAvzgJ1zQY`, explicitly authorized by the user. The previous lake deployment was `dpl_6whc4toN5Qs76tddFNoduS5aZxYc` for rollback only.

The current test release enables real guest AI chat and plush photo conversion with `NEXT_PUBLIC_GUEST_AI_ENABLED=true` and `GUEST_AI_ENABLED=true` in Preview only. Account sign-up/sign-in entry points remain disabled. Cost control relies on the owner-configured OpenAI Project monthly hard spend limit; no Redis or global daily image/chat quota is installed. Guest progress and photo Blobs persist locally in IndexedDB. Reset Demo clears this browser cache; there is no cross-device sync.

The browser-cache release was verified live: guest entry, background change, IndexedDB save, and restore after refresh. No paid AI requests were needed for this deployment check.

On December 2, 2026, the owner explicitly requested deployment to both lake and test. Both aliases now serve source `472df43`. Live checks on both passed: guest entry, automatic notice dismissal, stable chat selection with fade animation, non-bear Lv. 1 clothing placeholder, three bear outfit slots, green-collar artwork, no outfit checkmarks, and same-origin request validation. These release checks made no paid AI requests.

Preferred public address added at the owner’s request on December 2, 2026: https://plush-companion.vercel.app. It points to `dpl_9wAo6UnNaDigBgQxPyHAvzgJ1zQY`, with its own alias-protection override. Lake and test aliases are retained. Do not disable project-wide protection. Guest progress remains separate by origin.

At the owner’s request, ai-companion-web-app-test.vercel.app now redirects to plush-companion.vercel.app via an alias-level 307 redirect. Verified the root and /shelf/pooh?tab=clothes, including final HTTP 200 responses. Lake remains a direct app URL. Future release alias updates must not overwrite this redirect unintentionally.
