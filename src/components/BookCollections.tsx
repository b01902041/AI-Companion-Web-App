"use client";
import { useState } from "react";
import Image from "next/image";
import { Check, ImageIcon } from "lucide-react";
import { Plush } from "@/data/types";
import { outfits } from "@/data/wardrobe";
import { useBuddies } from "./BuddyProvider";
import { OutfitArt } from "./BuddyArtwork";
import { Dialog } from "./Dialog";
export function BookClothes({ plush }: { plush: Plush }) {
  const { updateBuddy } = useBuddies();
  return (
    <div
      className="book-collection clothes-collection"
      aria-label="Clothes collection"
    >
      <div className="clothes-grid">
        {Array.from({ length: 6 }, (_, i) => {
          const outfit = outfits[i];
          const locked = !outfit || plush.friendshipLevel < outfit.level;
          return (
            <div key={i} className="clothes-slot">
              <button
                disabled={locked}
                aria-label={
                  outfit
                    ? `${plush.outfitId === outfit.id ? "Remove" : "Wear"} ${outfit.name}${locked ? ", locked" : ""}`
                    : `Level ${i + 1}, coming soon`
                }
                aria-pressed={!!outfit && plush.outfitId === outfit.id}
                onClick={() => {
                  if (outfit)
                    updateBuddy(plush.id, {
                      outfitId:
                        plush.outfitId === outfit.id ? undefined : outfit.id,
                    });
                }}
              >
                {locked ? (
                  <span className="clothes-question">?</span>
                ) : (
                  <OutfitArt id={outfit.id} />
                )}{" "}
                {!!outfit && plush.outfitId === outfit.id && (
                  <Check className="outfit-check" size={22} />
                )}
              </button>
              <strong>LV. {i + 1}</strong>
            </div>
          );
        })}
      </div>
      <p className="collection-note">
        {plush.outfitId
          ? "Tap your selected outfit to take it off."
          : "Little outfits for a growing friendship."}
      </p>
    </div>
  );
}
export function BookMemories({ plush }: { plush: Plush }) {
  const [selected, setSelected] = useState<number | null>(null);
  const moments = [
    { name: "Our first hello", src: plush.image },
    { name: "A cozy afternoon", src: "/art/room.webp" },
    { name: "A change of scenery", src: "/art/room-sage.webp" },
  ];
  return (
    <>
      <div
        className="book-collection memories-collection"
        aria-label="Memories collection"
      >
        <div className="memory-photo-grid">
          {Array.from({ length: 6 }, (_, i) => {
            const m = moments[i];
            return m ? (
              <button
                key={i}
                aria-label={`Open memory ${m.name}`}
                onClick={() => setSelected(i)}
              >
                <Image src={m.src} alt={m.name} fill sizes="20vw" />
              </button>
            ) : (
              <div
                key={i}
                className="future-memory"
                aria-label="A memory to come"
              >
                <ImageIcon size={66} strokeWidth={1.7} />
              </div>
            );
          })}
        </div>
        <p className="collection-note">
          A few little moments, with room for more.
        </p>
      </div>
      {selected !== null && (
        <Dialog
          title={moments[selected].name}
          onClose={() => setSelected(null)}
          className="memory-preview"
        >
          <Image
            src={moments[selected].src}
            alt={moments[selected].name}
            width={650}
            height={420}
          />
          <p>A little page in {plush.name}’s story. Sample memory.</p>
        </Dialog>
      )}
    </>
  );
}
