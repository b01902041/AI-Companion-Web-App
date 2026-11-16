"use client";
import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Heart } from "lucide-react";
import { Dialog } from "./Dialog";
import { AnimatedPlush } from "./AnimatedPlush";
import { useBuddies } from "./BuddyProvider";
import { initialMessages, quickReplies, replyFor } from "@/data/conversations";
import { Plush, Message } from "@/data/types";
export function ChatPanel({
  plush,
  onClose,
  onReaction,
}: {
  plush: Plush;
  onClose: () => void;
  onReaction: () => void;
}) {
  const { conversations, saveConversation, updateBuddy } = useBuddies();
  const [messages, setMessages] = useState<Message[]>(
    conversations[plush.id] || initialMessages,
  );
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [affinity, setAffinity] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, typing]);
  const send = (text: string) => {
    if (!text.trim() || typing) return;
    const time = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const next: Message[] = [
      ...messages,
      { id: `user-${messages.length}`, from: "user", text: text.trim(), time },
    ];
    setMessages(next);
    saveConversation(plush.id, next);
    setInput("");
    setTyping(true);
    const response = replyFor(text);
    timer.current = setTimeout(() => {
      const withReply: Message[] = [
        ...next,
        {
          id: `reply-${next.length}`,
          from: "buddy",
          text: response.text,
          time,
        },
      ];
      setMessages(withReply);
      saveConversation(plush.id, withReply);
      const xp = plush.friendshipXP + 4;
      updateBuddy(plush.id, {
        friendshipXP: xp % 100,
        friendshipLevel: plush.friendshipLevel + Math.floor(xp / 100),
        topicAffinity: plush.topicAffinity.some(
          (t) => t.name === response.topic,
        )
          ? plush.topicAffinity.map((t) =>
              t.name === response.topic
                ? { ...t, value: Math.min(100, t.value + 2) }
                : t,
            )
          : [
              ...plush.topicAffinity,
              { name: response.topic, value: 2, color: "#b8b38e" },
            ],
      });
      setTyping(false);
      setAffinity(`${response.topic} +2 · Friendship +4`);
      onReaction();
    }, 1000);
  };
  return (
    <Dialog
      title={`A little time with ${plush.name}`}
      onClose={onClose}
      className="chat-panel"
    >
      <div className="chat-buddy">
        <AnimatedPlush plush={plush} />
        <div>
          <h3>{plush.name}</h3>
          <span>
            <i className="status-dot" />
            {plush.mood}
          </span>
        </div>
        <span className="level-pill">
          <Heart size={12} />
          Lv. {plush.friendshipLevel}
        </span>
      </div>
      <div className="chat-messages" role="log" aria-label="Conversation">
        <div className="chat-date">TODAY · JUST THE TWO OF YOU</div>
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.from}`}>
            <p>{message.text}</p>
            <span>
              {message.from === "buddy" ? plush.name : "You"} · {message.time}
            </span>
          </div>
        ))}
        {typing && (
          <div className="typing" role="status">
            {plush.name} is thinking <span>● ● ●</span>
          </div>
        )}
        <div ref={bottom} />
      </div>
      <div className="chat-controls">
        <div className="affinity-gain" role="status">
          <Sparkles size={13} />
          {affinity || "Every little conversation brings you closer"}
        </div>
        <div className="quick-replies">
          {quickReplies.map((reply) => (
            <button key={reply} disabled={typing} onClick={() => send(reply)}>
              {reply}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            aria-label="Your message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell me about your day…"
            maxLength={1000}
          />
          <button
            className="send-button"
            type="submit"
            disabled={!input.trim() || typing}
            aria-label="Send message"
          >
            <Send size={18} />
          </button>
        </form>
        <span className="chat-disclaimer">
          A make-believe conversation. A real little moment of comfort.
        </span>
      </div>
    </Dialog>
  );
}
