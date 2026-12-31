"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import {
  ArrowLeft,
  Download,
  Flower2,
  Gift,
  Heart,
  MessageCircle,
  PartyPopper,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import type { KeyboardEvent } from "react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./FloresMoradasDemo.module.css";

type Stage = "inbox" | "loading" | "bouquet" | "blossom" | "letter";
type Lang = "es" | "en";

interface Palette {
  name: string;
  outer: string;
  mid: string;
  light: string;
  center: string;
  glow: string;
}

interface BloomSpec {
  x: number;
  y: number;
  size: number;
  color: number;
  rotation: number;
  sway: number;
}

const PALETTES: Palette[] = [
  { name: "violet", outer: "#7C3AED", mid: "#A855F7", light: "#E9D5FF", center: "#3B0764", glow: "#C084FC" },
  { name: "rose", outer: "#E11D48", mid: "#FB7185", light: "#FECDD3", center: "#881337", glow: "#FDA4AF" },
  { name: "gold", outer: "#D97706", mid: "#FBBF24", light: "#FEF3C7", center: "#78350F", glow: "#FDE047" },
  { name: "cyan", outer: "#0891B2", mid: "#22D3EE", light: "#CFFAFE", center: "#164E63", glow: "#67E8F9" },
  { name: "magenta", outer: "#C026D3", mid: "#E879F9", light: "#FAE8FF", center: "#701A75", glow: "#F0ABFC" },
  { name: "coral", outer: "#EA580C", mid: "#FB923C", light: "#FFEDD5", center: "#7C2D12", glow: "#FDBA74" },
  { name: "lilac", outer: "#8B5CF6", mid: "#C4B5FD", light: "#EDE9FE", center: "#4C1D95", glow: "#DDD6FE" },
  { name: "amber", outer: "#F59E0B", mid: "#FCD34D", light: "#FFFBEB", center: "#92400E", glow: "#FDE68A" },
];

const BLOOMS: BloomSpec[] = [
  { x: 252, y: 252, size: 42, color: 0, rotation: -8, sway: -1.8 },
  { x: 300, y: 188, size: 46, color: 1, rotation: 12, sway: 1.4 },
  { x: 358, y: 146, size: 44, color: 2, rotation: -6, sway: -1.5 },
  { x: 424, y: 128, size: 48, color: 4, rotation: 9, sway: 1.7 },
  { x: 486, y: 162, size: 45, color: 3, rotation: -12, sway: -1.4 },
  { x: 544, y: 218, size: 43, color: 5, rotation: 14, sway: 1.8 },
  { x: 340, y: 232, size: 40, color: 6, rotation: 4, sway: 1.2 },
  { x: 466, y: 242, size: 41, color: 7, rotation: -10, sway: -1.6 },
];

const GRASS_BLADES = [
  "M 118 500 Q 138 436 196 398 Q 154 444 146 500 Z",
  "M 156 500 Q 166 422 226 376 Q 190 438 186 500 Z",
  "M 202 500 Q 218 448 268 416 Q 238 458 232 500 Z",
  "M 248 500 Q 246 454 286 424 Q 272 464 272 500 Z",
  "M 682 500 Q 662 436 604 398 Q 646 444 654 500 Z",
  "M 644 500 Q 634 422 574 376 Q 610 438 614 500 Z",
  "M 598 500 Q 582 448 532 416 Q 562 458 568 500 Z",
  "M 552 500 Q 554 454 514 424 Q 528 464 528 500 Z",
  "M 84 500 Q 104 456 162 428 Q 124 464 116 500 Z",
  "M 716 500 Q 696 456 638 428 Q 676 464 684 500 Z",
];

const STARS = Array.from({ length: 54 }, (_, index) => {
  const seed = (index + 1) * 9301 + 49297;
  const a = (seed % 233280) / 233280;
  const b = ((seed * 7) % 233280) / 233280;
  const c = ((seed * 13) % 233280) / 233280;
  return {
    left: `${(a * 96 + 2).toFixed(2)}%`,
    top: `${(b * 78 + 2).toFixed(2)}%`,
    size: 1 + c * 2.2,
    delay: `${(c * 4).toFixed(2)}s`,
    duration: `${(2.4 + a * 2.6).toFixed(2)}s`,
    tint: index % 7 === 0 ? "#FDE68A" : index % 5 === 0 ? "#F9A8D4" : "#FFFFFF",
  };
});

const PETALS = Array.from({ length: 16 }, (_, index) => {
  const seed = (index + 3) * 7919;
  const a = (seed % 233280) / 233280;
  const b = ((seed * 11) % 233280) / 233280;
  const palette = PALETTES[index % PALETTES.length];
  return {
    left: `${(a * 92 + 2).toFixed(2)}%`,
    width: 7 + b * 7,
    height: 11 + b * 9,
    background: `linear-gradient(135deg, ${palette.light}, ${palette.mid})`,
    delay: `${(-b * 12).toFixed(2)}s`,
    duration: `${(9 + a * 7).toFixed(2)}s`,
  };
});

const SHOOTING_STARS = [
  { left: "18%", top: "14%", delay: "1.2s", duration: "9s" },
  { left: "56%", top: "8%", delay: "5.4s", duration: "11s" },
];

const BOKEH = Array.from({ length: 26 }, (_, index) => {
  const seed = (index + 5) * 6271;
  const a = (seed % 233280) / 233280;
  const b = ((seed * 17) % 233280) / 233280;
  return {
    left: `${(a * 92 + 4).toFixed(2)}%`,
    top: `${(b * 88 + 4).toFixed(2)}%`,
    size: 2 + b * 5,
    color: PALETTES[index % PALETTES.length].glow,
    opacity: 0.25 + a * 0.45,
  };
});

const COPY = {
  es: {
    eyebrow: "2027 · REGALO DE AÑO NUEVO",
    title: "Flores Moradas",
    subtitle: "Un ramo de colores que florece para Soh Soh, con una carta guardada para ti.",
    chatDay: "Hoy",
    chatFile: "Para Ti ❤️.html",
    chatMeta: "HTML · 217 B",
    chatTime: "5:15 p.m.",
    chatHint: "Toca el archivo para abrir tu regalo",
    loaderTop: "Cargando tu ramo de",
    loaderBottom: "Flores Moradas...",
    bouquetTop: "Feliz Año Nuevo 2027",
    bouquetBottom: "Flores Moradas",
    bouquetNote: "Para Soh Soh, con todo mi amor",
    letterFor: "Para Ti, Soh Soh",
    letterLine1: "Cuanto más tiempo estoy",
    letterLine2: "contigo, más te amo.",
    letterSign: "Te Amo · 2027",
    letterHint: "Toca la carta para volver al ramo",
    replay: "Repetir",
    autoplay: "Auto",
    openLetter: "Abrir carta",
    showBouquet: "Ver ramo",
    chatIntro: "Chat",
    backHome: "Volver al inicio",
    nextGift: "Otro regalo 2027",
    badgeLabel: "Abrir la carta para ti",
    closeLabel: "Cerrar la carta y volver al ramo",
  },
  en: {
    eyebrow: "2027 · NEW YEAR GIFT",
    title: "Flores Moradas",
    subtitle: "A colorful bouquet blooming for Soh Soh, with a keepsake letter just for you.",
    chatDay: "Today",
    chatFile: "For You ❤️.html",
    chatMeta: "HTML · 217 B",
    chatTime: "5:15 p.m.",
    chatHint: "Tap the file to open your gift",
    loaderTop: "Loading your bouquet of",
    loaderBottom: "Flores Moradas...",
    bouquetTop: "Happy New Year 2027",
    bouquetBottom: "Colorful Flowers",
    bouquetNote: "For Soh Soh, with all my love",
    letterFor: "For You, Soh Soh",
    letterLine1: "The longer I am",
    letterLine2: "with you, the more I love you.",
    letterSign: "I Love You · 2027",
    letterHint: "Tap the card to return to the bouquet",
    replay: "Replay",
    autoplay: "Auto-play",
    openLetter: "Open letter",
    showBouquet: "Show bouquet",
    chatIntro: "Chat intro",
    backHome: "Back to home",
    nextGift: "Another 2027 gift",
    badgeLabel: "Open the letter for you",
    closeLabel: "Close the letter and return to the bouquet",
  },
} as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function Bloom({
  id,
  palette,
  size = 40,
  rotation = 0,
}: {
  id: string;
  palette: Palette;
  size?: number;
  rotation?: number;
}) {
  const scale = size / 42;
  const petal = "M 0 0 C -9 -12 -10 -30 0 -42 C 10 -30 9 -12 0 0 Z";
  return (
    <g transform={`rotate(${rotation}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${id}-petal`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={palette.outer} />
          <stop offset="52%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.light} />
        </linearGradient>
        <radialGradient id={`${id}-center`}>
          <stop offset="0%" stopColor={palette.glow} />
          <stop offset="50%" stopColor={palette.outer} />
          <stop offset="100%" stopColor={palette.center} />
        </radialGradient>
      </defs>
      {Array.from({ length: 8 }, (_, index) => (
        <path
          key={`outer-${index}`}
          d={petal}
          fill={`url(#${id}-petal)`}
          stroke={palette.light}
          strokeOpacity="0.35"
          strokeWidth="0.6"
          transform={`rotate(${index * 45})`}
        />
      ))}
      {Array.from({ length: 8 }, (_, index) => (
        <path
          key={`inner-${index}`}
          d={petal}
          fill={`url(#${id}-petal)`}
          opacity="0.9"
          transform={`rotate(${index * 45 + 22.5}) scale(0.66)`}
        />
      ))}
      <circle r="11" fill={`url(#${id}-center)`} />
      <circle r="4" fill={palette.glow} opacity="0.9" />
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index * Math.PI) / 3;
        return (
          <circle
            key={`dot-${index}`}
            cx={Math.cos(angle) * 7}
            cy={Math.sin(angle) * 7}
            r="1.2"
            fill={palette.light}
            opacity="0.85"
          />
        );
      })}
    </g>
  );
}

function FivePetalFlower({ size = 32, className = "" }: { size?: number; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const petal = "M 0 -5 C -15 -13 -17 -42 0 -49 C 17 -42 15 -13 0 -5 Z";
  return (
    <svg
      width={size}
      height={size}
      viewBox="-56 -56 112 112"
      className={className}
      role="img"
      aria-label="Colorful five-petaled flower"
    >
      <defs>
        <linearGradient id={`${uid}-petal`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#9333EA" />
          <stop offset="48%" stopColor="#D946EF" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
        <radialGradient id={`${uid}-core`}>
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="65%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#C026D3" />
        </radialGradient>
      </defs>
      <g opacity="0.35">
        <circle r="52" fill="none" stroke="#FDE047" strokeWidth="1.5" strokeDasharray="2 6" />
      </g>
      {Array.from({ length: 5 }, (_, index) => (
        <path
          key={index}
          d={petal}
          fill={`url(#${uid}-petal)`}
          stroke="#F5D0FE"
          strokeOpacity="0.55"
          strokeWidth="1"
          transform={`rotate(${index * 72})`}
        />
      ))}
      <circle r="12" fill={`url(#${uid}-core)`} />
      <circle r="4.5" fill="#FFF7ED" opacity="0.9" />
    </svg>
  );
}

function RibbonBow({ id, wide = false }: { id: string; wide?: boolean }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-satin`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A21CAF" />
          <stop offset="30%" stopColor="#DB2777" />
          <stop offset="62%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={`${id}-shine`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {wide ? (
        <path
          d="M -400 0 L 400 0 L 400 22 L -400 22 Z"
          fill={`url(#${id}-satin)`}
        />
      ) : null}
      <path
        d="M -18 8 C -68 -22 -122 -34 -132 -8 C -142 18 -84 34 -18 12 Z"
        fill={`url(#${id}-satin)`}
      />
      <path
        d="M -24 6 C -64 -12 -104 -18 -116 -8 C -104 -2 -62 8 -24 10 Z"
        fill={`url(#${id}-shine)`}
      />
      <path
        d="M 18 8 C 68 -22 122 -34 132 -8 C 142 18 84 34 18 12 Z"
        fill={`url(#${id}-satin)`}
      />
      <path
        d="M 24 6 C 64 -12 104 -18 116 -8 C 104 -2 62 8 24 10 Z"
        fill={`url(#${id}-shine)`}
      />
      <path d="M -14 10 C -30 34 -52 62 -74 78 L -46 70 L -34 84 C -26 54 -12 30 -2 14 Z" fill={`url(#${id}-satin)`} />
      <path d="M 14 10 C 30 34 52 62 74 78 L 46 70 L 34 84 C 26 54 12 30 2 14 Z" fill={`url(#${id}-satin)`} />
      <ellipse cx="0" cy="8" rx="22" ry="16" fill={`url(#${id}-satin)`} />
      <ellipse cx="0" cy="3" rx="13" ry="6" fill={`url(#${id}-shine)`} />
    </g>
  );
}

function SparkleStar({ x, y, size = 10, color = "#FDE047" }: { x: number; y: number; size?: number; color?: string }) {
  return (
    <path
      d={`M ${x} ${y - size} Q ${x + size * 0.16} ${y - size * 0.16} ${x + size} ${y} Q ${x + size * 0.16} ${y + size * 0.16} ${x} ${y + size} Q ${x - size * 0.16} ${y + size * 0.16} ${x - size} ${y} Q ${x - size * 0.16} ${y - size * 0.16} ${x} ${y - size} Z`}
      fill={color}
    />
  );
}

function SkyAtmosphere({ reduced }: { reduced: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {STARS.map((star, index) => (
        <span
          key={index}
          className={styles.star}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            backgroundColor: star.tint,
            boxShadow: `0 0 ${star.size * 3}px ${star.tint}`,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}
      {!reduced ? (
        <>
          {PETALS.map((petal, index) => (
            <span
              key={index}
              className={styles.petal}
              style={{
                left: petal.left,
                width: petal.width,
                height: petal.height,
                background: petal.background,
                animationDelay: petal.delay,
                animationDuration: petal.duration,
              }}
            />
          ))}
          {SHOOTING_STARS.map((shooting, index) => (
            <span
              key={index}
              className={styles.shootingStar}
              style={{
                left: shooting.left,
                top: shooting.top,
                animationDelay: shooting.delay,
                animationDuration: shooting.duration,
              }}
            />
          ))}
        </>
      ) : null}
      <div
        className="absolute right-8 top-8 h-16 w-16 rounded-full sm:right-12 sm:top-10 sm:h-20 sm:w-20"
        style={{
          background: "radial-gradient(circle at 36% 34%, #FFFFFF 0%, #FEF9C3 48%, #FDE68A 76%, #F5D0FE 100%)",
          boxShadow: "0 0 28px 8px rgba(254, 249, 195, 0.48), 0 0 80px 24px rgba(192, 132, 252, 0.24)",
        }}
      />
    </div>
  );
}

function MoonlitBouquet({
  copy,
  reduced,
  onOpenLetter,
}: {
  copy: (typeof COPY)["es"] | (typeof COPY)["en"];
  reduced: boolean;
  onOpenLetter: () => void;
}) {
  const headDelay = reduced ? 0 : 0.45;
  return (
    <motion.div
      className="relative h-full w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
    >
      <SkyAtmosphere reduced={reduced} />

      <motion.div
        className="absolute left-6 top-7 z-10 max-w-[68%] sm:left-10 sm:top-10"
        initial={reduced ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: headDelay, ease: EASE_OUT }}
      >
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-[0.22em] text-amber-200 uppercase backdrop-blur-md">
          <Sparkles className="h-3 w-3" aria-hidden="true" /> 2027 · SOH SOH
        </p>
        <h2 className={`${styles.serifText} ${styles.lavenderGlow} text-2xl leading-tight sm:text-4xl`}>
          {copy.bouquetTop}
          <br />
          <span className="bg-gradient-to-r from-violet-300 via-pink-300 to-amber-200 bg-clip-text text-transparent">
            {copy.bouquetBottom}
          </span>
        </h2>
        <p className="mt-2 text-xs font-medium tracking-wide text-fuchsia-100/75 sm:text-sm">{copy.bouquetNote}</p>
      </motion.div>

      <svg
        viewBox="0 0 800 500"
        preserveAspectRatio="xMidYMax meet"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Colorful 2027 bouquet of eight blooming flowers tied with a satin bow under a full moon"
      >
        <defs>
          <linearGradient id="grass-grad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#064E3B" />
            <stop offset="55%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#6EE7B7" />
          </linearGradient>
          <linearGradient id="stem-grad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#065F46" />
            <stop offset="60%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#A7F3D0" />
          </linearGradient>
          <radialGradient id="ground-glow">
            <stop offset="0%" stopColor="#C084FC" stopOpacity="0.28" />
            <stop offset="60%" stopColor="#EC4899" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="400" cy="470" rx="280" ry="66" fill="url(#ground-glow)" />

        <g>
          {GRASS_BLADES.map((path, index) => (
            <motion.path
              key={index}
              d={path}
              fill="url(#grass-grad)"
              opacity="0.86"
              initial={reduced ? false : { scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 0.86 }}
              transition={{ duration: 0.7, delay: reduced ? 0 : 0.08 + index * 0.025, ease: EASE_OUT }}
              style={{ transformBox: "fill-box", transformOrigin: "bottom center" }}
            />
          ))}
        </g>

        <g>
          {BLOOMS.map((bloom, index) => {
            const controlX = 400 + (bloom.x - 400) * 0.28;
            const d = `M 400 412 Q ${controlX.toFixed(1)} ${(bloom.y + 120).toFixed(1)} ${bloom.x} ${bloom.y + 8}`;
            return (
              <g key={`stem-${index}`}>
                <motion.path
                  d={d}
                  fill="none"
                  stroke="url(#stem-grad)"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  initial={reduced ? false : { scaleY: 0, opacity: 0 }}
                  animate={{ scaleY: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: reduced ? 0 : 0.1 + index * 0.06, ease: EASE_OUT }}
                  style={{ transformBox: "fill-box", transformOrigin: "bottom center" }}
                />
                <motion.path
                  d={`M ${(400 + (bloom.x - 400) * 0.46).toFixed(1)} ${(bloom.y + 96).toFixed(1)} q ${bloom.x < 400 ? -26 : 26} -14 ${bloom.x < 400 ? -34 : 34} -32 q ${bloom.x < 400 ? 22 : -22} 16 ${bloom.x < 400 ? 34 : -34} 32 Z`}
                  fill="#34D399"
                  opacity="0.85"
                  initial={reduced ? false : { scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.85 }}
                  transition={{ duration: 0.5, delay: reduced ? 0 : 0.45 + index * 0.06, ease: EASE_OUT }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
              </g>
            );
          })}
        </g>

        <g transform="translate(400 408)">
          <motion.g
            initial={reduced ? false : { scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35, delay: reduced ? 0 : 0.06 }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          >
            <RibbonBow id="bow-bouquet" />
          </motion.g>
        </g>

        {BLOOMS.map((bloom, index) => (
          <g key={`bloom-${index}`} transform={`translate(${bloom.x} ${bloom.y})`}>
            <motion.g
              initial={reduced ? false : { scale: 0, opacity: 0 }}
              animate={
                reduced
                  ? { scale: 1, opacity: 1 }
                  : {
                      scale: [0, 1.06, 1],
                      opacity: 1,
                      rotate: [bloom.sway, -bloom.sway, bloom.sway],
                    }
              }
              transition={
                reduced
                  ? { duration: 0.2 }
                  : {
                      scale: { type: "spring", stiffness: 260, damping: 20, delay: 0.48 + index * 0.09 },
                      opacity: { duration: 0.25, delay: 0.48 + index * 0.09 },
                      rotate: {
                        duration: 4.5 + (index % 3) * 0.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 1.4 + index * 0.12,
                      },
                    }
              }
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            >
              <Bloom id={`bouquet-${index}`} palette={PALETTES[bloom.color]} size={bloom.size} rotation={bloom.rotation} />
            </motion.g>
          </g>
        ))}

        {!reduced ? (
          <g>
            {[
              { x: 210, y: 168, s: 9, c: "#FDE047", d: 1.6 },
              { x: 584, y: 130, s: 11, c: "#67E8F9", d: 2.2 },
              { x: 386, y: 86, s: 8, c: "#FDA4AF", d: 1.9 },
              { x: 612, y: 272, s: 8, c: "#FDE047", d: 2.7 },
              { x: 196, y: 296, s: 7, c: "#F0ABFC", d: 2.4 },
            ].map((star, index) => (
              <motion.g
                key={index}
                initial={{ opacity: 0.25, scale: 0.8 }}
                animate={{ opacity: [0.25, 1, 0.25], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 2.8 + index * 0.4, repeat: Infinity, ease: "easeInOut", delay: star.d }}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              >
                <SparkleStar x={star.x} y={star.y} size={star.s} color={star.c} />
              </motion.g>
            ))}
          </g>
        ) : null}
      </svg>

      <motion.button
        type="button"
        onClick={onOpenLetter}
        aria-label={copy.badgeLabel}
        title={copy.badgeLabel}
        className={`${styles.glassPill} absolute bottom-5 right-5 z-20 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition hover:scale-110`}
        initial={reduced ? false : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: reduced ? 0 : 1.1 }}
        whileTap={{ scale: 0.92 }}
      >
        <FivePetalFlower size={34} />
      </motion.button>
    </motion.div>
  );
}

function LoaderStage({
  copy,
  reduced,
  onDone,
}: {
  copy: (typeof COPY)["es"] | (typeof COPY)["en"];
  reduced: boolean;
  onDone: () => void;
}) {
  const progress = useMotionValue(0);
  const width = useTransform(progress, (value) => `${value}%`);
  const display = useTransform(progress, (value) => `${Math.round(value)}%`);
  useEffect(() => {
    let timer: number | undefined;
    if (reduced) {
      progress.set(100);
      timer = window.setTimeout(onDone, 450);
      return () => {
        if (timer !== undefined) window.clearTimeout(timer);
      };
    }
    const controls = animate(progress, 100, {
      duration: 2.3,
      ease: [0.35, 0.1, 0.25, 1],
      onComplete: () => {
        timer = window.setTimeout(onDone, 260);
      },
    });
    return () => {
      controls.stop();
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [onDone, progress, reduced]);

  return (
    <motion.div
      className="relative flex h-full w-full flex-col items-center justify-center bg-black px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(147,51,234,0.16),transparent_62%)]" aria-hidden="true" />
      <h2 className={`${styles.serifText} ${styles.loaderText} relative z-10 text-center text-2xl leading-relaxed sm:text-4xl`}>
        {copy.loaderTop}
        <br />
        {copy.loaderBottom}
      </h2>

      <div className="relative z-10 mt-9 w-full max-w-md">
        <div className="relative h-2.5 w-full rounded-full bg-white/10 p-[1px]">
          <motion.div
            className="h-full rounded-full"
            style={{
              width,
              background: "linear-gradient(90deg, #7C3AED 0%, #C084FC 55%, #F472B6 82%, #FDE047 100%)",
              boxShadow: "0 0 18px rgba(192, 132, 252, 0.8), 0 0 34px rgba(244, 114, 182, 0.45)",
            }}
          />
          <motion.div
            className="absolute -top-[19px] flex h-10 w-10 items-center justify-center"
            style={{ left: width, marginLeft: -20 }}
            animate={reduced ? undefined : { rotate: [0, 360] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
          >
            <FivePetalFlower size={40} />
          </motion.div>
        </div>
        <motion.p
          className={`${styles.loaderText} mt-7 text-center text-lg font-medium tabular-nums sm:text-xl`}
          style={{ opacity: 0.95 }}
        >
          {display}
        </motion.p>
      </div>
    </motion.div>
  );
}

function BlossomWipe({ reduced }: { reduced: boolean }) {
  return (
    <motion.div
      className={`${styles.frostedWash} absolute inset-0 z-30 flex items-center justify-center`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      aria-hidden="true"
    >
      <motion.div
        initial={reduced ? false : { scale: 0.25, rotate: -18, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={reduced ? { duration: 0.2 } : { type: "spring", stiffness: 240, damping: 20 }}
        style={{ filter: "drop-shadow(0 0 30px rgba(192,132,252,0.9)) drop-shadow(0 0 60px rgba(253,224,71,0.45))" }}
      >
        <FivePetalFlower size={reduced ? 130 : 190} />
      </motion.div>
    </motion.div>
  );
}

function LetterCard({
  copy,
  reduced,
  onClose,
}: {
  copy: (typeof COPY)["es"] | (typeof COPY)["en"];
  reduced: boolean;
  onClose: () => void;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <motion.div
      className={`${styles.letterHalo} absolute inset-0 z-20 flex items-center justify-center px-4 py-8`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg className="absolute -left-2 top-2 h-28 w-28 text-white/25 sm:h-36 sm:w-36" viewBox="0 0 120 120" fill="none">
          <path d="M12 108 C22 72 52 46 96 30 C76 66 50 92 12 108 Z" fill="currentColor" />
          <circle cx="52" cy="72" r="7" fill="#FDE68A" opacity="0.6" />
          <path d="M26 20 C44 34 52 52 50 70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M54 48 C36 38 24 40 16 50 C32 60 46 58 54 48 Z" fill="currentColor" />
        </svg>
        <svg className="absolute -right-2 top-2 h-28 w-28 -scale-x-100 text-white/25 sm:h-36 sm:w-36" viewBox="0 0 120 120" fill="none">
          <path d="M12 108 C22 72 52 46 96 30 C76 66 50 92 12 108 Z" fill="currentColor" />
          <circle cx="52" cy="72" r="7" fill="#F9A8D4" opacity="0.6" />
          <path d="M26 20 C44 34 52 52 50 70" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M54 48 C36 38 24 40 16 50 C32 60 46 58 54 48 Z" fill="currentColor" />
        </svg>
      </div>

      <motion.div
        role="button"
        tabIndex={0}
        aria-label={copy.closeLabel}
        title={copy.letterHint}
        onClick={onClose}
        onKeyDown={onKeyDown}
        className={`${styles.letterCard} relative z-10 flex w-full max-w-[330px] cursor-pointer flex-col overflow-hidden rounded-2xl text-center sm:max-w-[360px]`}
        initial={reduced ? false : { scale: 0.7, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={
          reduced
            ? { opacity: 0, transition: { duration: 0.2 } }
            : { scale: 0.35, opacity: 0, transition: { duration: 0.4, ease: [0.4, 0, 1, 1] } }
        }
        transition={
          reduced
            ? { duration: 0.2 }
            : {
                scale: { duration: 0.42, ease: EASE_OUT },
                opacity: { duration: 0.35 },
                y: { duration: 0.42, ease: EASE_OUT },
              }
        }
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {BOKEH.map((dot, index) => (
            <span
              key={index}
              className="absolute rounded-full"
              style={{
                left: dot.left,
                top: dot.top,
                width: dot.size,
                height: dot.size,
                backgroundColor: dot.color,
                opacity: dot.opacity,
                boxShadow: `0 0 ${dot.size * 3}px ${dot.color}`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 pt-4">
          <svg viewBox="0 0 340 210" className="h-[186px] w-full sm:h-[204px]" role="img" aria-label="Cluster of colorful New Year blossoms over a white arch">
            <defs>
              <radialGradient id="arch-glow">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="60%" stopColor="#F5D0FE" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path d="M 42 210 L 42 108 A 128 128 0 0 1 298 108 L 298 210 Z" fill="url(#arch-glow)" />
            <path d="M 42 210 L 42 108 A 128 128 0 0 1 298 108 L 298 210" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" />
            <g fill="#34D399" opacity="0.92">
              <ellipse cx="118" cy="164" rx="30" ry="12" transform="rotate(-28 118 164)" />
              <ellipse cx="222" cy="160" rx="30" ry="12" transform="rotate(28 222 160)" />
              <ellipse cx="170" cy="144" rx="24" ry="10" transform="rotate(-8 170 144)" />
              <ellipse cx="86" cy="188" rx="24" ry="10" transform="rotate(-44 86 188)" />
              <ellipse cx="254" cy="188" rx="24" ry="10" transform="rotate(44 254 188)" />
            </g>
            <g transform="translate(98 150)"><Bloom id="letter-0" palette={PALETTES[0]} size={40} rotation={-10} /></g>
            <g transform="translate(148 118)"><Bloom id="letter-1" palette={PALETTES[2]} size={44} rotation={8} /></g>
            <g transform="translate(204 130)"><Bloom id="letter-2" palette={PALETTES[1]} size={42} rotation={-8} /></g>
            <g transform="translate(248 162)"><Bloom id="letter-3" palette={PALETTES[3]} size={38} rotation={12} /></g>
            <g transform="translate(174 168)"><Bloom id="letter-4" palette={PALETTES[4]} size={44} rotation={4} /></g>
            <g transform="translate(118 188)"><Bloom id="letter-5" palette={PALETTES[5]} size={34} rotation={-6} /></g>
            <g transform="translate(226 190)"><Bloom id="letter-6" palette={PALETTES[7]} size={34} rotation={10} /></g>
            <SparkleStar x={70} y={86} size={8} color="#FDE047" />
            <SparkleStar x={272} y={78} size={9} color="#67E8F9" />
            <SparkleStar x={170} y={62} size={7} color="#FDA4AF" />
          </svg>
        </div>

        <div className="relative z-20 -mt-2 w-full">
          <svg viewBox="-400 -36 800 128" className="h-[74px] w-full" preserveAspectRatio="none" role="img" aria-label="Glossy magenta satin ribbon and bow">
            <RibbonBow id="bow-letter" wide />
          </svg>
        </div>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-between px-6 pb-7 pt-3">
          <div>
            <p className={`${styles.scriptText} text-3xl text-pink-200 sm:text-4xl`}>{copy.letterFor}</p>
            <p className="mt-3 text-[15px] font-medium leading-relaxed text-white sm:text-base">
              {copy.letterLine1}
              <br />
              {copy.letterLine2}
            </p>
          </div>
          <p className={`${styles.scriptText} mt-5 text-3xl text-amber-200 sm:text-4xl`}>{copy.letterSign}</p>
        </div>
      </motion.div>

      <motion.button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        aria-label={copy.closeLabel}
        className={`${styles.glassPill} absolute bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full text-white transition hover:scale-110`}
        whileTap={{ scale: 0.92 }}
      >
        <FivePetalFlower size={34} />
      </motion.button>
    </motion.div>
  );
}

function ChatIntro({
  copy,
  onOpen,
}: {
  copy: (typeof COPY)["es"] | (typeof COPY)["en"];
  onOpen: () => void;
}) {
  return (
    <motion.div
      className="relative flex h-full w-full flex-col items-center justify-center bg-[#0b1411] px-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(16,185,129,0.12),transparent_65%)]" aria-hidden="true" />
      <span className="relative z-10 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-white/60">
        {copy.chatDay}
      </span>

      <div className="relative z-10 mt-5 flex w-full max-w-sm items-end gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-pink-500 text-white shadow-lg">
          <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
        </div>
        <div className="flex-1 rounded-2xl rounded-bl-md bg-[#0e3d31] p-2.5 shadow-xl ring-1 ring-emerald-400/15">
          <button
            type="button"
            onClick={onOpen}
            className="group flex w-full items-center gap-3 rounded-xl bg-[#0a2c24] p-3 text-left transition hover:bg-[#103b31]"
            aria-label={`${copy.chatFile}, ${copy.chatMeta}. ${copy.chatHint}`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-amber-400 text-white shadow">
              <Heart className="h-5 w-5 fill-white" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-emerald-50">{copy.chatFile}</span>
              <span className="mt-0.5 block text-[11px] text-emerald-200/60">{copy.chatMeta}</span>
            </span>
            <Download className="h-5 w-5 shrink-0 text-emerald-200/80 transition group-hover:translate-y-0.5 group-hover:text-amber-200" aria-hidden="true" />
          </button>
          <div className="mt-1 flex items-center justify-end gap-1.5 px-1 text-[10px] text-emerald-200/55">
            <span>{copy.chatTime}</span>
          </div>
        </div>
      </div>
      <p className="relative z-10 mt-6 flex items-center gap-2 text-xs text-emerald-100/65">
        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> {copy.chatHint}
      </p>
    </motion.div>
  );
}

export default function FloresMoradasDemo() {
  const prefersReducedMotion = useReducedMotion();
  const reduced = Boolean(prefersReducedMotion);
  const [lang, setLang] = useState<Lang>("es");
  const [stage, setStage] = useState<Stage>(reduced ? "bouquet" : "loading");
  const [autoPlay, setAutoPlay] = useState(true);
  const [runId, setRunId] = useState(0);
  const returnFromLetterRef = useRef(false);
  const copy = COPY[lang];
  const effectiveStage: Stage = reduced && (stage === "loading" || stage === "blossom") ? "bouquet" : stage;

  const goBouquet = useCallback(() => setStage("bouquet"), []);
  const startExperience = useCallback(() => {
    returnFromLetterRef.current = false;
    setAutoPlay(true);
    setRunId((value) => value + 1);
    setStage(reduced ? "bouquet" : "loading");
  }, [reduced]);

  const openLetterManually = useCallback(() => {
    setAutoPlay(false);
    returnFromLetterRef.current = false;
    setStage(reduced ? "letter" : "blossom");
  }, [reduced]);

  const closeLetter = useCallback(() => {
    setAutoPlay(false);
    returnFromLetterRef.current = false;
    setStage("bouquet");
  }, []);

  const showChat = useCallback(() => {
    setAutoPlay(false);
    returnFromLetterRef.current = false;
    setStage("inbox");
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    if (stage === "bouquet" && autoPlay && !reduced) {
      if (returnFromLetterRef.current) {
        returnFromLetterRef.current = false;
        timer = window.setTimeout(() => {
          setRunId((value) => value + 1);
          setStage("loading");
        }, 1400);
      } else {
        timer = window.setTimeout(() => setStage("blossom"), 3700);
      }
    } else if (stage === "blossom") {
      timer = window.setTimeout(() => setStage("letter"), reduced ? 260 : 900);
    } else if (stage === "letter" && autoPlay && !reduced) {
      timer = window.setTimeout(() => {
        returnFromLetterRef.current = true;
        setStage("bouquet");
      }, 3700);
    }
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [stage, autoPlay, reduced, runId]);

  return (
    <div className={styles.experience}>
      <div className={styles.hexBackdrop} aria-hidden="true" />
      <span className={`${styles.ambientOrb} ${styles.orbOne}`} aria-hidden="true" />
      <span className={`${styles.ambientOrb} ${styles.orbTwo}`} aria-hidden="true" />
      <span className={`${styles.ambientOrb} ${styles.orbThree}`} aria-hidden="true" />

      <main className="relative mx-auto flex min-h-[100svh] w-full max-w-5xl flex-col items-center justify-center px-4 pb-12 pt-24 sm:px-6">
        <header className="mb-7 text-center">
          <p className="mb-2 text-[11px] font-bold tracking-[0.28em] text-violet-600 uppercase">{copy.eyebrow}</p>
          <h1 className={`${styles.serifText} text-4xl font-bold tracking-tight text-violet-800 sm:text-5xl`}>
            {copy.title}
            <span className="ml-2 inline-flex align-middle">
              <Flower2 className="h-7 w-7 text-fuchsia-500" aria-hidden="true" />
            </span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-rose-900/70 sm:text-base">{copy.subtitle}</p>
        </header>

        <section
          className={`${styles.stage} relative h-[470px] w-full overflow-hidden rounded-3xl border border-violet-300/20 sm:h-[520px]`}
          aria-label="Flores Moradas 2027 animated flower gift"
        >
          <AnimatePresence mode="sync">
            {effectiveStage === "inbox" ? (
              <ChatIntro key="inbox" copy={copy} onOpen={startExperience} />
            ) : null}
            {effectiveStage === "loading" ? (
              <LoaderStage key={`loading-${runId}`} copy={copy} reduced={reduced} onDone={goBouquet} />
            ) : null}
            {effectiveStage === "bouquet" || effectiveStage === "blossom" || effectiveStage === "letter" ? (
              <MoonlitBouquet
                key="bouquet"
                copy={copy}
                reduced={reduced}
                onOpenLetter={openLetterManually}
              />
            ) : null}
            {effectiveStage === "blossom" ? <BlossomWipe key="blossom" reduced={reduced} /> : null}
            {effectiveStage === "letter" ? (
              <LetterCard key="letter" copy={copy} reduced={reduced} onClose={closeLetter} />
            ) : null}
          </AnimatePresence>
        </section>

        <div className={`${styles.controlDock} mt-6 flex flex-wrap items-center justify-center gap-2 rounded-full px-3 py-2.5`}>
          <button
            type="button"
            onClick={startExperience}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-violet-900 transition hover:bg-violet-100/80 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> {copy.replay}
          </button>
          <button
            type="button"
            onClick={() => setAutoPlay((value) => !value)}
            aria-pressed={autoPlay}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              autoPlay ? "bg-violet-600 text-white shadow-sm" : "text-violet-900 hover:bg-violet-100/80"
            }`}
          >
            {autoPlay ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {copy.autoplay}
          </button>
          <button
            type="button"
            onClick={effectiveStage === "letter" ? closeLetter : openLetterManually}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-fuchsia-800 transition hover:bg-fuchsia-100/80 sm:text-sm"
          >
            <Gift className="h-4 w-4" aria-hidden="true" />
            {effectiveStage === "letter" ? copy.showBouquet : copy.openLetter}
          </button>
          <div className="mx-1 hidden h-5 w-px bg-violet-200 sm:block" aria-hidden="true" />
          <div className="inline-flex items-center rounded-full bg-violet-100/70 p-0.5">
            {(["es", "en"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setLang(option)}
                aria-pressed={lang === option}
                className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase transition ${
                  lang === option ? "bg-white text-violet-800 shadow-sm" : "text-violet-500 hover:text-violet-800"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={showChat}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-violet-900 transition hover:bg-violet-100/80 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> {copy.chatIntro}
          </button>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold text-violet-700">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-white/70 px-4 py-2 transition hover:bg-white">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> {copy.backHome}
          </Link>
          <Link href="/new-year-2027" className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-200 bg-white/70 px-4 py-2 transition hover:bg-white">
            <PartyPopper className="h-3.5 w-3.5" aria-hidden="true" /> {copy.nextGift}
          </Link>
          <span className="inline-flex items-center gap-1 text-rose-600">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Hecho con amor para Soh Soh
          </span>
        </div>
      </main>
    </div>
  );
}
