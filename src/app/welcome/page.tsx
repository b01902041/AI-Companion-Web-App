"use client";
import { useRouter } from "next/navigation";
import { LandingPage } from "@/components/LandingPage";
export default function WelcomePage() {
  const router = useRouter();
  return <LandingPage onGuest={() => router.replace("/")} />;
}
