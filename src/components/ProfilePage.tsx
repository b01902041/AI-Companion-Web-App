"use client";
import { useState, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  BookHeart,
  ChevronRight,
  Flower2,
  LogOut,
  Mail,
  Pencil,
  Settings,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { useCloudAccount } from "./CloudBuddyProvider";
import { useBuddies } from "./BuddyProvider";
import { Dialog } from "./Dialog";
import { DemoMePage } from "./DemoMePage";
import { SignInScreen } from "./AuthScreens";

type LocalProfile = { name: string; avatar: "person" | "sun" | "flower" };
const avatars = ["person", "sun", "flower"] as const;
function Avatar({ kind }: { kind: LocalProfile["avatar"] }) {
  return kind === "sun" ? (
    <Sun size={40} strokeWidth={1.7} />
  ) : kind === "flower" ? (
    <Flower2 size={40} strokeWidth={1.7} />
  ) : (
    <Image src="/art/user-bold.svg" width={40} height={40} alt="" />
  );
}
function ProfileDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return createPortal(
    <Dialog title={title} onClose={onClose} className="personal-dialog">
      {children}
    </Dialog>,
    document.body,
  );
}
function EditProfile({
  storageKey,
  profile,
  onSave,
  onClose,
}: {
  storageKey: string;
  profile: LocalProfile;
  onSave: (value: LocalProfile) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(profile);
  const [error, setError] = useState("");
  return (
    <ProfileDialog title="Edit Profile" onClose={onClose}>
      <p className="personal-dialog-intro">
        A familiar name. A little touch of you.
      </p>
      <form
        className="personal-form"
        onSubmit={(e) => {
          e.preventDefault();
          const next = { ...draft, name: draft.name.trim() };
          if (!next.name) return;
          try {
            localStorage.setItem(storageKey, JSON.stringify(next));
            onSave(next);
          } catch {
            setError(
              "Your browser couldn’t save these changes. Please try again.",
            );
          }
        }}
      >
        <fieldset className="profile-avatar-options">
          <legend>Choose your avatar</legend>
          {avatars.map((kind) => (
            <button
              key={kind}
              type="button"
              className={`personal-avatar avatar-${kind}`}
              aria-label={`${kind} avatar`}
              aria-pressed={draft.avatar === kind}
              onClick={() => setDraft({ ...draft, avatar: kind })}
            >
              <Avatar kind={kind} />
            </button>
          ))}
        </fieldset>
        <label htmlFor="profile-display-name">Display name</label>
        <input
          id="profile-display-name"
          value={draft.name}
          maxLength={40}
          required
          autoComplete="nickname"
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
        <p className="personal-help">
          Your name and avatar are saved on this device. Your sign-in details
          stay the same.
        </p>
        {error && <p role="alert">{error}</p>}
        <div className="personal-form-actions">
          <button type="button" className="quiet-button" onClick={onClose}>
            Cancel
          </button>
          <button className="cozy-button" disabled={!draft.name.trim()}>
            Save changes
          </button>
        </div>
      </form>
    </ProfileDialog>
  );
}
function BuddyMemories({ onClose }: { onClose: () => void }) {
  const account = useCloudAccount();
  const [buddyId, setBuddyId] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const selected =
    account?.buddies.find((b) => b.id === buddyId)?.id ||
    account?.buddies[0]?.id ||
    "";
  const memories =
    account?.memories.filter((m) => m.buddy_id === selected) || [];
  return (
    <ProfileDialog title="Buddy Memories" onClose={onClose}>
      <p className="personal-dialog-intro">
        Help your buddies remember the little things that matter to you.
      </p>
      {!account ? (
        <div className="personal-empty">
          <BookHeart size={30} />
          <p>
            Memories are available when you sign in. Guest adventures aren’t
            saved.
          </p>
        </div>
      ) : !account.buddies.length ? (
        <div className="personal-empty">
          <BookHeart size={30} />
          <p>A little friend to share things with.</p>
          <Link className="cozy-button" href="/create" onClick={onClose}>
            Create your first buddy
          </Link>
        </div>
      ) : (
        <>
          <form
            className="personal-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setError("");
              setFeedback("");
              try {
                await account.remember(selected, draft);
                setDraft("");
                setFeedback("A little thing, remembered.");
              } catch {
                setError("That memory couldn’t be saved. Please try again.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <label htmlFor="memory-buddy">Buddy</label>
            <select
              id="memory-buddy"
              value={selected}
              disabled={busy}
              onChange={(e) => {
                setBuddyId(e.target.value);
                setFeedback("");
                setError("");
              }}
            >
              {account.buddies.map((buddy) => (
                <option key={buddy.id} value={buddy.id}>
                  {buddy.name}
                </option>
              ))}
            </select>
            <label htmlFor="memory-text">
              What would you like them to remember?
            </label>
            <textarea
              id="memory-text"
              maxLength={500}
              rows={3}
              value={draft}
              disabled={busy}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="For example: I like a little encouragement before an exam."
              required
            />
            <div className="memory-form-footer">
              <span className="personal-help">
                {memories.length} / 50 memories
              </span>
              <button
                className="cozy-button"
                disabled={busy || !draft.trim() || memories.length >= 50}
              >
                {busy ? "Saving…" : "Save memory"}
              </button>
            </div>
            {memories.length >= 50 && (
              <p className="personal-help">
                This buddy’s memory box is full. Remove a memory to make room
                for another.
              </p>
            )}
            {feedback && <p role="status">{feedback}</p>}
            {error && <p role="alert">{error}</p>}
          </form>
          <div className="personal-memory-list">
            <h3>Little things to keep</h3>
            {memories.length ? (
              <ul>
                {memories.map((memory) => (
                  <li key={memory.id}>
                    <p>{memory.content}</p>
                    <button
                      className="quiet-button"
                      disabled={deleting !== null}
                      aria-label={`Delete memory: ${memory.content}`}
                      onClick={async () => {
                        setDeleting(memory.id);
                        try {
                          await account.forget(memory.id);
                        } finally {
                          setDeleting(null);
                        }
                      }}
                    >
                      {deleting === memory.id ? "Removing…" : "Delete memory"}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="personal-help">
                Nothing tucked away just yet. Start with something small.
              </p>
            )}
          </div>
          <p className="personal-help memory-privacy">
            Only you choose what’s kept. Removing a saved memory leaves the
            original chat message in your conversation.
          </p>
        </>
      )}
    </ProfileDialog>
  );
}
export function ProfilePage() {
  const account = useCloudAccount();
  // Scope device-only personalization to the signed-in account, separate from demo.
  return account ? <PersonalSpace key={account.email} /> : <DemoMePage />;
}
function PersonalSpace() {
  const [guestAuthMode, setGuestAuthMode] = useState<"signup" | "signin" | null>(null);
  const account = useCloudAccount();
  const { buddies } = useBuddies();
  const storageKey = `ai-companion:profile:${account?.email || "demo"}`;
  const fallback: LocalProfile = {
    name: account?.email.split("@")[0] || "Your name",
    avatar: "person",
  };
  const mounted = useRef(false);
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [panel, setPanel] = useState<"edit" | "memories" | "settings" | null>(
    null,
  );
  // Read local personalization on the first browser interaction/mount, without changing auth.
  const readProfile = (element: HTMLDivElement | null) => {
    if (!element || mounted.current) return;
    mounted.current = true;
    if (window.location.hash === "#memories") setPanel("memories");
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (
        saved &&
        typeof saved.name === "string" &&
        avatars.includes(saved.avatar) &&
        saved.name.trim()
      )
        setProfile({ name: saved.name.slice(0, 40), avatar: saved.avatar });
    } catch {
      /* A blocked or empty device store leaves the account-derived default. */
    }
  };
  const current = profile || fallback;
  return (
    <section className="profile-space" aria-labelledby="personal-heading">
      <div className="profile-space-inner" ref={readProfile}>
        <header className="personal-header">
          <div>
            <h1 id="personal-heading">A little about you</h1>
            <p>Make this little world your own.</p>
          </div>
          <Sparkles size={32} strokeWidth={1.4} aria-hidden="true" />
        </header>
        {!account && (
          <p className="personal-demo-note">
            Guest demo · Your sample adventures stay in this tab.
          </p>
        )}
        {!account ? (
          <section className="personal-card personal-identity personal-guest-identity" aria-label="Guest profile">
            <div className="personal-avatar" aria-hidden="true"><Sparkles size={36} /></div>
            <div className="personal-identity-copy">
              <span className="personal-eyebrow">GUEST ACCOUNT</span>
              <h2>Enjoying your adventure?</h2>
              <p className="personal-guest-description">Create an account to save the buddies and memories you create from then on.</p>
              <p className="personal-help">Your current guest demo progress won’t transfer to an account.</p>
              <div className="personal-guest-actions">
                <button className="cozy-button" onClick={() => setGuestAuthMode("signup")}>Create an Account</button>
                <button className="personal-soft-button" onClick={() => setGuestAuthMode("signin")}>Sign In</button>
              </div>
            </div>
          </section>
        ) : (        <section
          className="personal-card personal-identity"
          aria-label="User profile"
        >
          <div className={`personal-avatar avatar-${current.avatar}`}>
            <Avatar kind={current.avatar} />
          </div>
          <div className="personal-identity-copy">
            <span className="personal-eyebrow">Lovely to have you here</span>
            <h2>{current.name}</h2>
            <p className="personal-email">
              <Mail size={16} aria-hidden="true" />
              {account?.email || "Sign in to add your email"}
            </p>
          </div>
          <button className="cozy-button" onClick={() => setPanel("edit")}>
            <Pencil size={17} />
            Edit Profile
          </button>
        </section>
)}
        {guestAuthMode && !account && createPortal(
          <Dialog title={guestAuthMode === "signup" ? "Create an Account" : "Sign In"} className="landing-auth-dialog" onClose={() => setGuestAuthMode(null)}>
            <SignInScreen initialMode={guestAuthMode} fromGuest onGuest={() => setGuestAuthMode(null)} />
          </Dialog>, document.body
        )}
        <section aria-labelledby="your-buddies-heading">
          <h2 className="personal-section-title" id="your-buddies-heading">
            Your Buddies
          </h2>
          <div className="personal-stats">
            <Summary
              icon={
                <Image
                  src="/art/teddy-bear.svg"
                  alt=""
                  width={23}
                  height={23}
                />
              }
              value={buddies.length}
              label="Buddies"
              note={!account ? "Demo buddies" : undefined}
            />
            <Summary
              icon={<BookHeart size={23} />}
              value={account ? account.memories.length : "—"}
              label="Saved memories"
              note={!account ? "Sign in to save" : undefined}
            />
            <Summary
              icon={<Users size={23} />}
              value="—"
              label="Friends"
              note="Not connected yet"
            />
          </div>
        </section>
        <section
          className="personal-card personal-memories"
          aria-labelledby="buddy-memories-heading"
        >
          <span className="personal-section-icon">
            <BookHeart size={28} strokeWidth={1.6} />
          </span>
          <div>
            <h2 id="buddy-memories-heading">Buddy Memories</h2>
            <p>
              Help your buddies remember the little things that matter to you.
            </p>
          </div>
          <button
            className="personal-soft-button"
            onClick={() => setPanel("memories")}
          >
            Manage Memories
            <ChevronRight size={19} />
          </button>
        </section>
        <section aria-labelledby="personal-settings-heading">
          <h2 className="personal-section-title" id="personal-settings-heading">
            Settings
          </h2>
          <div className="personal-card personal-settings">
            <button onClick={() => setPanel("settings")}>
              <span className="personal-setting-icon">
                <Settings size={21} strokeWidth={1.7} />
              </span>
              <span>Account Settings</span>
              <ChevronRight size={20} />
            </button>
            {account ? (
              <button
                disabled={signingOut}
                onClick={async () => {
                  setSigningOut(true);
                  try {
                    await account.signOut();
                  } finally {
                    setSigningOut(false);
                  }
                }}
              >
                <span className="personal-setting-icon">
                  <LogOut size={21} strokeWidth={1.7} />
                </span>
                <span>{signingOut ? "Signing out…" : "Sign Out"}</span>
                <ChevronRight size={20} />
              </button>
            ) : (
              <p className="personal-help">
                You’re exploring the demo. There’s no account to sign out of.
              </p>
            )}
          </div>
        </section>
        {panel === "edit" && (
          <EditProfile
            storageKey={storageKey}
            profile={current}
            onSave={(value) => {
              setProfile(value);
              setPanel(null);
            }}
            onClose={() => setPanel(null)}
          />
        )}
        {panel === "memories" && (
          <BuddyMemories onClose={() => setPanel(null)} />
        )}
        {panel === "settings" && (
          <ProfileDialog
            title="Account Settings"
            onClose={() => setPanel(null)}
          >
            <p className="personal-dialog-intro">
              The small details that keep your little world yours.
            </p>
            <dl className="personal-account-details">
              <dt>Email address</dt>
              <dd>{account?.email || "Demo mode — no signed-in account"}</dd>
              <dt>Signing in</dt>
              <dd>Use Google or your email and password.</dd>
            </dl>
            <p className="personal-help">
              Your buddies and saved memories stay with your account. Your
              display name and avatar are saved on this device.
            </p>
            {account && (
              <Link
                className="personal-soft-button"
                href="/auth/reset-password"
                onClick={() => setPanel(null)}
              >
                Set or change password
              </Link>
            )}
            <button className="cozy-button" onClick={() => setPanel(null)}>
              All done
            </button>
          </ProfileDialog>
        )}
      </div>
    </section>
  );
}
function Summary({
  icon,
  value,
  label,
  note,
}: {
  icon: ReactNode;
  value: number | string;
  label: string;
  note?: string;
}) {
  return (
    <div className="personal-card personal-stat">
      <span className="personal-stat-icon" aria-hidden="true">
        {icon}
      </span>
      <strong>{value}</strong>
      <span className="personal-stat-label">{label}</span>
      {note && <small>{note}</small>}
    </div>
  );
}
