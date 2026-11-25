# Authentication setup and verification

The app keeps Supabase Auth and the existing user IDs, private storage, RLS, buddies, messages, and memories. It adds password sign-in, confirmation-based sign-up, password recovery, Google OAuth, and a local guest demo. It does not create a second profile system or automatically merge accounts.

## 1. Email and password

In **Supabase Dashboard → Authentication → Sign In / Providers → Email**:

- Keep Email enabled and **Confirm email** enabled for production.
- Require a password of at least 8 characters (or a stronger project policy). The app enforces the same minimum for sign-up/reset; Supabase remains authoritative.
- Configure custom SMTP for public users. The default mail sender has recipient restrictions and low rate limits. Confirmation and password-reset emails still require delivery; normal password sign-in does not send an email.
- Keep the confirmation and recovery templates' Supabase confirmation links intact. Never replace a recovery link with an unverified app URL.

Existing Magic Link users can select **Forgot Password?** to set a password using their current email and user ID. An already signed-in user can also open **ME → Account Settings → Set or change password**. No buddy or memory migration is needed.

## 2. Redirect URLs

In **Authentication → URL Configuration**, keep the **Site URL** set to the test app:

`https://ai-companion-web-app-test.vercel.app`

Allow these exact redirect URLs for the current environments:

```text
https://ai-companion-web-app-test.vercel.app/
https://ai-companion-web-app-test.vercel.app/auth/reset-password
http://localhost:3000/
http://localhost:3000/auth/reset-password
```

Add corresponding roots and `/auth/reset-password` paths for any additional trusted app origins. Do not point authentication at the `lake` showcase. Avoid broad wildcard domains in production. The optional `NEXT_PUBLIC_AUTH_REDIRECT_URL` must be the intended trusted app origin; leave it empty to return to the current origin. Its `/auth/reset-password` path is used for recovery.

## 3. Google OAuth

1. In Google Cloud Console, configure an OAuth consent screen and create an OAuth 2.0 **Web application** client.
2. Set **Authorized JavaScript origins** to the app origins you use, such as `https://ai-companion-web-app-test.vercel.app` and `http://localhost:3000`.
3. Copy the callback URL shown by Supabase's Google provider settings into Google's **Authorized redirect URIs**. For this project it is:

   `https://ihwjxleeoakacodasynf.supabase.co/auth/v1/callback`

4. In **Supabase → Authentication → Sign In / Providers → Google**, enable Google and enter that client ID and client secret. Save them in Supabase only; never put the client secret in a `NEXT_PUBLIC_` variable or Git.
5. If Google's consent app is still in Testing, add the people who will test it as Google test users. Complete Google's publishing/verification requirements before wider public availability.
6. Keep the app return URLs from step 2 in Supabase's redirect allowlist.

The app checks Supabase's public provider configuration before starting `signInWithOAuth({ provider: 'google' })`. If Google is not configured, it offers email or guest access in-place instead of navigating to an unsupported-provider error page.

Use the same verified email when you want Google to access an existing email account. Supabase handles eligible automatic identity linking; application code never copies or overwrites another user's rows. Different-email accounts stay separate. Two existing accounts are not automatically merged; use the original account to access its data until an explicit, ownership-verified migration is designed.

Official instructions: [Google OAuth](https://supabase.com/docs/guides/auth/social-sign-in/auth-google), [password authentication](https://supabase.com/docs/guides/auth/passwords), [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking).

## 4. Guest access and RLS

**Keep Supabase Anonymous Sign-Ins disabled.** No anonymous-user dashboard setup or database migration is needed for this implementation.

The checked-in RLS policies scope private rows and photo folders to `auth.uid()`. Supabase anonymous identities also have the `authenticated` role, so enabling them without additional controls would let them create their own records and potentially request paid work. This app already has a complete local `DemoBuddyProvider`; reusing it avoids anonymous account proliferation and paid usage.

**Try as Guest** uses only local sample buddies, scripted chat replies, local outfit/background changes, the example map, and local visit notes. It does not create a Supabase user, write private database records, send public messages, or call paid chat/image APIs. Both paid API routes additionally reject a server-verified `user.is_anonymous` identity with HTTP 403, even if anonymous sign-in is later enabled elsewhere. Unsigned requests remain HTTP 401. Keep all ownership/RLS checks and service-role restrictions intact.

A tab-scoped flag remembers that the user chose the demo; the sample progress itself stays in memory and resets on refresh. The guest banner states this. Opening the account form keeps the current demo mounted, so **Back to Guest Adventure** restores it. Creating/signing into an account starts/restores that account's own saved world. The UI explicitly explains that sample chats and demo changes do not transfer. There is no anonymous database identity to link and no silent copying into an existing account. A future import of real guest-created data would require explicit consent and ownership validation.

## 5. Session persistence and sign-out

This Next.js app renders authenticated account data in the browser and sends verified bearer tokens to its API routes. The Magic Link/OTP sign-in UI has been removed. It retains the Supabase JavaScript browser client and implicit callback handling for OAuth, email confirmation, recovery, and already-issued legacy links. OAuth uses Supabase's official browser redirect flow. It does not introduce SSR cookie authentication or trust a client-provided user ID.

The singleton client explicitly enables `persistSession`, `autoRefreshToken`, and `detectSessionInUrl`. It keeps the existing Supabase local-storage key, allowing valid sessions to survive navigation, refresh, and browser reopening on the same origin. Refresh-token rotation/revocation remains Supabase's responsibility. Private browsing, cleared site data, expired/revoked sessions, and a different origin require sign-in again.

Sign-out uses Supabase's normal global sign-out, clears the local SDK session and private UI state, and clears the guest-resume flag. The app never automatically re-enters a guest adventure after explicit sign-out. Standard Supabase access JWTs can remain valid until expiry even when refresh tokens are revoked; the UI does not treat those old tokens as a reason to sign back in. If server-rendered private pages are added later, adopt `@supabase/ssr` with its cookie/PKCE callback setup rather than reading the browser's session as server authority.

## 6. Verification

Run `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:backend`, and `npm run test:cloud`. Cloud tests use local Auth/Storage/AI adapters, not real credentials or paid API requests. They cover guest exploration without account writes or paid requests, password sign-in without email, email confirmation notice, recovery and password update, OAuth redirect/callback handling, persisted/restored sessions, explicit sign-out, anonymous API rejection, account isolation, and the Profile/memory UI.

After dashboard configuration, manually verify Google consent/callback and confirmation/recovery delivery on the intended test origin. Local adapter tests cannot verify your Google client credentials, consent-screen publishing status, SMTP delivery, or live Supabase dashboard settings. No production security settings are disabled by the code changes.
