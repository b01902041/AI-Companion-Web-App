"use client";
import Link from "next/link";
import { ArrowLeft, Flower2 } from "lucide-react";
import { friends } from "@/data/friends";
import { plushies } from "@/data/plushies";
import { RoomScene } from "./RoomScene";
import { Guestbook } from "./Guestbook";
export function FriendRoom({ id }: { id: string }) {
  const friend = friends.find((f) => f.id === id);
  if (!friend)
    return (
      <div className="empty-state">
        <h1>This little home is off the map.</h1>
        <Link href="/map" className="primary-button">
          Back to the neighborhood
        </Link>
      </div>
    );
  const plush = plushies.find((p) => p.id === friend.buddyId)!;
  return (
    <>
      <Link href="/map" className="back-link">
        <ArrowLeft size={15} />
        Back to the neighborhood
      </Link>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <Flower2 size={13} /> COME IN, THE KETTLE’S ON
          </p>
          <h1>{friend.room}</h1>
          <p>
            {plush.name} is keeping the cozy corner warm. Make yourself at home.
          </p>
        </div>
        <span className="pill">Visiting {friend.name}</span>
      </div>
      <div className="friend-room-scene">
        <RoomScene plush={plush} visiting />
      </div>
      <Guestbook friendId={id} />
    </>
  );
}
