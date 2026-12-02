"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Send, ImagePlus, Bookmark } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { useCloudAccount } from "./CloudBuddyProvider";
import { Dialog } from "./Dialog";
import { createPortal } from "react-dom";
import { FriendshipMeter } from "./FriendshipMeter";
import { openingMessages } from "@/data/conversations";
import { Plush } from "@/data/types";
import { messageTimeBreak } from "@/lib/message-time";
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
  const account = useCloudAccount();
  const [memoryDraft, setMemoryDraft] = useState<string | null>(null);
  const [savingMemory, setSavingMemory] = useState(false);
  const messages = conversations[plush.id] || openingMessages(plush);
  const typing = typingIds.includes(plush.id);
  const [input, setInput] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const latestMessageId = messages.at(-1)?.id;
  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [latestMessageId, typing]);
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
        <Link
          className="conversation-identity conversation-profile-link"
          href={`/shelf/${plush.id}?from=home`}
          aria-label={`View ${plush.name}'s profile`}
        >
          <span className="chat-avatar">
            <Image
              unoptimized={plush.image.startsWith("http")}
              src={plush.image}
              alt=""
              width={42}
              height={42}
            />
          </span>
          <h2>{plush.name}</h2>
        </Link>
        <div className="chat-tools">
          <FriendshipMeter plush={plush} className="conversation-friendship" />
          {account && (
            <Link className="quiet-button" href="/account#memories">
              Memories
            </Link>
          )}
        </div>
      </header>
      <div
        ref={log}
        className="conversation-messages"
        role="log"
        aria-label="Conversation"
        aria-live="polite"
      >
        {account?.hasOlder[plush.id] && (
          <button
            className="quiet-button"
            disabled={loadingOlder}
            onClick={async () => {
              setLoadingOlder(true);
              try {
                await account.loadOlder(plush.id);
              } finally {
                setLoadingOlder(false);
              }
            }}
          >
            {loadingOlder ? "Loading…" : "Load earlier messages"}
          </button>
        )}
        {messages.map((m, index) => {
          const timestamp = messageTimeBreak(m, messages[index - 1]);
          return (
            <Fragment key={m.id}>
              {timestamp && (
                <time className="conversation-time-break" dateTime={m.sentAt}>
                  {timestamp}
                </time>
              )}
              <div className={`conversation-message ${m.from}`}>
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
                        el.scrollTo({
                          top: el.scrollHeight,
                          behavior: "smooth",
                        });
                    }}
                  />
                ) : (
                  <p>{m.text}</p>
                )}
                {account && m.text && (
                  <button
                    className="quiet-button remember-message"
                    type="button"
                    aria-label={`Remember: ${m.text.slice(0, 40)}`}
                    onClick={() => setMemoryDraft(m.text.slice(0, 500))}
                  >
                    <Bookmark size={13} /> Remember
                  </button>
                )}
              </div>
            </Fragment>
          );
        })}
        {account?.failed[plush.id] && !typing && (
          <div className="chat-retry" role="alert">
            Your message is saved, but your buddy couldn’t reply.{" "}
            <button
              className="quiet-button"
              type="button"
              onClick={() => account.retry(plush.id, account.failed[plush.id])}
            >
              Retry reply
            </button>
          </div>
        )}
        {typing && (
          <p className="conversation-typing" role="status">
            {plush.name} is thinking…
          </p>
        )}
      </div>
      <form
        className="conversation-input"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!input.trim() || typing) return;
          const draft = input;
          setInput("");
          try {
            const result = await sendMessage(plush.id, draft);
            if (result === false) setInput((current) => current || draft);
          } catch {
            setInput((current) => current || draft);
          }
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
      {memoryDraft !== null &&
        account &&
        createPortal(
          <Dialog
            title="Remember this"
            onClose={() => {
              if (!savingMemory) setMemoryDraft(null);
            }}
          >
            <form
              className="account-card"
              onSubmit={async (e) => {
                e.preventDefault();
                setSavingMemory(true);
                try {
                  await account.remember(plush.id, memoryDraft);
                  setMemoryDraft(null);
                } catch {
                } finally {
                  setSavingMemory(false);
                }
              }}
            >
              <p>
                Edit what you want {plush.name} to keep in mind. You can delete
                it later in Memories.
              </p>
              <label htmlFor="remember-draft">Memory</label>
              <textarea
                id="remember-draft"
                autoFocus
                value={memoryDraft}
                onChange={(e) => setMemoryDraft(e.target.value)}
                maxLength={500}
                required
              />
              <button
                className="cozy-button"
                disabled={savingMemory || !memoryDraft.trim()}
              >
                Save memory
              </button>
            </form>
          </Dialog>,
          document.body,
        )}
    </section>
  );
}
