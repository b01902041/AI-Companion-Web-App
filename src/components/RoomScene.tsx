"use client";
import { Moon, Sun, MoveUpRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { AnimatedPlush } from "./AnimatedPlush";
import { Plush, Emotion } from "@/data/types";
function RoomIllustration() {
  return (
    <svg
      className="room-art"
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      aria-label="An illustrated cozy room with a sofa, window, bookshelf, plants and a soft rug"
      role="img"
    >
      <defs>
        <linearGradient id="wall" x2="0" y2="1">
          <stop stopColor="#f5e8d5" />
          <stop offset="1" stopColor="#eee0c9" />
        </linearGradient>
        <linearGradient id="floor" x2="0" y2="1">
          <stop stopColor="#dbbc95" />
          <stop offset="1" stopColor="#ebd0ad" />
        </linearGradient>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#bed6cd" />
          <stop offset="1" stopColor="#e7ead7" />
        </linearGradient>
        <linearGradient id="couch" x2="0" y2="1">
          <stop stopColor="#bdc5a1" />
          <stop offset="1" stopColor="#99a57d" />
        </linearGradient>
        <pattern
          id="wallpaper"
          width="50"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <path d="m24 22 2 2-2 2-2-2z" fill="#cdb89c" opacity=".28" />
        </pattern>
        <filter id="shadow">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <rect width="1000" height="420" fill="url(#wall)" />
      <rect width="1000" height="420" fill="url(#wallpaper)" />
      <path d="M0 0h78v420L0 460" fill="#e5d3b9" opacity=".55" />
      <path d="M920 0h80v460l-80-40" fill="#e9dac3" />
      <path d="M0 420h1000v180H0" fill="url(#floor)" />
      <path d="M0 420h1000v11H0" fill="#b69a78" />
      <path d="M0 416h1000v8H0" fill="#f6e9d5" />
      <g stroke="#c5a680" strokeWidth="1.4" opacity=".55">
        <path d="m150 430-85 170m250-170-45 170m240-170 15 170m185-170 75 170M0 473h1000M0 539h1000M160 473v66m283 0v61m280-127v66" />
      </g>
      <path d="m240 290 155 14 270 230-190 7z" fill="#fff8df" opacity=".22" />
      <g stroke="#b29a79" strokeWidth="3">
        <rect x="160" y="85" width="213" height="224" rx="70" fill="#dfc9a8" />
        <rect
          x="174"
          y="99"
          width="185"
          height="197"
          rx="61"
          fill="url(#sky)"
        />
        <path
          d="M175 247q50-37 91-5t93-14v68H175"
          fill="#aebb9d"
          stroke="none"
        />
        <path d="M175 266q78-21 184 4v26H175" fill="#ced1ae" stroke="none" />
        <path d="M267 100v195M175 199h183" stroke="#f4e7ce" strokeWidth="10" />
        <path d="M151 302h231v11H151z" fill="#e0c5a2" />
        <path
          d="M145 80q-28 110-5 202l33 3q-17-110 11-205zM356 80q36 110 5 203l32-2q24-107-8-201z"
          fill="#f8efde"
          stroke="#e4d3b8"
          strokeWidth="2"
        />
        <path
          d="M137 79h258"
          stroke="#a68b6c"
          strokeLinecap="round"
          strokeWidth="7"
        />
      </g>
      <g>
        <ellipse
          cx="502"
          cy="504"
          rx="239"
          ry="57"
          fill="#927554"
          opacity=".13"
          filter="url(#shadow)"
        />
        <ellipse
          cx="503"
          cy="505"
          rx="225"
          ry="58"
          fill="#e7c4ad"
          stroke="#d7ae94"
          strokeWidth="2"
        />
        <ellipse
          cx="503"
          cy="505"
          rx="208"
          ry="48"
          fill="none"
          stroke="#f6dac3"
          strokeWidth="3"
        />
        <ellipse
          cx="503"
          cy="505"
          rx="191"
          ry="39"
          fill="none"
          stroke="#d6ad94"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
      </g>
      <g stroke="#85916f" strokeWidth="2">
        <path d="m357 426-3 23m237-23 4 23" stroke="#9c7f5f" strokeWidth="10" />
        <rect
          x="328"
          y="309"
          width="293"
          height="114"
          rx="31"
          fill="url(#couch)"
        />
        <path d="M350 372q122-16 248 0v56H350z" fill="#b8c19c" />
        <rect x="317" y="355" width="40" height="80" rx="16" fill="#a2ae86" />
        <rect x="593" y="355" width="40" height="80" rx="16" fill="#a2ae86" />
        <path d="M356 410h237m-117-34v34" fill="none" />
        <rect
          x="367"
          y="329"
          width="65"
          height="56"
          rx="12"
          fill="#e4c1a1"
          stroke="#d3ac8a"
          transform="rotate(-12 400 357)"
        />
        <path d="m386 342 20 28m-26-8 28-13" stroke="#edcfb5" />
        <path d="m539 329 44 4 5 53-55 1z" fill="#f4ead1" stroke="#d8cbb0" />
        <path
          d="m543 338 36 5m-37 7 38 5m-38 7 39 5m-39 7 38 4"
          stroke="#d7ac91"
          strokeWidth="3"
        />
        <path
          d="M453 315q31-5 49 5l-4 104-52 1z"
          fill="#e4c783"
          stroke="#cfb271"
        />
        <path
          d="m456 323 41 3m-42 7 41 3m-42 7 41 3m-42 7 41 3m-42 7 41 3m-42 7 41 3m-42 7 41 3"
          stroke="#f2dda6"
        />
      </g>
      <g stroke="#b08f69" strokeWidth="2">
        <rect x="732" y="247" width="140" height="185" rx="4" fill="#c9aa80" />
        <path d="M743 259h118v55H743zm0 69h118v85H743z" fill="#b89b76" />
        <path d="M738 318h127v10H738" fill="#e1c39a" />
        <g stroke="none">
          <rect x="750" y="271" width="16" height="43" rx="2" fill="#9aab8c" />
          <rect x="768" y="263" width="14" height="51" rx="2" fill="#e7d7b0" />
          <rect x="785" y="274" width="11" height="40" rx="2" fill="#cf9e8c" />
          <rect
            x="800"
            y="270"
            width="14"
            height="44"
            rx="2"
            fill="#e3bc7d"
            transform="rotate(-9 800 314)"
          />
          <rect x="832" y="288" width="22" height="26" rx="7" fill="#e3d7ba" />
          <path d="M747 380h59v31h-59z" fill="#c3b18c" />
          <path
            d="m748 383 56 0m-55 7h55m-55 7h55m-55 7h55"
            stroke="#e4d0ad"
            strokeWidth="2"
          />
          <rect x="820" y="346" width="27" height="64" rx="2" fill="#9ba48a" />
          <rect x="851" y="354" width="9" height="56" rx="1" fill="#ddbd91" />
        </g>
        <rect x="766" y="210" width="36" height="37" rx="5" fill="#ceab89" />
        <path
          d="M782 222v-53m0 26q-29-27-33-9t33 23m0-21q24-32 31-16t-31 30m0-19q-23-32-28-19t28 34"
          stroke="#7d9270"
          fill="#9cab83"
        />
        <rect
          x="822"
          y="202"
          width="32"
          height="45"
          rx="2"
          fill="#e9d7af"
          transform="rotate(6 838 224)"
        />
        <path d="m830 235 8-21 8 21" fill="#bf947c" stroke="none" />
      </g>
      <g stroke="#a58b66" strokeWidth="3">
        <path d="M690 414V264" />
        <ellipse cx="690" cy="420" rx="29" ry="7" fill="#bfa27c" />
        <path d="m660 218 60 0 16 49h-92z" fill="#f0dba3" stroke="#d0b77d" />
        <path
          d="M666 221v43m12-43v43m13-43v43m13-43v43m10-43v43"
          stroke="#e1c68c"
          strokeWidth="1"
        />
      </g>
      <g stroke="#8a956e" strokeWidth="3">
        <path
          d="M153 403q3-63-23-97m25 80q27-65 46-62m-49 49q-38-49-54-30m53 36q-4-79 8-86"
          fill="none"
        />
        <path
          d="M130 332q-34-8-24-34 29-4 24 34m52 13q-3-35 28-31 5 24-28 31m-51 19q-41 8-36-22 26-5 36 22m26-43q-17-30 9-38 18 22-9 38"
          fill="#a4b18b"
        />
        <path d="m124 397 55 0-9 48h-36z" fill="#c59a80" stroke="#ae856d" />
        <path d="M121 396h61v10h-61z" fill="#d6ae90" stroke="#b48f73" />
      </g>
      <g stroke="#b89776" strokeWidth="2">
        <rect
          x="449"
          y="115"
          width="75"
          height="89"
          rx="3"
          fill="#d4b28a"
          transform="rotate(-4 487 160)"
        />
        <rect
          x="457"
          y="123"
          width="59"
          height="73"
          fill="#f4e9d0"
          transform="rotate(-4 487 160)"
        />
        <path
          d="m476 176 1-32m-1 14q-23-17-17-23 20-4 17 23m2 0q24-22 25-8-9 16-25 8"
          fill="#a4af8b"
          stroke="#a4af8b"
        />
        <rect x="555" y="148" width="43" height="47" rx="2" fill="#ecd8b4" />
        <path d="m564 178 11-18 12 18" fill="#c59a7d" stroke="none" />
        <circle cx="582" cy="159" r="4" fill="#e2bd77" stroke="none" />
      </g>
      <g fill="#b59b77" opacity=".6">
        <path d="m439 85 2-6 2 6 6 2-6 2-2 6-2-6-6-2z" />
        <path d="m831 133 2-6 2 6 6 2-6 2-2 6-2-6-6-2z" />
      </g>
    </svg>
  );
}
export function RoomScene({
  plush,
  onChat,
  emotion = "idle",
  visiting = false,
}: {
  plush: Plush;
  onChat?: () => void;
  emotion?: Emotion;
  visiting?: boolean;
}) {
  const [night, setNight] = useState(false);
  return (
    <section className={`room-scene ${night ? "night" : ""}`}>
      <RoomIllustration />
      <div className="room-scene-top">
        <span className="room-label">
          <span className="status-dot" />
          {visiting ? "A friend’s cozy corner" : `${plush.name}’s cozy corner`}
        </span>
        <button
          className="scene-mode"
          onClick={() => setNight(!night)}
          aria-label={night ? "Switch to daytime" : "Switch to evening"}
        >
          {night ? <Moon size={16} /> : <Sun size={17} />}
          <span>{night ? "Soft evening" : "A slow afternoon"}</span>
        </button>
      </div>
      <div className="room-plush">
        <div className="speech-bubble">
          {visiting
            ? "A visitor! Make yourself at home."
            : night
              ? "One more little story before bed?"
              : "Oh, you’re home! I missed you."}
          <HeartDoodle />
        </div>
        <AnimatedPlush plush={plush} emotion={emotion} onClick={onChat} />
        <span className="plush-shadow" />
      </div>
      <div className="room-caption">
        <span>
          <Sparkles size={13} /> A little place to just be.
        </span>
        {onChat && (
          <button onClick={onChat}>
            Tap {plush.name} to say hello <MoveUpRight size={14} />
          </button>
        )}
      </div>
    </section>
  );
}
function HeartDoodle() {
  return (
    <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true">
      <path
        d="M10 16S1 10 3 5q3-4 7 1 4-5 7-1 2 5-7 11"
        fill="none"
        stroke="#c48f7c"
        strokeWidth="1.6"
      />
    </svg>
  );
}
