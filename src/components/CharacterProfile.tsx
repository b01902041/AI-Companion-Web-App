"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  House,
  Check,
  Shirt,
  MessageCircle,
} from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { AnimatedPlush } from "./AnimatedPlush";
import {
  FriendshipProgress,
  StreakIndicator,
  TopicAffinity,
} from "./FriendshipProgress";
import { SkinSelector } from "./SkinSelector";
import { MemoryTimeline } from "./MemoryTimeline";
import { ChatPanel } from "./ChatPanel";
import { milestones } from "@/data/memories";
export function CharacterProfile({ id }: { id: string }) {
  const { buddies, setActiveId, activeId, notify } = useBuddies();
  const plush = buddies.find((b) => b.id === id);
  const [chat, setChat] = useState(false);
  if (!plush)
    return (
      <div className="empty-state">
        <h1>This buddy is still out exploring.</h1>
        <Link href="/shelf" className="primary-button">
          Back to the shelf
        </Link>
      </div>
    );
  return (
    <>
      <Link href="/shelf" className="back-link">
        <ArrowLeft size={15} />
        Back to the buddy shelf
      </Link>
      <div className="character-overview">
        <div className={`character-portrait theme-${plush.currentSkin}`}>
          <span className="eyebrow">ONE OF A KIND, JUST LIKE YOU</span>
          <AnimatedPlush plush={plush} />
          <span className="portrait-caption">
            Original placeholder illustration
          </span>
        </div>
        <div className="character-bio">
          <span className="eyebrow">MEET YOUR LITTLE COMPANION</span>
          <h1>
            {plush.name}
            <Heart size={24} strokeWidth={1.2} />
          </h1>
          <span className="pill">
            <i className="status-dot" />
            {plush.mood}
          </span>
          <p className="personality">{plush.personality}</p>
          <p>{plush.description}</p>
          <StreakIndicator days={plush.streak} />
          <div className="outfit-label">
            <Shirt size={15} />
            Wearing {plush.skins.find((s) => s.id === plush.currentSkin)?.name}
          </div>
          <div className="button-row">
            <button className="primary-button" onClick={() => setChat(true)}>
              <MessageCircle size={17} />
              Say a little hello
            </button>
            <button
              className="secondary-button"
              onClick={() => {
                setActiveId(id);
                notify(`${plush.name} is waiting in your room.`);
              }}
            >
              <House size={16} />
              {activeId === id ? "Your room buddy" : "Make room buddy"}
            </button>
          </div>
        </div>
      </div>
      <div className="profile-sections">
        <section className="paper-section">
          <div className="section-title">
            <h2>A little closer, every day</h2>
            <Heart size={18} />
          </div>
          <FriendshipProgress plush={plush} />
          <div className="milestones">
            {milestones.map((m) => (
              <div
                key={m.level}
                className={m.level <= plush.friendshipLevel ? "reached" : ""}
              >
                <span>
                  {m.level <= plush.friendshipLevel ? (
                    <Check size={14} />
                  ) : (
                    m.level
                  )}
                </span>
                <strong>{m.name}</strong>
                <small>Level {m.level}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="paper-section">
          <h2>The things we talk about</h2>
          <p className="section-description">
            Friendship is our bond. These topics shape my personality.
          </p>
          <TopicAffinity topics={plush.topicAffinity} />
        </section>
      </div>
      <section className="paper-section wardrobe-section">
        <div className="section-title">
          <h2>A wardrobe with a story</h2>
          <Shirt size={20} />
        </div>
        <SkinSelector plush={plush} />
      </section>
      <section className="paper-section">
        <div className="section-title">
          <h2>Our little memory box</h2>
          <span className="eyebrow">SAMPLE MOMENTS</span>
        </div>
        <MemoryTimeline />
      </section>
      {chat && (
        <ChatPanel
          plush={plush}
          onClose={() => setChat(false)}
          onReaction={() => {}}
        />
      )}
    </>
  );
}
