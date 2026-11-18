import Image from "next/image";
import { Plush } from "@/data/types";
export function OutfitArt({ id }: { id: string }) {
  if (id === "jersey")
    return (
      <svg viewBox="0 0 100 110" aria-hidden="true">
        <path
          d="M25 8h15c0 18 20 18 20 0h15l2 24 13 13-6 57H16l-6-57 13-13z"
          fill="#298bfa"
          stroke="#352b21"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <text
          x="50"
          y="78"
          textAnchor="middle"
          fill="white"
          fontFamily="monospace"
          fontSize="42"
          fontWeight="700"
        >
          30
        </text>
      </svg>
    );
  return (
    <svg viewBox="0 0 100 110" aria-hidden="true">
      <path
        d="m27 25-20 24 15 14 9-10v49h40V53l9 10 14-14-20-24z"
        fill="#fffdf5"
        stroke="#352b21"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M24 14h52l-8 24-18-9-18 9z"
        fill="#89b341"
        stroke="#352b21"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function BuddyArtwork({
  plush,
  src,
  priority = false,
  sizes = "30vw",
}: {
  plush: Plush;
  src?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div className={`buddy-artwork artwork-${plush.id}`}>
      <Image
        src={src || plush.image}
        alt={plush.name}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
      />
      {plush.outfitId && (
        <span className={`wearable wearable-${plush.outfitId}`}>
          <OutfitArt id={plush.outfitId} />
        </span>
      )}
    </div>
  );
}
