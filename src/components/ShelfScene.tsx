"use client";
import type { CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { artworkRatios } from "@/data/artwork";
import { buddyImage } from "@/data/wardrobe";
import { HeartLevel } from "./AppShell";
export function ShelfScene() {
  const { buddies } = useBuddies();
  const slotCount = buddies.length + 1;
  return (
    <section className="design-shelf" aria-label="Buddy collection">
      <div className="design-shelf-grid">
        <div className="shelf-boards" aria-hidden="true">
          {Array.from({ length: Math.ceil(slotCount / 2) }, (_, row) => (
            <span
              key={row}
              className={`shelf-board ${row < Math.ceil(slotCount / 4) ? "desktop-board" : ""}`}
            />
          ))}
        </div>
        {buddies.map((plush) => (
          <Link
            className="design-shelf-buddy"
            key={plush.id}
            href={`/shelf/${plush.id}`}
            aria-label={`Meet ${plush.name}`}
          >
            <div className="shelf-buddy-label">
              <HeartLevel level={plush.friendshipLevel} />
              <span>{plush.name}</span>
            </div>
            <div
              className="design-shelf-image"
              style={
                {
                  "--plush-ratio": artworkRatios[buddyImage(plush)] || 0.7,
                } as CSSProperties
              }
            >
              <div className="shelf-figure">
                <Image
                  src={buddyImage(plush)}
                  unoptimized={plush.image.startsWith("http")}
                  alt={plush.name}
                  fill
                  sizes="(max-width:650px) 27vw, 14vw"
                />
              </div>
            </div>
          </Link>
        ))}
        <Link
          href="/create"
          className="shelf-add-slot"
          aria-label="Add a new buddy"
        >
          <span className="shelf-add-card">
            <Plus size={96} strokeWidth={3} />
          </span>
        </Link>
      </div>
    </section>
  );
}
