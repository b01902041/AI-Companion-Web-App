"use client";
import { useState } from "react";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { HeartLevel } from "./AppShell";
import { ChatPanel } from "./ChatPanel";
const poses = ["bear", "sleepy", "happy", "curious", "surprised"];
export function HomeRoom() {
  const { buddies, activeId } = useBuddies();
  const plush = buddies.find((b) => b.id === activeId) || buddies[0];
  const [pose, setPose] = useState(0);
  const [chat, setChat] = useState(false);
  const changePose = () =>
    setPose(
      (p) =>
        (p + 1 + Math.floor(Math.random() * (poses.length - 1))) % poses.length,
    );
  return (
    <section
      className={`design-room ${chat ? "chat-open" : ""}`}
      aria-label="Chocolate’s room"
    >
      <div
        className="design-friendship"
        aria-label={`Friendship level ${plush.friendshipLevel}, ${plush.friendshipXP}%`}
      >
        <div className="design-progress">
          <span style={{ width: `${plush.friendshipXP}%` }}>
            {plush.friendshipXP}%
          </span>
        </div>
        <HeartLevel level={plush.friendshipLevel} />
      </div>
      <button
        className="design-room-bear"
        onClick={changePose}
        aria-label={`Play with ${plush.name}`}
      >
        <Image
          src={plush.id === "pooh" ? `/art/${poses[pose]}.webp` : plush.image}
          alt={`${plush.name}, ${poses[pose]}`}
          fill
          sizes="(max-width: 600px) 60vw, 30vw"
          priority
          draggable={false}
        />
      </button>
      {!chat && (
        <button className="design-chat-launch" onClick={() => setChat(true)}>
          <MessageCircle fill="white" size={25} />
          <span>CHAT WITH ME</span>
          <i />
        </button>
      )}
      {chat && (
        <ChatPanel
          plush={plush}
          onClose={() => setChat(false)}
          onReaction={() => setPose(2)}
        />
      )}
    </section>
  );
}
