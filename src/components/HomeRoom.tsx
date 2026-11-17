"use client";
import { useState } from "react";
import Image from "next/image";
import { MessageCircle, Users, ImageIcon, Check } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { HeartLevel } from "./AppShell";
import { ChatPanel } from "./ChatPanel";
import { Dialog } from "./Dialog";
const poses = ["bear", "sleepy", "happy", "curious", "surprised"];
export function HomeRoom() {
  const { buddies, activeId, setActiveId, background, setBackground } =
    useBuddies();
  const plush = buddies.find((b) => b.id === activeId) || buddies[0];
  const [pose, setPose] = useState(0),
    [chat, setChat] = useState(false);
  const [picker, setPicker] = useState<"buddy" | "room" | null>(null);
  const changePose = () =>
    setPose(
      (p) =>
        (p + 1 + Math.floor(Math.random() * (poses.length - 1))) % poses.length,
    );
  return (
    <section
      className={`design-room room-${background} ${chat ? "chat-open" : ""}`}
      aria-label={`${plush.name}’s room`}
    >
      <link rel="preload" as="image" href="/art/room-sage.webp" />
      <div
        className="design-friendship"
        aria-label={`Friendship level ${plush.friendshipLevel}, ${plush.friendshipXP}%`}
      >
        <div className="design-progress">
          <span style={{ width: `${plush.friendshipXP}%` }}>
            {plush.friendshipXP >= 15 ? `${plush.friendshipXP}%` : ""}
          </span>
        </div>
        <HeartLevel level={plush.friendshipLevel} />
        {plush.friendshipXP < 15 && (
          <span className="home-low-xp">{plush.friendshipXP}%</span>
        )}
      </div>
      {!chat && (
        <div className="room-tools">
          <button className="soft-tool" onClick={() => setPicker("buddy")}>
            <Users size={20} />
            Change buddy
          </button>
          <button className="soft-tool" onClick={() => setPicker("room")}>
            <ImageIcon size={20} />
            Change room
          </button>
        </div>
      )}
      <button
        className={`design-room-bear reaction-${pose}`}
        onClick={changePose}
        aria-label={`Play with ${plush.name}`}
      >
        <Image
          src={
            plush.image === "/art/bear.webp"
              ? `/art/${poses[pose]}.webp`
              : plush.image
          }
          alt={`${plush.name}, ${poses[pose]}`}
          fill
          sizes="(max-width:600px) 55vw, 28vw"
          priority
          draggable={false}
        />
      </button>
      {!chat && (
        <button className="design-chat-launch" onClick={() => setChat(true)}>
          <MessageCircle size={22} fill="white" />
          <span>CHAT WITH ME</span>
          <i />
        </button>
      )}
      {chat && (
        <ChatPanel
          key={plush.id}
          plush={plush}
          onClose={() => setChat(false)}
          onReaction={() => setPose(2)}
        />
      )}
      {picker && (
        <Dialog
          title={
            picker === "buddy"
              ? "Who’s keeping you company?"
              : "Make yourself at home"
          }
          onClose={() => setPicker(null)}
          className="cozy-dialog"
        >
          <p className="picker-description">
            {picker === "buddy"
              ? "Choose a little friend for your room."
              : "A different room, the same cozy feeling."}
          </p>
          {picker === "buddy" ? (
            <div className="buddy-picker">
              {buddies.map((b) => (
                <button
                  key={b.id}
                  aria-label={`Choose ${b.name}`}
                  aria-pressed={activeId === b.id}
                  onClick={() => {
                    setActiveId(b.id);
                    setPose(0);
                    setPicker(null);
                  }}
                >
                  <Image src={b.image} alt="" width={100} height={110} />
                  <strong>{b.name}</strong>
                  {activeId === b.id && <Check size={18} />}
                </button>
              ))}
            </div>
          ) : (
            <div className="room-picker">
              {(
                [
                  ["sunny", "Sunlit nook", "/art/room.webp"],
                  ["sage", "Sage lounge", "/art/room-sage.webp"],
                ] as const
              ).map(([id, name, src]) => (
                <button
                  key={id}
                  aria-label={`Choose ${name}`}
                  aria-pressed={background === id}
                  onClick={() => {
                    setBackground(id);
                    setPicker(null);
                  }}
                >
                  <Image src={src} alt="" width={360} height={220} />
                  <strong>{name}</strong>
                  {background === id && <Check size={18} />}
                </button>
              ))}
            </div>
          )}
        </Dialog>
      )}
    </section>
  );
}
