"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  ImagePlus,
  ArrowRight,
  Sparkles,
  Check,
  Heart,
  ArrowLeft,
  ScanLine,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AnimatedPlush } from "./AnimatedPlush";
import { plushies } from "@/data/plushies";
import { useBuddies } from "./BuddyProvider";
export function CreateBuddyFlow() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("Pip");
  const { addBuddy, notify } = useBuddies();
  const router = useRouter();
  const reduced = useReducedMotion();
  const labels = [
    "A little introduction",
    "A spark of imagination",
    "Welcome to your world",
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <Sparkles size={13} /> EVERY PLUSH HAS A LITTLE STORY
          </p>
          <h1>A familiar friend. A new little life.</h1>
          <p>The one who’s always been there, now a little closer than ever.</p>
        </div>
        <span className="pill">A make-believe creation flow</span>
      </div>
      <div className="create-progress">
        {labels.map((label, i) => (
          <div key={label} className={i <= step ? "current" : ""}>
            <span>{i < step ? <Check size={15} /> : `0${i + 1}`}</span>
            <strong>{label}</strong>
          </div>
        ))}
      </div>
      <motion.section
        key={step}
        initial={{ opacity: 0, y: reduced ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="create-stage"
      >
        {step === 0 ? (
          <>
            <div className="camera-world">
              <span className="camera-tag">
                <Camera size={15} /> LET’S MEET YOUR PLUSH
              </span>
              <div className="camera-frame">
                <span className="frame-corner tl" />
                <span className="frame-corner tr" />
                <span className="frame-corner bl" />
                <span className="frame-corner br" />
                <div className="plush-outline">
                  <AnimatedPlush plush={plushies[1]} />
                </div>
                <span className="camera-focus">
                  <ScanLine size={18} />A little face. A lot of personality.
                </span>
              </div>
              <span className="asset-note">
                Illustrated sample • Your real plush photo goes here
              </span>
            </div>
            <div className="create-copy">
              <span className="eyebrow">STEP ONE · HELLO, OLD FRIEND</span>
              <h2>
                Who’s coming
                <br />
                to life today?
              </h2>
              <p>
                A bedtime buddy. A well-loved bear. That little friend who’s
                been everywhere with you.
              </p>
              <p>Start with a photo, and imagine the world you’ll share.</p>
              <button className="primary-button" onClick={() => setStep(1)}>
                <Camera size={17} />
                Try a sample photo
                <ArrowRight size={16} />
              </button>
              <button
                className="secondary-button"
                onClick={() => {
                  setStep(1);
                  notify(
                    "Using our illustrated sample. No file is uploaded in this prototype.",
                  );
                }}
              >
                <ImagePlus size={17} />
                Preview the upload journey
              </button>
              <small>
                Demo only. No camera, file upload, or image processing.
              </small>
            </div>
          </>
        ) : step === 1 ? (
          <>
            <div className="transformation-world">
              <div className="sample-photo">
                <AnimatedPlush plush={plushies[1]} />
                <span>YOUR PLUSH · SAMPLE</span>
              </div>
              <span className="transform-spark">
                <Sparkles size={28} />
              </span>
              <div className="transformed-buddy">
                <AnimatedPlush plush={plushies[1]} emotion="excited" />
                <span>YOUR POCKET BUDDY</span>
              </div>
              <p>One little friend. A whole new world.</p>
            </div>
            <div className="create-copy">
              <span className="eyebrow">
                STEP TWO · A LITTLE MAGIC, IMAGINED
              </span>
              <h2>
                Same little soul.
                <br />
                New adventures.
              </h2>
              <p>
                Those familiar ears. That sweet little face. A pocket-sized
                companion, ready to make memories with you.
              </p>
              <div className="preview-disclaimer">
                <Sparkles size={16} />
                <span>
                  This is a sample transformation preview using placeholder
                  artwork. No image has been generated.
                </span>
              </div>
              <button className="primary-button" onClick={() => setStep(2)}>
                Meet your little buddy
                <ArrowRight size={16} />
              </button>
              <button className="text-link" onClick={() => setStep(0)}>
                <ArrowLeft size={14} />
                Back to the beginning
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="welcome-world">
              <span className="welcome-orbit orbit-one">✧</span>
              <span className="welcome-orbit orbit-two">♡</span>
              <AnimatedPlush plush={{ ...plushies[1], name }} emotion="happy" />
              <div className="welcome-speech">“Is this… my new home?”</div>
              <span className="asset-note">
                Sample buddy • Replaceable placeholder artwork
              </span>
            </div>
            <div className="create-copy">
              <span className="eyebrow">
                STEP THREE · THE START OF YOUR STORY
              </span>
              <h2>
                A little hello.
                <br />A forever kind of friend.
              </h2>
              <p>
                All that’s missing is a name. What should we call your newest
                little companion?
              </p>
              <label htmlFor="buddy-name">My buddy’s name</label>
              <input
                id="buddy-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                placeholder="A little name…"
              />
              <button
                disabled={!name.trim()}
                className="primary-button"
                onClick={() => {
                  const id = addBuddy(name.trim());
                  notify(
                    `${name.trim()} is home! Find your new friend on the buddy shelf.`,
                  );
                  router.push(`/shelf/${id}`);
                }}
              >
                <Heart size={17} />
                Welcome {name.trim() || "buddy"} home
              </button>
              <button className="text-link" onClick={() => setStep(1)}>
                <ArrowLeft size={14} />
                One step back
              </button>
              <small>
                Your buddy lives in this session. Refreshing resets the
                prototype.
              </small>
            </div>
          </>
        )}
      </motion.section>
      <p className="below-note">
        A little imagination is all it takes to begin.
      </p>
    </>
  );
}
