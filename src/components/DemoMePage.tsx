"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, RotateCcw } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
import { Dialog } from "./Dialog";
export function DemoMePage() {
  const { resetDemo } = useBuddies();
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="profile-space">
      <div className="profile-space-inner demo-me">
        <header className="personal-header">
          <div>
            <h1>My little corner</h1>
            <p>Your own cozy space in this little world.</p>
          </div>
        </header>
        <section
          className="personal-card personal-identity"
          aria-label="Demo profile"
        >
          <div className="personal-avatar">
            <Image src="/art/user-bold.svg" alt="" width={40} height={40} />
          </div>
          <div className="personal-identity-copy">
            <span className="demo-mode-badge">Demo Mode</span>
            <h2>Little Explorer</h2>
            <p className="personal-guest-description">
              You&apos;re exploring a demo. Progress stays in this browser and
              may be lost if you clear site data.
            </p>
          </div>
        </section>
        <section>
          <h2 className="personal-section-title">My Buddies</h2>
          <Link href="/shelf" className="personal-card demo-collection">
            <Image src="/art/teddy-bear.svg" alt="" width={36} height={36} />
            <span>
              <strong>My Collection</strong>
              <span>Meet and customize your little friends.</span>
            </span>
            <ChevronRight />
          </Link>
        </section>
        <section>
          <h2 className="personal-section-title">Preferences</h2>
          <div className="personal-card personal-settings">
            <button onClick={() => setConfirm(true)} disabled={!resetDemo}>
              <RotateCcw size={23} />
              <span>Reset Demo</span>
              <ChevronRight size={20} />
            </button>
          </div>
        </section>
        {confirm &&
          createPortal(
            <Dialog
              title="Start a fresh little adventure?"
              onClose={() => setConfirm(false)}
              className="personal-dialog"
            >
              <p>
                This resets your demo chats, buddy names, outfits, room, photos,
                and notes to their starting state. It only affects this local
                demo.
              </p>
              <div className="personal-form-actions">
                <button
                  className="quiet-button"
                  onClick={() => setConfirm(false)}
                >
                  Keep exploring
                </button>
                <button
                  className="cozy-button"
                  onClick={() => {
                    resetDemo?.();
                    setConfirm(false);
                  }}
                >
                  Reset Demo
                </button>
              </div>
            </Dialog>,
            document.body,
          )}
      </div>
    </section>
  );
}
