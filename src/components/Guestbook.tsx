"use client";
import { useState } from "react";
import { Flower2, Sun, Heart, Send, PenLine } from "lucide-react";
import { guestbook } from "@/data/friends";
import { useBuddies } from "./BuddyProvider";
export function Guestbook({ friendId }: { friendId: string }) {
  const { notes, addNote, notify } = useBuddies();
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const [sticker, setSticker] = useState("flower");
  const stickers = [
    { id: "flower", icon: Flower2 },
    { id: "sun", icon: Sun },
    { id: "heart", icon: Heart },
  ];
  return (
    <section className="guestbook paper-section">
      <div className="section-title">
        <div>
          <span className="eyebrow">A LITTLE NOTE GOES A LONG WAY</span>
          <h2>The guestbook</h2>
        </div>
        <button
          className="secondary-button"
          onClick={() => setWriting(!writing)}
        >
          <PenLine size={15} />
          {writing ? "Put pen down" : "Leave a little note"}
        </button>
      </div>
      <div className="guestbook-notes">
        {[...guestbook, ...(notes[friendId] || [])].map((entry) => {
          const Icon =
            stickers.find((s) => s.id === entry.sticker)?.icon || Flower2;
          return (
            <article key={entry.id}>
              <Icon size={23} strokeWidth={1.3} />
              <p>“{entry.text}”</p>
              <span>With love, {entry.name}</span>
            </article>
          );
        })}
      </div>
      {writing && (
        <form
          className="guestbook-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!text.trim()) return;
            addNote(friendId, {
              id: `${Date.now()}`,
              name: "Jamie",
              text: text.trim(),
              sticker,
            });
            setText("");
            setWriting(false);
            notify(
              "Your little note is in the guestbook. A pretend delivery, with real warmth.",
            );
          }}
        >
          <label htmlFor="guest-message">
            What would you like to leave on their doorstep?
          </label>
          <textarea
            id="guest-message"
            placeholder="A little hello, a kind thought…"
            maxLength={400}
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          <div>
            <div className="sticker-options" aria-label="Choose a sticker">
              {stickers.map(({ id, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  aria-label={`${id} sticker`}
                  aria-pressed={sticker === id}
                  onClick={() => setSticker(id)}
                  className={sticker === id ? "selected" : ""}
                >
                  <Icon size={20} />
                </button>
              ))}
            </div>
            <button
              type="submit"
              className="primary-button"
              disabled={!text.trim()}
            >
              Leave my note
              <Send size={15} />
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
