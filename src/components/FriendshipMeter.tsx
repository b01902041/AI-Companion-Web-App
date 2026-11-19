"use client";
import { useEffect, useRef, useState } from "react";
import { Plush } from "@/data/types";
import { HeartLevel } from "./AppShell";
export function FriendshipMeter({
  plush,
  className = "",
}: {
  plush: Plush;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null),
    track = useRef<HTMLDivElement>(null),
    probe = useRef<HTMLSpanElement>(null);
  const [geometry, setGeometry] = useState({ width: 0, heart: 24, label: 24 });
  const value = plush.friendshipXP;
  const afterFill =
    geometry.width === 0
      ? value < 40
      : (geometry.width * value) / 100 < geometry.heart + geometry.label + 10;
  useEffect(() => {
    const bar = track.current,
      label = probe.current,
      container = root.current;
    if (!bar || !label || !container) return;
    const observer = new ResizeObserver(() => {
      const box = bar.getBoundingClientRect();
      const heart = container
        .querySelector(".design-heart")
        ?.getBoundingClientRect();
      const next = {
        width: box.width,
        heart: heart ? Math.max(0, heart.right - box.left) : 24,
        label: label.getBoundingClientRect().width,
      };
      setGeometry((previous) =>
        previous.width === next.width &&
        previous.heart === next.heart &&
        previous.label === next.label
          ? previous
          : next,
      );
    });
    observer.observe(bar);
    observer.observe(label);
    return () => observer.disconnect();
  }, []);
  return (
    <div
      ref={root}
      className={`friendship-meter ${className} ${afterFill ? "value-after-fill" : ""}`}
      aria-label={`Friendship level ${plush.friendshipLevel}, ${value}%`}
    >
      <div
        ref={track}
        className="design-progress"
        role="progressbar"
        aria-label="Friendship"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <span style={{ width: `${value}%` }}>
          {!afterFill ? `${value}%` : ""}
        </span>
        {afterFill && (
          <b
            className="meter-trailing-value"
            style={{ left: `max(calc(${value}% + 6px), ${geometry.heart + 4}px)` }}
          >
            {value}%
          </b>
        )}
      </div>
      <HeartLevel level={plush.friendshipLevel} />
      <span
        ref={probe}
        className="meter-value-probe"
        data-value={`${value}%`}
        aria-hidden="true"
      />
    </div>
  );
}
