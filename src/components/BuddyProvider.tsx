"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import { plushies } from "@/data/plushies";
import { Plush, Message, GuestEntry } from "@/data/types";
interface BuddyState {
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
  saveConversation: (id: string, messages: Message[]) => void;
  notes: Record<string, GuestEntry[]>;
  addNote: (id: string, entry: GuestEntry) => void;
  notify: (text: string) => void;
}
const Context = createContext<BuddyState | null>(null);
export function BuddyProvider({ children }: { children: ReactNode }) {
  const [buddies, setBuddies] = useState(plushies);
  const [activeId, setActiveId] = useState("pooh");
  const [background, setBackground] = useState<"sunny" | "sage">("sunny");
  const [favoriteIds, setFavorites] = useState(["pooh"]);
  const [conversations, setConversations] = useState<Record<string, Message[]>>(
    {},
  );
  const [notes, setNotes] = useState<Record<string, GuestEntry[]>>({});
  const [toast, setToast] = useState("");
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
export function useBuddies() {
  const value = useContext(Context);
  if (!value) throw new Error("BuddyProvider missing");
  return value;
}
