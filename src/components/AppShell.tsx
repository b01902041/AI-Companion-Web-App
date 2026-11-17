"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Signpost, Heart } from "lucide-react";
const navigation = [
  { href: "/", label: "HOME", icon: null },
  { href: "/shelf", label: "BUDDY", icon: null },
  { href: "/map", label: "FRIEND", icon: Signpost },
];
export function HeartLevel({ level }: { level: number }) {
  return (
    <span className="design-heart">
      <Heart fill="white" strokeWidth={1.7} />
      <strong>{level}</strong>
    </span>
  );
}
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const profile = path.startsWith("/shelf/");
  const scene = path === "/" || path === "/shelf";
  return (
    <div
      className={`design-app ${scene ? "scene-page" : "content-page"} ${profile ? "profile-page" : ""}`}
    >
      {!profile && (
        <nav className="design-nav" aria-label="Main navigation">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-label={label}
              aria-current={
                (href === "/" ? path === "/" : path.startsWith(href))
                  ? "page"
                  : undefined
              }
              className="design-nav-button"
            >
              {href === "/" ? (
                <Image src="/art/home.svg" alt="" width={42} height={42} />
              ) : Icon ? (
                <Icon size={42} strokeWidth={3.8} />
              ) : (
                <Image
                  src="/art/teddy-bear.svg"
                  alt=""
                  width={42}
                  height={42}
                />
              )}
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      )}
      <main className="design-main">{children}</main>
    </div>
  );
}
