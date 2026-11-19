"use client";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ImagePlus, Camera, Plus } from "lucide-react";
import { useBuddies } from "./BuddyProvider";
export function CreateBuddyFlow() {
  const { notify } = useBuddies();
  const preview = () => notify("Photo upload preview — coming soon.");
  return (
    <section className="upload-buddy-page">
      <Link className="cozy-back-link" href="/shelf">
        <ArrowLeft size={20} />
        Back to your buddies
      </Link>
      <header className="cozy-heading">
        <span className="cozy-kicker">A NEW LITTLE HELLO</span>
        <h1>Bring your buddy to life.</h1>
        <p>Start with a photo of your favorite plush.</p>
      </header>
      <div className="upload-buddy-card">
        <div className="upload-buddy-main">
          <div className="upload-photo-zone">
            <span className="upload-camera">
              <ImagePlus size={45} strokeWidth={1.7} />
            </span>
            <h2>
              A little face.
              <br />A whole lot of personality.
            </h2>
            <p>Your plush’s photo goes here.</p>
            <button className="cozy-button" type="button" onClick={preview}>
              <Plus size={20} />
              Choose a photo
            </button>
            <span className="upload-formats">JPG · PNG · WEBP</span>
          </div>
          <p className="upload-preview-label">Photo upload preview</p>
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
          <div className="upload-tip">
            <Camera size={22} />
            <p>
              One plush, a clear photo,
              <br />
              and a little room to shine.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
