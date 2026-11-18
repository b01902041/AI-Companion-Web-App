import type { Metadata } from "next";
import "./globals.css";
import "./refinements.css";
import "./room-updates.css";
import { BuddyProvider } from "@/components/BuddyProvider";
import { AppShell } from "@/components/AppShell";
export const metadata: Metadata = {
  title: "Pocket Buddy — A little closer, every day",
  description:
    "A cozy little world for your favorite plush companions. An interactive UI prototype.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <BuddyProvider>
          <AppShell>{children}</AppShell>
        </BuddyProvider>
      </body>
    </html>
  );
}
