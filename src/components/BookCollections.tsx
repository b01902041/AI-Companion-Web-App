"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Check, ImageIcon } from "lucide-react";
import { Plush } from "@/data/types";
import { outfits, canWearOutfit } from "@/data/wardrobe";
import { useBuddies } from "./BuddyProvider";
import { Dialog } from "./Dialog";
export function BookClothes({ plush }: { plush: Plush }) {
  const { updateBuddy } = useBuddies();
  const isBear = plush.id === "pooh";
  return (
    <div
      className="book-collection clothes-collection"
      aria-label="Clothes collection"
    >
      <div className="clothes-grid">
        {outfits.slice(0, isBear ? 2 : 1).map((outfit) => {
          const locked = !canWearOutfit(plush, outfit.id);
          return (
            <div key={outfit.id} className="clothes-slot">
              <button
                disabled={locked}
                className={isBear ? "illustrated-outfit" : undefined}
                aria-label={
                  isBear ? `${plush.outfitId === outfit.id ? "Remove" : "Wear"} ${outfit.name}${locked ? ", locked" : ""}` : "Level 1, coming soon"
                }
                aria-pressed={isBear && plush.outfitId === outfit.id}
                onClick={() => {
                  if (!locked)
                    updateBuddy(plush.id, {
                      outfitId:
                        plush.outfitId === outfit.id ? undefined : outfit.id,
                    });
                }}
              >
                {isBear ? (
                  <Image src={outfit.image} alt={outfit.name} width={96} height={104} />
                ) : (
                  <span className="clothes-question">?</span>
                )}
                {isBear && plush.outfitId === outfit.id && (
                  <Check className="outfit-check" size={22} />
                )}
              </button>
              <strong>LV. {outfit.level}</strong>
            </div>
          );
        })}
        {isBear && <div className="clothes-slot">
          <button disabled aria-label="Level 3, coming soon"><span className="clothes-question">?</span></button>
          <strong>LV. 3</strong>
        </div>}
      </div>
    </div>
  );
}
export function BookMemories({ plush }: { plush: Plush }) {
  const [selected, setSelected] = useState<number | null>(null);
  const { conversations } = useBuddies();
  const moments = [
    {
      name: "Original plush",
      src: plush.originalPhoto || plush.image,
      date: plush.createdAt ? new Date(plush.createdAt).toLocaleDateString("en-US", {month:"short",day:"numeric",year:"numeric"}) : "Apr 23, 2024",
    },
    ...(conversations[plush.id] || [])
      .filter((m) => m.image)
      .map((m) => ({
        name: m.imageName || "Shared photo",
        src: m.image!,
        date: m.sentAt
          ? new Date(m.sentAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "Date unavailable",
      })),
  ];
  return (
    <>
      <div
        className="book-collection memories-collection"
        aria-label="Memories collection"
      >
        <div className="memory-photo-grid">
          {Array.from({ length: Math.max(6, moments.length) }, (_, i) => {
            const m = moments[i];
            return m ? (
              <button
                key={i}
                aria-label={`Open memory ${m.name}`}
                onClick={() => setSelected(i)}
              >
                <Image
                  src={m.src}
                  alt={m.name}
                  fill
                  sizes="20vw"
                  unoptimized={m.src.startsWith("blob:") || m.src.startsWith("http")}
                />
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
      </div>
      {selected !== null && createPortal(
        <Dialog
          title={moments[selected].date}
          onClose={() => setSelected(null)}
          className="memory-preview"
        >
          <Image
            src={moments[selected].src}
            alt={moments[selected].name}
            width={650}
            height={420}
            unoptimized={moments[selected].src.startsWith("blob:") || moments[selected].src.startsWith("http")}
          />
        </Dialog>,
        document.body,
      )}
    </>
  );
}
