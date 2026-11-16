"use client";
import Link from "next/link";
import { Heart, Plus, ArrowUpRight, LibraryBig } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { AnimatedPlush } from "./AnimatedPlush";
export function ShelfScene() {
  const { buddies, favoriteIds, toggleFavorite } = useBuddies();
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <LibraryBig size={13} /> EVERY BUDDY HAS A STORY
          </p>
          <h1>A shelf full of little souls.</h1>
          <p>Your very own collection of comfort, character, and company.</p>
        </div>
        <Link href="/create" className="primary-button">
          <Plus size={17} />
          Add a new buddy
        </Link>
      </div>
      <div className="shelf-summary">
        <span>{buddies.length} little companions</span>
        <span>
          <Heart size={14} />
          {favoriteIds.length} extra close to your heart
        </span>
      </div>
      <div className="shelf-world">
        <div className="shelf-world-heading">
          <span>THE HAPPY LITTLE COLLECTION</span>
          <span>Make yourself at home.</span>
        </div>
        <div className="shelf-grid">
          {buddies.map((plush) => (
            <article className="shelf-item" key={plush.id}>
              <button
                className={`favorite-button ${favoriteIds.includes(plush.id) ? "favorited" : ""}`}
                aria-label={`${favoriteIds.includes(plush.id) ? "Unfavorite" : "Favorite"} ${plush.name}`}
                aria-pressed={favoriteIds.includes(plush.id)}
                onClick={() => toggleFavorite(plush.id)}
              >
                <Heart
                  size={18}
                  fill={
                    favoriteIds.includes(plush.id) ? "currentColor" : "none"
                  }
                />
              </button>
              <Link
                href={`/shelf/${plush.id}`}
                aria-label={`Meet ${plush.name}`}
              >
                <div className="shelf-plush">
                  <AnimatedPlush plush={plush} />
                </div>
                <div className="shelf-name">
                  <h2>{plush.name}</h2>
                  <span>Lv. {plush.friendshipLevel}</span>
                </div>
                <p>{plush.mood}</p>
                <span className="shelf-visit">
                  A little more about me <ArrowUpRight size={13} />
                </span>
              </Link>
            </article>
          ))}
          <Link href="/create" className="empty-shelf-slot">
            <span>
              <Plus size={31} strokeWidth={1} />
            </span>
            <h3>A place for someone new</h3>
            <p>
              Every plush has a story.
              <br />
              Let’s bring yours to life.
            </p>
          </Link>
        </div>
      </div>
      <p className="below-note">
        Different personalities. The same little promise: you’re never quite
        alone.
      </p>
    </>
  );
}
