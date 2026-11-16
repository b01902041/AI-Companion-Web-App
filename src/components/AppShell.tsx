"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  LibraryBig,
  Map,
  Sparkles,
  Heart,
  ArrowUpRight,
  PawPrint,
  Bell,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
const navigation = [
  { href: "/", label: "My room", icon: House, caption: "Home" },
  { href: "/shelf", label: "Buddy shelf", icon: LibraryBig, caption: "Shelf" },
  { href: "/map", label: "Our neighborhood", icon: Map, caption: "Map" },
  {
    href: "/create",
    label: "Create a buddy",
    icon: Sparkles,
    caption: "Create",
  },
];
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [news, setNews] = useState(false);
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand" aria-label="Pocket Buddy home">
          <span className="brand-icon">
            <PawPrint size={25} />
          </span>
          <span>
            Pocket
            <br />
            Buddy<span className="brand-dot">.</span>
          </span>
        </Link>
        <p className="nav-eyebrow">YOUR LITTLE WORLD</p>
        <nav aria-label="Main navigation">
          {navigation.map(({ href, label, icon: Icon, caption }) => (
            <Link
              key={href}
              href={href}
              className={`nav-item ${(href === "/" ? path === href : path.startsWith(href)) ? "active" : ""}`}
              aria-current={
                (href === "/" ? path === href : path.startsWith(href))
                  ? "page"
                  : undefined
              }
            >
              <Icon size={21} />
              <span className="desktop-nav-label">{label}</span>
              <span className="mobile-nav-label">{caption}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="little-note">
            <Heart size={22} />
            <p>
              Little moments.
              <br />
              Lifelong buddies.
            </p>
            <span>A little closer, every day.</span>
            <svg viewBox="0 0 150 40" aria-hidden="true">
              <path
                d="M15 30 Q35 5 55 23 T100 18 Q110 5 122 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path d="m119 13 7 5-8 4" fill="none" stroke="currentColor" />
            </svg>
          </div>
          <div className="profile">
            <span className="avatar">J</span>
            <div>
              Jamie<span>Your cozy corner</span>
            </div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span className="topbar-breadcrumb">
            Your world <span>/</span>{" "}
            {navigation.find((n) =>
              n.href === "/" ? path === "/" : path.startsWith(n.href),
            )?.caption || "Home"}
          </span>
          <div className="topbar-right">
            <span className="prototype-tag">
              A little world in the making <span>• Prototype</span>
            </span>
            <button
              className="icon-button notification-button"
              aria-label="Notifications"
              onClick={() => setNews(!news)}
            >
              <Bell size={19} />
              <i />
            </button>
            <span className="avatar small">J</span>
          </div>
          {news && (
            <div className="notification-popover">
              <strong>A little something for you</strong>
              <p>Pooh’s Little Professional outfit is ready to try.</p>
              <Link href="/shelf/pooh" onClick={() => setNews(false)}>
                Visit the wardrobe <ArrowUpRight size={14} />
              </Link>
              <p className="muted">These are sample notifications.</p>
            </div>
          )}
        </header>
        <main>{children}</main>
        <footer>
          Made for the little things that mean everything.
          <Heart size={12} />
          <span>Pocket Buddy</span>
        </footer>
      </div>
    </div>
  );
}
