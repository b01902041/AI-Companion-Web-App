"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Heart,
  Leaf,
  Sparkles,
  ChevronRight,
  Sun,
} from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { RoomScene } from "./RoomScene";
import { FriendshipProgress, StreakIndicator } from "./FriendshipProgress";
import {
  PlushInteractionMenu,
  InteractionDialog,
  Interaction,
} from "./PlushInteractionMenu";
import { ChatPanel } from "./ChatPanel";
import { Emotion } from "@/data/types";
export function HomeRoom() {
  const { buddies, activeId, updateBuddy, notify } = useBuddies();
  const plush = buddies.find((b) => b.id === activeId) || buddies[0];
  const [action, setAction] = useState<Interaction | null>(null);
  const [emotion, setEmotion] = useState<Emotion>("idle");
  const react = (feeling: Emotion = "happy") => {
    setEmotion(feeling);
    setTimeout(() => setEmotion("idle"), 1800);
  };
  const select = (item: Interaction) => {
    react(item === "mood" ? "shy" : "tap");
    setAction(item);
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <Sun size={13} /> A SOFTER KIND OF EVERYDAY
          </p>
          <h1>
            Welcome home, Jamie<span className="heading-dot">.</span>
          </h1>
          <p>Your favorite little someone has been waiting for you.</p>
        </div>
        <span className="date-note">
          A little pause.
          <br />
          <span>A little company.</span>
          <Leaf size={28} strokeWidth={1} />
        </span>
      </div>
      <div className="home-layout">
        <div className="room-column">
          <RoomScene
            plush={plush}
            emotion={emotion}
            onChat={() => select("chat")}
          />
          <PlushInteractionMenu onSelect={select} />
        </div>
        <aside className="companion-panel">
          <div className="companion-intro">
            <span className="eyebrow">YOUR POCKET-SIZED PERSON</span>
            <div className="companion-title">
              <h2>{plush.name}</h2>
              <span className="heart-stamp">
                <Heart size={23} strokeWidth={1.3} />
              </span>
            </div>
            <span className="mood">
              <i className="status-dot" />
              {plush.mood}
            </span>
            <p>
              A soft place to land.
              <br />A little friend who gets you.
            </p>
            <Link href={`/shelf/${plush.id}`} className="text-link">
              Get to know {plush.name}
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <FriendshipProgress plush={plush} />
          <StreakIndicator days={plush.streak} />
          <div className="daily-note">
            <span>
              <Sparkles size={15} /> A LITTLE REMINDER
            </span>
            <p>
              You don’t have to do anything extraordinary to be someone’s
              favorite person.
            </p>
            <div>— {plush.name}, probably</div>
          </div>
          <span className="companion-panel-bottom">
            Growing together, one hello at a time.
          </span>
        </aside>
      </div>
      <div className="home-stories">
        <button
          className="story-card memory-story"
          onClick={() => setAction("memories")}
        >
          <span className="story-icon">
            <Heart size={24} strokeWidth={1.4} />
          </span>
          <div>
            <span className="eyebrow">A MOMENT TO KEEP</span>
            <h3>Five days, a little closer.</h3>
            <p>Small conversations. A friendship that feels like home.</p>
          </div>
          <ChevronRight size={19} />
        </button>
        <button
          className="story-card wardrobe-story"
          onClick={() => setAction("dress")}
        >
          <span className="story-icon">
            <Sparkles size={24} strokeWidth={1.4} />
          </span>
          <div>
            <span className="eyebrow">GROWING INTO SOMETHING NEW</span>
            <h3>A little personality, a little style.</h3>
            <p>Your conversations inspire new sides of {plush.name}.</p>
          </div>
          <ChevronRight size={19} />
        </button>
      </div>
      {action === "chat" && (
        <ChatPanel
          plush={plush}
          onClose={() => setAction(null)}
          onReaction={() => react()}
        />
      )}{" "}
      {action && action !== "chat" && (
        <InteractionDialog
          action={action}
          plush={plush}
          onClose={() => setAction(null)}
          onGive={(name) => {
            const xp = plush.friendshipXP + 3;
            updateBuddy(plush.id, {
              mood: "Loved & a little spoiled",
              friendshipXP: xp % 100,
              friendshipLevel: plush.friendshipLevel + Math.floor(xp / 100),
            });
            setAction(null);
            react("excited");
            notify(
              `${plush.name} loved the ${name.toLowerCase()}! +3 friendship`,
            );
          }}
        />
      )}
    </>
  );
}
