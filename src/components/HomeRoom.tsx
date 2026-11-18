"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ImageIcon,
  Check,
  Shirt,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { ChatPanel } from "./ChatPanel";
import { Dialog } from "./Dialog";
import { BuddyArtwork } from "./BuddyArtwork";
import { buddySayings } from "@/data/conversations";
const poses = ["bear", "sleepy", "happy", "curious", "surprised"];
export function HomeRoom() {
  const {
    buddies,
    activeId,
    setActiveId,
    background,
    setBackground,
    conversations,
  } = useBuddies();
  const plush = buddies.find((b) => b.id === activeId) || buddies[0];
  const [pose, setPose] = useState(0),
    [chat, setChat] = useState(false),
    [listVisible, setListVisible] = useState(true),
    [actionsOpen, setActionsOpen] = useState(false);
  const [saying, setSaying] = useState<number | null>(null);
  const [picker, setPicker] = useState<"buddy" | "room" | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(
        () => {
          setPose(
            (p) =>
              (p + 1 + Math.floor(Math.random() * (poses.length - 1))) %
              poses.length,
          );
          schedule();
        },
        5000 + Math.random() * 4000,
      );
    };
    schedule();
    return () => clearTimeout(timer);
  }, [activeId]);
  useEffect(() => {
    if (saying === null) return;
    const timer = setTimeout(() => setSaying(null), 14000);
    return () => clearTimeout(timer);
  }, [saying]);
  const recentIds = [
    activeId,
    "pooh",
    "penguin",
    "peach",
    "clover",
    "miso",
    ...Object.keys(conversations),
  ];
  const recent = [...new Set(recentIds)]
    .map((id) => buddies.find((b) => b.id === id))
    .filter((b) => b !== undefined);
  const openChat = () => {
    setSaying(null);
    setListVisible(true);
    setChat(true);
    setActionsOpen(false);
  };
  return (
    <section
      className={`design-room room-${background} room-v2 ${chat ? "chat-open" : ""} ${listVisible ? "list-visible" : ""}`}
      aria-label={`${plush.name}’s room`}
    >
      <link rel="preload" as="image" href="/art/room-sage.webp" />
      <button
        className={`design-room-bear reaction-${pose}`}
        aria-label={`Talk to ${plush.name}`}
        onClick={() =>
          setSaying((n) =>
            n === null
              ? Math.floor(Math.random() * buddySayings.length)
              : (n + 1) % buddySayings.length,
          )
        }
      >
        <BuddyArtwork
          plush={plush}
          src={
            plush.image === "/art/bear.webp"
              ? `/art/${poses[pose]}.webp`
              : plush.image
          }
          priority
        />
      </button>
      {saying !== null && !chat && (
        <div className="buddy-speech" role="status">
          <p>{buddySayings[saying]}</p>
          <button onClick={openChat}>
            Chat with me <ChevronRight size={14} />
          </button>
        </div>
      )}
      {(!chat || actionsOpen) && (
        <div className="room-action-tray" aria-label="Room actions">
          <button aria-label="Change buddy" onClick={() => setPicker("buddy")}>
            <span>
              <Image src="/art/teddy-bear.svg" alt="" width={25} height={25} />
            </span>
            <strong>
              SWITCH
              <br />
              BUDDY
            </strong>
          </button>
          <Link href={`/shelf/${plush.id}?tab=clothes`} aria-label="Dress up">
            <span>
              <Shirt size={26} fill="currentColor" />
            </span>
            <strong>DRESS UP</strong>
          </Link>
          <button aria-label="Change room" onClick={() => setPicker("room")}>
            <span>
              <ImageIcon size={26} />
            </span>
            <strong>
              CHANGE
              <br />
              ROOM
            </strong>
          </button>
        </div>
      )}
      {chat && (
        <button
          className="actions-toggle"
          aria-label={actionsOpen ? "Hide actions" : "Show actions"}
          onClick={() => setActionsOpen(!actionsOpen)}
        >
          <LayoutGrid size={28} fill="currentColor" />
          <strong>ACTIONS</strong>
        </button>
      )}
      {listVisible ? (
        <div className={`chats-workspace ${chat ? "expanded" : ""}`}>
          <aside className="room-chat-list" aria-label="Chats">
            <header>
              <h2>Chats</h2>
              <button
                aria-label={chat ? "Close conversation" : "Collapse chats"}
                onClick={() => (chat ? setChat(false) : setListVisible(false))}
              >
                {chat ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
              </button>
            </header>
            <div className="chat-list-items">
              {recent.map((b) => (
                <button
                  key={b.id}
                  className={b.id === activeId ? "selected" : ""}
                  aria-label={`Select ${b.name} chat`}
                  aria-pressed={b.id === activeId}
                  onClick={() => {
                    setActiveId(b.id);
                    setSaying(null);
                    setPose(0);
                  }}
                >
                  <span className="chat-avatar">
                    <Image src={b.image} alt="" width={42} height={42} />
                  </span>
                  <span>
                    <strong>{b.name}</strong>
                    <small>
                      {conversations[b.id]?.length ? "Just now" : "Say hello"}
                    </small>
                  </span>
                </button>
              ))}
            </div>
          </aside>
          {chat && (
            <ChatPanel
              key={plush.id}
              plush={plush}
              onClose={() => setChat(false)}
            />
          )}
        </div>
      ) : (
        <button
          className="show-chats"
          aria-label="Show chats"
          onClick={() => setListVisible(true)}
        >
          <ChevronLeft size={18} />
          Chats
        </button>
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
