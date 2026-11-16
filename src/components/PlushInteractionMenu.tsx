"use client";
import {
  MessageCircle,
  Gift,
  Cookie,
  Smile,
  Shirt,
  BookHeart,
  Flower2,
  Mail,
  Star,
  Apple,
  Coffee,
  Heart,
} from "lucide-react";
import { Dialog } from "./Dialog";
import { gifts, snacks } from "@/data/gifts";
import { Plush } from "@/data/types";
import { AnimatedPlush } from "./AnimatedPlush";
import { SkinSelector } from "./SkinSelector";
import { MemoryTimeline } from "./MemoryTimeline";
export type Interaction =
  "chat" | "gift" | "snack" | "mood" | "dress" | "memories";
export function PlushInteractionMenu({
  onSelect,
}: {
  onSelect: (action: Interaction) => void;
}) {
  const actions = [
    { id: "chat", name: "Let’s chat", icon: MessageCircle },
    { id: "gift", name: "Give a gift", icon: Gift },
    { id: "snack", name: "Snack time", icon: Cookie },
    { id: "mood", name: "Check mood", icon: Smile },
    { id: "dress", name: "Dress up", icon: Shirt },
    { id: "memories", name: "Our memories", icon: BookHeart },
  ] as const;
  return (
    <div className="interaction-menu">
      {actions.map(({ id, name, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onSelect(id)}
          className={`action-${id}`}
        >
          <span>
            <Icon size={23} strokeWidth={1.6} />
          </span>
          {name}
        </button>
      ))}
    </div>
  );
}
export function InteractionDialog({
  action,
  plush,
  onClose,
  onGive,
}: {
  action: Exclude<Interaction, "chat">;
  plush: Plush;
  onClose: () => void;
  onGive: (name: string) => void;
}) {
  const title = {
    gift: "A little something, just because",
    snack: "Something sweet to share",
    mood: `How’s your little heart, ${plush.name}?`,
    dress: `${plush.name}’s little wardrobe`,
    memories: "The moments we keep",
  }[action];
  const icons =
    action === "gift" ? [Flower2, Mail, Star] : [Cookie, Apple, Coffee];
  return (
    <Dialog
      title={title}
      onClose={onClose}
      className={action === "dress" ? "wide-dialog" : ""}
    >
      {action === "gift" || action === "snack" ? (
        <>
          <p className="section-description">
            Big love comes in the smallest things. Pick a little treat for{" "}
            {plush.name}.
          </p>
          <div className="gift-grid">
            {(action === "gift" ? gifts : snacks).map((item, i) => {
              const Icon = icons[i];
              return (
                <button key={item.id} onClick={() => onGive(item.name)}>
                  <span>
                    <Icon size={36} strokeWidth={1.3} />
                  </span>
                  <strong>{item.name}</strong>
                  <small>{item.text}</small>
                </button>
              );
            })}
          </div>
        </>
      ) : action === "mood" ? (
        <div className="mood-dialog">
          <AnimatedPlush plush={plush} emotion="shy" />
          <span className="pill">
            <Heart size={14} />
            {plush.mood}
          </span>
          <h3>“I’m a little happier now you’re here.”</h3>
          <p>
            Feeling safe, a little sleepy, and very grateful for your company.
          </p>
        </div>
      ) : action === "dress" ? (
        <SkinSelector plush={plush} />
      ) : (
        <MemoryTimeline />
      )}
    </Dialog>
  );
}
