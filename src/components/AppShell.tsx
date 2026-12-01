"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Info } from "lucide-react";

const navigation = [
  { href: "/", label: "HOME", image: "/art/home.svg" },
  { href: "/shelf", label: "BUDDIES", image: "/art/teddy-bear.svg" },
  { href: "/map", label: "FRIENDS", image: "/art/signpost-2-bold.svg" },
];
export function HeartLevel({ level }: { level: number }) {
  return (
    <span className="design-heart">
      <Image src="/art/heart.svg" alt="" width={48} height={48} />
      <strong>{level}</strong>
    </span>
  );
}
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const profile = path.startsWith("/shelf/");
  const scene = path === "/" || path === "/shelf" || /^\/map\/.+/.test(path);
  if (path === "/welcome") return <>{children}</>;
  return (
    <div
      className={`design-app ${scene ? "scene-page" : "content-page"} ${profile ? "profile-page" : ""}`}
    >
      <nav className="design-nav" aria-label="Main navigation">
        {navigation.map(({ href, label, image }) => (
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
            <Image src={image} alt="" width={42} height={42} />
            <span>{label}</span>
          </Link>
        ))}
        <button
          onClick={() => {
            router.push("/account");
          }}
          className="design-nav-button"
          type="button"
          aria-label="ME"
          aria-current={path === "/account" ? "page" : undefined}
        >
          <Image src="/art/user-bold.svg" alt="" width={42} height={42} />
          <span>ME</span>
        </button>
        <Link href="/about" className="design-nav-button" aria-label="ABOUT" aria-current={path === "/about" || path === "/privacy" ? "page" : undefined}><Info size={32} strokeWidth={2.8} /><span>ABOUT</span></Link>
      </nav>
      <main key={path} className="design-main page-transition">
        {children}
      </main>
    </div>
  );
}
