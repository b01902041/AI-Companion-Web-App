import { Heart, Star, Sprout } from "lucide-react";
import { memories } from "@/data/memories";
export function MemoryTimeline() {
  const icons = [Heart, Star, Sprout];
  return (
    <div className="memory-timeline">
      {memories.map((memory, i) => {
        const Icon = icons[i];
        return (
          <article key={memory.title}>
            <span className="memory-icon">
              <Icon size={19} />
            </span>
            <div>
              <span className="eyebrow">{memory.date}</span>
              <h3>{memory.title}</h3>
              <p>{memory.text}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
