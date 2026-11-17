"use client";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { HeartLevel } from "./AppShell";
export function CharacterProfile({ id }: { id: string }) {
  const { buddies, setActiveId, activeId } = useBuddies();
  const plush = buddies.find((b) => b.id === id);
  if (!plush)
    return (
      <div className="empty-state">
        <h1>This buddy is still out exploring.</h1>
        <Link href="/shelf">Back to the buddy shelf</Link>
      </div>
    );
  return (
    <section className="design-profile">
      <Link
        className="design-back"
        href="/shelf"
        aria-label="Back to the buddy shelf"
      >
        <ChevronLeft size={52} strokeWidth={3} />
      </Link>
      <div className="design-book">
        <div className="design-book-left">
          <div className="design-polaroid">
            <i className="design-tape" />
            <div className="design-photo">
              <Image
                src={plush.image}
                alt={plush.name}
                fill
                sizes="(max-width:650px) 60vw, 25vw"
                priority
              />
            </div>
            <p className="design-hand">
              {plush.name}
              <small>20240423</small>
            </p>
          </div>
          <Link
            href="/"
            className="soft-tool profile-home-link"
            onClick={() => setActiveId(plush.id)}
          >
            {activeId === plush.id
              ? "Back to our room"
              : `Bring ${plush.name} home`}
          </Link>
        </div>
        <div className="design-binding" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className="design-book-right">
          <article className="design-profile-card">
            <h1>{plush.name}</h1>
            <div className="design-dates">
              <div>
                Together Since<strong>Apr 23, 2024</strong>
              </div>
              <div>
                Days Together<strong>2 Years 4 Months</strong>
              </div>
            </div>
            <p className="design-stat-label">Friendship</p>
            <div className="design-profile-friendship">
              <div className="design-progress">
                <span style={{ width: `${plush.friendshipXP}%` }}>
                  {plush.friendshipXP >= 18 ? `${plush.friendshipXP}%` : ""}
                </span>
              </div>
              <HeartLevel level={plush.friendshipLevel} />
              {plush.friendshipXP < 18 && (
                <span className="profile-low-xp">{plush.friendshipXP}%</span>
              )}
            </div>
            <hr />
            <p className="design-stat-label">What We Talk About</p>
            <div className="design-topics">
              {plush.topicAffinity
                .filter((t) => t.name !== "Self-care")
                .map((t) => (
                  <div key={t.name}>
                    <strong>{t.name}</strong>
                    <div
                      className={`topic-meter-wrap ${t.value < 18 ? "is-low" : ""}`}
                    >
                      <div
                        role="progressbar"
                        aria-label={t.name}
                        aria-valuenow={t.value}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="design-topic-track"
                        style={{ borderColor: t.color }}
                      >
                        <span
                          style={{ width: `${t.value}%`, background: t.color }}
                        >
                          {t.value >= 18 ? `${t.value}%` : ""}
                        </span>
                      </div>
                      {t.value < 18 && (
                        <span className="topic-low-label">{t.value}%</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
