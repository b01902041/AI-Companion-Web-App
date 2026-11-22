"use client";
import { useState } from "react";
import type { Plush } from "@/data/types";
import { useCloudAccount } from "./CloudBuddyProvider";
export function CharacterGeneration({ plush }: { plush: Plush }) {
  const account = useCloudAccount();
  const [busy, setBusy] = useState(false);
  if (!account || !plush.artStatus || plush.artStatus === "ready") return null;
  return <div className="character-generation" role="status">
    <strong>{busy ? "Drawing your little companion…" : "Let’s draw your buddy."}</strong>
    <p>{account.artErrors[plush.id] || (busy ? "This can take a few minutes. Your original photo is safely saved." : "Turn your photo into a character in the same cozy style as our buddies.")}</p>
    <button className="cozy-button" disabled={busy} onClick={async () => {
      setBusy(true);
      try { await account.generateCharacter(plush.id); } catch { /* Provider shows a safe, actionable error. */ }
      finally { setBusy(false); }
    }}>{busy ? "Drawing…" : plush.artStatus === "processing" ? "Check character" : "Create illustrated character"}</button>
  </div>;
}
