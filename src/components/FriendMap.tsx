"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Heart, Trees } from "lucide-react";
import { friends } from "@/data/friends";
export function FriendMap() {
  const [selected, setSelected] = useState(friends[0]);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">
            <Compass size={13} /> GOOD COMPANY IS NEVER FAR
          </p>
          <h1>A neighborhood of little joys.</h1>
          <p>
            Follow the winding path. There’s a familiar face behind every door.
          </p>
        </div>
        <span className="pill">
          <span className="status-dot" />3 little homes to visit
        </span>
      </div>
      <div className="neighborhood">
        <svg
          className="map-landscape"
          viewBox="0 0 1100 640"
          preserveAspectRatio="xMidYMid slice"
          aria-label="A fictional illustrated neighborhood with winding paths, trees and a pond"
          role="img"
        >
          <rect width="1100" height="640" fill="#e4e6cf" />
          <path d="M0 110Q200 35 360 126T700 88 1100 100V0H0" fill="#d7dec1" />
          <path d="M0 495q200-150 403-15t697-40v200H0" fill="#d5dfbe" />
          <path
            d="M550 660q-40-145-190-204t-96-191q48-60 145-45m-58 221q202-22 239-164t218-62m-255 360q50-140 275-150"
            stroke="#f7edd6"
            fill="none"
            strokeWidth="43"
            strokeLinecap="round"
          />
          <path
            d="M550 660q-40-145-190-204t-96-191q48-60 145-45m-58 221q202-22 239-164t218-62m-255 360q50-140 275-150"
            stroke="#d7c5a2"
            fill="none"
            strokeWidth="1.5"
            strokeDasharray="5 9"
          />
          <ellipse cx="875" cy="500" rx="98" ry="48" fill="#c0d6cd" />
          <ellipse
            cx="875"
            cy="500"
            rx="79"
            ry="34"
            fill="none"
            stroke="#e0e6d4"
            strokeWidth="2"
          />
          <path d="m838 498 27-2m23 14 35-2" stroke="#e7e9d8" strokeWidth="2" />
          {[
            [100, 120],
            [180, 475],
            [990, 225],
            [450, 105],
            [658, 410],
            [1030, 568],
            [88, 330],
            [730, 98],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <ellipse cy="43" rx="31" ry="9" fill="#adba92" opacity=".25" />
              <path d="M0 42V0" stroke="#a38d6e" strokeWidth="7" />
              <path
                d="M-32 12 0-50 32 12z"
                fill={i % 2 ? "#98ad86" : "#abb993"}
              />
              <path d="m-27-8 27-51L27-8z" fill="#b3c19d" />
            </g>
          ))}
          {[
            [330, 550],
            [480, 280],
            [960, 380],
            [145, 205],
            [730, 555],
            [590, 100],
          ].map(([x, y], i) => (
            <g
              key={i}
              transform={`translate(${x} ${y})`}
              stroke="#a4ad86"
              fill="#f5e9bf"
            >
              <path d="M0 8V-4m14 14V0" />
              <circle cy="-7" r="5" />
              <circle cx="14" cy="-3" r="4" />
            </g>
          ))}
          <g transform="translate(470 470) rotate(-20)">
            <path d="M0 0h54v28H0z" fill="#c0a581" />
            <path d="M0 8h54M0 18h54" stroke="#e0c6a2" strokeWidth="3" />
            <path d="M5 28v12m44-12v12" stroke="#a58e6d" strokeWidth="4" />
          </g>
        </svg>
        <div className="map-label">
          <Trees size={19} />
          <span>
            Willow Lane<small>A tiny, make-believe neighborhood</small>
          </span>
        </div>
        {friends.map((friend, i) => (
          <button
            key={friend.id}
            aria-label={`Select ${friend.room}`}
            aria-pressed={selected.id === friend.id}
            className={`friend-house house-${i} ${selected.id === friend.id ? "selected" : ""}`}
            onClick={() => setSelected(friend)}
          >
            <svg viewBox="0 0 170 150" aria-hidden="true">
              <ellipse
                cx="85"
                cy="136"
                rx="69"
                ry="10"
                fill="#8a9c76"
                opacity=".16"
              />
              <path
                d="M30 64h110v68H30z"
                fill="#f4e4c6"
                stroke="#b9a384"
                strokeWidth="2"
              />
              <path
                d={i === 1 ? "M17 65 55 20h61l39 45z" : "m17 0 68-55 68 55z"}
                transform={i === 1 ? "" : "translate(0 65)"}
                fill={friend.color}
                stroke="#ad8c75"
                strokeWidth="2"
              />
              <path d="M72 132V95q13-16 26 0v37" fill="#b09b7a" />
              <rect
                x="41"
                y="83"
                width="22"
                height="25"
                rx="3"
                fill="#c3d6c6"
                stroke="#b19c7d"
                strokeWidth="2"
              />
              <path d="M52 84v23m-10-12h20" stroke="#f6ecd7" strokeWidth="3" />
              <rect
                x="108"
                y="83"
                width="22"
                height="25"
                rx="3"
                fill="#c3d6c6"
                stroke="#b19c7d"
                strokeWidth="2"
              />
              <path d="M119 84v23m-10-12h20" stroke="#f6ecd7" strokeWidth="3" />
              <rect x="118" y="24" width="15" height="29" fill={friend.color} />
              <path d="M33 132h104" stroke="#a68c69" strokeWidth="4" />
              <g fill="#94a47e">
                <circle cx="28" cy="124" r="13" />
                <circle cx="145" cy="124" r="14" />
              </g>
            </svg>
            <span>
              <i className="status-dot" />
              {friend.room}
            </span>
          </button>
        ))}
        <div className="map-compass">
          <Compass size={34} strokeWidth={1} />
          <span>Wander a little.</span>
        </div>
      </div>
      <div className="visit-preview">
        <span className="friend-avatar" style={{ background: selected.color }}>
          {selected.name[0]}
        </span>
        <div>
          <span className="eyebrow">A DOOR IS ALWAYS OPEN</span>
          <h2>{selected.room}</h2>
          <p>{selected.note}</p>
        </div>
        <Link href={`/map/${selected.id}`} className="primary-button">
          Pop in for a visit
          <ArrowRight size={16} />
        </Link>
      </div>
      <p className="below-note">
        <Heart size={13} />
        Friend visits and messages are simulated, just for this little
        prototype.
      </p>
    </>
  );
}
