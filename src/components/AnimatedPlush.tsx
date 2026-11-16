"use client";
/* Local, replaceable PNG artwork is intentionally rendered as a single animated image. */
import { motion, useReducedMotion } from "motion/react";
import { Plush, Emotion } from "@/data/types";
const movements = {
  idle: { y: [0, -3, 0], rotate: [-1, 1, -1] },
  happy: { y: [0, -12, 0, -6, 0], rotate: [0, -3, 3, 0] },
  excited: { y: [0, -20, 0], scale: [1, 1.04, 1] },
  shy: { rotate: [0, -7, 4, 0] },
  sleepy: { rotate: [-2, 1, -2], y: [0, 2, 0] },
  tap: { scaleX: [1, 1.09, 0.96, 1], scaleY: [1, 0.9, 1.04, 1] },
};
export function AnimatedPlush({
  plush,
  emotion = "idle",
  onClick,
  className = "",
}: {
  plush: Plush;
  emotion?: Emotion;
  onClick?: () => void;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const content = (
    <motion.img
      key={emotion}
      src={
        plush.skins.find((s) => s.id === plush.currentSkin)?.image ||
        plush.image
      }
      alt={`${plush.name}, a plush companion`}
      animate={reduced ? {} : movements[emotion]}
      transition={{
        duration: emotion === "idle" || emotion === "sleepy" ? 4 : 0.85,
        repeat: emotion === "idle" || emotion === "sleepy" ? Infinity : 0,
        ease: "easeInOut",
      }}
      draggable={false}
    />
  );
  return (
    <div className={`animated-plush outfit-${plush.currentSkin} ${className}`}>
      {onClick ? (
        <button
          className="plush-button"
          onClick={onClick}
          aria-label={`Chat with ${plush.name}`}
        >
          {content}
        </button>
      ) : (
        content
      )}
      {plush.currentSkin !== "classic" && (
        <span className="outfit-decoration" aria-hidden="true">
          {plush.currentSkin === "professional"
            ? "✧"
            : plush.currentSkin === "lovebug"
              ? "♡"
              : plush.currentSkin === "sleepy"
                ? "☾"
                : "✦"}
        </span>
      )}
    </div>
  );
}
