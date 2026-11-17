"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Hand, MessageCircle } from "lucide-react";
import { friends } from "@/data/friends";
import { plushies } from "@/data/plushies";
import { Guestbook } from "./Guestbook";
import { useBuddies } from "./BuddyProvider";
import { useState } from "react";
export function FriendRoom({ id }: { id: string }) {
  const friend = friends.find((f) => f.id === id);
  const { notify } = useBuddies();
  const [waved, setWaved] = useState(false);
  if (!friend)
    return (
      <div className="empty-state">
        <h1>This little home is off the map.</h1>
        <Link href="/map">Back to the neighborhood</Link>
      </div>
    );
  const plush = plushies.find((p) => p.id === friend.buddyId)!;
  return (
    <section className="friend-visit">
      <div className={`visit-room-art ${id === "mia" ? "sunny" : "sage"}`}>
        <header className="visit-room-header">
          <Link href="/map" className="soft-tool">
            <ArrowLeft size={20} />
            Back to the neighborhood
          </Link>
          <div>
            <span>YOU’RE VISITING</span>
            <h1>{friend.room}</h1>
          </div>
        </header>
        <div className="visit-welcome">
          {waved
            ? `So lovely to see you! — ${plush.name}`
            : `Come on in. ${plush.name} saved you a seat.`}
        </div>
        <Image
          className={`visit-plush ${waved ? "waved" : ""}`}
          src={plush.image}
          alt={`${plush.name}, ${friend.name}’s buddy`}
          width={280}
          height={340}
          priority
        />
        <div className="visit-actions">
          <button
            className="cozy-button"
            onClick={() => {
              setWaved(true);
              notify(`${plush.name} waves hello!`);
            }}
          >
            <Hand size={20} />
            {waved ? "Hello, friend!" : "Wave hello"}
          </button>
          <a className="soft-tool" href="#guestbook">
            <MessageCircle size={20} />
            Leave a note
          </a>
        </div>
      </div>
      <div className="visit-guestbook" id="guestbook">
        <Guestbook friendId={id} />
      </div>
    </section>
  );
}
