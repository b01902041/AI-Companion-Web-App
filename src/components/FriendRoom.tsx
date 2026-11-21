"use client";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, PenLine } from "lucide-react";
import { plushies } from "@/data/plushies";
import { friends } from "@/data/friends";
import { useBuddies } from "./BuddyProvider";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Dialog } from "./Dialog";
export function FriendRoom({ id }: { id: string }) {
  const friend = friends.find((f) => f.id === id);
  const { buddies, notes, addNote } = useBuddies();
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (writing) input.current?.focus();
  }, [writing]);
  if (!friend)
    return (
      <div className="empty-state">
        <h1>This little home is off the map.</h1>
        <Link href="/map">Back to the neighborhood</Link>
      </div>
    );
  const plush = buddies.find((p) => p.id === friend.buddyId) || plushies.find((p) => p.id === friend.buddyId)!;
  return (
    <section className="friend-visit">
      <div className={`visit-room-art ${id === "mia" ? "sunny" : "sage"}`}>
        <header className="visit-room-header">
          <Link href="/map" className="design-back" aria-label="Back to the neighborhood">
            <ChevronLeft size={52} strokeWidth={3} />
          </Link>
          <div><h1>{friend.room}</h1></div>
        </header>
        <Image
          className="visit-plush"
          src={plush.image}
          alt={`${plush.name}, ${friend.name}’s buddy`}
          width={280}
          height={340}
          priority
        />
        <div className="visit-sticky-notes" role="region" aria-label={`Notes at ${friend.room}`}>
          {(notes[id] || []).map((note) => (
            <article className="visit-sticky-note" key={note.id}>
              <p>{note.text}</p>
            </article>
          ))}
        </div>
        <div className="visit-actions">
          <button className="cozy-button" onClick={() => setWriting(true)}>
            <PenLine size={20} />Leave a note
          </button>
        </div>
      </div>
      {writing && createPortal(
        <Dialog title="Leave a note" className="visit-note-dialog" onClose={() => setWriting(false)}>
          <form className="visit-note-form" onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            addNote(id, { id: crypto.randomUUID(), name: "You", text: text.trim(), sticker: "note" });
            setText("");
            setWriting(false);
          }}>
            <label htmlFor="visit-note">Your message for {friend.name}</label>
            <textarea ref={input} id="visit-note" placeholder="Write a little message…" value={text}
              onChange={(event) => setText(event.target.value)} maxLength={200} required rows={5} />
            <div className="visit-note-form-actions">
              <button type="button" onClick={() => { setText(""); setWriting(false); }}>Cancel</button>
              <button className="cozy-button" type="submit" disabled={!text.trim()}>Post note</button>
            </div>
          </form>
        </Dialog>, document.body,
      )}
    </section>
  );
}
