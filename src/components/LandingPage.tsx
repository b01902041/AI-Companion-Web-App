"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { Dialog } from "./Dialog";
import { SignInScreen } from "./AuthScreens";

function BearFace({ className = "" }: { className?: string }) {
  return (
    <span className={`landing-bear-logo ${className}`} aria-hidden="true">
      <Image
        src="/art/landing-logo.png"
        alt=""
        fill
        sizes="70px"
        loading="eager"
      />
    </span>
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
                <svg
                  className="landing-doodle"
                  viewBox="0 0 48 44"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M9 15 12 3M23 23 34 11M29 34l15-4"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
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
                    <Image
                      src="/art/fluent-polar-bear.svg"
                      alt=""
                      width={22}
                      height={22}
                    />
                    Try for Free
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
                    className="landing-supplied-art"
                    src="/art/landing-dress-up.png"
                    alt="A teddy bear in a beret and scarf with outfit choices"
                    fill
                    sizes="(max-width: 700px) 360px, 33vw"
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
                  <Image
                    loading="eager"
                    className="landing-supplied-art"
                    src="/art/landing-neighborhood.png"
                    alt="A cozy illustrated neighborhood with a cottage and bear sign"
                    fill
                    sizes="(max-width: 700px) 360px, 33vw"
                  />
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
          <svg
            className="landing-footer-art"
            viewBox="0 340 1672 255"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <defs>
              <filter
                id="landing-footer-background"
                colorInterpolationFilters="sRGB"
              >
                <feColorMatrix
                  type="matrix"
                  in="SourceGraphic"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  10 10 10 0 -13"
                  result="light-art"
                />
                <feColorMatrix
                  in="SourceGraphic"
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  10 -10 0 0 -1.2"
                  result="warm-details"
                />
                <feComposite
                  in="light-art"
                  in2="warm-details"
                  operator="arithmetic"
                  k2="1"
                  k3="1"
                  result="art-mask"
                />
                <feComposite in="SourceGraphic" in2="art-mask" operator="in" />
              </filter>
            </defs>
            <image
              href="/art/landing-footer.png"
              width="1672"
              height="941"
              filter="url(#landing-footer-background)"
            />
          </svg>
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
