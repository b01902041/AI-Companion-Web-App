"use client";
import { useEffect, useState } from "react";
import { cloudConfigured, supabase } from "@/lib/supabase";
import { useCloudAccount } from "./CloudBuddyProvider";
import Link from "next/link";
export function SignInScreen() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [useCode, setUseCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const coolingDown = cooldown > 0;
  useEffect(() => {
    if (!coolingDown) return;
    const timer = setInterval(
      () => setCooldown((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => clearInterval(timer);
  }, [coolingDown]);
  return (
    <section className="account-page sign-in-page">
      <div className="account-card">
        <span className="account-kicker">AI COMPANION</span>
        <h1>A little friend. A place to return to.</h1>
        <p>
          Sign in to bring your own plush to life and keep your conversations
          safe in your account.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!(sent && useCode) && cooldown > 0) return;
            setBusy(true);
            setError("");
            try {
              if (sent && useCode) {
                const result = await supabase().auth.verifyOtp({
                  email: email.trim(),
                  token: code.trim(),
                  type: "email",
                });
                if (result.error)
                  throw new Error(
                    "That code is invalid or has expired. Please request another one.",
                  );
              } else {
                const result = await supabase().auth.signInWithOtp({
                  email: email.trim(),
                  options: {
                    shouldCreateUser: true,
                    emailRedirectTo:
                      process.env.NEXT_PUBLIC_AUTH_REDIRECT_URL ||
                      window.location.origin,
                  },
                });
                if (result.error) {
                  if (result.error.status === 429) {
                    const seconds =
                      result.error.message.match(/after (\d+) seconds?/i)?.[1];
                    setCooldown(
                      seconds
                        ? Math.min(3600, Math.max(1, Number(seconds)))
                        : 60,
                    );
                    throw new Error(
                      seconds
                        ? `Please wait ${seconds} seconds before requesting another sign-in email.`
                        : "Too many sign-in emails have been requested. Please try again later.",
                    );
                  }
                  if (result.error.code === "email_address_not_authorized")
                    throw new Error(
                      "Sign-in emails aren’t available for this address yet. Please contact the app owner.",
                    );
                  throw new Error(
                    "Your sign-in email could not be sent. Please try again later.",
                  );
                }
                setSent(true);
                setCooldown(60);
              }
            } catch (err) {
              setError((err as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <label htmlFor="account-email">Email address</label>
          <input
            id="account-email"
            type="email"
            autoComplete="email"
            value={email}
            disabled={sent || busy}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={254}
          />
          {sent && (
            <p role="status">
              Check your inbox and spam folder, then open the sign-in link to
              continue. If your email contains a code instead, choose “Use a
              sign-in code” below.
            </p>
          )}
          {sent && useCode && (
            <>
              <label htmlFor="account-code">Code from your email</label>
              <input
                id="account-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={10}
                required
              />
              <p>Check your inbox and spam folder for your sign-in code.</p>
            </>
          )}
          {error && <p role="alert">{error}</p>}
          {(!sent || useCode) && (
            <button
              className="cozy-button"
              disabled={busy || (!sent && coolingDown)}
            >
              {busy
                ? "Please wait…"
                : sent
                  ? "Sign in"
                  : coolingDown
                    ? `Try again in ${cooldown}s`
                    : "Email me a sign-in link"}
            </button>
          )}
          {sent && !useCode && (
            <button
              className="quiet-button"
              type="button"
              onClick={() => setUseCode(true)}
            >
              Use a sign-in code
            </button>
          )}
          {sent && (
            <button
              type="button"
              className="quiet-button"
              disabled={busy}
              onClick={() => {
                setSent(false);
                setUseCode(false);
                setCode("");
                setError("");
              }}
            >
              Use another email or resend
            </button>
          )}
        </form>
        <p className="account-small">
          Your chat text and selected memories are sent to OpenAI to generate
          replies. Photos stay in private account storage. Your plush photo is also sent to OpenAI to draw your character. Only save information
          you want your buddy to remember.
        </p>
      </div>
    </section>
  );
}
export function AccountScreen() {
  const account = useCloudAccount();
  const [draft, setDraft] = useState("");
  const [buddyId, setBuddyId] = useState("");
  const [busy, setBusy] = useState(false);
  if (!cloudConfigured || !account)
    return (
      <section className="account-page">
        <div className="account-card">
          <h1>Your account</h1>
          <p>
            This site is currently in demo mode. Sign-in and cloud saving will
            become available when account services are connected.
          </p>
          <Link className="cozy-button" href="/">
            Back to home
          </Link>
        </div>
      </section>
    );
  const selected = buddyId || account.buddies[0]?.id || "";
  return (
    <section className="account-page">
      <div className="account-card">
        <h1>Your account</h1>
        <p>{account.email}</p>
        <h2>Things to remember</h2>
        <p>
          Choose exactly what your buddy can keep in mind in future
          conversations. Delete a memory at any time to stop using it in future
          replies.
        </p>
        {account.buddies.length ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              try {
                await account.remember(selected, draft);
                setDraft("");
              } catch {
              } finally {
                setBusy(false);
              }
            }}
          >
            <label htmlFor="memory-buddy">Buddy</label>
            <select
              id="memory-buddy"
              value={selected}
              onChange={(e) => setBuddyId(e.target.value)}
            >
              {account.buddies.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <label htmlFor="memory-text">
              What would you like them to remember?
            </label>
            <textarea
              id="memory-text"
              maxLength={500}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="For example: I like a little encouragement before an exam."
              required
            />
            <button
              className="cozy-button"
              disabled={
                busy ||
                !draft.trim() ||
                account.memories.filter((m) => m.buddy_id === selected)
                  .length >= 50
              }
            >
              Save memory
            </button>
          </form>
        ) : (
          <Link className="cozy-button" href="/create">
            Create your first buddy
          </Link>
        )}
        <ul className="saved-memories">
          {account.memories
            .filter((m) => m.buddy_id === selected)
            .map((m) => (
              <li key={m.id}>
                <p>{m.content}</p>
                <button
                  className="quiet-button"
                  onClick={() => void account.forget(m.id)}
                >
                  Delete memory
                </button>
              </li>
            ))}
        </ul>
        <p className="account-small">
          Deleting a memory does not remove the original chat message. Future
          replies receive your latest 30 messages and up to 50 saved memories.
        </p>
        <button className="cozy-button" onClick={() => void account.signOut()}>
          Sign out
        </button>
      </div>
    </section>
  );
}
