"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ImagePlus, Plus } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { useCloudAccount } from "./CloudBuddyProvider";
const defaultPersonality =
  "Gentle, patient, thoughtful listener. Offer calm encouragement, ask one thoughtful question at a time, and use light, cozy humor.";
export function CreateBuddyFlow() {
  const account = useCloudAccount();
  const { createGuestBuddy } = useBuddies();
  const maxMB = account ? 5 : 3;
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [name, setName] = useState("");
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
          if ((!account && !createGuestBuddy) || !file || !name.trim()) return;
          setBusy(true);
          setError("");
          try {
            if (!account) await createGuestBuddy!(name.trim(), file);
            else
              await account.createBuddy(name.trim(), defaultPersonality, file);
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
                  selected.size > maxMB * 1024 * 1024
                ) {
                  setError(
                    `Choose a JPG, PNG or WEBP photo under ${maxMB} MB.`,
                  );
                  return;
                }
                setFile(selected);
                setPreview(URL.createObjectURL(selected));
                setError("");
              }}
            />
            <span className="upload-formats">
              JPG · PNG · WEBP · Up to {maxMB} MB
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
              {error && <p role="alert">{error}</p>}
              {!account && createGuestBuddy && (
                <p>
                  Your photo will be sent to OpenAI to create your illustrated
                  buddy. It stays in this demo session and is not saved to an
                  account.
                </p>
              )}
              {!account && !createGuestBuddy && (
                <p role="status">
                  You’re in demo mode. Account services must be connected before
                  you can save a buddy.
                </p>
              )}
              <button
                className="cozy-button"
                disabled={
                  busy ||
                  !file ||
                  !name.trim() ||
                  (!account && !createGuestBuddy)
                }
              >
                {busy
                  ? "Drawing your buddy… This may take a few minutes."
                  : "Bring my buddy home"}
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
