"use client";
import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { HeartLevel } from "./AppShell";
export function ShelfScene() {
  const { buddies } = useBuddies();
  return (
    <section className="design-shelf" aria-label="Buddy collection">
      <div className="design-shelf-grid">
        {buddies.map((plush) => (
          <Link
            className="design-shelf-buddy"
            key={plush.id}
            href={`/shelf/${plush.id}`}
            aria-label={`Meet ${plush.name}`}
          >
            <HeartLevel level={plush.friendshipLevel} />
            <div className="design-shelf-image">
              <Image
                src={plush.image}
                alt={plush.name}
                fill
                sizes="(max-width:600px) 35vw, 18vw"
              />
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
