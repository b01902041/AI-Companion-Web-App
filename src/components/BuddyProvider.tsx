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
import { cloudConfigured } from "@/lib/supabase";
export interface BuddyState {
  resetDemo?: () => void;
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
  const [toast, setToast] = useState("");
  const [typingIds, setTypingIds] = useState<string[]>([]);
  const photoUrls = useRef(new Set<string>());
  const pending = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const timers = pending.current;
    const urls = photoUrls.current;
    return () => {
      timers.forEach(clearTimeout);
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);
  const sendMessage = (id: string, text: string) => {
    const plush = buddies.find((p) => p.id === id);
    if (!plush || !text.trim() || pending.current.has(id)) return;
    const time = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const key = `${Date.now()}-${Math.random()}`;
    setConversations((c) => ({
      ...c,
      [id]: [
        ...(c[id] || openingMessages(plush)),
        { id: `user-${key}`, from: "user", text: text.trim(), time },
      ],
    }));
    setTypingIds((ids) => [...ids, id]);
    const response = replyFor(text);
    pending.current.set(
      id,
      setTimeout(() => {
        setConversations((c) => ({
          ...c,
          [id]: [
            ...(c[id] || []),
            { id: `reply-${key}`, from: "buddy", text: response.text, time },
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
  return (
    <Context.Provider
      value={{
        resetDemo: () => {
          pending.current.forEach(clearTimeout);
          pending.current.clear();
          photoUrls.current.forEach(url => URL.revokeObjectURL(url));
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
