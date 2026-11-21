"use client";
import { useState } from "react";
import { cloudConfigured, supabase } from "@/lib/supabase";
import { useCloudAccount } from "./CloudBuddyProvider";
import Link from "next/link";
export function SignInScreen() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
            setBusy(true);
            setError("");
            try {
              if (sent) {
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
                  options: { shouldCreateUser: true },
                });
                if (result.error)
                  throw new Error(
                    "We couldn’t send a code. Please check your email and try again later.",
                  );
                setSent(true);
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
          <button className="cozy-button" disabled={busy}>
            {busy ? "Please wait…" : sent ? "Sign in" : "Email me a code"}
          </button>
          {sent && (
            <button
              type="button"
              className="quiet-button"
              disabled={busy}
              onClick={() => {
                setSent(false);
                setCode("");
                setError("");
              }}
            >
              Use another email or request a new code
            </button>
          )}
        </form>
        <p className="account-small">
          Your chat text and selected memories are sent to OpenAI to generate
          replies. Photos stay in private account storage. Only save information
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
