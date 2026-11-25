"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, Mail } from "lucide-react";
import type { AuthError } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type Mode = "signin" | "signup" | "forgot";
export function authReturnUrl(path = "/") {
  const base =
    process.env.NEXT_PUBLIC_AUTH_REDIRECT_URL || window.location.origin;
  return new URL(path, base).toString();
}
function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.9-1.75 2.98-4.33 2.98-7.36Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.6 0-4.81-1.76-5.6-4.13H3.06v2.59A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 13.92a6 6 0 0 1 0-3.84V7.49H3.06a10 10 0 0 0 0 9.02l3.34-2.59Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.5 3.82 1.5l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.94 5.49l3.34 2.59C7.19 7.71 9.4 5.95 12 5.95Z"
      />
    </svg>
  );
}
function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <section className="welcome-page">
      <aside
        className="welcome-illustration"
        aria-label="Animated sample conversation with Chocolate"
      >
        <section
          className="welcome-demo-chat room-conversation"
          aria-label="Sample chat with Chocolate"
        >
          <header className="conversation-heading">
            <div className="conversation-identity">
              <span className="chat-avatar">
                <Image src="/art/bear.webp" alt="" width={42} height={42} />
              </span>
              <h2>Chocolate</h2>
            </div>
          </header>
          <ol className="welcome-demo-messages conversation-messages">
            <li className="demo-message demo-message-one conversation-message buddy">
              <p>Hello, my name is Chocolate</p>
            </li>
            <li className="demo-message demo-message-two conversation-message buddy">
              <p>How are you doing today?</p>
            </li>
            <li className="demo-message demo-message-three conversation-message user">
              <p>Hello</p>
            </li>
            <li className="demo-message demo-message-four conversation-message buddy">
              <p>
                Come sit with me for a moment. You don’t have to figure
                everything out today. I’m right here, and I’d love to hear more.
              </p>
            </li>
          </ol>
        </section>
        <div className="welcome-bear" aria-hidden="true">
          <Image
            className="welcome-pose-base"
            src="/art/bear.webp"
            alt=""
            fill
            priority
            sizes="(max-width: 700px) 200px, 40vw"
          />
          <Image
            className="welcome-pose-happy"
            src="/art/happy.webp"
            alt=""
            fill
            sizes="(max-width: 700px) 200px, 40vw"
          />
        </div>
      </aside>
      <div className="welcome-content">{children}</div>
    </section>
  );
}
export function SignInScreen({
  onGuest,
  initialMode = "signin",
  initialError = "",
  fromGuest = false,
}: {
  onGuest?: () => void;
  initialMode?: Mode;
  initialError?: string;
  fromGuest?: boolean;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const cooling = cooldown > 0;
  useEffect(() => {
    if (!cooling) return;
    const id = setInterval(() => setCooldown((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(id);
  }, [cooling]);
  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
  };
  const showError = (err: AuthError | Error) => {
    if ("status" in err && err.status === 429) {
      const seconds = Number(
        err.message.match(/after (\d+) seconds?/i)?.[1] || 60,
      );
      setCooldown(Math.min(3600, Math.max(1, seconds)));
      setError(
        "A few too many attempts. Please wait a little before trying again.",
      );
    } else if ("code" in err && err.code === "email_not_confirmed")
      setError(
        "Please confirm your email first. Check your inbox and spam folder for the confirmation link.",
      );
    else if (mode === "signin")
      setError(
        "We couldn’t sign you in. Check your email and password, or choose Forgot Password to set one.",
      );
    else
      setError(
        "We couldn’t complete that request. Please try again in a little while.",
      );
  };
  return (
    <AuthFrame>
      <header className="welcome-heading">
        <h1>Chat with your favorite plush.</h1>
        <p>Bring your plush toys to life as AI companions you can chat with.</p>
      </header>
      {fromGuest && (
        <p className="welcome-guest-note">
          Create your own saved adventure. Sample chats and local demo changes
          won’t transfer to an account.
        </p>
      )}
      {onGuest && (
        <button
          className="cozy-button welcome-guest"
          disabled={busy}
          onClick={onGuest}
        >
          <Image src="/art/fluent-polar-bear.svg" alt="" width={24} height={24} />
          {fromGuest ? "Back to Guest Adventure" : "Try as Guest"}
        </button>
      )}
      <button
        className="welcome-google"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            // Read the public provider setting so an unconfigured project fails in-place.
            const response = await fetch(
              `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`,
              {
                headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
              },
            );
            if (!response.ok) throw new Error("provider_check");
            const settings = await response.json();
            if (!settings.external?.google) {
              setError(
                "Google sign-in isn’t connected yet. Please use email or try as a guest.",
              );
              return;
            }
            const result = await supabase().auth.signInWithOAuth({
              provider: "google",
              options: { redirectTo: authReturnUrl() },
            });
            if (result.error) throw result.error;
          } catch {
            setError(
              "Google sign-in couldn’t start. Please try again or use email.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <GoogleMark />
        Continue with Google
      </button>
      <div className="welcome-divider">
        <span>or</span>
      </div>
      {mode !== "signin" && (
        <button
          className="welcome-back"
          disabled={busy}
          onClick={() => switchMode("signin")}
        >
          <ArrowLeft size={17} />
          Back to Sign In
        </button>
      )}
      <form
        className="welcome-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (cooling) return;
          setBusy(true);
          setError("");
          setNotice("");
          try {
            const auth = supabase().auth;
            if (mode === "signin") {
              const { error } = await auth.signInWithPassword({
                email: email.trim(),
                password,
              });
              if (error) throw error;
            } else if (mode === "signup") {
              const { error, data } = await auth.signUp({
                email: email.trim(),
                password,
                options: { emailRedirectTo: authReturnUrl() },
              });
              if (error) throw error;
              if (!data.session)
                setNotice(
                  "Check your inbox and spam folder to confirm your email. Once confirmed, you can sign in with your password.",
                );
              setPassword("");
            } else {
              const { error } = await auth.resetPasswordForEmail(email.trim(), {
                redirectTo: authReturnUrl("/auth/reset-password"),
              });
              if (error) throw error;
              setNotice(
                "If an account uses this address, you’ll receive a password reset link. Check your inbox and spam folder.",
              );
              setCooldown(60);
            }
          } catch (err) {
            showError(err as AuthError);
          } finally {
            setBusy(false);
          }
        }}
      >
        {mode === "signup" && <h2>Create an Account</h2>}
        {mode === "forgot" && (
          <>
            <h2>A fresh start.</h2>
            <p className="welcome-form-note">
              We’ll email you a link to set a new password for your existing
              account.
            </p>
          </>
        )}
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          disabled={busy}
          maxLength={254}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {mode !== "forgot" && (
          <>
            <label htmlFor="login-password">Password</label>
            <div className="welcome-password">
              <input
                id="login-password"
                type={visible ? "text" : "password"}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                minLength={mode === "signup" ? 8 : undefined}
                value={password}
                disabled={busy}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </>
        )}
        {mode === "signup" && (
          <p className="welcome-form-note">
            Use at least 8 characters. We’ll ask you to verify your email.
          </p>
        )}
        {mode === "signin" && (
          <button
            type="button"
            className="welcome-text-link welcome-forgot"
            onClick={() => switchMode("forgot")}
          >
            Forgot Password?
          </button>
        )}
        <button className="welcome-signin" disabled={busy || cooling}>
          {busy
            ? "One little moment…"
            : cooling
              ? `Try again in ${cooldown}s`
              : mode === "signin"
                ? "Sign In"
                : mode === "signup"
                  ? "Create Account"
                  : "Send Reset Link"}
        </button>
      </form>
      {notice && (
        <p className="welcome-notice" role="status">
          <Mail size={18} />
          {notice}
        </p>
      )}
      {error && (
        <p className="welcome-error" role="alert">
          {error}
        </p>
      )}
      {mode === "signin" && (
        <>
          <p className="welcome-register">
            New here?{" "}
            <button
              className="welcome-text-link"
              disabled={busy}
              onClick={() => switchMode("signup")}
            >
              Create an account
            </button>
          </p>
        </>
      )}
      <p className="welcome-footnote">
        Guest progress may be lost unless you save it to an account.
      </p>
    </AuthFrame>
  );
}
export function PasswordResetScreen({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  return (
    <AuthFrame>
      <header className="welcome-heading">
        <h1>A fresh start.</h1>
        <p>Set a password for your next little adventure.</p>
      </header>
      {done ? (
        <>
          <p className="welcome-notice" role="status">
            Your password is updated. Next time, you can sign in with your email
            and password.
          </p>
          <button className="cozy-button" onClick={onDone}>
            Back to my buddies
          </button>
        </>
      ) : (
        <form
          className="welcome-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            if (password !== confirmation) {
              setError("Those passwords don’t quite match.");
              return;
            }
            setBusy(true);
            try {
              const { error } = await supabase().auth.updateUser({ password });
              if (error) throw error;
              setDone(true);
              setPassword("");
              setConfirmation("");
            } catch {
              setError(
                "Your password couldn’t be updated. Try a stronger password, or request a fresh reset link.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={busy}
          />
          <label htmlFor="confirm-password">Confirm password</label>
          <input
            id="confirm-password"
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            required
            disabled={busy}
          />
          <p className="welcome-form-note">Use at least 8 characters.</p>
          {error && (
            <p className="welcome-error" role="alert">
              {error}
            </p>
          )}
          <button className="cozy-button" disabled={busy}>
            {busy ? "Saving…" : "Save new password"}
          </button>
          <button type="button" className="welcome-text-link" onClick={onDone}>
            Back to my buddies
          </button>
        </form>
      )}
    </AuthFrame>
  );
}
