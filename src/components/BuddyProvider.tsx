"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import { openingMessages, replyFor } from "@/data/conversations";
import { plushies } from "@/data/plushies";
import { Plush, Message, GuestEntry } from "@/data/types";
import { CloudBuddyProvider } from "./CloudBuddyProvider";
import {
  loadGuestProgress,
  saveGuestProgress,
  clearGuestProgress,
} from "@/lib/guest-cache";
import { guestAIEnabled } from "@/lib/features";
import { cloudConfigured } from "@/lib/supabase";
export interface BuddyState {
  resetDemo?: () => void;
  createGuestBuddy?: (name: string, photo: File) => Promise<void>;
  buddies: Plush[];
  activeId: string;
  setActiveId: (id: string) => void;
  updateBuddy: (id: string, patch: Partial<Plush>) => void;
  addBuddy: (name: string, templateId?: string) => string;
  background: "sunny" | "sage";
  setBackground: (background: "sunny" | "sage") => void;
  favoriteIds: string[];
  toggleFavorite: (id: string) => void;
  conversations: Record<string, Message[]>;
  sendMessage: (id: string, text: string) => void | Promise<boolean>;
  sendPhoto: (id: string, file: File) => void;
  typingIds: string[];
  saveConversation: (id: string, messages: Message[]) => void;
  notes: Record<string, GuestEntry[]>;
  addNote: (id: string, entry: GuestEntry) => void;
  notify: (text: string) => void;
}
export const Context = createContext<BuddyState | null>(null);
export function DemoBuddyProvider({ children }: { children: ReactNode }) {
  const [buddies, setBuddies] = useState(plushies);
  const [activeId, setActiveId] = useState("pooh");
  const [background, setBackground] = useState<"sunny" | "sage">("sunny");
  const [favoriteIds, setFavorites] = useState(["pooh"]);
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    {},
  );
  const [notes, setNotes] = useState<Record<string, GuestEntry[]>>({});
  const [cacheReady, setCacheReady] = useState(false);
  const [toast, setToast] = useState("");
  const [typingIds, setTypingIds] = useState<string[]>([]);
  const photoUrls = useRef(new Set<string>());
  const aiFlights = useRef(new Map<string, AbortController>());
  const epoch = useRef({ value: 0 });
  const pending = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    let active = true;
    void loadGuestProgress()
      .then((saved) => {
        if (!active) {
          saved?.urls.forEach((url) => URL.revokeObjectURL(url));
          return;
        }
        if (saved) {
          setBuddies(saved.progress.buddies);
          setActiveId(saved.progress.activeId);
          setBackground(saved.progress.background);
          setFavorites(saved.progress.favoriteIds);
          setConversations(saved.progress.conversations);
          setNotes(saved.progress.notes);
          saved.urls.forEach((url) => photoUrls.current.add(url));
        }
      })
      .catch(() => {
        if (active)
          setToast(
            "Browser storage is unavailable. Your progress may reset when you leave.",
          );
      })
      .finally(() => {
        if (active) setCacheReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!cacheReady) return;
    void saveGuestProgress({
      buddies,
      activeId,
      background,
      favoriteIds,
      conversations,
      notes,
    }).catch(() =>
      setToast(
        "Your browser couldn’t save this progress. Free some storage or keep this tab open.",
      ),
    );
  }, [
    cacheReady,
    buddies,
    activeId,
    background,
    favoriteIds,
    conversations,
    notes,
  ]);

  useEffect(() => {
    const lifecycle = epoch.current;
    const flights = aiFlights.current;
    const timers = pending.current;
    const urls = photoUrls.current;
    return () => {
      lifecycle.value++;
      flights.forEach((controller) => controller.abort());
      flights.clear();
      timers.forEach(clearTimeout);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);
  const sendMessage = async (id: string, text: string) => {
    const plush = buddies.find((p) => p.id === id);
    if (
      !plush ||
      !text.trim() ||
      pending.current.has(id) ||
      aiFlights.current.has(id)
    )
      return false;
    const sentAt = new Date().toISOString();
    const time = new Date(sentAt).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const key = crypto.randomUUID();
    setConversations((c) => ({
      ...c,
      [id]: [
        ...(c[id] || openingMessages(plush)),
        { id: `user-${key}`, from: "user", text: text.trim(), time, sentAt },
      ],
    }));
    setTypingIds((ids) => [...ids, id]);
    const response = replyFor(text);
    if (guestAIEnabled) {
      const controller = new AbortController();
      const started = epoch.current.value;
      aiFlights.current.set(id, controller);
      try {
        const recent = [
          ...(conversations[id] || openingMessages(plush)),
          { from: "user", text: text.trim() },
        ];
        const result = await fetch("/api/guest/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            name: plush.name.slice(0, 24),
            messages: recent
              .filter((m) => m.text.trim())
              .slice(-12)
              .map((m) => ({
                role: m.from === "user" ? "user" : "assistant",
                content: m.text.slice(0, 1000),
              })),
          }),
        });
        const data = await result.json();
        if (!result.ok)
          throw new Error(data.error || "AI trial is unavailable.");
        if (epoch.current.value !== started) return false;
        setConversations((c) => ({
          ...c,
          [id]: [
            ...(c[id] || []),
            {
              id: `reply-${key}`,
              from: "buddy",
              text: data.text,
              time,
              sentAt: new Date().toISOString(),
            },
          ],
        }));
        setBuddies((bs) =>
          bs.map((b) =>
            b.id === id
              ? {
                  ...b,
                  friendshipXP: (b.friendshipXP + 4) % 100,
                  friendshipLevel:
                    b.friendshipLevel + Math.floor((b.friendshipXP + 4) / 100),
                }
              : b,
          ),
        );
      } catch (error) {
        if (epoch.current.value === started && !controller.signal.aborted) {
          setConversations((c) => ({
            ...c,
            [id]: (c[id] || []).filter((m) => m.id !== `user-${key}`),
          }));
          notify((error as Error).message);
          return false;
        }
      } finally {
        if (epoch.current.value === started) {
          aiFlights.current.delete(id);
          setTypingIds((ids) => ids.filter((x) => x !== id));
        }
      }
      return true;
    }
    pending.current.set(
      id,
      setTimeout(() => {
        setConversations((c) => ({
          ...c,
          [id]: [
            ...(c[id] || []),
            {
              id: `reply-${key}`,
              from: "buddy",
              text: response.text,
              time,
              sentAt: new Date().toISOString(),
            },
          ],
        }));
        setBuddies((bs) =>
          bs.map((b) => {
            if (b.id !== id) return b;
            const xp = b.friendshipXP + 4;
            return {
              ...b,
              friendshipXP: xp % 100,
              friendshipLevel: b.friendshipLevel + Math.floor(xp / 100),
              topicAffinity: b.topicAffinity.map((t) =>
                t.name === response.topic
                  ? { ...t, value: Math.min(100, t.value + 2) }
                  : t,
              ),
            };
          }),
        );
        pending.current.delete(id);
        setTypingIds((ids) => ids.filter((x) => x !== id));
      }, 1000),
    );
    return true;
  };
  const sendPhoto = (id: string, file: File) => {
    const plush = buddies.find((b) => b.id === id);
    if (!plush || !file.type.startsWith("image/")) return;
    const image = URL.createObjectURL(file);
    photoUrls.current.add(image);
    const message: Message = {
      id: `photo-${Date.now()}-${Math.random()}`,
      from: "user",
      text: "",
      image,
      imageName: file.name,
      sentAt: new Date().toISOString(),
      time: new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
    setConversations((c) => ({
      ...c,
      [id]: [...(c[id] || openingMessages(plush)), message],
    }));
  };
  const updateBuddy = (id: string, patch: Partial<Plush>) =>
    setBuddies((b) => b.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const notify = (text: string) => {
    setToast(text);
    setTimeout(
      () => setToast((current) => (current === text ? "" : current)),
      4200,
    );
  };
  const addBuddy = (name: string, templateId = "clover") => {
    const id = `buddy-${Date.now()}`;
    setBuddies((b) => [
      ...b,
      {
        ...(plushies.find((p) => p.id === templateId) || plushies[1]),
        id,
        name,
        friendshipLevel: 1,
        friendshipXP: 0,
        streak: 1,
        mood: "Happy to be home",
        topicAffinity: plushies[0].topicAffinity.map((t) => ({
          ...t,
          value: 0,
        })),
      },
    ]);
    return id;
  };
  if (!cacheReady)
    return (
      <div className="account-page" role="status">
        Opening your little world…
      </div>
    );
  return (
    <Context.Provider
      value={{
        createGuestBuddy: guestAIEnabled
          ? async (name, photo) => {
              const started = epoch.current.value;
              const controller = new AbortController();
              const job = crypto.randomUUID();
              aiFlights.current.set(job, controller);
              try {
                const form = new FormData();
                form.set("photo", photo);
                const result = await fetch("/api/guest/character", {
                  method: "POST",
                  body: form,
                  signal: controller.signal,
                });
                if (!result.ok) {
                  const data = await result.json();
                  throw new Error(
                    data.error || "Your character could not be drawn.",
                  );
                }
                const art = await result.blob();
                if (epoch.current.value !== started) return;
                const image = URL.createObjectURL(art),
                  originalPhoto = URL.createObjectURL(photo);
                photoUrls.current.add(image);
                photoUrls.current.add(originalPhoto);
                const id = `guest-${crypto.randomUUID()}`;
                setBuddies((bs) => [
                  ...bs,
                  {
                    ...plushies[0],
                    id,
                    name: name.trim(),
                    image,
                    originalPhoto,
                    createdAt: new Date().toISOString(),
                    friendshipLevel: 1,
                    friendshipXP: 0,
                    currentSkin: "classic",
                    topicAffinity: plushies[0].topicAffinity.map((t) => ({
                      ...t,
                      value: 0,
                    })),
                  },
                ]);
                setActiveId(id);
              } finally {
                aiFlights.current.delete(job);
              }
            }
          : undefined,
        resetDemo: () => {
          void clearGuestProgress().catch(() =>
            setToast(
              "Your browser couldn’t clear saved progress. Please clear site data in browser settings.",
            ),
          );
          epoch.current.value++;
          aiFlights.current.forEach((controller) => controller.abort());
          aiFlights.current.clear();
          pending.current.forEach(clearTimeout);
          pending.current.clear();
          photoUrls.current.forEach((url) => URL.revokeObjectURL(url));
          photoUrls.current.clear();
          setBuddies(plushies);
          setActiveId("pooh");
          setBackground("sunny");
          setFavorites(["pooh"]);
          setConversations({});
          setNotes({});
          setTypingIds([]);
          setToast("");
        },
        buddies,
        activeId,
        background,
        setBackground,
        setActiveId,
        updateBuddy,
        addBuddy,
        favoriteIds,
        toggleFavorite: (id) =>
          setFavorites((f) =>
            f.includes(id) ? f.filter((x) => x !== id) : [...f, id],
          ),
        conversations,
        sendMessage,
        sendPhoto,
        typingIds,
        saveConversation: (id, messages) =>
          setConversations((c) => ({ ...c, [id]: messages })),
        notes,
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
  );
}
export function BuddyProvider({ children }: { children: ReactNode }) {
  return cloudConfigured ? (
    <CloudBuddyProvider>{children}</CloudBuddyProvider>
  ) : (
    <DemoBuddyProvider>{children}</DemoBuddyProvider>
  );
}
export function useBuddies() {
  const value = useContext(Context);
  if (!value) throw new Error("BuddyProvider missing");
  return value;
}
