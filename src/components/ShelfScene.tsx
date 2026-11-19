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
  return (
    <section className="design-shelf" aria-label="Buddy collection">
      <div className="design-shelf-grid">
        <div className="shelf-boards" aria-hidden="true">
          {Array.from({ length: Math.ceil(buddies.length / 2) }, (_, row) => (
            <span
              key={row}
              className={`shelf-board ${row < Math.ceil(buddies.length / 4) ? "desktop-board" : ""}`}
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
            <div
              className="design-shelf-image"
              style={
                {
                  "--plush-ratio": artworkRatios[buddyImage(plush)] || 0.7,
                } as CSSProperties
              }
            >
              <div className="shelf-figure">
                <HeartLevel level={plush.friendshipLevel} />
                <Image
                  src={buddyImage(plush)}
                  alt={plush.name}
                  fill
                  sizes="(max-width:650px) 27vw, 14vw"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
      <Link href="/create" className="design-add" aria-label="Add a new buddy">
        <Plus size={56} strokeWidth={4} />
      </Link>
    </section>
  );
}
