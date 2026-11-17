"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Plus, Check } from "lucide-react";
import { plushies } from "@/data/plushies";
import { useBuddies } from "./BuddyProvider";
export function CreateBuddyFlow() {
  const [template, setTemplate] = useState("clover"),
    [name, setName] = useState("");
  const { addBuddy, notify } = useBuddies();
  const router = useRouter();
  const selected = plushies.find((p) => p.id === template)!;
  return (
    <section className="create-cozy">
      <Link className="cozy-back-link" href="/shelf">
        <ArrowLeft size={20} />
        Back to your buddies
      </Link>
      <header className="cozy-heading">
        <span className="cozy-kicker">ONE MORE LITTLE FRIEND</span>
        <h1>Someone new to love.</h1>
        <p>Pick a plush. Give them a name. Make them at home.</p>
      </header>
      <div className="create-cozy-card">
        <div className="create-portrait">
          <Image
            src={selected.image}
            alt={`Your new ${selected.name} plush`}
            width={260}
            height={300}
            priority
          />
          <span className="design-hand">
            {name.trim() || "Hello, little one."}
          </span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            const id = addBuddy(name.trim(), template);
            notify(`${name.trim()} is home!`);
            router.push(`/shelf/${id}`);
          }}
        >
          <h2>Choose your plush</h2>
          <div className="create-choices">
            {plushies.map((p) => (
              <button
                type="button"
                key={p.id}
                aria-label={`Select ${p.name} plush`}
                aria-pressed={template === p.id}
                onClick={() => setTemplate(p.id)}
              >
                <Image src={p.image} alt="" width={65} height={70} />
                {template === p.id && <Check size={16} />}
              </button>
            ))}
          </div>
          <label htmlFor="buddy-name">What’s their name?</label>
          <input
            id="buddy-name"
            aria-label="My buddy’s name"
            placeholder="A name just for them…"
            maxLength={24}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <button className="cozy-button" type="submit" disabled={!name.trim()}>
            <Plus size={20} />
            Welcome {name.trim() || "buddy"} home
          </button>
          <p className="create-footnote">
            Choose from the illustrated collection. Saved for this visit.
          </p>
        </form>
      </div>
    </section>
  );
}
