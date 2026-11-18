"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronRight, Send } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { HeartLevel } from "./AppShell";
import { openingMessages } from "@/data/conversations";
import { Plush } from "@/data/types";
export function ChatPanel({
  plush,
  onClose,
}: {
  plush: Plush;
  onClose: () => void;
}) {
  const { conversations, sendMessage, typingIds } = useBuddies();
  const messages = conversations[plush.id] || openingMessages(plush);
  const typing = typingIds.includes(plush.id);
  const [input, setInput] = useState("");
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, typing]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose]);
  return (
    <section
      className="room-conversation"
      aria-label={`Conversation with ${plush.name}`}
    >
      <header className="conversation-heading">
        <div className="conversation-identity">
          <Image src={plush.image} alt="" width={36} height={40} />
          <h2>{plush.name}</h2>
        </div>
        <div
          className="conversation-friendship"
          aria-label={`Friendship level ${plush.friendshipLevel}, ${plush.friendshipXP}%`}
        >
          <div className="design-progress">
            <span style={{ width: `${plush.friendshipXP}%` }}>
              {plush.friendshipXP >= 18 ? `${plush.friendshipXP}%` : ""}
            </span>
          </div>
          <HeartLevel level={plush.friendshipLevel} />
        </div>
        <button
          className="conversation-close"
          aria-label="Close conversation"
          onClick={onClose}
        >
          <ChevronRight size={23} />
        </button>
      </header>
      <div
        ref={log}
        className="conversation-messages"
        role="log"
        aria-label="Conversation"
        aria-live="polite"
      >
        {messages.map((m) => (
          <div key={m.id} className={`conversation-message ${m.from}`}>
            <p>{m.text}</p>
          </div>
        ))}
        {typing && (
          <p className="conversation-typing" role="status">
            {plush.name} is thinking…
          </p>
        )}
      </div>
      <form
        className="conversation-input"
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim() || typing) return;
          sendMessage(plush.id, input);
          setInput("");
        }}
      >
        <input
          aria-label="Your message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={1000}
          placeholder="Say something"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!input.trim() || typing}
        >
          <Send size={19} />
        </button>
      </form>
    </section>
  );
}
