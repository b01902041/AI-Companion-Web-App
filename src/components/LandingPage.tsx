"use client";

import Image from "next/image";
import { accountAccessEnabled } from "@/lib/features";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import { Dialog } from "./Dialog";
import { SignInScreen } from "./AuthScreens";

const heroPoses = ["happy", "bear", "curious", "surprised", "sleepy"];

function BearFace({ className = "" }: { className?: string }) {
  return (
    <span className={`landing-bear-logo ${className}`} aria-hidden="true">
      <Image
        src="/art/landing-logo-7ec7f3c9ba.png"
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
  const [signInOpen, setSignInOpen] = useState(accountAccessEnabled && initialOpen);
  const [heroPose, setHeroPose] = useState(0);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!preference.matches && !document.hidden) setHeroPose(pose => (pose + 1) % heroPoses.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);
  const signInButton = useRef<HTMLButtonElement>(null);
  const landing = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const nodes = landing.current?.querySelectorAll<HTMLElement>(".landing-section-title, .landing-step-grid > li, .landing-feature");
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("landing-reveal-pending");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    nodes?.forEach(node => {
      node.classList.add("landing-reveal");
      if (node.getBoundingClientRect().top >= window.innerHeight) node.classList.add("landing-reveal-pending");
      observer.observe(node);
    });
    return () => {
      observer.disconnect();
      nodes?.forEach(node => node.classList.remove("landing-reveal", "landing-reveal-pending"));
    };
  }, []);
  const scrollToHowItWorks = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    window.history.replaceState(null, "", "#how-it-works");
  };

  const closeSignIn = () => {
    setSignInOpen(false);
    requestAnimationFrame(() => signInButton.current?.focus());
  };
  return (
    <>
      <div ref={landing} className="plush-landing" inert={signInOpen} id="top">
        <header className="landing-nav">
          <a className="landing-brand" href="#top">
            <BearFace /> <span>Plush<br />Companion</span>
          </a>
          <nav aria-label="Welcome navigation">
            <a href="#how-it-works" onClick={scrollToHowItWorks}>How it works</a>
            <button
              className="landing-button"
              ref={signInButton}
              aria-label="Open sign in"
              disabled={!accountAccessEnabled}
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
              <div className="landing-hero-bear" role="img" aria-label="Chocolate the teddy bear in different cozy poses">
                {heroPoses.map((pose, index) => (
                  <Image key={pose} loading="eager" className="landing-hero-pose" style={{ opacity: heroPose === index ? 1 : 0 }} src={`/art/${pose}.webp`} alt="" fill priority={index === 0} sizes="(max-width: 700px) 60vw, 36vw" />
                ))}
              </div>
              <div className="landing-cloud">
                <h1 id="landing-title">
                  Chat with <span className="landing-title-your">your<svg
                  className="landing-doodle"
                  viewBox="0 0 48 44"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M9 15 12 3M23 23 34 11M29 34l15-4"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg></span>
                  <br className="landing-desktop-break" /> favorite plush.
                </h1>
                <p>
                  Turn your plush into an AI companion. Chat, grow closer, and
                  unlock cute new looks together.
                </p>
                <div className="landing-hero-actions">
                  <button className="landing-button" onClick={onGuest}>
                    <Image
                      src="/art/switch-buddy.svg"
                      alt=""
                      width={22}
                      height={22}
                    />
                    Try for Free
                  </button>
                  <a
                    className="landing-button landing-outline"
                    href="#how-it-works"
                    onClick={scrollToHowItWorks}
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
                    src="/art/landing-bring-to-life-bfc719c746.png"
                    alt="A smiling chibi teddy bear with golden sparkles"
                    fill
                    sizes="200px"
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
                    className="landing-supplied-art"
                    src="/art/landing-chat-1906201268.png"
                    alt="A happy teddy bear chatting in its cozy room"
                    width={960}
                    height={540}
                    sizes="(max-width: 700px) 360px, 33vw"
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
                    src="/art/landing-dress-up-3a106ebd4c.png"
                    alt="A teddy bear in a beret and scarf with outfit choices"
                    width={960}
                    height={540}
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
                    src="/art/landing-neighborhood-1346add49c.png"
                    alt="A cozy illustrated neighborhood with a cottage and bear sign"
                    width={960}
                    height={540}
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
          <div className="landing-hero-actions landing-bottom-cta">
            <button className="landing-button" onClick={onGuest}>
              <Image src="/art/switch-buddy.svg" alt="" width={22} height={22} />
              Try for Free
            </button>
          </div>
        </main>
        <footer
          className="landing-footer"
          aria-label="A little world of companionship"
        >
          <Image className="landing-footer-art" src="/art/landing-footer-d8bc2d7090.png" alt="" width={2170} height={725} sizes="100vw" loading="eager" />
        </footer>
      </div>
      {signInOpen &&
        createPortal(
          <Dialog
            title="Sign in"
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
