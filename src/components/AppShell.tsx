"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";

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
        <Link href="/welcome" className="design-nav-brand" aria-label="Plush Companion website">
          <Image src="/art/landing-logo-7ec7f3c9ba.png" alt="" width={44} height={44} />
          <span>Plush<br />Companion</span>
        </Link>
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
        <Link href="/about" className="design-nav-button" aria-label="ABOUT" aria-current={path === "/about" || path === "/privacy" ? "page" : undefined}><Image className="about-info-icon" src="/art/circle-info-fill-sharp.svg" alt="" width={24} height={24} /><span>ABOUT</span></Link>
      </nav>
      <main key={path} className="design-main page-transition">
        {children}
      </main>
    </div>
  );
}
