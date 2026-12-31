"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  FileHeart,
  Gift,
  Heart,
  MessageCircle,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./NewYear2027SohSohDemo.module.css";

type Stage = "inbox" | "intro" | "warp" | "galaxy" | "card";
type BurstKind = "heart" | "gold" | "mix";

interface Letter {
  title: string;
  message: string;
  art: number;
}

interface GalaxyParticle {
  r: number;
  theta: number;
  y3: number;
  size: number;
  alpha: number;
  color: string;
  twinkle: number;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface WarpRay {
  angle: number;
  dist: number;
  speed: number;
  width: number;
  gold: boolean;
}

interface OrbitNode {
  kind: "phrase" | "charm";
  label: string;
  art: number;
  radius: number;
  phase: number;
  y3: number;
  speed: number;
  letter: number;
}

interface EngineApi {
  startWarp: (onDone: () => void) => void;
  launchBurst: (kind?: BurstKind, x?: number, y?: number) => void;
  launchVolley: () => void;
  redraw: () => void;
}

const PHRASES = [
  "MY FAVORITE PERSON",
  "I LOVE YOU, SOH SOH",
  "YOU & ME IN 2027",
  "FROM TODAY, FOREVER",
  "MANY YEARS TOGETHER",
  "ALWAYS BY YOUR SIDE",
  "MY SAFE HOME",
  "ENDLESS LOVE FOR YOU",
  "SO GRATEFUL YOU EXIST",
  "MY WHOLE UNIVERSE",
  "YOU MEAN EVERYTHING TO ME",
  "365 DAYS WITH YOU",
  "HOLDING YOUR HAND ALWAYS",
  "ONE MORE YEAR WITH YOU",
  "FOREVER & ALWAYS",
  "STILL FALLING FOR YOU",
  "MY BRIGHTEST BLESSING",
  "TOGETHER IN EVERY SEASON",
  "LOVE YOU BEYOND WORDS",
  "MY HEART IS YOURS",
  "CHEERS TO US",
  "EVERY TOMORROW WITH YOU",
  "MY SWEETEST HAPPINESS",
  "ONLY YOU IN MY HEART",
];

const CHARM_KINDS = ["snowflake", "bow", "year", "infinity", "balloon", "flutes", "gift", "moon", "star", "rose", "heart", "snowflake", "bow", "year"];

const ORBIT_NODES: OrbitNode[] = [
  ...PHRASES.map((label, index) => ({
    kind: "phrase" as const,
    label,
    art: -1,
    radius: 205 + (index % 5) * 54,
    phase: (index / PHRASES.length) * Math.PI * 2,
    y3: ((index % 5) - 2) * 26,
    speed: 0.72 + (index % 4) * 0.12,
    letter: index % 8,
  })),
  ...CHARM_KINDS.map((kind, index) => ({
    kind: "charm" as const,
    label: kind,
    art: index,
    radius: 185 + (index % 4) * 66,
    phase: (index / CHARM_KINDS.length) * Math.PI * 2 + 0.24,
    y3: ((index % 3) - 1) * 44,
    speed: 0.85 + (index % 3) * 0.16,
    letter: (index * 3 + 1) % 8,
  })),
];

const LETTERS: Letter[] = [
  {
    title: "Forever With You",
    art: 0,
    message:
      "The calendar turns and a brand-new year begins, Soh Soh, yet my deepest certainty never changes: from today onward, through 2027 and for countless years to come, I want to walk through every single chapter of life holding your hand. Whether the days are bright or stormy, ordinary or unforgettable, my favorite place will always be right beside you.",
  },
  {
    title: "You Are My Home",
    art: 1,
    message:
      "In this 2027—and every year after—may we never lose the peace we find in each other's eyes. No matter where life leads or how busy the world gets, you are my safe refuge, my quiet comfort, and my home. Being with you makes everything softer, warmer, and brighter just because you are there.",
  },
  {
    title: "How Deeply I Love You",
    art: 2,
    message:
      "I love you more than words on any glowing screen could ever hold, Soh Soh. I love you in the big moments we celebrate and in the tiny quiet ones—your laugh, your warmth, the way you brighten my mood without even trying. Loving you isn't just a feeling I have; it's the most precious part of who I am, growing deeper every single day.",
  },
  {
    title: "How Much You Mean to Me",
    art: 3,
    message:
      "You have no idea how important you are to me. Before I even realize it, you are my first thought in the morning and the calmest thought before I sleep. You turn ordinary days into memories I want to keep forever. To me, you aren't just someone special—you are my whole heart, my brightest blessing, and the most irreplaceable person in my universe.",
  },
  {
    title: "I Always Want to Be With You",
    art: 4,
    message:
      "What I wish for most isn't grand or complicated—I simply want to be with you. I want to share slow mornings, late-night talks, silly jokes, celebrations, quiet silences, and every season yet to come. Even when time rushes forward, just staying close to you makes every moment feel worth treasuring.",
  },
  {
    title: "From Today, Through Many Years",
    art: 5,
    message:
      "Here's my promise starting today: I don't just want you for 2027. I want 2028, 2030, and decades beyond—still laughing together, still cheering each other on, still loving each other with the same full heart. Whatever the future holds, I want every tomorrow to have your name written beside mine.",
  },
  {
    title: "All the Little Things About You",
    art: 6,
    message:
      "I adore every little detail that makes you uniquely Soh Soh—your sweetness, your gentle smile, the spark in your voice, and the way you make my heart flutter all over again every time I see you. Thank you for being wonderfully, completely you, and for letting me love you.",
  },
  {
    title: "My New Year Promise to You",
    art: 7,
    message:
      "Happy New Year, my dearest Soh Soh. From today and for all the years ahead, I promise to stand beside you with patience, loyalty, laughter, and endless love. I promise to listen, to care for your heart gently, to hold you tight when life feels heavy, and to keep reminding you how deeply cherished you are. Thank you for existing—I love you endlessly, today, throughout 2027, and forever.",
  },
];

const CENTERPIECES = ["Heart", "2027", "I Love You", "Forever ∞"] as const;
const GALAXY_COLORS = ["#FACC15", "#FEF08A", "#F59E0B", "#F472B6", "#FBCFE8", "#C084FC", "#FFFFFF"];
const FIREWORK_COLORS = ["#FACC15", "#FEF08A", "#F59E0B", "#F472B6", "#FDA4AF", "#FFFFFF", "#BAE6FD"];
const TILT = 0.36;
const FOV = 540;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function project(x3: number, y3: number, z3: number, spin: number, cx: number, cy: number, zoom: number) {
  const cs = Math.cos(spin);
  const sn = Math.sin(spin);
  const rx = x3 * cs - z3 * sn;
  const rz = x3 * sn + z3 * cs;
  const ry = y3 * Math.cos(TILT) - rz * Math.sin(TILT);
  const dz = y3 * Math.sin(TILT) + rz * Math.cos(TILT);
  const perspective = FOV / (FOV + dz + 260);
  return {
    sx: cx + rx * perspective * zoom,
    sy: cy + ry * perspective * zoom,
    dz,
  };
}

function createGalaxyParticles(): GalaxyParticle[] {
  const rand = seededRandom(20270101);
  const particles: GalaxyParticle[] = [];
  for (let i = 0; i < 1800; i += 1) {
    const arm = i % 4;
    const t = Math.pow(rand(), 0.72);
    const r = 28 + t * 445;
    const spread = (rand() - 0.5) * (0.3 + t * 0.55);
    const theta = arm * (Math.PI / 2) + r * 0.015 + spread;
    const y3 = (rand() - 0.5) * (12 + t * 38);
    const color =
      t < 0.35
        ? GALAXY_COLORS[Math.floor(rand() * 3)]
        : t < 0.72
          ? GALAXY_COLORS[Math.floor(rand() * 4) + 1]
          : GALAXY_COLORS[Math.floor(rand() * 5) + 2];
    particles.push({
      r,
      theta,
      y3,
      size: 0.55 + rand() * 1.65,
      alpha: 0.3 + rand() * 0.7,
      color,
      twinkle: rand() * Math.PI * 2,
    });
  }
  return particles;
}

const GALAXY_PARTICLES = createGalaxyParticles();

function createWarpRays(): WarpRay[] {
  const rand = seededRandom(119121);
  return Array.from({ length: 260 }, (_, index) => ({
    angle: (index / 260) * Math.PI * 2 + (rand() - 0.5) * 0.04,
    dist: rand() * 0.9,
    speed: 0.012 + rand() * 0.014,
    width: 0.7 + rand() * 1.9,
    gold: rand() > 0.42,
  }));
}

function Charm({ kind }: { kind: string }) {
  const common = { fill: "none", stroke: "#FDE68A", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (kind === "snowflake") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
        <g {...common}>
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 14 14)`}>
              <path d="M14 2v24M10 6l4 4 4-4M10 22l4-4 4 4" />
            </g>
          ))}
        </g>
      </svg>
    );
  }
  if (kind === "bow") {
    return (
      <svg width="32" height="26" viewBox="0 0 34 26" aria-hidden="true">
        <g {...common} stroke="#F9A8D4">
          <path d="M17 12C10 4 3 4 3 12s7 8 14 0Zm0 0c7-8 14-8 14 0s-7 8-14 0Z" fill="#F472B6" fillOpacity="0.45" />
          <path d="M15 15 9 24m10-9 6 9" stroke="#FDE68A" />
          <circle cx="17" cy="12" r="3" fill="#FDE047" stroke="#F59E0B" />
        </g>
      </svg>
    );
  }
  if (kind === "year") {
    return (
      <svg width="42" height="24" viewBox="0 0 46 24" aria-hidden="true">
        <rect x="1" y="2" width="44" height="20" rx="10" fill="#1B0B2E" stroke="#FDE68A" strokeOpacity="0.8" />
        <text x="23" y="16.5" textAnchor="middle" fill="#FEF08A" fontSize="12" fontWeight="800" fontFamily="Georgia, serif">2027</text>
      </svg>
    );
  }
  if (kind === "infinity") {
    return (
      <svg width="34" height="22" viewBox="0 0 36 22" aria-hidden="true">
        <path d="M18 11C13 3 3 3 3 11s10 8 15 0c5-8 15-8 15 0s-10 8-15 0Z" {...common} stroke="#FEF08A" strokeWidth="2.4" />
      </svg>
    );
  }
  if (kind === "balloon") {
    return (
      <svg width="24" height="34" viewBox="0 0 24 34" aria-hidden="true">
        <ellipse cx="12" cy="11" rx="8" ry="10" fill="#F59E0B" fillOpacity="0.6" stroke="#FEF08A" />
        <path d="M12 21c0 5-3 7-2 12" {...common} stroke="#FDE68A" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === "flutes") {
    return (
      <svg width="30" height="28" viewBox="0 0 32 28" aria-hidden="true">
        <g {...common}>
          <path d="M7 3h6l-1 12a2 2 0 0 1-4 0L7 3Zm12 0h6l-1 12a2 2 0 0 1-4 0L19 3Z" fill="#FDE68A" fillOpacity="0.35" />
          <path d="M10 17v8m12-8v8M6 25h8m4 0h8" />
        </g>
      </svg>
    );
  }
  if (kind === "gift") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
        <g {...common}>
          <rect x="4" y="11" width="20" height="14" rx="2" fill="#F59E0B" fillOpacity="0.4" />
          <rect x="2" y="7" width="24" height="5" rx="1.5" />
          <path d="M14 7v18M14 7c-4-5-9-4-7 0h7Zm0 0c4-5 9-4 7 0h-7Z" stroke="#F9A8D4" />
        </g>
      </svg>
    );
  }
  if (kind === "moon") {
    return (
      <svg width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M19 3a11 11 0 1 0 6 19A9 9 0 0 1 19 3Z" fill="#FDE68A" fillOpacity="0.72" stroke="#FEF08A" />
      </svg>
    );
  }
  if (kind === "rose") {
    return (
      <svg width="24" height="26" viewBox="0 0 26 28" aria-hidden="true">
        <g {...common} stroke="#FDA4AF">
          <path d="M13 15c-5-2-6-8-2-10 3-2 7 0 7 4 0 3-3 5-5 4-2-1-2-4 0-5" fill="#F472B6" fillOpacity="0.45" />
          <path d="M13 15v11M13 21c-4-2-6-1-7 2 3 1 5 0 7-2Zm0-2c4-2 6-1 7 2-3 1-5 0-7-2Z" stroke="#34D399" />
        </g>
      </svg>
    );
  }
  if (kind === "heart") {
    return (
      <svg width="24" height="22" viewBox="0 0 26 24" aria-hidden="true">
        <path d="M13 21S2 14 2 7.5A5.5 5.5 0 0 1 13 5a5.5 5.5 0 0 1 11 2.5C24 14 13 21 13 21Z" fill="#F472B6" fillOpacity="0.7" stroke="#FBCFE8" />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 1 2.6 7.4L22 11l-7.4 2.6L12 21l-2.6-7.4L2 11l7.4-2.6L12 1Z" fill="#FDE047" stroke="#FEF08A" />
    </svg>
  );
}

function LetterArt({ index }: { index: number }) {
  const uid = `art-${index}`;
  return (
    <svg viewBox="0 0 320 150" className="h-full w-full" role="img" aria-label={`Illustration for ${LETTERS[index].title}`}>
      <defs>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#0B0712" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="45%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`${uid}-rose`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="60%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#BE185D" />
        </linearGradient>
      </defs>
      <rect width="320" height="150" fill="#0B0712" />
      <ellipse cx="160" cy="76" rx="130" ry="66" fill={`url(#${uid}-glow)`} />
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i * 137.5 * Math.PI) / 180;
        const r = 44 + (i % 6) * 16;
        return <circle key={i} cx={160 + Math.cos(a) * r * 1.35} cy={75 + Math.sin(a) * r * 0.62} r={i % 3 === 0 ? 1.5 : 0.9} fill="#FEF08A" opacity={0.4 + (i % 4) * 0.15} />;
      })}

      {index === 0 ? (
        <g>
          <g transform="translate(118 78) rotate(-14)" stroke={`url(#${uid}-gold)`} strokeWidth="2.5" fill="none">
            <path d="M-18 -52h36l-3 46a15 15 0 0 1-30 0L-18 -52Z" fill="#FDE68A" fillOpacity="0.22" />
            <path d="M-14 -22h28l-2 15a12 12 0 0 1-24 0l-2-15Z" fill={`url(#${uid}-gold)`} fillOpacity="0.55" stroke="none" />
            <circle cx="-5" cy="-32" r="2" fill="#FFFFFF" stroke="none" />
            <circle cx="6" cy="-39" r="1.5" fill="#FFFFFF" stroke="none" />
            <path d="M0 -6v46m-14 0h28" />
          </g>
          <g transform="translate(202 78) rotate(14)" stroke={`url(#${uid}-gold)`} strokeWidth="2.5" fill="none">
            <path d="M-18 -52h36l-3 46a15 15 0 0 1-30 0L-18 -52Z" fill="#FDE68A" fillOpacity="0.22" />
            <path d="M-14 -22h28l-2 15a12 12 0 0 1-24 0l-2-15Z" fill={`url(#${uid}-rose)`} fillOpacity="0.55" stroke="none" />
            <circle cx="4" cy="-34" r="2" fill="#FFFFFF" stroke="none" />
            <path d="M0 -6v46m-14 0h28" />
          </g>
          <path d="m160 22 3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" fill="#FEF08A" />
        </g>
      ) : null}

      {index === 1 ? (
        <g>
          <text x="106" y="94" textAnchor="middle" fill={`url(#${uid}-gold)`} fontSize="48" fontFamily="Georgia, serif" fontWeight="700">2027</text>
          <g transform="translate(222 84)">
            <rect x="-28" y="-12" width="56" height="46" rx="4" fill="#FFFBEB" fillOpacity="0.92" />
            <rect x="-32" y="-21" width="64" height="12" rx="3" fill="#FEF3C7" stroke={`url(#${uid}-gold)`} strokeWidth="1.5" />
            <path d="M0 -21v55" stroke={`url(#${uid}-gold)`} strokeWidth="5" />
            <path d="M0 -21c-12-16-24-12-18-2h18Zm0 0c12-16 24-12 18-2h-18Z" fill={`url(#${uid}-rose)`} />
          </g>
        </g>
      ) : null}

      {index === 2 ? (
        <g transform="translate(160 76)">
          <path
            d="M0 44 C-16 30 -52 8 -52 -16 C-52 -34 -32 -42 -18 -32 C-8 -25 -4 -16 0 -10 C4 -16 8 -25 18 -32 C32 -42 52 -34 52 -16 C52 8 16 30 0 44 Z"
            fill={`url(#${uid}-rose)`}
            fillOpacity="0.28"
            stroke={`url(#${uid}-rose)`}
            strokeWidth="1.6"
          />
          {Array.from({ length: 62 }, (_, i) => {
            const t = (i / 62) * Math.PI * 2;
            const hx = 16 * Math.pow(Math.sin(t), 3) * 2.9;
            const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.9;
            return <circle key={i} cx={hx} cy={hy} r={i % 4 === 0 ? 2.1 : 1.2} fill={i % 3 === 0 ? "#FFFBEB" : "#F9A8D4"} />;
          })}
        </g>
      ) : null}

      {index === 3 ? (
        <g>
          <path d="M178 20a48 48 0 1 0 28 85 40 40 0 0 1-28-85Z" fill={`url(#${uid}-gold)`} />
          {[[96, 42], [232, 44], [116, 110], [246, 106], [150, 28], [256, 74]].map(([x, y], i) => (
            <path key={i} d={`m${x} ${y - 7} 1.8 5.2 5.2 1.8-5.2 1.8L${x} ${y + 7}l-1.8-5.2L${x - 7} ${y}l7-1.8 1.8-5.2Z`} fill="#FEF08A" />
          ))}
        </g>
      ) : null}

      {index === 4 ? (
        <g>
          {[[120, -10], [200, 12]].map(([dx, dy], i) => (
            <g key={i} transform={`translate(${160 + dx} ${60 + dy})`}>
              <ellipse cx="0" cy="0" rx="24" ry="30" fill={`url(#${uid}-gold)`} fillOpacity="0.62" stroke="#FEF08A" strokeWidth="1.5" />
              <path d="M-5 29 0 34l5-5" fill="#FDE047" />
              <path d="M0 34c2 16-6 24-3 42" fill="none" stroke="#FDE68A" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      ) : null}

      {index === 5 ? (
        <g>
          <path d="M160 75 C130 30 70 30 70 75 C70 120 130 120 160 75 C190 30 250 30 250 75 C250 120 190 120 160 75 Z" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="7" strokeLinecap="round" />
          <path d="M160 75 C130 30 70 30 70 75 C70 120 130 120 160 75 C190 30 250 30 250 75 C250 120 190 120 160 75 Z" fill="none" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="1.8" />
          {[[56, 34], [264, 36], [48, 112], [272, 114]].map(([x, y], i) => (
            <g key={i} stroke="#FDE68A" strokeWidth="1.4" opacity="0.85">
              <path d={`M${x} ${y - 16}v32M${x - 16} ${y}h32M${x - 11} ${y - 11}l22 22M${x + 11} ${y - 11}l-22 22`} />
            </g>
          ))}
        </g>
      ) : null}

      {index === 6 ? (
        <g>
          <g transform="translate(120 78)">
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse key={i} cx="0" cy="-22" rx="11" ry="22" transform={`rotate(${i * 36})`} fill={`url(#${uid}-rose)`} fillOpacity="0.55" stroke="#FBCFE8" strokeWidth="1" />
            ))}
            <circle r="9" fill={`url(#${uid}-gold)`} />
          </g>
          <g transform="translate(218 72)" stroke={`url(#${uid}-gold)`} strokeWidth="2" fill="none">
            {[0, 60, 120].map((deg) => (
              <g key={deg} transform={`rotate(${deg})`}>
                <path d="M0 -36v72M-8 -28 0 -20l8-8M-8 28 0 20l8 8" />
              </g>
            ))}
          </g>
        </g>
      ) : null}

      {index === 7 ? (
        <g transform="translate(160 76)">
          <path d="M0 44 C-16 30 -48 8 -48 -15 C-48 -32 -28 -38 -16 -28 C-7 -21 -3 -14 0 -8 C3 -14 7 -21 16 -28 C28 -38 48 -32 48 -15 C48 8 16 30 0 44 Z" fill={`url(#${uid}-gold)`} fillOpacity="0.5" stroke={`url(#${uid}-gold)`} strokeWidth="2" />
          <path d="M0 8v44m0-34h16m0 0v10" stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="m0 2 2.5 6 6 2.5-6 2.5L0 19l-2.5-6-6-2.5 6-2.5L0 2Z" fill="#FFFFFF" />
        </g>
      ) : null}
    </svg>
  );
}

function ParticleHeart({ reduced }: { reduced: boolean }) {
  const points = Array.from({ length: 320 }, (_, index) => {
    const t = (index / 320) * Math.PI * 2;
    const jitter = (index % 7) * 0.14;
    const x = 16 * Math.pow(Math.sin(t), 3) * 5.6 + (index % 3 - 1) * jitter * 5;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 5.6 + (index % 5 - 2) * jitter * 4;
    return { x, y, r: index % 5 === 0 ? 2.4 : 1.35, color: index % 4 === 0 ? "#FFFFFF" : index % 3 === 0 ? "#FBCFE8" : "#F472B6" };
  });
  return (
    <motion.div
      className="relative flex h-[270px] w-[270px] items-center justify-center"
      animate={reduced ? undefined : { scale: [1, 1.06, 1, 1.04, 1] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
      style={{ filter: "drop-shadow(0 0 28px rgba(244,114,182,0.8))" }}
    >
      <svg viewBox="-110 -105 220 210" className="h-full w-full" role="img" aria-label="Glowing particle heart for Soh Soh">
        {points.map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r={point.r} fill={point.color} opacity={index % 6 === 0 ? 0.95 : 0.72} />
        ))}
        {[[-78, -62], [82, -48], [-92, 28], [94, 36], [0, -92]].map(([x, y], index) => (
          <path key={index} d={`m${x} ${y - 7} 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z`} fill="#FEF08A" opacity="0.85" />
        ))}
      </svg>
    </motion.div>
  );
}

function ClockEmblem() {
  return (
    <div
      className="relative flex h-28 w-28 items-center justify-center rounded-full"
      style={{
        background: "radial-gradient(circle at 38% 32%, rgba(254,240,138,0.22), rgba(120,53,15,0.12) 55%, rgba(0,0,0,0.65) 100%)",
        boxShadow: "0 0 32px rgba(250,204,21,0.35), inset 0 0 18px rgba(253,230,138,0.22)",
        border: "1.5px solid rgba(253,230,138,0.55)",
      }}
      aria-label="Clock showing 11:59"
    >
      <svg viewBox="0 0 100 100" className="h-24 w-24">
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={50 + Math.sin(angle) * 39}
              y1={50 - Math.cos(angle) * 39}
              x2={50 + Math.sin(angle) * 44}
              y2={50 - Math.cos(angle) * 44}
              stroke="#FDE68A"
              strokeWidth={i % 3 === 0 ? 2.2 : 1.2}
              strokeOpacity="0.85"
            />
          );
        })}
        <circle cx="50" cy="50" r="47" fill="none" stroke="#F59E0B" strokeWidth="1.4" strokeOpacity="0.7" />
        <line x1="50" y1="50" x2="48" y2="20" stroke="#FEF08A" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="50" y1="50" x2="46.5" y2="13" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <circle cx="50" cy="50" r="3.5" fill="#FEF08A" />
      </svg>
    </div>
  );
}

function GoldStarButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`${styles.goldStarButton} absolute bottom-5 right-5 z-40 flex h-11 w-11 items-center justify-center rounded-full text-[#78350f]`}
      whileTap={{ scale: 0.92 }}
    >
      <Star className="h-5 w-5 fill-[#78350f] stroke-[#78350f]" aria-hidden="true" />
    </motion.button>
  );
}

export default function NewYear2027SohSohDemo() {
  const prefersReducedMotion = useReducedMotion();
  const reduced = Boolean(prefersReducedMotion);
  const [stage, setStage] = useState<Stage>("intro");
  const [centerpiece, setCenterpiece] = useState(0);
  const [letterIndex, setLetterIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [activeNode, setActiveNode] = useState(-1);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const engineRef = useRef<EngineApi | null>(null);
  const audioRef = useRef<{ ctx: AudioContext; master: GainNode; nodes: OscillatorNode[] } | null>(null);
  const stageRef = useRef<Stage>(stage);
  const reducedRef = useRef(reduced);
  const soundRef = useRef(soundOn);
  const cardReturnRef = useRef<Stage>("galaxy");

  useEffect(() => {
    stageRef.current = stage;
  }, [stage]);
  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const playChime = useCallback(() => {
    if (!soundRef.current || !audioRef.current) return;
    const { ctx, master } = audioRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880 + Math.random() * 440, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 0.58);
  }, []);

  const openLetter = useCallback(
    (index: number, from: Stage = "galaxy") => {
      cardReturnRef.current = from;
      setLetterIndex(((index % LETTERS.length) + LETTERS.length) % LETTERS.length);
      setStage("card");
      playChime();
    },
    [playChime],
  );

  const goWarpOrGalaxy = useCallback(() => {
    if (reducedRef.current) {
      setStage("galaxy");
      return;
    }
    setStage("warp");
  }, []);

  const replayIntro = useCallback(() => {
    setCenterpiece(0);
    setStage("intro");
  }, []);

  const toggleSound = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.nodes.forEach((node) => node.stop());
      void audioRef.current.ctx.close();
      audioRef.current = null;
      setSoundOn(false);
      return;
    }
    try {
      const ctx = new window.AudioContext();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 1.2);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 760;
      filter.connect(master);
      master.connect(ctx.destination);
      const freqs = [196, 246.94, 293.66, 392];
      const nodes = freqs.map((freq, index) => {
        const osc = ctx.createOscillator();
        const voice = ctx.createGain();
        osc.type = index % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = freq;
        osc.detune.value = (index - 1.5) * 5;
        voice.gain.value = index === 0 ? 0.45 : 0.22;
        osc.connect(voice);
        voice.connect(filter);
        osc.start();
        return osc;
      });
      audioRef.current = { ctx, master, nodes };
      setSoundOn(true);
    } catch {
      setSoundOn(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.nodes.forEach((node) => node.stop());
        void audioRef.current.ctx.close();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = 1;
    let height = 1;
    let bgGradient: CanvasGradient | null = null;
    let spin = 0;
    let dragVelocity = 0;
    let lastFrame = 0;
    let rafId = 0;
    let warpStart = 0;
    let warpDone = false;
    let warpCallback: (() => void) | null = null;
    let lastFirework = 0;
    let lastShooting = 0;
    let dragging = false;
    let lastPointerX = 0;

    const sparks: FireworkSpark[] = [];
    const shooting: ShootingStar[] = [];
    const rays = createWarpRays();

    const launchBurst = (kind: BurstKind = "mix", x?: number, y?: number) => {
      const cx = x ?? width * (0.24 + Math.random() * 0.52);
      const cy = y ?? height * (0.18 + Math.random() * 0.34);
      const count = kind === "heart" ? 48 : 54;
      for (let i = 0; i < count; i += 1) {
        let vx: number;
        let vy: number;
        let color: string;
        if (kind === "heart") {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const scale = 3.1 + Math.random() * 0.9;
          vx = hx * scale;
          vy = hy * scale;
          color = i % 4 === 0 ? "#FFFFFF" : i % 3 === 0 ? "#FDE047" : "#F472B6";
        } else {
          const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
          const speed = 1.5 + Math.random() * 3.1;
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
          color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
        }
        sparks.push({
          x: cx,
          y: cy,
          vx,
          vy,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.65,
          size: 1.2 + Math.random() * 1.8,
          color,
        });
      }
      playChime();
    };

    const launchVolley = () => {
      for (let i = 0; i < 3; i += 1) {
        window.setTimeout(() => launchBurst(i === 1 ? "heart" : "gold"), i * 260);
      }
    };

    const resetWarp = (onDone: () => void) => {
      warpStart = performance.now();
      warpDone = false;
      warpCallback = onDone;
      rays.forEach((ray) => {
        ray.dist = Math.random() * 0.25;
        ray.speed = 0.012 + Math.random() * 0.014;
      });
      if (reducedRef.current) window.setTimeout(onDone, 40);
    };

    const drawWarp = (now: number) => {
      const elapsed = (now - warpStart) / 1000;
      const cx = width / 2;
      const cy = height / 2;
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);

      const accel = Math.min(1.045, 1 + elapsed * 0.045);
      const maxR = Math.hypot(cx, cy) * 1.12;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const ray of rays) {
        ray.speed = Math.min(ray.speed * accel, 0.26);
        ray.dist += ray.speed * 0.055;
        if (ray.dist > 1) {
          ray.dist = 0.02 + Math.random() * 0.08;
          ray.speed = 0.012 + Math.random() * 0.014;
        }
        const prev = Math.max(0, ray.dist - ray.speed * 1.65);
        const r1 = prev * maxR;
        const r2 = ray.dist * maxR;
        const cos = Math.cos(ray.angle);
        const sin = Math.sin(ray.angle);
        ctx.strokeStyle = ray.gold ? "rgba(253, 224, 71, 0.85)" : "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = ray.width * (0.4 + ray.dist * 1.4);
        ctx.beginPath();
        ctx.moveTo(cx + cos * r1, cy + sin * r1);
        ctx.lineTo(cx + cos * r2, cy + sin * r2);
        ctx.stroke();
      }

      if (elapsed >= 1.8) {
        const progress = Math.min(1, (elapsed - 1.8) / 0.7);
        const rx = 30 + progress * Math.min(width * 0.46, 320);
        const ry = 14 + progress * Math.min(height * 0.26, 150);
        const portal = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.max(rx, ry));
        portal.addColorStop(0, `rgba(255,255,255,${0.75 * progress})`);
        portal.addColorStop(0.55, `rgba(253,224,71,${0.42 * progress})`);
        portal.addColorStop(1, "rgba(250,204,21,0)");
        ctx.fillStyle = portal;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 1.25, ry * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(255,251,235,${0.85 * progress})`;
        ctx.lineWidth = 2.5 + progress * 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      if (elapsed >= 2.45 && !warpDone) {
        warpDone = true;
        warpCallback?.();
      }
    };

    const drawParticles = (now: number, far: boolean) => {
      const cx = width / 2;
      const cy = height * 0.51;
      const zoom = Math.max(0.62, Math.min(1.3, Math.min(width / 760, height / 540)));
      for (let i = 0; i < GALAXY_PARTICLES.length; i += 1) {
        const p = GALAXY_PARTICLES[i];
        const x3 = Math.cos(p.theta) * p.r;
        const z3 = Math.sin(p.theta) * p.r;
        const pr = project(x3, p.y3, z3, spin, cx, cy, zoom);
        if ((pr.dz >= 0) !== far) continue;
        const nearScale = 1.18 - Math.max(0, Math.min(1, (pr.dz + 450) / 900)) * 0.5;
        const twinkle = reducedRef.current ? 1 : 0.72 + 0.28 * Math.sin(now * 0.002 + p.twinkle);
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, p.size * nearScale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawCore = () => {
      const cx = width / 2;
      const cy = height * 0.51;
      const zoom = Math.max(0.62, Math.min(1.3, Math.min(width / 760, height / 540)));
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, Math.sin(TILT) + 0.14);
      const halo = ctx.createRadialGradient(0, 0, 26 * zoom, 0, 0, 150 * zoom);
      halo.addColorStop(0, "rgba(255,251,235,0.55)");
      halo.addColorStop(0.28, "rgba(250,204,21,0.42)");
      halo.addColorStop(0.6, "rgba(244,114,182,0.16)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 150 * zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,251,235,0.9)";
      ctx.lineWidth = 4 * zoom;
      ctx.beginPath();
      ctx.arc(0, 0, 66 * zoom, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(250,204,21,0.75)";
      ctx.lineWidth = 11 * zoom;
      ctx.beginPath();
      ctx.arc(0, 0, 82 * zoom, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const sphere = ctx.createRadialGradient(cx, cy, 4, cx, cy, 56 * zoom);
      sphere.addColorStop(0, "#000000");
      sphere.addColorStop(0.68, "#05020a");
      sphere.addColorStop(1, "rgba(5,2,10,0)");
      ctx.fillStyle = sphere;
      ctx.beginPath();
      ctx.arc(cx, cy, 56 * zoom, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawSkyEffects = (dt: number, now: number) => {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = shooting.length - 1; i >= 0; i -= 1) {
        const s = shooting[i];
        s.x += s.vx * dt * 60;
        s.y += s.vy * dt * 60;
        s.life += dt;
        const alpha = Math.max(0, 1 - s.life / s.maxLife);
        const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 18, s.y - s.vy * 18);
        grad.addColorStop(0, `rgba(255,251,235,${alpha})`);
        grad.addColorStop(1, "rgba(253,224,71,0)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 18, s.y - s.vy * 18);
        ctx.stroke();
        if (s.life >= s.maxLife) shooting.splice(i, 1);
      }
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const p = sparks[i];
        p.x += p.vx * dt * 60;
        p.y += p.vy * dt * 60;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.035 * dt * 60;
        p.life += dt;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
        ctx.fill();
        if (p.life >= p.maxLife) sparks.splice(i, 1);
      }
      ctx.restore();

      if (!reducedRef.current && stageRef.current === "galaxy" && now - lastFirework > 2300) {
        lastFirework = now;
        launchBurst(now % 4600 < 2300 ? "heart" : "gold");
      }
      if (!reducedRef.current && stageRef.current === "galaxy" && now - lastShooting > 2800) {
        lastShooting = now;
        shooting.push({
          x: width * (0.55 + Math.random() * 0.4),
          y: height * (0.02 + Math.random() * 0.18),
          vx: -(4 + Math.random() * 2.5),
          vy: 2.2 + Math.random() * 1.4,
          life: 0,
          maxLife: 0.9,
        });
      }
    };

    const updateOrbitNodes = () => {
      const cx = width / 2;
      const cy = height * 0.51;
      const zoom = Math.max(0.62, Math.min(1.3, Math.min(width / 760, height / 540)));
      ORBIT_NODES.forEach((node, index) => {
        const el = nodeRefs.current[index];
        if (!el) return;
        const theta = node.phase + spin * node.speed;
        const x3 = Math.cos(theta) * node.radius;
        const z3 = Math.sin(theta) * node.radius;
        const pr = project(x3, node.y3, z3, 0, cx, cy, zoom);
        const depth = Math.max(0, Math.min(1, (pr.dz + 450) / 900));
        const scale = 1.18 - depth * 0.58;
        const opacity = 1 - depth * 0.74;
        el.style.transform = `translate3d(${pr.sx.toFixed(1)}px, ${pr.sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round((1 - depth) * 100));
      });
    };

    const renderFrame = (now: number, dt: number) => {
      const current = stageRef.current;
      if (current === "warp") {
        drawWarp(now);
        return;
      }
      if (!bgGradient) {
        bgGradient = ctx.createRadialGradient(width / 2, height * 0.5, 10, width / 2, height * 0.5, Math.max(width, height) * 0.78);
        bgGradient.addColorStop(0, "#150a22");
        bgGradient.addColorStop(0.48, "#08040f");
        bgGradient.addColorStop(1, "#000000");
      }
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      if (current !== "galaxy" && current !== "card") return;

      if (!reducedRef.current) {
        dragVelocity *= 0.94;
        spin += dragVelocity + 0.0018 * (dt / 0.0167);
      }
      drawSkyEffects(dt, now);
      drawParticles(now, true);
      drawCore();
      drawParticles(now, false);
      updateOrbitNodes();
    };

    const loop = (now: number) => {
      const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0.016;
      lastFrame = now;
      renderFrame(now, dt);
      rafId = window.requestAnimationFrame(loop);
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgGradient = ctx.createRadialGradient(width / 2, height * 0.5, 10, width / 2, height * 0.5, Math.max(width, height) * 0.78);
      bgGradient.addColorStop(0, "#150a22");
      bgGradient.addColorStop(0.48, "#08040f");
      bgGradient.addColorStop(1, "#000000");
      if (reducedRef.current) renderFrame(performance.now(), 0.016);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const onPointerDown = (event: PointerEvent) => {
      if (stageRef.current !== "galaxy") return;
      dragging = true;
      lastPointerX = event.clientX;
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging || stageRef.current !== "galaxy") return;
      const dx = event.clientX - lastPointerX;
      lastPointerX = event.clientX;
      dragVelocity = dx * 0.00085;
      spin += dragVelocity;
      if (reducedRef.current) renderFrame(performance.now(), 0.016);
    };
    const onPointerUp = () => {
      dragging = false;
    };
    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    engineRef.current = {
      startWarp: resetWarp,
      launchBurst,
      launchVolley,
      redraw: () => renderFrame(performance.now(), 0.016),
    };

    if (!reducedRef.current) rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      engineRef.current = null;
    };
  }, [playChime]);

  useEffect(() => {
    if (stage === "warp") engineRef.current?.startWarp(() => setStage("galaxy"));
    if (reduced) engineRef.current?.redraw();
  }, [stage, reduced]);

  useEffect(() => {
    if (stage !== "intro") return undefined;
    const id = window.setTimeout(() => {
      setStage((current) => (current === "intro" ? (reduced ? "galaxy" : "warp") : current));
    }, 3600);
    return () => window.clearTimeout(id);
  }, [stage, reduced]);

  useEffect(() => {
    if (stage !== "galaxy" || reduced) return undefined;
    const id = window.setInterval(() => {
      setCenterpiece((value) => (value + 1) % CENTERPIECES.length);
      setActiveNode((value) => (value + 1) % ORBIT_NODES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [stage, reduced]);

  useEffect(() => {
    if (stage !== "card") return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setStage(cardReturnRef.current);
      else if (event.key === "ArrowRight") setLetterIndex((value) => (value + 1) % LETTERS.length);
      else if (event.key === "ArrowLeft") setLetterIndex((value) => (value + LETTERS.length - 1) % LETTERS.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stage]);

  const closeCard = useCallback(() => setStage(cardReturnRef.current), []);
  const centerpieceIndex = centerpiece % 4;

  return (
    <div className={styles.experience}>
      <div className={styles.hexBackdrop} aria-hidden="true" />
      <span className={`${styles.ambientOrb} ${styles.orbOne}`} aria-hidden="true" />
      <span className={`${styles.ambientOrb} ${styles.orbTwo}`} aria-hidden="true" />
      <span className={`${styles.ambientOrb} ${styles.orbThree}`} aria-hidden="true" />

      <main className="relative mx-auto flex min-h-[100svh] w-full max-w-5xl flex-col items-center justify-center px-4 pb-12 pt-24 sm:px-6">
        <header className="mb-7 text-center">
          <p className="mb-2 text-[11px] font-bold tracking-[0.28em] text-violet-600 uppercase">SEASONAL · FOR SOH SOH</p>
          <h1 className={`${styles.serifText} ${styles.titleGradient} text-4xl font-bold tracking-tight sm:text-5xl`}>
            New Year 2027 — For Soh Soh
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-rose-900/70 sm:text-base">
            A universe of love, promises, and years together ahead.
          </p>
        </header>

        <section
          className={`${styles.stage} relative h-[560px] w-full overflow-hidden rounded-3xl border border-amber-200/15 sm:h-[600px]`}
          aria-label="New Year 2027 galaxy love universe for Soh Soh"
          onClick={(event) => {
            if (stage !== "galaxy") return;
            const target = event.target as HTMLElement;
            if (target.closest("button, a, [data-overlay]")) return;
            const rect = event.currentTarget.getBoundingClientRect();
            engineRef.current?.launchBurst("heart", event.clientX - rect.left, event.clientY - rect.top);
          }}
        >
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-pan-y" aria-hidden="true" />

          <AnimatePresence mode="sync">
            {stage === "inbox" ? (
              <motion.div
                key="inbox"
                className="relative z-30 flex h-full w-full flex-col items-center justify-center bg-[#0b1411] px-5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(16,185,129,0.12),transparent_65%)]" aria-hidden="true" />
                <span className="relative z-10 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/60">
                  Today
                </span>
                <div className="relative z-10 mt-5 flex w-full max-w-sm items-end gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-white shadow-lg">
                    <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
                  </div>
                  <div className="flex-1 rounded-2xl rounded-bl-md bg-[#0e3d31] p-2.5 shadow-xl ring-1 ring-emerald-400/15">
                    <button
                      type="button"
                      onClick={() => setStage("intro")}
                      className={`${styles.chatRipple} relative flex w-full items-center gap-3 rounded-xl bg-[#0a2c24] p-3 text-left transition hover:bg-[#103b31]`}
                      aria-label="Open For Soh Soh 🥂✨❤️.html, HTML · 79 kB"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-amber-400 text-white shadow">
                        <FileHeart className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-emerald-50">For Soh Soh 🥂✨❤️.html</span>
                        <span className="mt-0.5 block text-[11px] text-emerald-200/60">HTML · 79 kB</span>
                      </span>
                    </button>
                    <div className="mt-1 flex justify-end px-1 text-[10px] text-emerald-200/55">5:15 p.m.</div>
                  </div>
                </div>
                <p className="relative z-10 mt-6 flex items-center gap-2 text-xs text-emerald-100/65">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> Tap the message to begin your 2027 universe
                </p>
              </motion.div>
            ) : null}

            {stage === "intro" ? (
              <motion.div
                key="intro"
                className={`${styles.introHalo} absolute inset-0 z-30 flex items-center justify-center bg-black/95 px-5`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                <div className="pointer-events-none absolute inset-0 rounded-3xl shadow-[inset_0_0_95px_rgba(245,158,11,0.16)]" aria-hidden="true" />
                <div className="relative z-10 flex flex-col items-center text-center" data-overlay="">
                  <h2 className={`${styles.serifText} flex flex-col items-center gap-1.5 text-3xl leading-tight sm:text-5xl`}>
                    <span className={`${styles.glowLayer} ${styles.goldGlow} ${styles.goldText}`} data-glow="Happy New Year">
                      Happy New Year
                    </span>
                    <span className={`${styles.glowLayer} ${styles.goldGlow} ${styles.goldText}`} data-glow="2027, Soh Soh">
                      2027, Soh Soh
                    </span>
                  </h2>
                  <div className="my-6">
                    <ClockEmblem />
                  </div>
                  <p className={`${styles.serifText} text-xl text-[#FFF7ED] sm:text-2xl`}>11:59 PM</p>
                  <p className="mt-3 text-[10px] font-bold tracking-[0.28em] text-amber-300/70 uppercase sm:text-xs">
                    ONE MINUTE LEFT UNTIL OUR NEW YEAR
                  </p>
                  <motion.button
                    type="button"
                    onClick={goWarpOrGalaxy}
                    className={`${styles.gradientButton} mt-8 rounded-full px-6 py-3.5 text-[11px] font-bold tracking-[0.16em] text-white uppercase sm:px-8 sm:text-xs`}
                    whileTap={{ scale: 0.96 }}
                  >
                    FOR THE LOVE OF MY LIFE, SOH SOH
                  </motion.button>
                </div>
                <GoldStarButton onClick={() => openLetter(0, "intro")} label="Open all 8 love letters" />
              </motion.div>
            ) : null}

            {stage === "galaxy" || stage === "card" ? (
              <>
                <div
                  className={`pointer-events-none absolute inset-0 z-10 overflow-hidden ${stage === "card" ? "opacity-40" : "opacity-100"}`}
                  aria-hidden={stage === "card"}
                >
                  {ORBIT_NODES.map((node, index) => (
                    <button
                      key={index}
                      type="button"
                      ref={(el) => {
                        nodeRefs.current[index] = el;
                      }}
                      onClick={() => {
                        if (stage !== "galaxy") return;
                        engineRef.current?.launchBurst("heart");
                        openLetter(node.letter, "galaxy");
                      }}
                      className={`${node.kind === "phrase" ? styles.orbitPhrase : styles.orbitCharm} ${
                        activeNode === index ? "!text-white !drop-shadow-[0_0_14px_rgba(250,204,21,0.95)]" : ""
                      }`}
                      style={{ opacity: 0, pointerEvents: stage === "galaxy" ? undefined : "none" }}
                      tabIndex={stage === "galaxy" ? 0 : -1}
                      aria-label={node.kind === "phrase" ? `${node.label}. Open love note` : `Open love note charm ${index + 1}`}
                    >
                      {node.kind === "phrase" ? node.label : <Charm kind={node.label} />}
                    </button>
                  ))}
                </div>

                {stage === "galaxy" ? (
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center" data-overlay="">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={centerpieceIndex}
                        className="pointer-events-auto cursor-pointer text-center"
                        onClick={() => {
                          engineRef.current?.launchBurst("heart");
                          openLetter([2, 1, 2, 5][centerpieceIndex], "galaxy");
                        }}
                        initial={reduced ? false : { opacity: 0, scale: 0.88, filter: "blur(6px)" }}
                        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.06, filter: "blur(4px)" }}
                        transition={{ duration: reduced ? 0.2 : 0.65, ease: EASE_OUT }}
                      >
                        {centerpieceIndex === 0 ? <ParticleHeart reduced={reduced} /> : null}
                        {centerpieceIndex === 1 ? (
                          <div className="flex flex-col items-center gap-2 px-4">
                            <p
                              className={`${styles.glowLayer} ${styles.goldGlow} ${styles.serifText} ${styles.goldText} text-2xl sm:text-4xl`}
                              data-glow="Happy New Year"
                            >
                              Happy New Year
                            </p>
                            <p
                              className={`${styles.glowLayer} ${styles.champagneGlow} ${styles.serifText} ${styles.champagneText} text-7xl font-bold leading-none sm:text-9xl`}
                              data-glow="2027"
                            >
                              2027
                            </p>
                          </div>
                        ) : null}
                        {centerpieceIndex === 2 ? (
                          <p className={`${styles.glowLayer} ${styles.roseGlowLayer} ${styles.scriptText} ${styles.roseGlow} px-4 text-5xl sm:text-7xl`} data-glow="I Love You, Soh Soh">
                            I Love You, Soh Soh
                          </p>
                        ) : null}
                        {centerpieceIndex === 3 ? (
                          <p className={`${styles.glowLayer} ${styles.goldGlow} ${styles.serifText} ${styles.goldText} px-4 text-3xl sm:text-5xl`} data-glow="From Today, Forever · ∞">
                            From Today, Forever · ∞
                          </p>
                        ) : null}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                ) : null}

                <p className="pointer-events-none absolute bottom-5 left-5 z-30 max-w-[60%] text-[10px] tracking-wide text-amber-100/55 sm:text-xs">
                  Drag to spin · Tap any star, message, or sky to send love fireworks
                </p>
                <GoldStarButton onClick={() => openLetter(0, "galaxy")} label="Open all 8 love letters" />
              </>
            ) : null}

            {stage === "card" ? (
              <motion.div
                key="card-overlay"
                className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 px-4 py-5 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={closeCard}
              >
                <AnimatePresence mode="wait">
                  <motion.article
                    key={letterIndex}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="love-letter-title"
                    className={`${styles.letterGlass} flex max-h-full w-full max-w-[440px] flex-col overflow-hidden rounded-2xl p-4 sm:p-5`}
                    initial={reduced ? false : { opacity: 0, scale: 0.86, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 10 }}
                    transition={{ duration: reduced ? 0.18 : 0.36, ease: EASE_OUT }}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className={`${styles.illustrationFrame} relative h-[140px] w-full shrink-0 overflow-hidden rounded-xl sm:h-[155px]`}>
                      <LetterArt index={letterIndex} />
                      <button
                        type="button"
                        onClick={closeCard}
                        aria-label="Close love letter"
                        className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-amber-200 transition hover:bg-black/75"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex min-h-0 flex-1 flex-col">
                      <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.2em] text-amber-300/70 uppercase">
                        <span>LOVE NOTE</span>
                        <span>
                          {letterIndex + 1} / {LETTERS.length}
                        </span>
                      </div>
                      <h3
                        id="love-letter-title"
                        className={`${styles.glowLayer} ${styles.goldGlow} ${styles.serifText} ${styles.goldText} mt-1 self-start text-2xl sm:text-3xl`}
                        data-glow={LETTERS[letterIndex].title}
                      >
                        {LETTERS[letterIndex].title}
                      </h3>
                      <p className="mt-2 overflow-y-auto pr-1 text-[12.5px] leading-relaxed text-rose-50/90 sm:text-[13.5px]">
                        {LETTERS[letterIndex].message}
                      </p>

                      <div className="mt-3 flex items-center justify-center gap-1.5">
                        {LETTERS.map((letter, index) => (
                          <button
                            key={letter.title}
                            type="button"
                            onClick={() => setLetterIndex(index)}
                            aria-label={`Open love note ${index + 1}: ${letter.title}`}
                            className={`h-1.5 rounded-full transition-all ${
                              index === letterIndex ? "w-5 bg-amber-300" : "w-1.5 bg-amber-200/30 hover:bg-amber-200/60"
                            }`}
                          />
                        ))}
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setLetterIndex((value) => (value + LETTERS.length - 1) % LETTERS.length)}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200/20 bg-white/5 px-3 py-1.5 text-[10px] font-bold tracking-widest text-amber-100 uppercase transition hover:bg-white/10"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> PREV
                        </button>
                        <button
                          type="button"
                          onClick={() => setLetterIndex((value) => (value + 1) % LETTERS.length)}
                          className="inline-flex items-center gap-1 rounded-full border border-amber-200/25 bg-amber-400/15 px-3 py-1.5 text-[10px] font-bold tracking-widest text-amber-100 uppercase transition hover:bg-amber-400/25"
                        >
                          NEXT NOTE <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={closeCard}
                          className="inline-flex items-center gap-1 rounded-full bg-[#1b1028] px-3.5 py-1.5 text-[10px] font-bold tracking-widest text-amber-200 uppercase ring-1 ring-amber-200/30 transition hover:bg-[#2a173f]"
                        >
                          BACK <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        <div className={`${styles.controlDock} mt-6 flex flex-wrap items-center justify-center gap-2 rounded-full px-3 py-2.5`}>
          <button
            type="button"
            onClick={replayIntro}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-violet-900 transition hover:bg-violet-100/80 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Replay intro
          </button>
          <div className="mx-1 hidden h-5 w-px bg-violet-200 sm:block" aria-hidden="true" />
          <div className="flex flex-wrap items-center justify-center gap-1 rounded-full bg-violet-100/70 p-1">
            {CENTERPIECES.map((label, index) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setCenterpiece(index);
                  if (stage !== "galaxy" && stage !== "card") setStage("galaxy");
                  if (stage === "card") closeCard();
                }}
                aria-pressed={centerpieceIndex === index}
                className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                  centerpieceIndex === index ? "bg-white text-violet-900 shadow-sm" : "text-violet-600 hover:text-violet-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mx-1 hidden h-5 w-px bg-violet-200 sm:block" aria-hidden="true" />
          <button
            type="button"
            onClick={() => openLetter(letterIndex, stage === "intro" ? "intro" : "galaxy")}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-fuchsia-800 transition hover:bg-fuchsia-100/80 sm:text-sm"
          >
            <Gift className="h-4 w-4" aria-hidden="true" /> Love letters (8)
          </button>
          <button
            type="button"
            onClick={() => engineRef.current?.launchVolley()}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100/80 sm:text-sm"
          >
            <PartyPopper className="h-4 w-4" aria-hidden="true" /> Fireworks
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundOn}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              soundOn ? "bg-violet-600 text-white shadow-sm" : "text-violet-900 hover:bg-violet-100/80"
            }`}
          >
            {soundOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            Sound
          </button>
          <button
            type="button"
            onClick={() => setStage("inbox")}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-violet-900 transition hover:bg-violet-100/80 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Chat intro
          </button>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-violet-700">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-white/70 px-4 py-2 transition hover:bg-white">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to home
          </Link>
          <Link href="/flores-2027" className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-200 bg-white/70 px-4 py-2 transition hover:bg-white">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Open your colorful flower gift
          </Link>
          <Link href="/new-year-2027" className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white/70 px-4 py-2 transition hover:bg-white">
            <Star className="h-3.5 w-3.5" aria-hidden="true" /> New Year countdown
          </Link>
        </div>
      </main>
    </div>
  );
}
