"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Send, ImagePlus } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { FriendshipMeter } from "./FriendshipMeter";
import { openingMessages } from "@/data/conversations";
import { Plush } from "@/data/types";
export function ChatPanel({
  plush,
  onClose,
  width,
}: {
  plush: Plush;
  onClose: () => void;
  width?: number;
}) {
  const { conversations, sendMessage, sendPhoto, typingIds } = useBuddies();
  const messages = conversations[plush.id] || openingMessages(plush);
  const typing = typingIds.includes(plush.id);
  const [input, setInput] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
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
      className="room-conversation conversation-switch-transition"
      style={{ width }}
      aria-label={`Conversation with ${plush.name}`}
    >
      <header className="conversation-heading">
        <div className="conversation-identity">
          <Link
            className="chat-avatar conversation-profile-link"
            href={`/shelf/${plush.id}?from=home`}
            aria-label={`View ${plush.name}'s profile`}
          >
            <Image src={plush.image} alt="" width={42} height={42} />
          </Link>
          <h2>{plush.name}</h2>
        </div>
        <FriendshipMeter plush={plush} className="conversation-friendship" />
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
            {m.image ? (
              <Image
                className="conversation-photo"
                src={m.image}
                alt={`Photo shared with ${plush.name}: ${m.imageName || "photo"}`}
                width={360}
                height={260}
                unoptimized
                onLoad={() => {
                  const el = log.current;
                  if (el)
                    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
                }}
              />
            ) : (
              <p>{m.text}</p>
            )}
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
        <button
          className="photo-attach"
          type="button"
          aria-label="Send a photo"
          onClick={() => photoInput.current?.click()}
        >
          <ImagePlus size={21} />
        </button>
        <input
          ref={photoInput}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          aria-label="Choose a photo"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) sendPhoto(plush.id, file);
            e.target.value = "";
          }}
        />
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
