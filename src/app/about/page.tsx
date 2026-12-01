import Link from "next/link";
import { guestAIEnabled } from "@/lib/features";
import { MessageCircle, Shirt, House, ShieldCheck, ArrowUpRight } from "lucide-react";
const features = [
  {
    title: "Chat with your buddy",
    text: "Share little moments with familiar companions.",
    Icon: MessageCircle,
  },
  {
    title: "Dress them up",
    text: "Explore outfits and rewards as your bond grows.",
    Icon: Shirt,
  },
  {
    title: "Visit friends",
    text: "Explore your friends' rooms and meet their buddies.",
    Icon: House,
  },
];
export default function AboutPage() {
  return (
    <section className="profile-space">
      <div className="profile-space-inner about-space">

        <header className="personal-header">
          <div>
            <h1>A little world for you and your plush.</h1>
            <p>
              Bring your favorite plush toys to life, chat with them, and make
              new memories together.
            </p>
          </div>
        </header>
        <section>
          <h2 className="personal-section-title">What Can You Do Here?</h2>
          <div className="about-features">
            {features.map(({ title, text, Icon }) => (
              <article className="personal-card about-feature" key={title}>
                <span>
                  <Icon size={28} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="personal-card about-note">
          <h2>About This Demo</h2>
          <p>
            This interactive prototype explores how beloved plush toys could
            become playful digital companions. {guestAIEnabled ? "Chat and plush photo conversion use real AI. Friends’ rooms and some game interactions use sample data and simulations." : "Some features use sample data and simulated interactions."}
          </p>
        </section>
        <section className="personal-card about-note">
          <h2>Privacy &amp; Data</h2>
          <p>
            Learn how this demo handles your conversations, photos, and local
            changes.
          </p>
          <Link className="personal-soft-button" href="/privacy">
            <ShieldCheck size={20} />
            Privacy information
          </Link>
        </section>
        <div className="about-website-footer"><Link href="/welcome">Visit Website<ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      </div>
    </section>
  );
}
