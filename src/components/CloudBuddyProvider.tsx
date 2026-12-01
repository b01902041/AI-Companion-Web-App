"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import { Sparkles, X } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { Context, DemoBuddyProvider } from "./BuddyProvider";
import { usePathname, useRouter } from "next/navigation";
import { PasswordResetScreen, SignInScreen } from "./AuthScreens";
import { accountAccessEnabled } from "@/lib/features";
import { LandingPage } from "./LandingPage";
import { createPortal } from "react-dom";
import { Dialog } from "./Dialog";
import { photoUrl, supabase, uploadPhoto } from "@/lib/supabase";
import { Plush, Message, GuestEntry } from "@/data/types";
import { plushies } from "@/data/plushies";

type Row = {
  id: string;
  buddy_id: string;
  role: string;
  content: string;
  photo_path?: string | null;
  created_at: string;
  reply_to?: string | null;
};
export type SavedMemory = { id: string; buddy_id: string; content: string };
interface Account {
  email: string;
  buddies: Plush[];
  memories: SavedMemory[];
  createBuddy: (
    name: string,
    personality: string,
    file: File,
  ) => Promise<string>;
  generateCharacter: (buddyId: string) => Promise<void>;
  artErrors: Record<string, string>;
  remember: (buddyId: string, text: string) => Promise<void>;
  forget: (id: string) => Promise<void>;
  signOut: () => Promise<void>;
  retry: (buddyId: string, messageId: string) => void;
  failed: Record<string, string>;
  hasOlder: Record<string, boolean>;
  loadOlder: (buddyId: string) => Promise<void>;
}
const AccountContext = createContext<Account | null>(null);
export const useCloudAccount = () => useContext(AccountContext);
const toMessage = async (m: Row): Promise<Message> => ({
  id: m.id,
  from: m.role === "user" ? "user" : "buddy",
  text: m.content,
  sentAt: m.created_at,
  time: new Date(m.created_at).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }),
  ...(m.photo_path
    ? { image: await photoUrl(m.photo_path), imageName: "Shared photo" }
    : {}),
});
export function CloudBuddyProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [guest, setGuest] = useState(false);
  const [guestAuth, setGuestAuth] = useState(false);
  const [guestNotice, setGuestNotice] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const [authIssue, setAuthIssue] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasOlder, setHasOlder] = useState<Record<string, boolean>>({});
  const [loadError, setLoadError] = useState("");
  const [buddies, setBuddies] = useState<Plush[]>([]);
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    {},
  );
  const [memories, setMemories] = useState<SavedMemory[]>([]);
  const [activeId, setActive] = useState("");
  const [background, setRoom] = useState<"sunny" | "sage">("sunny");
  const [typingIds, setTyping] = useState<string[]>([]);
  const [failed, setFailed] = useState<Record<string, string>>({});
  const [toast, setToast] = useState("");
  const [favoriteIds, setFavorites] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, GuestEntry[]>>({});
  const [artErrors, setArtErrors] = useState<Record<string, string>>({});
  const artFlights = useRef(new Set<string>());
  const inFlight = useRef(new Set<string>());
  const generation = useRef(0);
  const sessionUser = useRef<string | undefined>(undefined);
  const notify = (text: string) => {
    setToast(text);
    setTimeout(() => setToast((t) => (t === text ? "" : t)), 5000);
  };
  const report = (error: unknown) => {
    const message =
      error instanceof Error
        ? error.message
        : "That change could not be saved. Please try again.";
    notify(message);
  };
  useEffect(() => {
    let tabGuest = false;
    try {
      tabGuest = sessionStorage.getItem("companion:guest") === "1";
    } catch {
      /* Guest access still works without tab storage. */
    }
    const callbackFailed =
      new URLSearchParams(window.location.hash.slice(1)).has("error") ||
      new URLSearchParams(window.location.search).has("error");
    const db = supabase();
    let alive = true;
    const lifecycle = generation;
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((_event, next) => {
      if (!alive) return;
      if (_event === "INITIAL_SESSION" && !next && !callbackFailed)
        setGuest(tabGuest);
      // An authenticated Postgres role is not proof of a permanent identity.
      if (next?.user.is_anonymous) next = null;
      if (next) {
        setGuest(false);
        setGuestAuth(false);
        setAuthIssue("");
        try {
          sessionStorage.removeItem("companion:guest");
        } catch {
          /* In-memory state is cleared too. */
        }
      } else if (callbackFailed)
        setAuthIssue(
          "That sign-in or reset link expired or was cancelled. Please try again.",
        );
      if (_event === "PASSWORD_RECOVERY") setRecovery(true);
      if (_event === "SIGNED_OUT") {
        setGuest(false);
        setGuestAuth(false);
        setRecovery(false);
        try {
          sessionStorage.removeItem("companion:guest");
        } catch {
          /* No guest resume after sign-out. */
        }
      }
      if (next?.user.id !== sessionUser.current) {
        generation.current++;
        inFlight.current.clear();
        artFlights.current.clear();
        setArtErrors({});
        sessionUser.current = next?.user.id;
        setLoading(true);
        setBuddies([]);
        setConversations({});
        setMemories([]);
        setNotes({});
        setFavorites([]);
        setTyping([]);
        setFailed({});
        setToast("");
      }
      setSession(next);
      setReady(true);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
      lifecycle.current++;
    };
  }, []);
  const userId = session?.user.id;
  useEffect(() => {
    if (!ready || !userId) return;
    let alive = true;
    async function load() {
      try {
        const db = supabase();
        const [bs, mem, settings] = await Promise.all([
          db.from("companion_buddies").select("*").order("created_at"),
          db
            .from("companion_memories")
            .select("id,buddy_id,content")
            .order("created_at"),
          db.from("companion_settings").select("*").maybeSingle(),
        ]);
        if (bs.error || mem.error || settings.error)
          throw new Error(
            "Your account could not be loaded. Check your connection and try again.",
          );
        const loaded = await Promise.all(
          bs.data.map(async (b) => {
            const originalPhoto = await photoUrl(b.photo_path);
            const image = b.art_path
              ? await photoUrl(b.art_path)
              : "/art/character-pending.svg";
            return {
              ...plushies[0],
              ...(b.state as Partial<Plush>),
              id: b.id,
              name: b.name,
              personality: b.personality,
              image,
              originalPhoto,
              artStatus: b.art_path ? "ready" : b.art_status,
              createdAt: b.created_at,
            } as Plush;
          }),
        );
        const histories = await Promise.all(
          loaded.map((b) =>
            db
              .from("companion_messages")
              .select("*")
              .eq("buddy_id", b.id)
              .order("created_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(100),
          ),
        );
        if (histories.some((h) => h.error))
          throw new Error("Your conversation could not be loaded.");
        const ms = { data: histories.flatMap((h) => h.data || []).reverse() };
        const grouped: Record<string, Message[]> = {};
        await Promise.all(
          loaded.map(async (b, i) => {
            grouped[b.id] = await Promise.all(
              (histories[i].data || []).reverse().map(toMessage),
            );
          }),
        );
        const older = Object.fromEntries(
          loaded.map((b, i) => [b.id, histories[i].data?.length === 100]),
        );
        if (!alive) return;
        setBuddies(loaded);
        setConversations(grouped);
        setMemories(mem.data);
        const unanswered: Record<string, string> = {};
        loaded.forEach((b) => {
          const last = ms.data.filter((m) => m.buddy_id === b.id).at(-1);
          if (last?.role === "user") unanswered[b.id] = last.id;
        });
        setFailed(unanswered);
        setHasOlder(older);
        setActive(settings.data?.active_id || loaded[0]?.id || "");
        setRoom(settings.data?.background === "sage" ? "sage" : "sunny");
        setLoading(false);
        setLoadError("");
      } catch (error) {
        if (alive) {
          setLoadError((error as Error).message);
          setLoading(false);
        }
      }
    }
    void load();
    // Signed photo links last one hour. Renew in place without overwriting unsaved UI state.
    const refresh = setInterval(
      async () => {
        const [bs, ms] = await Promise.all([
          supabase()
            .from("companion_buddies")
            .select("id,photo_path,art_path,art_status"),
          supabase()
            .from("companion_messages")
            .select("id,photo_path")
            .not("photo_path", "is", null),
        ]);
        if (!alive || bs.error || ms.error) return;
        try {
          const images = new Map(
            await Promise.all(
              bs.data.map(
                async (b) =>
                  [
                    b.id,
                    {
                      originalPhoto: await photoUrl(b.photo_path),
                      image: b.art_path
                        ? await photoUrl(b.art_path)
                        : "/art/character-pending.svg",
                      artStatus: b.art_path ? "ready" : b.art_status,
                    },
                  ] as const,
              ),
            ),
          );
          const photos = new Map(
            await Promise.all(
              ms.data.map(
                async (m) => [m.id, await photoUrl(m.photo_path!)] as const,
              ),
            ),
          );
          if (!alive) return;
          setBuddies((old) =>
            old.map((b) => ({
              ...b,
              ...(images.get(b.id) as Partial<Plush>),
            })),
          );
          setConversations((old) =>
            Object.fromEntries(
              Object.entries(old).map(([id, msgs]) => [
                id,
                msgs.map((m) =>
                  photos.has(m.id) ? { ...m, image: photos.get(m.id) } : m,
                ),
              ]),
            ),
          );
        } catch {
          /* Retry at the next refresh; never replace a photo with an invalid URL. */
        }
      },
      30 * 60 * 1000,
    );
    return () => {
      alive = false;
      clearInterval(refresh);
    };
  }, [ready, userId]);
  if (!ready)
    return (
      <div className="account-page" role="status">
        Opening your little world…
      </div>
    );
  const startGuest = () => {
    try {
      sessionStorage.setItem("companion:guest", "1");
    } catch {
      /* Local demo does not require storage. */
    }
    setGuest(true);
    setGuestNotice(true);
    setGuestAuth(false);
    router.replace("/");
  };
  if (pathname === "/welcome") return <LandingPage onGuest={startGuest} />;
  if (!session) {
    if (guest && pathname !== "/auth/reset-password")
      return (
        <DemoBuddyProvider>
          {children}
          {guestNotice && <aside className="guest-ribbon" aria-label="Guest adventure">
            <span className="guest-notice-icon" aria-hidden="true"><Sparkles size={24} /></span>
            <span className="guest-notice-copy">
              <strong>You&apos;re exploring as a guest</strong>
              <small>Your progress won&apos;t be saved.</small>
            </span>
            <button className="guest-signup" disabled={!accountAccessEnabled} onClick={() => setGuestAuth(true)}>Sign up</button>
            <button className="guest-dismiss" aria-label="Dismiss guest notice" onClick={() => setGuestNotice(false)}><X size={22} /></button>
          </aside>}
          {!guestNotice && <button className="guest-notice-reopen" aria-label="Open guest notice" onClick={() => setGuestNotice(true)}><Sparkles size={24} /></button>}
          {guestAuth &&
            createPortal(
              <Dialog
                title="Your own little adventure"
                className="guest-auth-dialog"
                onClose={() => setGuestAuth(false)}
              >
                <button className="welcome-text-link"               onClick={() => {
                setGuest(false);
                setGuestAuth(false);
                try {
                  sessionStorage.removeItem("companion:guest");
                } catch {
                  /* Always clear in-memory access. */
                }
              }}>Leave demo</button>
                <SignInScreen
                  onGuest={() => setGuestAuth(false)}
                  initialMode="signup"
                  fromGuest
                />
              </Dialog>,
              document.body,
            )}
        </DemoBuddyProvider>
      );
    if (pathname !== "/auth/reset-password")
      return (
        <LandingPage
          onGuest={startGuest}
          initialOpen={pathname !== "/" || !!authIssue}
          initialError={authIssue}
        />
      );
    return (
      <SignInScreen
        onGuest={startGuest}
        initialMode={pathname === "/auth/reset-password" ? "forgot" : "signin"}
        initialError={
          authIssue ||
          (pathname === "/auth/reset-password"
            ? "Open the password reset link from your email, or request a fresh one below."
            : "")
        }
      />
    );
  }
  if (recovery || pathname === "/auth/reset-password")
    return (
      <PasswordResetScreen
        onDone={() => {
          setRecovery(false);
          router.replace("/account");
        }}
      />
    );
  if (loading)
    return (
      <div className="account-page" role="status">
        Loading your buddies…
      </div>
    );
  if (loadError)
    return (
      <div className="account-page">
        <div className="account-card">
          <h1>Let’s try that again.</h1>
          <p role="alert">{loadError}</p>
          <button
            className="cozy-button"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
          <button
            className="quiet-button"
            onClick={() => void supabase().auth.signOut()}
          >
            Sign out
          </button>
        </div>
      </div>
    );
  const current = () => generation.current;
  const valid = (epoch: number) => generation.current === epoch;
  const settings = async (patch: object) => {
    const { error } = await supabase()
      .from("companion_settings")
      .upsert({ user_id: session.user.id, ...patch });
    if (error) report(new Error("Your room preference could not be saved."));
  };
  const generateCharacter = async (buddyId: string) => {
    if (artFlights.current.has(buddyId)) return;
    artFlights.current.add(buddyId);
    const epoch = current();
    setArtErrors((old) => ({ ...old, [buddyId]: "" }));
    setBuddies((old) =>
      old.map((b) =>
        b.id === buddyId ? { ...b, artStatus: "processing" } : b,
      ),
    );
    try {
      const { data } = await supabase().auth.getSession();
      if (!data.session) throw new Error("Please sign in again.");
      const response = await fetch("/api/character", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ buddyId }),
        signal: AbortSignal.timeout(280000),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error || "Your character could not be drawn. Please retry.",
        );
      if (valid(epoch))
        setBuddies((old) =>
          old.map((b) =>
            b.id === buddyId
              ? { ...b, image: result.image, artStatus: "ready" }
              : b,
          ),
        );
    } catch (error) {
      const message =
        error instanceof Error && error.name !== "TimeoutError"
          ? error.message
          : "Drawing took longer than expected. Please wait a few minutes, then retry to load your character.";
      if (valid(epoch)) {
        setArtErrors((old) => ({ ...old, [buddyId]: message }));
        setBuddies((old) =>
          old.map((b) =>
            b.id === buddyId ? { ...b, artStatus: "failed" } : b,
          ),
        );
      }
      throw new Error(message);
    } finally {
      if (valid(epoch)) artFlights.current.delete(buddyId);
    }
  };
  const createBuddy = async (name: string, personality: string, file: File) => {
    const epoch = current();
    let path: string | undefined;
    let saved = false;
    try {
      path = await uploadPhoto(file, session.user.id);
      const image = await photoUrl(path);
      const state = {
        friendshipLevel: 1,
        friendshipXP: 0,
        currentSkin: "classic",
        mood: "Happy to be home",
        streak: 1,
        topicAffinity: plushies[0].topicAffinity.map((t) => ({
          ...t,
          value: 0,
        })),
      };
      const { data, error } = await supabase()
        .from("companion_buddies")
        .insert({
          user_id: session.user.id,
          name: name.trim(),
          personality,
          photo_path: path,
          state,
        })
        .select()
        .single();
      if (error)
        throw new Error("Your buddy could not be saved. Please try again.");
      saved = true;
      if (valid(epoch)) {
        setBuddies((old) => [
          ...old,
          {
            ...plushies[0],
            ...state,
            id: data.id,
            name: data.name,
            personality: data.personality,
            image: "/art/character-pending.svg",
            artStatus: "pending",
            originalPhoto: image,
            createdAt: data.created_at,
          },
        ]);
        setActive(data.id);
        void settings({ active_id: data.id });
      }
      if (valid(epoch)) {
        try {
          await generateCharacter(data.id);
        } catch {
          /* The saved buddy can retry from their room. */
        }
      }
      return data.id as string;
    } catch (error) {
      if (path && !saved)
        await supabase().storage.from("companion-photos").remove([path]);
      throw error;
    }
  };
  const requestReply = async (id: string, messageId: string) => {
    const epoch = current();
    try {
      const { data } = await supabase().auth.getSession();
      if (!data.session) throw new Error("Please sign in again.");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({ messageId }),
        signal: AbortSignal.timeout(55000),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(
          result.error || "Your buddy couldn’t reply. Please retry.",
        );
      const reply = await toMessage(result.message);
      if (valid(epoch)) {
        if (result.state)
          setBuddies((bs) =>
            bs.map((b) =>
              b.id === id
                ? {
                    ...b,
                    friendshipLevel: result.state.friendshipLevel,
                    friendshipXP: result.state.friendshipXP,
                  }
                : b,
            ),
          );
        setConversations((c) => ({
          ...c,
          [id]: [...(c[id] || []).filter((m) => m.id !== reply.id), reply],
        }));
        setFailed((f) => {
          const next = { ...f };
          delete next[id];
          return next;
        });
      }
    } catch (error) {
      if (valid(epoch)) {
        setFailed((f) => ({ ...f, [id]: messageId }));
        report(error);
      }
    } finally {
      if (valid(epoch)) {
        inFlight.current.delete(id);
        setTyping((ids) => ids.filter((x) => x !== id));
      }
    }
  };
  const send = async (id: string, text: string, file?: File) => {
    if (inFlight.current.has(id) || (!text.trim() && !file)) return false;
    inFlight.current.add(id);
    setTyping((ids) => [...ids, id]);
    const epoch = current();
    let path: string | undefined;
    let dispatched = false;
    try {
      if (file) path = await uploadPhoto(file, session.user.id);
      const { data, error } = await supabase()
        .from("companion_messages")
        .insert({
          buddy_id: id,
          user_id: session.user.id,
          role: "user",
          content: text.trim().slice(0, 1000),
          photo_path: path,
        })
        .select()
        .single();
      if (error)
        throw new Error("Your message could not be saved. Please try again.");
      // From this point the photo is referenced by a durable message, so keep it on later failures.
      path = undefined;
      const message = await toMessage(data);
      if (!valid(epoch)) return false;
      setConversations((c) => ({ ...c, [id]: [...(c[id] || []), message] }));
      dispatched = true;
      void requestReply(id, data.id);
      return true;
    } catch (error) {
      if (path)
        await supabase().storage.from("companion-photos").remove([path]);
      if (valid(epoch)) report(error);
      return false;
    } finally {
      if (!dispatched && valid(epoch)) {
        inFlight.current.delete(id);
        setTyping((ids) => ids.filter((x) => x !== id));
      }
    }
  };
  const account: Account = {
    generateCharacter,
    artErrors,
    email: session.user.email || "",
    buddies,
    memories,
    createBuddy,
    failed,
    hasOlder,
    loadOlder: async (id) => {
      const oldest = conversations[id]?.[0];
      if (!oldest?.sentAt) return;
      const epoch = current();
      const { data, error } = await supabase()
        .from("companion_messages")
        .select("*")
        .eq("buddy_id", id)
        .or(
          `created_at.lt.${oldest.sentAt},and(created_at.eq.${oldest.sentAt},id.lt.${oldest.id})`,
        )
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(100);
      if (error) {
        report(new Error("Older messages could not be loaded."));
        return;
      }
      try {
        const earlier = await Promise.all(data.reverse().map(toMessage));
        if (valid(epoch)) {
          setConversations((c) => ({
            ...c,
            [id]: [
              ...earlier.filter(
                (m) => !(c[id] || []).some((x) => x.id === m.id),
              ),
              ...(c[id] || []),
            ],
          }));
          setHasOlder((h) => ({ ...h, [id]: data.length === 100 }));
        }
      } catch (error) {
        report(error);
      }
    },
    retry: (id, messageId) => {
      if (inFlight.current.has(id)) return;
      inFlight.current.add(id);
      setTyping((ids) => [...ids, id]);
      void requestReply(id, messageId);
    },
    remember: async (buddyId, text) => {
      const content = text.trim();
      if (!content || content.length > 500) {
        notify("Use between 1 and 500 characters.");
        throw new Error("Invalid memory.");
      }
      if (memories.filter((m) => m.buddy_id === buddyId).length >= 50) {
        notify(
          "This buddy already has 50 memories. Delete one before adding another.",
        );
        throw new Error("Memory limit reached.");
      }
      const epoch = current();
      const { data, error } = await supabase()
        .from("companion_memories")
        .insert({ buddy_id: buddyId, user_id: session.user.id, content })
        .select("id,buddy_id,content")
        .single();
      if (error) {
        report(new Error("That memory could not be saved."));
        throw error;
      }
      if (valid(epoch)) {
        setMemories((ms) => [...ms, data]);
        notify("Memory saved. Your buddy will use it in future replies.");
      }
    },
    forget: async (id) => {
      const epoch = current();
      const { error } = await supabase()
        .from("companion_memories")
        .delete()
        .eq("id", id);
      if (error) {
        report(new Error("That memory could not be deleted."));
        return;
      }
      if (valid(epoch)) setMemories((ms) => ms.filter((m) => m.id !== id));
    },
    signOut: async () => {
      const { error } = await supabase().auth.signOut();
      if (error) report(new Error("Could not sign out. Please try again."));
    },
  };
  return (
    <AccountContext.Provider value={account}>
      <Context.Provider
        value={{
          buddies,
          activeId,
          conversations,
          background,
          favoriteIds,
          notes,
          typingIds,
          setActiveId: (id) => {
            setActive(id);
            void settings({ active_id: id });
          },
          setBackground: (value) => {
            setRoom(value);
            void settings({ background: value });
          },
          updateBuddy: (id, patch) => {
            const epoch = current();
            void (async () => {
              const b = buddies.find((b) => b.id === id);
              if (!b) return;
              const { error } = await supabase()
                .from("companion_buddies")
                .update({
                  name: patch.name || b.name,
                  ...(patch.name
                    ? {}
                    : {
                        state: JSON.parse(
                          JSON.stringify({
                            friendshipLevel: b.friendshipLevel,
                            friendshipXP: b.friendshipXP,
                            topicAffinity: b.topicAffinity,
                            outfitId: Object.prototype.hasOwnProperty.call(
                              patch,
                              "outfitId",
                            )
                              ? patch.outfitId
                              : b.outfitId,
                            currentSkin: patch.currentSkin ?? b.currentSkin,
                          }),
                        ),
                      }),
                })
                .eq("id", id);
              if (error) {
                report(new Error("Your changes could not be saved."));
                return;
              }
              if (valid(epoch))
                setBuddies((bs) =>
                  bs.map((b) => (b.id === id ? { ...b, ...patch } : b)),
                );
            })();
          },
          addBuddy: () => {
            throw new Error("Use the photo upload page to create a buddy.");
          },
          sendMessage: (id, text) => send(id, text),
          sendPhoto: (id, file) => {
            void send(id, "", file);
          },
          toggleFavorite: (id) =>
            setFavorites((f) =>
              f.includes(id) ? f.filter((x) => x !== id) : [...f, id],
            ),
          saveConversation: () =>
            notify("Conversations are saved automatically."),
          addNote: (id, entry) =>
            setNotes((n) => ({ ...n, [id]: [...(n[id] || []), entry] })),
          notify,
        }}
      >
        {children}
        <div className={`toast ${toast ? "visible" : ""}`} role="status">
          {toast}
        </div>
      </Context.Provider>
    </AccountContext.Provider>
  );
}
