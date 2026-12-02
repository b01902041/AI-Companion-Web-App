import type { Message } from "@/data/types";

// Break a conversation into sessions, rather than label every bubble.
export function messageTimeBreak(
  message: Message,
  previous?: Message,
): string | null {
  const current = new Date(message.sentAt || "");
  if (!Number.isFinite(current.getTime())) return null;
  const before = new Date(previous?.sentAt || "");
  const hasPrevious = Number.isFinite(before.getTime());
  const sameDay =
    hasPrevious && current.toDateString() === before.toDateString();
  if (sameDay && current.getTime() - before.getTime() <= 15 * 60_000)
    return null;
  const time = current.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  if (sameDay) return time;
  const date = current.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return `${date} · ${time}`;
}
