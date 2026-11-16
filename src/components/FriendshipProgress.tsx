import { Heart, Flame } from "lucide-react";
import { Plush } from "@/data/types";
export function FriendshipProgress({ plush }: { plush: Plush }) {
  const stage =
    plush.friendshipLevel >= 10
      ? "Best friends"
      : plush.friendshipLevel >= 5
        ? "Close buddies"
        : plush.friendshipLevel >= 3
          ? "Getting closer"
          : "New friends";
  return (
    <div className="friendship-progress">
      <div className="progress-heading">
        <span>
          <Heart size={16} /> {stage}
        </span>
        <strong>Lv. {plush.friendshipLevel}</strong>
      </div>
      <div
        role="progressbar"
        aria-label="Friendship progress"
        aria-valuenow={plush.friendshipXP}
        aria-valuemin={0}
        aria-valuemax={100}
        className="progress-track"
      >
        <span style={{ width: `${plush.friendshipXP}%` }} />
      </div>
      <div className="progress-caption">
        <span>{plush.friendshipXP} / 100 friendship</span>
        <span>Level {plush.friendshipLevel + 1} is a little closer</span>
      </div>
    </div>
  );
}
export function StreakIndicator({ days }: { days: number }) {
  return (
    <span className="streak">
      <Flame size={15} />
      {days} days together
    </span>
  );
}
export function TopicAffinity({ topics }: { topics: Plush["topicAffinity"] }) {
  return (
    <div className="topic-list">
      {topics.map((topic) => (
        <div key={topic.name}>
          <div>
            <span>
              <i style={{ background: topic.color }} />
              {topic.name}
            </span>
            <span>{topic.value}%</span>
          </div>
          <div className="topic-track">
            <span
              style={{ width: `${topic.value}%`, background: topic.color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
