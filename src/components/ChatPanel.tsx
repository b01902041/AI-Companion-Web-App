"use client";
import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Dialog } from "./Dialog";

import { useBuddies } from "./BuddyProvider";
import { replyFor } from "@/data/conversations";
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
    conversations[plush.id] || [
      {
        id: "hello",
        from: "buddy",
        text: `Hello, my name is ${plush.name}`,
        time: "",
      },
      {
        id: "today",
        from: "buddy",
        text: "How are you doing today?",
        time: "",
      },
    ],
  );
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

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

      onReaction();
    }, 1000);
  };
  return (
    <Dialog
      title={plush.name.toUpperCase()}
      onClose={onClose}
      className="chat-panel design-chat"
    >
      <div className="chat-messages" role="log" aria-label="Conversation">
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
            placeholder="SAY SOMETHING"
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
      </div>
    </Dialog>
  );
}
