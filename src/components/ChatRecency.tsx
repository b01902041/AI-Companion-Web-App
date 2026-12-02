"use client";
import { useEffect, useState } from "react";
import type { Message } from "@/data/types";

export function ChatRecency({ messages }: { messages?: Message[] }) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const first = setTimeout(update, 0);
    const timer = setInterval(update, 30_000);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  // Opening greetings are sample content, not a dated conversation.
  const latest = messages
    ?.filter((m) => m.id !== "hello" && m.id !== "today")
    .at(-1);
  if (!latest) return <>Say hello</>;
  const timestamp = latest.sentAt ? Date.parse(latest.sentAt) : NaN;
  // Older cached chats did not record dates; never invent a new timestamp.
  if (!Number.isFinite(timestamp))
    return (
      <>{latest.time && latest.time !== "Just now" ? latest.time : "Earlier"}</>
    );
  if (!now) return <>…</>;
  const minutes = Math.floor(Math.max(0, now - timestamp) / 60_000);
  const label =
    minutes < 1
      ? "Just now"
      : minutes < 60
        ? `${minutes}m ago`
        : minutes < 1440
          ? `${Math.floor(minutes / 60)}h ago`
          : `${Math.floor(minutes / 1440)}d ago`;
  return (
    <time dateTime={latest.sentAt} title={new Date(timestamp).toLocaleString()}>
      {label}
    </time>
  );
}
