"use client";
import { Check, LockKeyhole, Sparkles } from "lucide-react";
import { Plush, Skin } from "@/data/types";
import { AnimatedPlush } from "./AnimatedPlush";
import { useBuddies } from "./BuddyProvider";
export function isUnlocked(plush: Plush, skin: Skin) {
  return (
    plush.friendshipLevel >= skin.level &&
    (!skin.topic ||
      (plush.topicAffinity.find((t) => t.name === skin.topic)?.value || 0) >=
        (skin.affinity || 0))
  );
}
export function SkinSelector({ plush }: { plush: Plush }) {
  const { updateBuddy, notify } = useBuddies();
  return (
    <div>
      <p className="section-description">
        Little pieces of your conversations, made into something to wear.
      </p>
      <div className="skin-grid">
        {plush.skins.map((skin) => {
          const unlocked = isUnlocked(plush, skin);
          const selected = plush.currentSkin === skin.id;
          return (
            <button
              key={skin.id}
              className={`skin-card ${selected ? "selected" : ""} ${!unlocked ? "locked" : ""}`}
              aria-pressed={selected}
              aria-label={`${skin.name}${unlocked ? "" : ", locked"}`}
              onClick={() => {
                if (unlocked) {
                  updateBuddy(plush.id, { currentSkin: skin.id });
                  notify(
                    `${skin.name} selected. Original artwork with a preview theme.`,
                  );
                } else
                  notify(
                    `Keep growing: level ${skin.level} + ${skin.affinity}% ${skin.topic} affinity to unlock ${skin.name}.`,
                  );
              }}
            >
              <div className={`skin-preview theme-${skin.theme}`}>
                <AnimatedPlush plush={{ ...plush, currentSkin: skin.id }} />
                {selected ? (
                  <span className="skin-badge">
                    <Check size={13} />
                  </span>
                ) : !unlocked ? (
                  <span className="skin-badge">
                    <LockKeyhole size={13} />
                  </span>
                ) : (
                  <Sparkles className="skin-sparkle" size={16} />
                )}
              </div>
              <strong>{skin.name}</strong>
              <span>
                {skin.id === "classic"
                  ? "Always you"
                  : `Lv. ${skin.level} + ${skin.affinity}% ${skin.topic}`}
              </span>
              <small>
                {selected
                  ? "Wearing now"
                  : unlocked
                    ? "Ready to wear"
                    : "A little more growing to do"}
              </small>
            </button>
          );
        })}
      </div>
      <p className="asset-note">
        Outfit previews use original placeholder artwork with themed
        decorations. Add outfit PNGs in the skin data when available.
      </p>
    </div>
  );
}
