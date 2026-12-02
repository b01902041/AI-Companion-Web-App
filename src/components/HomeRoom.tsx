"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { Check, LayoutGrid, ChevronLeft, ChevronRight } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { ChatPanel } from "./ChatPanel";
import { ChatRecency } from "./ChatRecency";
import { Dialog } from "./Dialog";
import { CharacterGeneration } from "./CharacterGeneration";
import { BuddyArtwork } from "./BuddyArtwork";
import { buddySayings } from "@/data/conversations";
const poses = ["bear", "sleepy", "happy", "curious", "surprised"];
function subscribeViewport(update: () => void) {
  window.addEventListener("resize", update);
  return () => window.removeEventListener("resize", update);
}
const getViewport = () => window.innerWidth;
const getServerViewport = () => 1280;
export function HomeRoom() {
  const reducedMotion = useReducedMotion();
  const viewportWidth = useSyncExternalStore(
    subscribeViewport,
    getViewport,
    getServerViewport,
  );
  const {
    buddies,
    activeId,
    setActiveId,
    background,
    setBackground,
    conversations,
  } = useBuddies();
  const plush = buddies.find((b) => b.id === activeId) || buddies[0];
  const [revealId, setRevealId] = useState<string | null>(null);
  const [pose, setPose] = useState(0),
    [chat, setChat] = useState(false),
    [actionsOpen, setActionsOpen] = useState(false);
  const [saying, setSaying] = useState<number | null>(null);
  const [picker, setPicker] = useState<"buddy" | "room" | null>(null);
  const mobile = viewportWidth <= 650;
  const collapsedWidth = mobile ? 112 : viewportWidth <= 1000 ? 175 : 210;
  const expandedWidth = mobile
    ? viewportWidth - 93
    : viewportWidth * (viewportWidth <= 1000 ? 0.62 : 0.59);
  const expandedSidebarWidth = mobile ? 57 : collapsedWidth - 4;
  const sidebarWidth = chat ? expandedSidebarWidth : collapsedWidth - 4;
  const conversationWidth = Math.max(
    0,
    expandedWidth - expandedSidebarWidth - 4,
  );
  const panelTransition = {
    duration: reducedMotion ? 0 : 0.28,
    ease: [0.22, 0.61, 0.36, 1] as const,
  };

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
    "pooh",
    "penguin",
    "peach",
    "clover",
    "miso",
    ...Object.keys(conversations),
    activeId,
  ];
  const recent = [...new Set(recentIds)]
    .map((id) => buddies.find((b) => b.id === id))
    .filter((b) => b !== undefined)
    .sort((a, b) => {
      const latestSent = (id: string) => {
        const sent = conversations[id]?.filter(m => m.from === "user" && m.sentAt).at(-1);
        return sent?.sentAt ? Date.parse(sent.sentAt) || 0 : 0;
      };
      return latestSent(b.id) - latestSent(a.id);
    });
  const openChat = () => {
    setSaying(null);
    setChat(true);
    setActionsOpen(false);
  };
  if (!plush) return <section className="account-page"><div className="account-card"><h1>Your little world starts here.</h1><p>Upload your plush’s photo, give them a name, and choose their personality.</p><Link className="cozy-button" href="/create">Create your first buddy</Link></div></section>;
  return (
    <section
      className={`design-room room-${background} room-v2 ${chat ? "chat-open" : ""}`}
      aria-label={`${plush.name}’s room`}
    >
      <CharacterGeneration key={`generation-${plush.id}`} plush={plush} />
      <link rel="preload" as="image" href="/art/room-sage.webp" />
      <button
        key={`room-bear-${plush.id}`}
        className={`design-room-bear ${revealId === plush.id && !reducedMotion ? "buddy-flash-in" : "buddy-switch-transition"} reaction-${pose}`}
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
              <Image
                src="/art/switch-buddy.svg"
                alt=""
                width={26}
                height={26}
              />
            </span>
            <strong>
              SWITCH
              <br />
              BUDDY
            </strong>
          </button>
          <Link
            href={`/shelf/${plush.id}?tab=clothes&from=home`}
            aria-label="Dress up"
          >
            <span>
              <Image src="/art/dress-up.svg" alt="" width={26} height={26} />
            </span>
            <strong>DRESS UP</strong>
          </Link>
          <button aria-label="Change room" onClick={() => setPicker("room")}>
            <span>
              <Image
                className="action-photo-icon"
                src="/art/change-room.svg"
                alt=""
                width={36}
                height={36}
              />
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
      <motion.div
        className={`chats-workspace ${chat ? "expanded" : ""}`}
        initial={false}
        animate={{ width: chat ? expandedWidth : collapsedWidth }}
        transition={panelTransition}
      >
        <motion.aside
          className="room-chat-list"
          aria-label="Chats"
          style={{ flex: "0 0 auto" }}
          initial={false}
          animate={{ width: sidebarWidth }}
          transition={panelTransition}
        >
          <header>
            <h2>Chats</h2>
            <button
              aria-label={chat ? "Close conversation" : "Expand conversation"}
              aria-expanded={chat}
              onClick={() => (chat ? setChat(false) : openChat())}
            >
              {chat ? (
                <ChevronRight size={22} strokeWidth={3.5} />
              ) : (
                <ChevronLeft size={22} strokeWidth={3.5} />
              )}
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
                  if (b.id !== activeId) setRevealId(b.id);
                  setActiveId(b.id);
                  setSaying(null);
                  setPose(0);
                  openChat();
                }}
              >
                <span className="chat-avatar">
                  <Image unoptimized={b.image.startsWith("http")} src={b.image} alt="" width={42} height={42} />
                </span>
                <span>
                  <strong>{b.name}</strong>
                  <small>
                    <ChatRecency messages={conversations[b.id]} />
                  </small>
                </span>
              </button>
            ))}
          </div>
        </motion.aside>
        <AnimatePresence initial={false}>
          {chat && (
            <motion.div
              key="conversation-pane"
              className="conversation-reveal"
              initial={{ width: 0 }}
              animate={{ width: conversationWidth }}
              exit={{ width: 0 }}
              transition={panelTransition}
            >
              <ChatPanel
                key={plush.id}
                plush={plush}
                width={conversationWidth}
                onClose={() => setChat(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      {picker && (
        <Dialog
          title={
            picker === "buddy"
              ? "Who’s keeping you company?"
              : "Choose your room"
          }
          onClose={() => setPicker(null)}
          className="cozy-dialog"
        >
          <p className="picker-description">
            {picker === "buddy"
              ? "Choose a little friend for your room."
              : "Select a room for you and your buddy."}
          </p>
          {picker === "buddy" ? (
            <div className="buddy-picker">
              {buddies.map((b) => (
                <button
                  key={b.id}
                  aria-label={`Choose ${b.name}`}
                  aria-pressed={activeId === b.id}
                  onClick={() => {
                    if (b.id !== activeId) setRevealId(b.id);
                  setActiveId(b.id);
                    setPose(0);
                    setPicker(null);
                  }}
                >
                  <Image unoptimized={b.image.startsWith("http")} src={b.image} alt="" width={100} height={110} />
                  <strong>{b.name}</strong>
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
