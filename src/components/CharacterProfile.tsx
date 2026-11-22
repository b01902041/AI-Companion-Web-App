"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronLeft, Pencil } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { CharacterGeneration } from "./CharacterGeneration";
import { BuddyArtwork } from "./BuddyArtwork";
import { BookClothes, BookMemories } from "./BookCollections";
import { FriendshipMeter } from "./FriendshipMeter";
import { Dialog } from "./Dialog";
export function CharacterProfile({
  id,
  initialTab = "profile",
  returnTo = "/shelf",
}: {
  id: string;
  initialTab?: string;
  returnTo?: "/" | "/shelf";
}) {
  const [tab, setTab] = useState(
    initialTab === "clothes" || initialTab === "memories"
      ? initialTab
      : "profile",
  );
  const { buddies, updateBuddy } = useBuddies();
  const [today] = useState(() => Date.now());
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const nameInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editingName) {
      nameInput.current?.focus();
      nameInput.current?.select();
    }
  }, [editingName]);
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
        href={returnTo}
        aria-label={
          returnTo === "/" ? "Back to room" : "Back to the buddy shelf"
        }
      >
        <ChevronLeft size={52} strokeWidth={3} />
      </Link>
      <CharacterGeneration key={plush.id} plush={plush} />
      <div className="design-book">
        <div className="design-book-left">
          {tab === "profile" ? (
            <div className="design-polaroid">
              <i className="design-tape" />
              <div className="design-photo">
                <BuddyArtwork plush={plush} priority />
              </div>
              <p className="design-hand">
                {plush.name}
                <small>{plush.createdAt ? plush.createdAt.slice(0,10).replaceAll("-", "") : "20240423"}</small>
              </p>
            </div>
          ) : (
            <div className="book-buddy-display">
              <BuddyArtwork plush={plush} priority sizes="40vw" />
            </div>
          )}
        </div>
        <div className="design-binding" aria-hidden="true">
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div className={`design-book-right book-tab-${tab}`}>
          <div className="book-tabs" role="tablist" aria-label="Buddy pages">
            {["profile", "clothes", "memories"].map((t) => (
              <button
                key={t}
                id={`tab-${t}`}
                role="tab"
                aria-controls={`panel-${t}`}
                aria-selected={tab === t}
                onClick={() => setTab(t)}
              >
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          {tab === "profile" ? (
            <article
              key={tab}
              className="design-profile-card book-panel-transition"
              role="tabpanel"
              id="panel-profile"
              tabIndex={0}
              aria-labelledby="tab-profile"
            >
              <div className="profile-name-row">
                <h1>{plush.name}</h1>
                <button
                  className="profile-edit-name"
                  type="button"
                  aria-label="Edit buddy name"
                  onClick={() => {
                    setNameDraft(plush.name);
                    setEditingName(true);
                  }}
                >
                  <Pencil size={20} strokeWidth={2} />
                </button>
              </div>
              <div className="design-dates">
                <div>
                  Together Since<strong>{plush.createdAt ? new Date(plush.createdAt).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "Apr 23, 2024"}</strong>
                </div>
                <div>
                  Days Together<strong>{plush.createdAt ? `${Math.max(1, Math.floor((today - new Date(plush.createdAt).getTime()) / 86400000) + 1)} days` : "2 Years 4 Months"}</strong>
                </div>
              </div>
              <p className="design-stat-label">Friendship</p>
              <FriendshipMeter
                plush={plush}
                className="design-profile-friendship"
              />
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
                            style={{
                              width: `${t.value}%`,
                              background: t.color,
                            }}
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
          ) : (
            <div
              key={tab}
              className="design-profile-card book-collection-card book-panel-transition"
              role="tabpanel"
              id={`panel-${tab}`}
              aria-labelledby={`tab-${tab}`}
            >
              {tab === "clothes" ? (
                <BookClothes plush={plush} />
              ) : (
                <BookMemories plush={plush} />
              )}
            </div>
          )}
        </div>
      </div>
      {editingName && createPortal(
        <Dialog
          title="Edit buddy name"
          className="rename-buddy-dialog"
          onClose={() => setEditingName(false)}
        >
          <form
            className="rename-buddy-form"
            onSubmit={(event) => {
              event.preventDefault();
              const name = nameDraft.trim();
              if (!name) return;
              updateBuddy(plush.id, { name });
              setEditingName(false);
            }}
          >
            <label htmlFor="buddy-name">Buddy name</label>
            <input
              ref={nameInput}
              id="buddy-name"
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value)}
              maxLength={24}
              required
              autoComplete="off"
            />
            <div className="rename-buddy-actions">
              <button type="button" onClick={() => setEditingName(false)}>
                Cancel
              </button>
              <button className="cozy-button" type="submit" disabled={!nameDraft.trim()}>
                Save name
              </button>
            </div>
          </form>
        </Dialog>,
        document.body,
      )}
    </section>
  );
}
