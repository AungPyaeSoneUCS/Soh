"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Minus, Music2, Pause, Play, Plus, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import styles from "./OpenWhenYouMissMeSohSohDemo.module.css";

type Stage = "envelope" | "petals" | "confession" | "keepsake_envelope" | "desk";

interface PhotoCard {
  id: string;
  stamp: string;
  caption: string;
  hue: number;
  rotate: number;
  x: number;
  y: number;
}

interface FallingPetal {
  id: number;
  x: number;
  y: number;
  drift: number;
  rotate: number;
}

interface RosePalette {
  outer: string;
  mid: string;
  light: string;
  center: string;
  glow: string;
}

const PETAL_COUNT = 7;
const CONFESSION_TEXT =
  "i miss you when you leave the room. i miss you on the train, in the shower, in the middle of a sentence. come home soon, i love you. loves me ";

const TRACKS = [
  { id: "chitthaw", title: "ချစ်သော", src: "/music/ချစ်သော.mp3" },
  { id: "myatthwal", title: "မျက်သွယ်", src: "/music/မျက်သွယ်.mp3" },
  { id: "min-a-kyaung-a-eip-mak", title: "မင်းအကြောင်းအိပ်မက်", src: "/music/မင်းအကြောင်းအိပ်မက်.mp3" },
  { id: "chit-lo", title: "ချစ်လို့", src: "/music/ချစ်လို့.mp3" },
];

const ROSE_PALETTES: RosePalette[] = [
  { outer: "#E11D48", mid: "#FB7185", light: "#FECDD3", center: "#881337", glow: "#FDA4AF" },
  { outer: "#BE185D", mid: "#F472B6", light: "#FBCFE8", center: "#831843", glow: "#F9A8D4" },
  { outer: "#DB2777", mid: "#FB7185", light: "#FFE4E6", center: "#9F1239", glow: "#FDA4AF" },
];

const PHOTOS: PhotoCard[] = [
  { id: "p1", stamp: "01", caption: "that smile", hue: 348, rotate: -8, x: 56, y: 38 },
  { id: "p2", stamp: "02", caption: "us, always", hue: 336, rotate: 7, x: 210, y: 72 },
  { id: "p3", stamp: "03", caption: "my favorite day", hue: 350, rotate: -4, x: 120, y: 210 },
  { id: "p4", stamp: "04", caption: "Soh Soh", hue: 12, rotate: 10, x: 292, y: 228 },
];

const MAP_PINS = [
  { id: "m1", label: "First laugh", x: 26, y: 42 },
  { id: "m2", label: "Our song", x: 58, y: 28 },
  { id: "m3", label: "Always here", x: 72, y: 62 },
];

const LETTER_PARAGRAPHS = [
  "If you opened this, you miss me. Good, because I have been missing you since about four seconds after you left.",
  "I love your weird brain, Soh Soh — the way you think, the way you laugh at the little things, the way you make ordinary moments feel like home. Even when we are apart, you are still my favorite place to be.",
  "So take this little desk of memories as proof: every petal, every note, every song, every silly little piece of me is choosing you. Again and again.",
  "Loves me. I checked. Yours, all the petals of me.",
];

function RoseSvg({ className, paletteIndex = 0 }: { className?: string; paletteIndex?: number }) {
  const uid = useId().replace(/:/g, "");
  const palette = ROSE_PALETTES[paletteIndex % ROSE_PALETTES.length];
  const petal = "M 0 0 C -9 -12 -10 -30 0 -42 C 10 -30 9 -12 0 0 Z";
  return (
    <svg viewBox="-52 -52 104 104" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-petal`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={palette.outer} />
          <stop offset="52%" stopColor={palette.mid} />
          <stop offset="100%" stopColor={palette.light} />
        </linearGradient>
        <radialGradient id={`${uid}-center`}>
          <stop offset="0%" stopColor={palette.glow} />
          <stop offset="50%" stopColor={palette.outer} />
          <stop offset="100%" stopColor={palette.center} />
        </radialGradient>
      </defs>
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={`outer-${i}`}
          d={petal}
          fill={`url(#${uid}-petal)`}
          stroke={palette.light}
          strokeOpacity="0.4"
          strokeWidth="0.7"
          transform={`rotate(${i * 45})`}
        />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <path
          key={`inner-${i}`}
          d={petal}
          fill={`url(#${uid}-petal)`}
          opacity="0.92"
          transform={`rotate(${i * 45 + 22.5}) scale(0.66)`}
        />
      ))}
      <circle r="11" fill={`url(#${uid}-center)`} />
      <circle r="4" fill={palette.glow} opacity="0.9" />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i * Math.PI) / 3;
        return <circle key={`dot-${i}`} cx={Math.cos(a) * 7} cy={Math.sin(a) * 7} r="1.2" fill={palette.light} opacity="0.85" />;
      })}
    </svg>
  );
}

function RosePetalSvg({ className, flipped = false }: { className?: string; flipped?: boolean }) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 80" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-rose-petal`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#E11D48" />
          <stop offset="55%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#FECDD3" />
        </linearGradient>
      </defs>
      <path
        d="M30 76 C 8 62 2 38 12 18 C 19 4 30 2 30 2 C 30 2 41 4 48 18 C 58 38 52 62 30 76 Z"
        fill={`url(#${uid}-rose-petal)`}
        stroke="#FDA4AF"
        strokeWidth="1"
        transform={flipped ? "rotate(180 30 40)" : undefined}
      />
      <path d="M30 70 C 22 52 22 28 30 10" fill="none" stroke="#FFE4E6" strokeOpacity="0.55" strokeWidth="1.2" />
    </svg>
  );
}

function BouquetArt({ className, showHeart = true }: { className?: string; showHeart?: boolean }) {
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="roseLeafG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#3E7A4A" />
          <stop offset="100%" stopColor="#1F4D2C" />
        </linearGradient>
        <linearGradient id="roseWrapG" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D68" />
        </linearGradient>
      </defs>
      <g transform="translate(160 180)">
        <path d="M-10 0 C -40 -40 -90 -90 -70 -130" fill="none" stroke="#2E6A3E" strokeWidth="5" />
        <path d="M10 0 C 40 -40 90 -90 70 -130" fill="none" stroke="#2E6A3E" strokeWidth="5" />
        <path d="M0 10 C -10 -50 -20 -90 -10 -140" fill="none" stroke="#357A45" strokeWidth="5" />
        <path d="M0 10 C 20 -50 45 -85 55 -125" fill="none" stroke="#357A45" strokeWidth="5" />
        <path d="M0 10 C -25 -45 -55 -80 -85 -110" fill="none" stroke="#2E6A3E" strokeWidth="5" />
        <ellipse cx="-62" cy="-78" rx="18" ry="44" fill="url(#roseLeafG)" transform="rotate(-35 -62 -78)" />
        <ellipse cx="70" cy="-72" rx="18" ry="46" fill="url(#roseLeafG)" transform="rotate(32 70 -72)" />
        <ellipse cx="-18" cy="-58" rx="16" ry="42" fill="url(#roseLeafG)" transform="rotate(-12 -18 -58)" />
        <ellipse cx="28" cy="-52" rx="16" ry="40" fill="url(#roseLeafG)" transform="rotate(16 28 -52)" />
      </g>
      <g transform="translate(88 58)"><RoseSvg className="w-full h-full" paletteIndex={0} /></g>
      <g transform="translate(148 32)"><RoseSvg className="w-full h-full" paletteIndex={2} /></g>
      <g transform="translate(34 94)"><RoseSvg className="w-full h-full" paletteIndex={1} /></g>
      <g transform="translate(198 90)"><RoseSvg className="w-full h-full" paletteIndex={0} /></g>
      <g transform="translate(116 96)"><RoseSvg className="w-full h-full" paletteIndex={1} /></g>
      <path d="M96 178 C 130 194 190 194 224 178 L 202 258 C 180 272 140 272 118 258 Z" fill="url(#roseWrapG)" />
      <path d="M104 194 C 140 208 180 208 216 194" fill="none" stroke="#FFE4E6" strokeOpacity="0.5" strokeWidth="2" />
      {showHeart && (
        <g transform="translate(188 128)">
          <path d="M16 28 C 4 20 0 12 0 8 C 0 3 4 0 8 0 C 11 0 14 2 16 5 C 18 2 21 0 24 0 C 28 0 32 3 32 8 C 32 12 28 20 16 28 Z" fill="#E11D68" stroke="#9F1239" strokeWidth="1.2" />
          <path d="M8 8 C 10 5 13 5 15 7" fill="none" stroke="#FFE4E6" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

function WatercolorEnvelope({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 300" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="envPaper" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#FFF5F8" />
          <stop offset="100%" stopColor="#FFE4EE" />
        </linearGradient>
        <linearGradient id="envInner" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#FFE4EE" />
          <stop offset="100%" stopColor="#FBCFE8" />
        </linearGradient>
        <filter id="paperBlur"><feGaussianBlur stdDeviation="0.6" /></filter>
      </defs>
      <rect x="30" y="60" width="360" height="210" rx="6" fill="url(#envPaper)" stroke="#FDA4AF" strokeWidth="2" />
      <path d="M30 60 L210 185 L390 60" fill="url(#envInner)" stroke="#FDA4AF" strokeWidth="1.5" />
      <path d="M30 270 L170 165 L210 190 L250 165 L390 270" fill="#FFF0F5" stroke="#FDA4AF" strokeWidth="1.2" />
      <path d="M30 60 L150 160 L30 270 Z" fill="#FFE4EE" opacity="0.92" />
      <path d="M390 60 L270 160 L390 270 Z" fill="#FFE4EE" opacity="0.92" />
      <g opacity="0.9">
        <path d="M70 240 C 90 210 95 190 110 175" fill="none" stroke="#2E6A3E" strokeWidth="2" />
        <ellipse cx="92" cy="210" rx="8" ry="16" fill="#3E7A4A" transform="rotate(-25 92 210)" />
        <circle cx="112" cy="170" r="6" fill="#FB7185" /><circle cx="123" cy="179" r="5" fill="#FDA4AF" /><circle cx="102" cy="183" r="5" fill="#E11D68" />
        <path d="M330 110 C 320 130 315 150 300 165" fill="none" stroke="#2E6A3E" strokeWidth="2" />
        <ellipse cx="318" cy="138" rx="7" ry="14" fill="#3E7A4A" transform="rotate(20 318 138)" />
        <circle cx="298" cy="168" r="6" fill="#F472B6" /><circle cx="288" cy="159" r="4.5" fill="#FB7185" />
      </g>
      <g filter="url(#paperBlur)" opacity="0.22">
        <circle cx="90" cy="120" r="24" fill="#F472B6" />
        <circle cx="340" cy="230" r="30" fill="#FDA4AF" />
      </g>
    </svg>
  );
}

function AlienCoupleArt() {
  return (
    <svg viewBox="0 0 260 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="skyG" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#FFF5F8" />
          <stop offset="100%" stopColor="#FFE4EE" />
        </linearGradient>
      </defs>
      <rect width="260" height="220" fill="url(#skyG)" />
      <circle cx="44" cy="48" r="18" fill="#FBCFE8" opacity="0.85" />
      <g fill="#FDA4AF" opacity="0.75">
        <circle cx="190" cy="58" r="2" /><circle cx="210" cy="44" r="1.5" /><circle cx="228" cy="72" r="2" /><circle cx="30" cy="90" r="1.5" />
      </g>
      <path d="M0 165 C 50 145 90 150 130 165 C 170 180 220 175 260 160 L 260 220 L 0 220 Z" fill="#FBCFE8" />
      <path d="M0 185 C 60 175 110 182 150 190 C 190 198 230 196 260 188 L 260 220 L 0 220 Z" fill="#F9A8D4" />
      {/* left alien */}
      <g transform="translate(78 118)">
        <ellipse cx="0" cy="-28" rx="22" ry="26" fill="#BFE3D2" stroke="#7FA99A" strokeWidth="1.5" />
        <ellipse cx="-7" cy="-32" rx="5" ry="7" fill="#2F3A36" />
        <ellipse cx="7" cy="-32" rx="5" ry="7" fill="#2F3A36" />
        <circle cx="-8" cy="-34" r="1.8" fill="#fff" />
        <circle cx="6" cy="-34" r="1.8" fill="#fff" />
        <path d="M-4 -18 Q 0 -14 4 -18" fill="none" stroke="#5E7D72" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M0 -2 C -10 8 -12 28 -8 48" fill="none" stroke="#7FA99A" strokeWidth="2" />
        <path d="M-10 10 C -22 20 -26 34 -22 44" fill="none" stroke="#7FA99A" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 12 C 20 18 28 22 34 18" fill="none" stroke="#7FA99A" strokeWidth="2" strokeLinecap="round" />
        <path d="M-8 46 L -14 68 M -4 48 L -2 70" stroke="#7FA99A" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* right alien */}
      <g transform="translate(150 122)">
        <ellipse cx="0" cy="-28" rx="20" ry="24" fill="#B7DCCB" stroke="#7FA99A" strokeWidth="1.5" />
        <ellipse cx="-6" cy="-32" rx="4.5" ry="6.5" fill="#2F3A36" />
        <ellipse cx="6" cy="-32" rx="4.5" ry="6.5" fill="#2F3A36" />
        <circle cx="-7" cy="-34" r="1.6" fill="#fff" />
        <circle cx="5" cy="-34" r="1.6" fill="#fff" />
        <path d="M-3 -18 Q 0 -15 3 -18" fill="none" stroke="#5E7D72" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M0 -4 C 8 8 10 28 8 48" fill="none" stroke="#7FA99A" strokeWidth="2" />
        <path d="M-8 14 C -20 18 -30 20 -36 16" fill="none" stroke="#7FA99A" strokeWidth="2" strokeLinecap="round" />
        <path d="M10 10 C 22 20 26 34 22 44" fill="none" stroke="#7FA99A" strokeWidth="2" strokeLinecap="round" />
        <path d="M4 46 L 2 70 M 10 44 L 16 66" stroke="#7FA99A" strokeWidth="2" strokeLinecap="round" />
        <path d="M-16 -52 L -6 -46 M 16 -52 L 6 -46" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
        <circle cx="-18" cy="-54" r="3" fill="#FB7185" />
        <circle cx="18" cy="-54" r="3" fill="#FB7185" />
      </g>
      <path d="M112 140 C 112 134 118 130 124 130 C 128 130 131 132 133 136 C 135 132 138 130 142 130 C 148 130 154 134 154 140 C 154 150 144 158 133 168 C 122 158 112 150 112 140 Z" fill="#E11D68" />
      <g fill="#FDA4AF" opacity="0.95">
        <path d="M34 170 C 34 165 38 162 42 162 C 44 162 46 163 47 165 C 48 163 50 162 52 162 C 56 162 60 165 60 170 C 60 176 54 182 47 188 C 40 182 34 176 34 170 Z" />
        <path d="M210 150 C 210 146 213 144 216 144 C 218 144 219 145 220 146 C 221 145 222 144 224 144 C 227 144 230 146 230 150 C 230 155 225 159 220 164 C 215 159 210 155 210 150 Z" />
      </g>
    </svg>
  );
}

function PhotoArt({ hue, label }: { hue: number; label: string }) {
  const a = `hsl(${hue} 72% 86%)`;
  const b = `hsl(${(hue + 14) % 360} 62% 68%)`;
  return (
    <svg viewBox="0 0 200 260" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id={`ph-${hue}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={a} />
          <stop offset="100%" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="200" height="260" fill={`url(#ph-${hue})`} />
      <circle cx="150" cy="58" r="22" fill="#FFF0F5" opacity="0.75" />
      <path d="M0 170 C 35 145 70 150 100 168 C 130 186 165 182 200 160 L 200 260 L 0 260 Z" fill="rgba(255,255,255,0.32)" />
      <path d="M0 200 C 40 188 85 194 120 205 C 155 216 180 214 200 208 L 200 260 L 0 260 Z" fill="rgba(159,18,57,0.16)" />
      <g transform="translate(72 118)" fill="rgba(255,245,248,0.94)">
        <circle cx="12" cy="10" r="10" />
        <path d="M12 20 C 0 28 -2 44 2 62 L 22 62 C 26 44 24 28 12 20 Z" />
        <circle cx="42" cy="14" r="9" />
        <path d="M42 23 C 31 30 28 45 32 62 L 52 62 C 56 46 53 30 42 23 Z" />
      </g>
      <text x="100" y="236" textAnchor="middle" fontSize="13" fill="#4A2535" fontFamily="Georgia, serif">{label}</text>
    </svg>
  );
}

function playTone(ctx: AudioContext, destination: AudioNode, freq: number, start: number, dur: number, gain: number, type: OscillatorType = "sine") {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  const attack = Math.min(0.025, dur * 0.15);
  const release = Math.min(0.28, dur * 0.4);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + attack);
  g.gain.setValueAtTime(gain, Math.max(start + attack, start + dur - release));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export default function OpenWhenYouMissMeSohSohDemo() {
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>("envelope");
  const [pulled, setPulled] = useState<boolean[]>(Array(PETAL_COUNT).fill(false));
  const pulledRef = useRef<boolean[]>(Array(PETAL_COUNT).fill(false));
  const [falling, setFalling] = useState<FallingPetal[]>([]);
  const [petalWord, setPetalWord] = useState<string | null>(null);
  const [petalFinal, setPetalFinal] = useState(false);
  const [showWash, setShowWash] = useState(false);
  const [confessionProgress, setConfessionProgress] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);
  const [focusedPhoto, setFocusedPhoto] = useState<PhotoCard | null>(null);
  const [mapZoom, setMapZoom] = useState(1);
  const [activePin, setActivePin] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [playlistOpen, setPlaylistOpen] = useState(false);
  const [zOrder, setZOrder] = useState<Record<string, number>>({ greeting: 5, map: 4, voice: 6, song: 4, bouquet: 1, p1: 3, p2: 3, p3: 3, p4: 3 });
  const zTop = useRef(10);
  const timers = useRef<number[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const chimeCtxRef = useRef<AudioContext | null>(null);
  const chimeMasterRef = useRef<GainNode | null>(null);

  const pulledCount = pulled.filter(Boolean).length;
  const currentTrack = TRACKS[trackIndex];

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const ensureChimeAudio = useCallback(async () => {
    if (typeof window === "undefined") return null;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!chimeCtxRef.current) {
      const ctx = new Ctx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.12;
      const master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(compressor).connect(ctx.destination);
      chimeCtxRef.current = ctx;
      chimeMasterRef.current = master;
    }
    if (chimeCtxRef.current.state === "suspended") await chimeCtxRef.current.resume();
    return chimeCtxRef.current;
  }, []);

  const playChime = useCallback(async (kind: "petal" | "seal" | "open") => {
    if (!soundOn) return;
    const ctx = await ensureChimeAudio();
    const master = chimeMasterRef.current;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    if (kind === "petal") {
      playTone(ctx, master, 523.25, now, 0.45, 0.16);
      playTone(ctx, master, 783.99, now + 0.04, 0.5, 0.11);
    } else if (kind === "seal") {
      playTone(ctx, master, 392, now, 0.6, 0.15);
      playTone(ctx, master, 587.33, now + 0.05, 0.7, 0.12);
      playTone(ctx, master, 783.99, now + 0.1, 0.8, 0.1);
    } else {
      [261.63, 329.63, 392, 523.25].forEach((f, i) => playTone(ctx, master, f, now + i * 0.08, 0.55, 0.11));
    }
  }, [ensureChimeAudio, soundOn]);

  const toggleMusic = useCallback(() => setMusicPlaying((v) => !v), []);

  const playTrack = useCallback((index: number) => {
    setTrackIndex(index);
    setMusicPlaying(true);
    setPlaylistOpen(false);
  }, []);

  const voicePlaying = musicPlaying && trackIndex === 0;

  const toggleVoice = useCallback(() => {
    if (voicePlaying) { setMusicPlaying(false); return; }
    playTrack(0);
  }, [playTrack, voicePlaying]);

  useEffect(() => {
    const el = audioElRef.current;
    if (!el) return;
    if (musicPlaying) {
      el.play().catch(() => setMusicPlaying(false));
    } else {
      el.pause();
    }
  }, [musicPlaying, trackIndex]);

  useEffect(() => () => {
    clearTimers();
    audioElRef.current?.pause();
    chimeCtxRef.current?.close().catch(() => {});
  }, [clearTimers]);

  const go = useCallback((next: Stage) => {
    clearTimers();
    setStage(next);
    if (next === "confession") {
      setConfessionProgress(0);
    }
  }, [clearTimers]);

  const replay = useCallback(() => {
    clearTimers();
    setStage("envelope");
    pulledRef.current = Array(PETAL_COUNT).fill(false);
    setPulled([...pulledRef.current]);
    setFalling([]);
    setPetalWord(null);
    setPetalFinal(false);
    setShowWash(false);
    setConfessionProgress(0);
    setLetterOpen(false);
    setFocusedPhoto(null);
    setMapZoom(1);
    setActivePin(null);
  }, [clearTimers]);

  const openBouquet = useCallback(() => {
    playChime("open");
    go("petals");
  }, [go, playChime]);

  const pullPetal = useCallback((index: number) => {
    if (pulledRef.current[index] || pulledRef.current.every(Boolean) || stage !== "petals") return;
    pulledRef.current[index] = true;
    const nextCount = pulledRef.current.filter(Boolean).length;
    const isFinal = nextCount === PETAL_COUNT;
    const text = isFinal ? "loves me" : nextCount % 2 === 1 ? "loves me" : "loves me not";
    setPulled([...pulledRef.current]);
    setPetalWord(text);
    setPetalFinal(isFinal);
    playChime("petal");
    const id = Date.now() + index;
    const positions = [
      { x: 44, y: 38 }, { x: 56, y: 28 }, { x: 36, y: 46 }, { x: 64, y: 44 }, { x: 50, y: 34 }, { x: 40, y: 54 }, { x: 60, y: 52 },
    ];
    const p = positions[index % positions.length];
    setFalling((prev) => [...prev, { id, x: p.x, y: p.y, drift: (index % 2 === 0 ? 1 : -1) * (30 + index * 8), rotate: (index % 2 === 0 ? -1 : 1) * (18 + index * 4) }]);
    timers.current.push(window.setTimeout(() => setFalling((prev) => prev.filter((f) => f.id !== id)), 1700));

    if (isFinal) {
      timers.current.push(window.setTimeout(() => setShowWash(true), 900));
      timers.current.push(window.setTimeout(() => { setShowWash(false); go("confession"); }, 1700));
    }
  }, [go, playChime, stage]);

  useEffect(() => {
    if (stage !== "confession" || reduceMotion) return;
    const total = CONFESSION_TEXT.length;
    const id = window.setInterval(() => {
      setConfessionProgress((p) => {
        if (p >= total) { window.clearInterval(id); return total; }
        return p + 2;
      });
    }, 28);
    timers.current.push(id as unknown as number);
    return () => window.clearInterval(id);
  }, [reduceMotion, stage]);

  useEffect(() => {
    if (stage !== "confession") return;
    const t = window.setTimeout(() => go("keepsake_envelope"), 2400);
    timers.current.push(t);
    return () => window.clearTimeout(t);
  }, [go, stage]);

  const openDesk = useCallback(() => {
    playChime("seal");
    go("desk");
  }, [go, playChime]);

  const bringFront = useCallback((id: string) => {
    zTop.current += 1;
    setZOrder((z) => ({ ...z, [id]: zTop.current }));
  }, []);

  const petalPositions = useMemo(() => [
    { left: "50%", top: "24%" },
    { left: "58%", top: "31%" },
    { left: "62%", top: "42%" },
    { left: "56%", top: "52%" },
    { left: "44%", top: "52%" },
    { left: "38%", top: "42%" },
    { left: "42%", top: "31%" },
  ], []);

  return (
    <main className={styles.demo}>
      <audio
        ref={audioElRef}
        src={encodeURI(currentTrack.src)}
        preload="none"
        onEnded={() => setTrackIndex((i) => (i + 1) % TRACKS.length)}
        aria-hidden="true"
      />
      <div className={styles.shell}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Seasonal · For Soh Soh</p>
          <h1 className={styles.title}>Open When You Miss Me &mdash; Soh Soh</h1>
          <p className={styles.subtitle}>Pull a rose petal, open the seal, and wander through our favorite memories.</p>
        </header>

        <section className={styles.stageCard} aria-label="Open when you miss me interactive gift">
          <div className={styles.musicPill}>
            <button type="button" className={styles.iconBtn} onClick={toggleMusic} aria-label={musicPlaying ? "Pause music" : "Play music"}>
              {musicPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
            <button type="button" className={styles.musicLabel} onClick={() => setPlaylistOpen((v) => !v)} aria-expanded={playlistOpen} aria-label={`Choose a song, now playing ${currentTrack.title}`}>
              <Music2 size={12} />
              <span className={styles.musicTitle}>{currentTrack.title}</span>
              <span className={styles.trackCount}>{trackIndex + 1}/{TRACKS.length}</span>
            </button>
            <button type="button" className={styles.iconBtn} onClick={() => setSoundOn((v) => !v)} aria-label={soundOn ? "Mute sounds" : "Enable sounds"}>
              {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
            {playlistOpen && (
              <div className={styles.playlist} role="menu" aria-label="Songs for Soh Soh">
                {TRACKS.map((track, i) => (
                  <button key={track.id} type="button" role="menuitem" className={`${styles.playlistItem} ${i === trackIndex ? styles.playlistItemActive : ""}`} onClick={() => playTrack(i)}>
                    <span>{track.title}</span>
                    {i === trackIndex && musicPlaying ? <Pause size={13} /> : <Play size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {stage === "envelope" && (
              <motion.div key="envelope" className={`${styles.stage} ${styles.envelopeStage}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0.2 : 0.5 }}>
                <div className={`${styles.cornerRoses} ${styles.cornerRosesLeft}`}><BouquetArt className="w-full h-full" showHeart={false} /></div>
                <div className={`${styles.cornerRoses} ${styles.cornerRosesRight}`}><BouquetArt className="w-full h-full" showHeart={false} /></div>
                <motion.div className={styles.floatingHeart} style={{ left: "18%", top: "22%" }} animate={reduceMotion ? undefined : { y: [0, -10, 0], opacity: [0.45, 0.8, 0.45] }} transition={{ duration: 3.2, repeat: Infinity }}><Heart size={18} fill="currentColor" /></motion.div>
                <motion.div className={styles.floatingHeart} style={{ right: "20%", top: "28%" }} animate={reduceMotion ? undefined : { y: [0, -8, 0], opacity: [0.35, 0.7, 0.35] }} transition={{ duration: 2.8, repeat: Infinity, delay: 0.4 }}><Heart size={14} fill="currentColor" /></motion.div>
                <div className={styles.centerStage}>
                  <button type="button" className={styles.envelopeWrap} onClick={openBouquet} aria-label="Open the envelope">
                    <motion.div animate={reduceMotion ? undefined : { y: [0, -6, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}>
                      <div className={styles.roseHero}><RoseSvg className="w-full h-full" paletteIndex={0} /></div>
                      <svg viewBox="0 0 520 360" className={styles.envelopeSvg} aria-hidden="true">
                        <defs>
                          <linearGradient id="roseEnv" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor="#FB7185" />
                            <stop offset="100%" stopColor="#E11D68" />
                          </linearGradient>
                          <pattern id="knit" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
                            <path d="M0 8 L8 0 M-2 2 L2 -2 M6 10 L10 6" stroke="rgba(159,18,57,0.1)" strokeWidth="1" />
                          </pattern>
                        </defs>
                        <path d="M40 120 L260 40 L480 120 L480 320 L40 320 Z" fill="url(#roseEnv)" />
                        <path d="M40 120 L260 40 L480 120 L480 320 L40 320 Z" fill="url(#knit)" opacity="0.5" />
                        <path d="M40 120 L260 250 L480 120" fill="none" stroke="rgba(136,19,55,0.22)" strokeWidth="2" />
                        <path d="M40 320 L210 210 L260 245 L310 210 L480 320 Z" fill="#F472B6" opacity="0.95" />
                        <path d="M40 120 L210 210 L40 320 Z" fill="#FDA4AF" opacity="0.88" />
                        <path d="M480 120 L310 210 L480 320 Z" fill="#FDA4AF" opacity="0.88" />
                        <path d="M70 150 L260 265 L450 150 L450 300 L70 300 Z" fill="rgba(225,29,104,0.12)" />
                      </svg>
                      <p className={styles.envelopeText}>open when you miss me</p>
                      <svg className={styles.roseHeart} viewBox="0 0 40 40" aria-hidden="true">
                        <path d="M20 34 C 8 24 2 16 2 10 C 2 4 7 0 12 0 C 16 0 18 2 20 6 C 22 2 24 0 28 0 C 33 0 38 4 38 10 C 38 16 32 24 20 34 Z" fill="#E11D68" stroke="#9F1239" strokeWidth="1.2" />
                        <path d="M10 10 C 12 6 16 5 19 8" fill="none" stroke="#FFE4E6" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </motion.div>
                  </button>
                  <p className={styles.tapHint}>Tap to open</p>
                </div>
              </motion.div>
            )}

            {stage === "petals" && (
              <motion.div key="petals" className={`${styles.stage} ${styles.petalStage}`} initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0.2 : 0.65, ease: [0.22, 1, 0.36, 1] }}>
                <div className={styles.centerStage}>
                  <div className={styles.bouquetWrap} aria-label="Rose bouquet">
                    <BouquetArt className={styles.bouquetSvg} />
                    <div className={styles.rosePocket} aria-hidden="true" />
                    {petalPositions.map((pos, i) => (
                      <button
                        key={i}
                        type="button"
                        className={styles.petalHit}
                        style={{ left: pos.left, top: pos.top, opacity: pulled[i] ? 0 : 1, transform: pulled[i] ? "scale(0.2)" : undefined }}
                        onClick={() => pullPetal(i)}
                        disabled={pulled[i] || petalFinal}
                        aria-label={`Pull petal ${i + 1}`}
                      />
                    ))}
                    {!petalFinal && pulledCount === 0 && <div className={styles.pullTip}>pull a petal</div>}
                  </div>
                </div>

                {falling.map((p) => (
                  <motion.div
                    key={p.id}
                    className={styles.fallingPetal}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                    initial={{ opacity: 1, x: 0, y: 0, rotate: 0 }}
                    animate={reduceMotion ? { opacity: 0 } : { opacity: [1, 0.92, 0], x: [0, p.drift * 0.4, p.drift], y: [0, 160, 360], rotate: [0, p.rotate * 0.5, p.rotate] }}
                    transition={{ duration: reduceMotion ? 0.25 : 1.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <RosePetalSvg className="w-full h-full" />
                  </motion.div>
                ))}

                <AnimatePresence>
                  {petalWord && (
                    <motion.div
                      key={petalWord + pulledCount}
                      className={`${styles.petalWord} ${petalFinal ? styles.petalWordFinal : ""}`}
                      initial={{ opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: petalFinal ? 1.06 : 1 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: reduceMotion ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {petalWord}
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showWash && <motion.div className={styles.whiteWash} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} />}
                </AnimatePresence>
              </motion.div>
            )}

            {stage === "confession" && (
              <motion.div
                key="confession"
                className={`${styles.stage} ${styles.confessionStage}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0.2 : 0.7 }}
                onClick={() => go("keepsake_envelope")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go("keepsake_envelope"); } }}
                aria-label="Continue to the envelope"
              >
                <p className={styles.confessionText}>
                  {reduceMotion ? CONFESSION_TEXT : CONFESSION_TEXT.slice(0, confessionProgress)}
                  <span className={styles.confessionCursor} aria-hidden="true" />
                </p>
              </motion.div>
            )}

            {stage === "keepsake_envelope" && (
              <motion.div key="keepsake" className={`${styles.stage} ${styles.keepsakeStage}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0.2 : 0.7 }}>
                <div className={styles.centerStage}>
                  <div className={styles.keepsakeInner}>
                    <p className={styles.topHint}>Tap the envelope</p>
                    <p className={styles.fromLabel}>FROM Aung Pyae Sone</p>
                    <button type="button" className={styles.sealBtn} onClick={openDesk} aria-label="Open the wax seal">
                      <WatercolorEnvelope className={styles.envArt} />
                      <span className={styles.waxSeal}><span className={styles.waxHeart}>❤</span></span>
                    </button>
                    <p className={styles.forLabel}>FOR Soh Soh</p>
                  </div>
                </div>
              </motion.div>
            )}

            {stage === "desk" && (
              <motion.div key="desk" className={`${styles.stage} ${styles.deskStage}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduceMotion ? 0.2 : 0.6 }}>
                <div className={styles.deskSurface}>
                  <p className={styles.deskHint}>Drag the memories around</p>

                  <motion.div className={`${styles.deskItem} ${styles.dragCard} ${styles.greetingCard}`} style={{ left: "4%", top: 92, zIndex: zOrder.greeting }} drag dragMomentum={!reduceMotion} dragElastic={0.18} dragTransition={{ bounceStiffness: 220, bounceDamping: 22 }} onPointerDown={() => bringFront("greeting")} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 30, rotate: -8 }} animate={{ opacity: 1, y: 0, rotate: -4 }} transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.02 }}>
                    <div className={styles.cardArt}><AlienCoupleArt /></div>
                    <h2 className={styles.cardTitle}>I love your<br />weird brain</h2>
                    <p className={styles.cardLine}>Soh Soh, every strange little thought of yours is my favorite place to visit.</p>
                    <button type="button" className={styles.burgundyBtn} onClick={() => setLetterOpen(true)}>Open my letter</button>
                  </motion.div>

                  {PHOTOS.map((photo, i) => (
                    <motion.button
                      key={photo.id}
                      type="button"
                      className={`${styles.deskItem} ${styles.dragCard} ${styles.polaroid} ${styles.photoBtn}`}
                      style={{ left: photo.x, top: 72 + photo.y, zIndex: zOrder[photo.id] || 3, rotate: `${photo.rotate}deg` }}
                      drag
                      dragMomentum={!reduceMotion}
                      dragElastic={0.18}
                      dragTransition={{ bounceStiffness: 220, bounceDamping: 22 }}
                      onPointerDown={() => bringFront(photo.id)}
                      onClick={() => { bringFront(photo.id); setFocusedPhoto(photo); }}
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotate: photo.rotate - 6 }}
                      animate={{ opacity: 1, y: 0, rotate: photo.rotate }}
                      transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.06 + i * 0.05 }}
                      aria-label={`Open photo ${photo.stamp}`}
                    >
                      <div className={styles.polaroidPhoto}>
                        <span className={styles.stamp}>{photo.stamp}</span>
                        <PhotoArt hue={photo.hue} label={photo.caption} />
                      </div>
                      <div className={styles.polaroidCap}>{photo.caption}</div>
                    </motion.button>
                  ))}

                  <motion.div className={`${styles.deskItem} ${styles.dragCard} ${styles.mapCard}`} style={{ right: "6%", top: 86, zIndex: zOrder.map }} drag dragMomentum={!reduceMotion} dragElastic={0.18} dragTransition={{ bounceStiffness: 220, bounceDamping: 22 }} onPointerDown={() => bringFront("map")} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, rotate: 5 }} animate={{ opacity: 1, y: 0, rotate: 2 }} transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.14 }}>
                    <div className={styles.mapHead}>
                      <h3 className={styles.mapTitle}>Memory map</h3>
                      <div className={styles.zoomBtns}>
                        <button type="button" className={styles.mapZoomBtn} onClick={() => setMapZoom((z) => Math.max(0.8, +(z - 0.15).toFixed(2)))} aria-label="Zoom out"><Minus size={16} /></button>
                        <button type="button" className={styles.mapZoomBtn} onClick={() => setMapZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))} aria-label="Zoom in"><Plus size={16} /></button>
                      </div>
                    </div>
                    <div className={styles.mapViewport}>
                      <div className={styles.mapWorld} style={{ transform: `scale(${mapZoom})` }}>
                        <div className={styles.mapLand} style={{ left: "8%", top: "18%", width: "34%", height: "38%" }} />
                        <div className={styles.mapLand} style={{ left: "48%", top: "10%", width: "26%", height: "28%", borderRadius: "50% 50% 45% 55%" }} />
                        <div className={styles.mapLand} style={{ left: "56%", top: "46%", width: "34%", height: "40%" }} />
                        <div className={styles.mapRoad} style={{ left: "18%", top: "48%", width: "42%", transform: "rotate(-18deg)" }} />
                        <div className={styles.mapRoad} style={{ left: "46%", top: "38%", width: "30%", transform: "rotate(35deg)" }} />
                        {MAP_PINS.map((pin) => (
                          <button key={pin.id} type="button" className={styles.pinBtn} style={{ left: `${pin.x}%`, top: `${pin.y}%` }} onClick={() => setActivePin((p) => (p === pin.id ? null : pin.id))} aria-label={pin.label}>
                            <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"/></svg>
                            {activePin === pin.id && <span className={styles.pinLabel}>{pin.label}</span>}
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>

                  <motion.div className={`${styles.deskItem} ${styles.dragCard} ${styles.voiceCard}`} style={{ left: "30%", bottom: 132, zIndex: zOrder.voice }} drag dragMomentum={!reduceMotion} dragElastic={0.18} dragTransition={{ bounceStiffness: 220, bounceDamping: 22 }} onPointerDown={() => bringFront("voice")} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.2 }}>
                    <button type="button" className={styles.playCircle} onClick={toggleVoice} aria-label={voicePlaying ? "Pause voice note" : "Play voice note"}>
                      {voicePlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
                    </button>
                    <div className={styles.voiceMeta}>
                      <p className={styles.voiceTitle}>{TRACKS[0].title}</p>
                      <p className={styles.voiceSub}>Tap to listen</p>
                    </div>
                    <div className={styles.wave} aria-hidden="true">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <span key={i} className={`${styles.bar} ${voicePlaying ? styles.barOn : ""}`} style={{ animationDelay: `${i * 0.06}s`, transform: voicePlaying ? undefined : `scaleY(${0.25 + ((i * 7) % 10) / 18})` }} />
                      ))}
                    </div>
                  </motion.div>

                  <motion.div className={`${styles.deskItem} ${styles.dragCard} ${styles.songCard}`} style={{ right: "4%", bottom: 118, zIndex: zOrder.song }} drag dragMomentum={!reduceMotion} dragElastic={0.18} dragTransition={{ bounceStiffness: 220, bounceDamping: 22 }} onPointerDown={() => bringFront("song")} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, rotate: 4 }} animate={{ opacity: 1, y: 0, rotate: 2 }} transition={{ type: "spring", stiffness: 180, damping: 20, delay: 0.24 }}>
                    <div className={styles.songTop}>
                      <div>
                        <p className={styles.songLabel}>Songs for you</p>
                        <p className={styles.songTitle}>{currentTrack.title}</p>
                      </div>
                      <button type="button" className={styles.songPlay} onClick={toggleMusic} aria-label={musicPlaying ? "Pause song" : "Play song"}>
                        {musicPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}
                      </button>
                    </div>
                    <div className={styles.trackList}>
                      {TRACKS.map((track, i) => (
                        <button key={track.id} type="button" className={`${styles.trackRow} ${i === trackIndex ? styles.trackRowActive : ""}`} onClick={() => playTrack(i)} aria-label={`Play ${track.title}`}>
                          <span className={styles.trackNum}>0{i + 1}</span>
                          <span className={styles.trackName}>{track.title}</span>
                          {i === trackIndex && musicPlaying && (
                            <span className={styles.trackEq} aria-hidden="true">
                              {Array.from({ length: 3 }).map((_, j) => <span key={j} className={`${styles.eqBar} ${styles.eqOn}`} style={{ animationDelay: `${j * 0.12}s` }} />)}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </motion.div>

                  <motion.div className={`${styles.deskItem} ${styles.bouquetPos}`} style={{ left: "2%", bottom: 0, zIndex: zOrder.bouquet }} drag dragMomentum={!reduceMotion} dragElastic={0.18} onPointerDown={() => bringFront("bouquet")} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28, duration: 0.5 }}>
                    <div className={styles.bouquetDecor}><BouquetArt className="w-full h-full" showHeart={false} /></div>
                  </motion.div>

                  <button type="button" className={styles.replayPill} onClick={replay}><RotateCcw size={14} /> Replay</button>
                </div>

                <AnimatePresence>
                  {focusedPhoto && (
                    <>
                      <motion.div className={styles.scrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFocusedPhoto(null)} />
                      <div className={styles.focusWrap} onClick={() => setFocusedPhoto(null)}>
                        <motion.button type="button" className={styles.focusCard} onClick={(e) => { e.stopPropagation(); setFocusedPhoto(null); }} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.86, rotate: focusedPhoto.rotate }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }} transition={{ type: "spring", stiffness: 220, damping: 22 }} aria-label="Close photo">
                          <div className={styles.focusPhoto}>
                            <span className={styles.stamp}>{focusedPhoto.stamp}</span>
                            <PhotoArt hue={focusedPhoto.hue} label={focusedPhoto.caption} />
                          </div>
                          <div className={styles.focusCap}>{focusedPhoto.caption}</div>
                        </motion.button>
                      </div>
                    </>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {letterOpen && (
                    <>
                      <motion.div className={styles.scrim} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setLetterOpen(false)} />
                      <div className={styles.focusWrap} role="dialog" aria-modal="true" aria-label="A little note">
                        <motion.div className={styles.letterModal} initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }} transition={{ duration: reduceMotion ? 0.15 : 0.35, ease: [0.22, 1, 0.36, 1] }}>
                          <div className={styles.letterHead}>
                            <h3 className={styles.letterTitle}>A little note</h3>
                            <button type="button" className={styles.closeBtn} onClick={() => setLetterOpen(false)} aria-label="Close letter"><X size={18} /></button>
                          </div>
                          <div className={styles.letterBody}>
                            {LETTER_PARAGRAPHS.map((p, i) => <p key={i}>{p}</p>)}
                          </div>
                          <div className={styles.letterActions}>
                            <button type="button" className={styles.burgundyBtn} onClick={() => setLetterOpen(false)}>Close</button>
                          </div>
                        </motion.div>
                      </div>
                    </>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <div className={styles.controls} aria-label="Experience controls">
          <button type="button" className={styles.pillBtn} onClick={replay}><RotateCcw size={15} /> Replay intro</button>
          <button type="button" className={`${styles.pillBtn} ${stage === "petals" ? styles.pillBtnActive : ""}`} onClick={() => { clearTimers(); setShowWash(false); setPetalWord(null); setFalling([]); pulledRef.current = Array(PETAL_COUNT).fill(false); setPulled([...pulledRef.current]); go("petals"); }}>Bouquet</button>
          <button type="button" className={`${styles.pillBtn} ${stage === "desk" ? styles.pillBtnActive : ""}`} onClick={() => go("desk")}>Desk</button>
          <button type="button" className={styles.pillBtn} onClick={() => { go("desk"); setLetterOpen(true); }}>Open letter</button>
          <button type="button" className={`${styles.pillBtn} ${soundOn ? styles.pillBtnActive : ""}`} onClick={() => setSoundOn((v) => !v)}>{soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />} Sound {soundOn ? "on" : "off"}</button>
        </div>
      </div>
    </main>
  );
}
