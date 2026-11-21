import Image from "next/image";
import { Plush } from "@/data/types";
import { buddyImage } from "@/data/wardrobe";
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
        src={buddyImage(plush, src)}
        unoptimized={plush.image.startsWith("http")}
        alt={plush.name}
        fill
        sizes={sizes}
        priority={priority}
        draggable={false}
      />
    </div>
  );
}
