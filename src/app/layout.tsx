import type { Metadata } from "next";
import "./globals.css";
import "./refinements.css";
import "./room-updates.css";
import "./profile.css";
import "./auth.css";
import "./landing.css";
import { BuddyProvider } from "@/components/BuddyProvider";
import { AppShell } from "@/components/AppShell";
export const metadata: Metadata = {
  title: "AI Companion",
  description:
    "A cozy little world for your favorite plush companions. Conversations and memories with your own plush companion.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <BuddyProvider>
          <AppShell>{children}</AppShell>
        </BuddyProvider>
      </body>
    </html>
  );
}
