"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ImagePlus, Plus } from "lucide-react";
import { useCloudAccount } from "./CloudBuddyProvider";
const personalities = [
  [
    "gentle",
    "Gentle & thoughtful",
    "Gentle, patient, thoughtful listener. Offer calm encouragement, ask one thoughtful question at a time, and use light, cozy humor.",
  ],
  [
    "playful",
    "Playful & curious",
    "Playful, curious, upbeat companion. Celebrate small wins, ask curious questions, and use gentle humor without overwhelming the user.",
  ],
  [
    "quiet",
    "Quiet & reassuring",
    "Quiet, steady, reassuring companion. Prefer short, warm replies, give the user space, and suggest small practical steps only when wanted.",
  ],
] as const;
export function CreateBuddyFlow() {
  const account = useCloudAccount();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [name, setName] = useState("");
  const [personality, setPersonality] = useState("gentle");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  return (
    <section className="upload-buddy-page">
      <Link
        className="design-back upload-back"
        href="/shelf"
        aria-label="Back to your buddies"
      >
        <ChevronLeft size={52} strokeWidth={3} />
      </Link>
      <header className="page-heading">
        <div>
          <h1>Bring your buddy to life.</h1>
          <p>Start with a photo of your favorite plush.</p>
        </div>
      </header>
      <form
        className="upload-buddy-card"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!account || !file || !name.trim()) return;
          setBusy(true);
          setError("");
          try {
            await account.createBuddy(
              name.trim(),
              personalities.find((p) => p[0] === personality)![2],
              file,
            );
            router.push("/");
          } catch (error) {
            setError((error as Error).message);
            setBusy(false);
          }
        }}
      >
        <div className="upload-buddy-main">
          <div className="upload-photo-zone">
            {preview ? (
              <Image
                className="upload-real-preview"
                src={preview}
                alt="Your plush preview"
                width={260}
                height={220}
                unoptimized
              />
            ) : (
              <span className="upload-camera">
                <ImagePlus size={45} strokeWidth={1.7} />
              </span>
            )}
            <h2>Upload a photo of your plush</h2>
            <p>
              Choose a clear photo of one stuffed toy. Make sure its face and
              whole body are visible.
            </p>
            <button
              className="cozy-button"
              type="button"
              disabled={busy}
              onClick={() => input.current?.click()}
            >
              <Plus size={20} />
              {file ? "Choose another photo" : "Choose a photo"}
            </button>
            <input
              ref={input}
              aria-label="Plush photo"
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const selected = e.target.files?.[0];
                e.target.value = "";
                if (!selected) return;
                if (
                  !["image/jpeg", "image/png", "image/webp"].includes(
                    selected.type,
                  ) ||
                  selected.size > 5 * 1024 * 1024
                ) {
                  setError("Choose a JPG, PNG or WEBP photo under 5 MB.");
                  return;
                }
                setFile(selected);
                setPreview(URL.createObjectURL(selected));
                setError("");
              }}
            />
            <span className="upload-formats">
              JPG · PNG · WEBP · Up to 5 MB
            </span>
            <div className="buddy-create-fields">
              <label htmlFor="new-buddy-name">What’s your buddy’s name?</label>
              <input
                id="new-buddy-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                required
                disabled={busy}
                placeholder="Give your little friend a name"
              />
              <label htmlFor="new-buddy-personality">Their personality</label>
              <select
                id="new-buddy-personality"
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
                disabled={busy}
              >
                {personalities.map((p) => (
                  <option key={p[0]} value={p[0]}>
                    {p[1]}
                  </option>
                ))}
              </select>
              <p>
                This personality stays with your buddy in every conversation.
                We’ll send your plush photo to OpenAI to create a matching illustrated character with a transparent background. Your original photo stays in their album.
              </p>
              {error && <p role="alert">{error}</p>}
              {!account && (
                <p role="status">
                  You’re in demo mode. Account services must be connected before
                  you can save a buddy.
                </p>
              )}
              <button
                className="cozy-button"
                disabled={busy || !file || !name.trim() || !account}
              >
                {busy ? "Drawing your buddy… This may take a few minutes." : "Bring my buddy home"}
              </button>
            </div>
          </div>
        </div>
        <aside className="upload-photo-tips">
          <div className="upload-sample-polaroid">
            <i className="design-tape" />
            <Image
              src="/photos/bear.webp"
              alt="Example of a plush photograph"
              width={220}
              height={245}
            />
            <span className="design-hand">Hello, little one.</span>
          </div>
        </aside>
      </form>
    </section>
  );
}
