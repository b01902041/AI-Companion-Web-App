"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { Dialog } from "./Dialog";
import { SignInScreen } from "./AuthScreens";

function BearFace({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 80 72"
      fill="none"
      aria-hidden="true"
    >
      <g fill="#d8a16d" stroke="#966039" strokeWidth="2.5">
        <circle cx="17" cy="15" r="12" />
        <circle cx="63" cy="15" r="12" />
        <path d="M10 36C10 9 70 9 70 36v9c0 29-60 29-60 0Z" />
      </g>
      <g fill="#bd8554">
        <circle cx="17" cy="15" r="6" />
        <circle cx="63" cy="15" r="6" />
      </g>
      <ellipse cx="40" cy="48" rx="16" ry="13" fill="#edc79f" />
      <g fill="#58351f">
        <circle cx="27" cy="35" r="3" />
        <circle cx="53" cy="35" r="3" />
        <path d="M33 43q7-5 14 0 0 6-7 7-7-1-7-7Z" />
      </g>
      <path
        d="M40 49v5m-6 0q3 4 6 0 3 4 6 0"
        stroke="#58351f"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Cottage() {
  return (
    <svg
      viewBox="0 0 340 200"
      role="img"
      aria-label="A cozy cottage in a green neighborhood"
    >
      <rect width="340" height="200" fill="#d9eadc" />
      <path d="M0 55q70-70 142 0T340 35V0H0" fill="#eff1d8" />
      <path d="M0 125q90-65 170-2t170-8v85H0" fill="#b5c589" />
      <path d="M215 148q-50 15-35 52h75q-45-20-20-48" fill="#f5dcb6" />
      <g stroke="#b47d51" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M145 82h133v79H145Z" fill="#f7deb5" />
        <path d="m126 85 82-67 88 67Z" fill="#d8926e" />
        <path
          d="m144 80 64-51 68 51M215 25l67 55"
          fill="none"
          stroke="#edb18b"
          strokeWidth="5"
        />
        <path d="M251 48V20h16v40" fill="#f1d7ad" />
        <path d="M194 161v-39q17-25 33 0v39" fill="#eac095" />
        <path
          d="M160 100h20v24h-20Zm81 0h20v24h-20ZM198 65h22v22h-22Z"
          fill="#d5e2cc"
        />
        <path d="M170 100v24m-10-12h20m71-12v24m-10-12h20" stroke="#fff1d8" />
      </g>
      <g fill="#9eb77a">
        <ellipse cx="32" cy="72" rx="35" ry="61" />
        <ellipse cx="75" cy="98" rx="37" ry="51" />
        <ellipse cx="323" cy="93" rx="34" ry="58" />
      </g>
      <g stroke="#94704c" strokeWidth="5" strokeLinecap="round">
        <path d="M31 153V68m41 104V99m253 60V93" />
        <path d="M10 175h100m-86-14v35m29-35v35m29-35v35" />
      </g>
      <g fill="#fbf2d6">
        <circle cx="112" cy="152" r="5" />
        <circle cx="292" cy="169" r="5" />
        <circle cx="15" cy="141" r="4" />
      </g>
      <path
        d="M286 191v-30h35v30Z"
        fill="#d29e6f"
        stroke="#ab774e"
        strokeWidth="2"
      />
      <path d="M301 185v-13" stroke="#f9dfae" strokeWidth="5" />
    </svg>
  );
}

export function LandingPage({
  onGuest,
  initialOpen = false,
  initialError = "",
}: {
  onGuest: () => void;
  initialOpen?: boolean;
  initialError?: string;
}) {
  const [signInOpen, setSignInOpen] = useState(initialOpen);
  const signInButton = useRef<HTMLButtonElement>(null);
  const closeSignIn = () => {
    setSignInOpen(false);
    requestAnimationFrame(() => signInButton.current?.focus());
  };
  return (
    <>
      <div className="plush-landing" inert={signInOpen} id="top">
        <header className="landing-nav">
          <a className="landing-brand" href="#top">
            <BearFace /> <span>Plush Companion</span>
          </a>
          <nav aria-label="Welcome navigation">
            <a href="#how-it-works">How It Works</a>
            <a href="#experience">About</a>
            <button
              className="landing-button"
              ref={signInButton}
              aria-label="Open sign in"
              onClick={() => setSignInOpen(true)}
            >
              Sign In
            </button>
          </nav>
        </header>
        <main>
          <section className="landing-hero" aria-labelledby="landing-title">
            <Image
              loading="eager"
              className="landing-room"
              src="/art/room.webp"
              alt=""
              fill
              priority
              sizes="100vw"
            />
            <div className="landing-hero-inner">
              <div className="landing-hero-bear">
                <Image
                  loading="eager"
                  src="/art/happy.webp"
                  alt="Chocolate the teddy bear waving hello"
                  fill
                  priority
                  sizes="(max-width: 700px) 60vw, 36vw"
                />
              </div>
              <div className="landing-cloud">
                <span className="landing-doodle" aria-hidden="true">
                  ✧
                </span>
                <h1 id="landing-title">
                  Chat with your
                  <br className="landing-desktop-break" /> favorite plush.
                </h1>
                <p>
                  Turn your plush into an AI companion. Chat, grow closer, and
                  unlock cute new looks together.
                </p>
                <div className="landing-hero-actions">
                  <button className="landing-button" onClick={onGuest}>
                    Try for Free <Sparkles size={18} aria-hidden="true" />
                  </button>
                  <a
                    className="landing-button landing-outline"
                    href="#how-it-works"
                  >
                    How It Works
                  </a>
                </div>
              </div>
            </div>
          </section>
          <section
            className="landing-section landing-steps"
            id="how-it-works"
            aria-labelledby="steps-title"
          >
            <h2 id="steps-title" className="landing-section-title">
              How It Works
            </h2>
            <ol className="landing-step-grid">
              <li>
                <h3>
                  <span>1</span>Upload your plush
                </h3>
                <div className="landing-step-art landing-photo-art">
                  <div className="landing-polaroid">
                    <Image
                      loading="eager"
                      src="/photos/bear.webp"
                      alt="An original teddy bear photograph"
                      fill
                      sizes="170px"
                    />
                  </div>
                  <span className="landing-mini-spark" aria-hidden="true">
                    ✧
                  </span>
                </div>
              </li>
              <li>
                <h3>
                  <span>2</span>Bring it to life
                </h3>
                <div className="landing-step-art landing-transform-art">
                  <Image
                    loading="eager"
                    src="/art/bear.webp"
                    alt="The illustrated teddy bear companion"
                    fill
                    sizes="200px"
                  />
                  <Sparkles className="landing-spark-left" aria-hidden="true" />
                  <Sparkles
                    className="landing-spark-right"
                    aria-hidden="true"
                  />
                </div>
              </li>
              <li>
                <h3>
                  <span>3</span>Start chatting
                </h3>
                <div className="landing-step-art landing-chat-art">
                  <BearFace />
                  <span className="landing-tiny-bubble" aria-hidden="true">
                    •••
                  </span>
                  <span className="landing-line-bubble" aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </div>
              </li>
            </ol>
            <ArrowRight
              className="landing-step-arrow arrow-one"
              aria-hidden="true"
            />
            <ArrowRight
              className="landing-step-arrow arrow-two"
              aria-hidden="true"
            />
          </section>
          <section
            className="landing-section landing-experience"
            id="experience"
            aria-labelledby="experience-title"
          >
            <h2 id="experience-title" className="landing-section-title">
              Explore the Experience
            </h2>
            <div className="landing-feature-grid">
              <article className="landing-feature">
                <div className="landing-feature-art landing-feature-chat">
                  <Image
                    loading="eager"
                    className="landing-feature-room"
                    src="/art/room.webp"
                    alt=""
                    fill
                    sizes="33vw"
                  />
                  <Image
                    loading="eager"
                    className="landing-feature-bear"
                    src="/art/happy.webp"
                    alt="A happy companion in its cozy room"
                    fill
                    sizes="240px"
                  />
                  <MessageCircle
                    className="landing-feature-speech"
                    aria-hidden="true"
                  />
                </div>
                <div className="landing-feature-copy">
                  <h3>Chat with your buddy</h3>
                  <p>Have cozy, personal conversations anytime.</p>
                </div>
              </article>
              <article className="landing-feature">
                <div className="landing-feature-art landing-feature-outfit">
                  <Image
                    loading="eager"
                    src="/art/bear-jersey.webp"
                    alt="Chocolate wearing a blue number 30 jersey"
                    fill
                    sizes="220px"
                  />
                  <div className="landing-outfit-options">
                    <Image
                      loading="eager"
                      src="/art/shirt1-4e174cb121.png"
                      alt="Blue jersey"
                      width={40}
                      height={44}
                    />
                    <Image
                      loading="eager"
                      src="/art/shirt2-b2609b6cd6.png"
                      alt="Green collar shirt"
                      width={40}
                      height={44}
                    />
                  </div>
                  <Sparkles
                    className="landing-outfit-spark"
                    aria-hidden="true"
                  />
                </div>
                <div className="landing-feature-copy">
                  <h3>
                    Grow your bond
                    <br />
                    and unlock outfits
                  </h3>
                  <p>
                    Chat more, build a stronger bond, and discover new looks.
                  </p>
                </div>
              </article>
              <article className="landing-feature">
                <div className="landing-feature-art landing-feature-home">
                  <Cottage />
                </div>
                <div className="landing-feature-copy">
                  <h3>Visit friends’ rooms</h3>
                  <p>
                    Explore your friends’ spaces, meet their buddies, and leave
                    a little message.
                  </p>
                </div>
              </article>
            </div>
          </section>
        </main>
        <footer
          className="landing-footer"
          aria-label="A little world of companionship"
        >
          <div className="landing-footer-hill hill-left" />
          <div className="landing-footer-hill hill-right" />
          <BearFace className="landing-footer-bear" />
          <span className="landing-flower flower-one" aria-hidden="true">
            ✿
          </span>
          <span className="landing-flower flower-two" aria-hidden="true">
            ✿
          </span>
          <span className="landing-flower flower-three" aria-hidden="true">
            ✿
          </span>
        </footer>
      </div>
      {signInOpen &&
        createPortal(
          <Dialog
            title="Come on in"
            className="landing-auth-dialog"
            onClose={closeSignIn}
          >
            <SignInScreen onGuest={onGuest} initialError={initialError} />
          </Dialog>,
          document.body,
        )}
    </>
  );
}
