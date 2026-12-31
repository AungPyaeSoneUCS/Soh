"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Clock3,
  Gift,
  Heart,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./NewYear2027Demo.module.css";

type Phase = "countdown" | "final-seconds" | "flipping" | "celebrated";
type Mode = "live" | "demo";
type SoundKind = "tick" | "launch" | "burst" | "chime";

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  base: number;
  amp: number;
  speed: number;
  phase: number;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  delay: number;
  trail: TrailPoint[];
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  drag: number;
  gravity: number;
  trail: TrailPoint[];
}

interface Flash {
  x: number;
  y: number;
  life: number;
  color: string;
}

interface Confetti {
  x: number;
  y: number;
  vy: number;
  w: number;
  h: number;
  swayFreq: number;
  swayAmp: number;
  phase: number;
  rot: number;
  rotSpeed: number;
  color: string;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Engine {
  launchAt: (x: number, y: number) => void;
  volley: () => void;
  startConfetti: () => void;
  clear: () => void;
}

const TARGET = new Date(2027, 0, 1, 0, 0, 0);
const FIREWORK_COLORS = ["#FACC15", "#FB923C", "#A78BFA", "#38BDF8", "#F472B6", "#FDE047"];
const CONFETTI_COLORS = ["#FACC15", "#FB923C", "#A78BFA", "#38BDF8", "#F472B6", "#FEF08A", "#FFFFFF"];
const RING_RADIUS = 34;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const INITIAL_REMAINING: Remaining = { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function getRemaining(): Remaining {
  const totalMs = Math.max(0, TARGET.getTime() - Date.now());
  const totalSeconds = Math.floor(totalMs / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs,
  };
}

interface FlipTileProps {
  label: string;
  value: string;
  reduced: boolean;
  dimmed?: boolean;
  emphasized?: boolean;
  tick?: number;
}

function FlipTile({ label, value, reduced, dimmed = false, emphasized = false, tick }: FlipTileProps) {
  return (
    <div
      className={`${styles.frostTile} relative flex w-[72px] flex-col items-center overflow-hidden rounded-2xl px-2 py-3 transition-all duration-500 sm:w-[104px] sm:py-4 ${
        dimmed ? "scale-95 opacity-30" : "opacity-100"
      } ${emphasized ? "scale-105 sm:scale-110" : ""}`}
      style={
        emphasized
          ? {
              borderColor: "rgba(253, 224, 71, 0.65)",
              background: "rgba(250, 204, 21, 0.1)",
              boxShadow:
                "0 0 28px rgba(250, 204, 21, 0.28), 0 0 60px rgba(167, 139, 250, 0.22), inset 0 1px 0 rgba(255,255,255,0.2)",
            }
          : undefined
      }
    >
      <div className="relative flex h-12 w-full items-center justify-center overflow-hidden sm:h-16">
        {emphasized && tick !== undefined ? (
          <svg
            className="pointer-events-none absolute h-[86px] w-[86px] -rotate-90 sm:h-[92px] sm:w-[92px]"
            viewBox="0 0 80 80"
            aria-hidden="true"
          >
            <circle cx="40" cy="40" r={RING_RADIUS} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2.5" />
            <motion.circle
              key={tick}
              cx="40"
              cy="40"
              r={RING_RADIUS}
              fill="none"
              stroke="#FDE047"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              initial={{ strokeDashoffset: 0 }}
              animate={{ strokeDashoffset: RING_CIRCUMFERENCE }}
              transition={{ duration: 1, ease: "linear" }}
              style={{ filter: "drop-shadow(0 0 6px rgba(253,224,71,0.8))" }}
            />
          </svg>
        ) : null}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={emphasized && tick !== undefined ? `sec-${tick}` : value}
            initial={reduced ? { opacity: 0 } : { y: 14, opacity: 0 }}
            animate={
              emphasized && tick !== undefined
                ? reduced
                  ? { opacity: 1 }
                  : { y: 0, opacity: 1, scale: [1, 1.12, 1] }
                : reduced
                  ? { opacity: 1 }
                  : { y: 0, opacity: 1 }
            }
            exit={reduced ? { opacity: 0 } : { y: -14, opacity: 0 }}
            transition={
              emphasized && tick !== undefined
                ? { scale: { duration: 0.38, ease: "easeOut" }, opacity: { duration: 0.2 } }
                : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
            }
            className={`relative z-10 font-bold tabular-nums tracking-tight ${
              emphasized ? "text-4xl text-[#FDE047] sm:text-5xl" : "text-3xl text-white sm:text-4xl"
            }`}
            style={emphasized ? { textShadow: "0 0 20px rgba(253, 224, 71, 0.65)" } : undefined}
          >
            {value}
          </motion.span>
        </AnimatePresence>
        <span className={`${styles.tileCrease} pointer-events-none absolute inset-x-0 top-1/2 h-px`} aria-hidden="true" />
      </div>
      <span className="mt-2 text-[9px] font-semibold tracking-[0.22em] text-white/55 sm:text-[10px]">{label}</span>
    </div>
  );
}

export default function NewYear2027Demo() {
  const prefersReducedMotion = useReducedMotion();
  const reduced = Boolean(prefersReducedMotion);
  const reducedRef = useRef(reduced);
  const phaseRef = useRef<Phase>("countdown");
  const soundRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const timersRef = useRef<number[]>([]);

  const [phase, setPhase] = useState<Phase>("countdown");
  const [mode, setMode] = useState<Mode>("live");
  const [remaining, setRemaining] = useState<Remaining>(INITIAL_REMAINING);
  const [demoSeconds, setDemoSeconds] = useState<number | null>(null);
  const [flipDigit, setFlipDigit] = useState<"6" | "7">("6");
  const [shockwaveKey, setShockwaveKey] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, delay: number) => {
    const id = window.setTimeout(fn, delay);
    timersRef.current.push(id);
  }, []);

  const ensureAudio = useCallback(() => {
    if (typeof window === "undefined") return null;
    try {
      if (!audioRef.current) {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtor) audioRef.current = new AudioCtor();
      }
      if (audioRef.current?.state === "suspended") void audioRef.current.resume();
    } catch {
      return null;
    }
    return audioRef.current;
  }, []);

  const playTone = useCallback(
    (start: number, end: number, duration: number, peak = 0.05, type: OscillatorType = "sine", offset = 0) => {
      const ctx = audioRef.current;
      if (!ctx || !soundRef.current) return;
      const at = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(start, at);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), at + duration);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(peak, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(at);
      osc.stop(at + duration + 0.03);
    },
    [],
  );

  const playSound = useCallback(
    (kind: SoundKind) => {
      if (!soundRef.current || !audioRef.current) return;
      if (kind === "tick") {
        playTone(520, 660, 0.09, 0.045, "triangle");
      } else if (kind === "launch") {
        playTone(180, 720, 0.26, 0.035, "sine");
      } else if (kind === "chime") {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((note, index) => playTone(note, note * 1.005, 0.45, 0.045, "sine", index * 0.1));
      } else if (kind === "burst") {
        const ctx = audioRef.current;
        const length = Math.floor(ctx.sampleRate * 0.3);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1400, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.3);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.09, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start();
      }
    },
    [playTone],
  );

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    soundRef.current = next;
    setSoundOn(next);
    if (next) {
      ensureAudio();
      playSound("chime");
    }
  }, [ensureAudio, playSound, soundOn]);

  // Full-bleed DPR-scaled canvas fireworks engine.
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = Math.max(1, stage.clientWidth);
    let height = Math.max(1, stage.clientHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let last = performance.now();
    let clock = 0;
    let launchTimer = 0;
    let nextLaunch = 0.35;
    let emberTimer = 0;

    const stars: Star[] = [];
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    const flashes: Flash[] = [];
    const confetti: Confetti[] = [];
    const embers: Ember[] = [];

    const seedStars = () => {
      stars.length = 0;
      for (let i = 0; i < 85; i += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.78,
          r: 0.5 + Math.random() * 1.4,
          base: 0.25 + Math.random() * 0.4,
          amp: 0.18 + Math.random() * 0.35,
          speed: 0.7 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      width = Math.max(1, stage.clientWidth);
      height = Math.max(1, stage.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (stars.length === 0) seedStars();
      else {
        for (const star of stars) {
          star.x = Math.min(star.x, width);
          star.y = Math.min(star.y, height * 0.78);
        }
      }
    };

    const burst = (x: number, y: number) => {
      if (reducedRef.current) return;
      const count = 48 + Math.floor(Math.random() * 28);
      const willow = Math.random() < 0.35;
      const baseColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      flashes.push({ x, y, life: 0, color: baseColor });
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 60 + Math.random() * 180;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.7,
          size: 1.1 + Math.random() * 2,
          color: Math.random() < 0.25 ? FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)] : baseColor,
          drag: willow ? 0.968 + Math.random() * 0.012 : 0.96 + Math.random() * 0.025,
          gravity: willow ? 125 : 180,
          trail: [],
        });
      }
      playSound("burst");
    };

    const launchRocket = (delay = 0) => {
      if (reducedRef.current) return;
      const targetY = height * (0.2 + Math.random() * 0.32);
      rockets.push({
        x: width * (0.1 + Math.random() * 0.8),
        y: height + 12,
        vy: -Math.sqrt(2 * 220 * (height - targetY)),
        targetY,
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        delay,
        trail: [],
      });
      if (delay === 0) playSound("launch");
    };

    const spawnEmber = () => {
      embers.push({
        x: Math.random() * width,
        y: height + 6,
        vx: (Math.random() - 0.5) * 22,
        vy: -(34 + Math.random() * 62),
        life: 0,
        maxLife: 1.2 + Math.random() * 1.2,
        size: 1.2 + Math.random() * 2,
        color: Math.random() < 0.7 ? "#FDE047" : "#FB923C",
      });
    };

    engineRef.current = {
      launchAt: (x, y) => burst(x, y),
      volley: () => {
        if (reducedRef.current) return;
        [0, 0.16, 0.3, 0.46].forEach((delay) => launchRocket(delay));
      },
      startConfetti: () => {
        if (reducedRef.current || confetti.length > 0) return;
        for (let i = 0; i < 55; i += 1) {
          confetti.push({
            x: Math.random() * width,
            y: -Math.random() * height * 1.3 - 20,
            vy: 34 + Math.random() * 52,
            w: 5 + Math.random() * 6,
            h: 9 + Math.random() * 12,
            swayFreq: 0.8 + Math.random() * 1.8,
            swayAmp: 18 + Math.random() * 38,
            phase: Math.random() * Math.PI * 2,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 2.4,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          });
        }
      },
      clear: () => {
        rockets.length = 0;
        sparks.length = 0;
        flashes.length = 0;
        confetti.length = 0;
        embers.length = 0;
      },
    };

    const update = (dt: number) => {
      const currentPhase = phaseRef.current;
      const celebrating = currentPhase === "celebrated" || currentPhase === "flipping";

      if (!reducedRef.current && celebrating) {
        launchTimer += dt;
        if (launchTimer >= nextLaunch) {
          launchRocket();
          launchTimer = 0;
          nextLaunch = 0.45 + Math.random() * 0.5;
        }
      }

      if (!reducedRef.current && currentPhase === "final-seconds") {
        emberTimer += dt;
        while (emberTimer >= 0.045) {
          spawnEmber();
          emberTimer -= 0.045;
        }
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        if (rocket.delay > 0) {
          rocket.delay -= dt;
          continue;
        }
        rocket.vy = rocket.vy * Math.pow(0.992, dt * 60) + 220 * dt;
        rocket.y += rocket.vy * dt;
        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 6) rocket.trail.shift();
        if (rocket.y <= rocket.targetY || rocket.vy >= -35) {
          burst(rocket.x, rocket.y);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        const dragFactor = Math.pow(spark.drag, dt * 60);
        spark.vx *= dragFactor;
        spark.vy = spark.vy * dragFactor + spark.gravity * dt;
        spark.trail.push({ x: spark.x, y: spark.y });
        if (spark.trail.length > 5) spark.trail.shift();
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.life += dt;
        if (spark.life >= spark.maxLife) sparks.splice(i, 1);
      }

      for (let i = flashes.length - 1; i >= 0; i -= 1) {
        flashes[i].life += dt;
        if (flashes[i].life > 0.28) flashes.splice(i, 1);
      }

      for (const ribbon of confetti) {
        ribbon.y += ribbon.vy * dt;
        ribbon.rot += ribbon.rotSpeed * dt;
        ribbon.x += Math.sin(clock * ribbon.swayFreq + ribbon.phase) * ribbon.swayAmp * dt;
        if (ribbon.y > height + 24) {
          ribbon.y = -20 - Math.random() * 90;
          ribbon.x = Math.random() * width;
        }
      }

      for (let i = embers.length - 1; i >= 0; i -= 1) {
        const ember = embers[i];
        ember.x += ember.vx * dt;
        ember.y += ember.vy * dt;
        ember.life += dt;
        if (ember.life >= ember.maxLife) embers.splice(i, 1);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Twinkling stars stay gentle in every state, including reduced motion.
      for (const star of stars) {
        const alpha = Math.max(0.08, star.base + Math.sin(clock * star.speed + star.phase) * star.amp);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.globalCompositeOperation = "lighter";

      for (const flash of flashes) {
        const progress = flash.life / 0.28;
        const radius = 8 + progress * 42;
        const gradient = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius);
        gradient.addColorStop(0, flash.color);
        gradient.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = (1 - progress) * 0.55;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(flash.x, flash.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const ember of embers) {
        ctx.globalAlpha = Math.max(0, 1 - ember.life / ember.maxLife) * 0.8;
        ctx.fillStyle = ember.color;
        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const rocket of rockets) {
        if (rocket.delay > 0) continue;
        rocket.trail.forEach((point, index) => {
          ctx.globalAlpha = (index / Math.max(1, rocket.trail.length)) * 0.75;
          ctx.fillStyle = rocket.color;
          ctx.beginPath();
          ctx.arc(point.x, point.y, 1 + index * 0.32, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = rocket.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      for (const spark of sparks) {
        const alpha = Math.max(0, 1 - spark.life / spark.maxLife);
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = spark.size * 0.75;
        ctx.globalAlpha = alpha * 0.35;
        if (spark.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(spark.trail[0].x, spark.trail[0].y);
          for (let i = 1; i < spark.trail.length; i += 1) ctx.lineTo(spark.trail[i].x, spark.trail[i].y);
          ctx.lineTo(spark.x, spark.y);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      for (const ribbon of confetti) {
        ctx.save();
        ctx.translate(ribbon.x, ribbon.y);
        ctx.rotate(ribbon.rot * 0.25);
        ctx.scale(1, Math.cos(ribbon.rot));
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = ribbon.color;
        ctx.fillRect(-ribbon.w / 2, -ribbon.h / 2, ribbon.w, ribbon.h);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      clock += dt;
      update(dt);
      draw();
      raf = window.requestAnimationFrame(frame);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);
    raf = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      engineRef.current = null;
    };
  }, [playSound]);

  useEffect(() => {
    if (phase === "celebrated") engineRef.current?.startConfetti();
  }, [phase]);

  useEffect(() => {
    return () => {
      clearTimers();
      if (audioRef.current) void audioRef.current.close().catch(() => {});
    };
  }, [clearTimers]);

  // Live countdown synced to local midnight of 2027-01-01.
  useEffect(() => {
    if (mode !== "live") return undefined;
    const sync = () => {
      const next = getRemaining();
      setRemaining(next);
      if (next.totalMs <= 0) {
        setPhase((current) => (current === "flipping" || current === "celebrated" ? current : "celebrated"));
        setDemoSeconds(null);
      } else if (next.totalMs <= 5000) {
        setPhase("final-seconds");
        setDemoSeconds(Math.ceil(next.totalMs / 1000));
      } else {
        setPhase("countdown");
        setDemoSeconds(null);
      }
    };
    sync();
    const id = window.setInterval(sync, 200);
    return () => window.clearInterval(id);
  }, [mode]);

  const startFlip = useCallback(() => {
    clearTimers();
    setMode("demo");
    setDemoSeconds(null);
    setWishOpen(false);
    setFlipDigit("6");
    setShockwaveKey(0);
    setPhase("flipping");
    playSound("launch");
    schedule(() => setFlipDigit("7"), 120);
    schedule(() => {
      setShockwaveKey((key) => key + 1);
      engineRef.current?.volley();
      playSound("chime");
    }, 620);
    schedule(() => setPhase("celebrated"), 1450);
  }, [clearTimers, playSound, schedule]);

  const startDemo = useCallback(() => {
    clearTimers();
    engineRef.current?.clear();
    setMode("demo");
    setWishOpen(false);
    setPhase("final-seconds");
    let count = 5;
    setDemoSeconds(count);
    playSound("tick");
    const tick = () => {
      count -= 1;
      if (count <= 0) {
        startFlip();
        return;
      }
      setDemoSeconds(count);
      playSound("tick");
      schedule(tick, 1000);
    };
    schedule(tick, 1000);
  }, [clearTimers, playSound, schedule, startFlip]);

  const goLive = useCallback(() => {
    clearTimers();
    engineRef.current?.clear();
    setWishOpen(false);
    setMode("live");
    const next = getRemaining();
    setRemaining(next);
    if (next.totalMs <= 0) setPhase("celebrated");
    else if (next.totalMs <= 5000) {
      setPhase("final-seconds");
      setDemoSeconds(Math.ceil(next.totalMs / 1000));
    } else {
      setPhase("countdown");
      setDemoSeconds(null);
    }
  }, [clearTimers]);

  const replay = useCallback(() => {
    startDemo();
  }, [startDemo]);

  const handleStageClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      engineRef.current?.launchAt(event.clientX - rect.left, event.clientY - rect.top);
    },
    [],
  );

  const finalTick =
    demoSeconds ?? (phase === "final-seconds" ? Math.max(1, Math.min(5, Math.ceil(remaining.totalMs / 1000))) : 5);
  const holidayValues =
    phase === "final-seconds"
      ? { days: "00", hours: "00", minutes: "00", seconds: pad(finalTick) }
      : {
          days: pad(remaining.days),
          hours: pad(remaining.hours),
          minutes: pad(remaining.minutes),
          seconds: pad(remaining.seconds),
        };

  const status = {
    label:
      phase === "celebrated"
        ? "Welcome 2027"
        : phase === "final-seconds" || phase === "flipping"
          ? "Final countdown"
          : "Counting down to 2027",
    dot:
      phase === "celebrated"
        ? styles.statusDotEmerald
        : phase === "final-seconds" || phase === "flipping"
          ? styles.statusDotGold
          : styles.statusDotViolet,
  };

  return (
    <div className={styles.experience}>
      <div className={styles.hexBackdrop} aria-hidden="true" />
      <div className={`${styles.ambientOrb} ${styles.orbOne}`} aria-hidden="true" />
      <div className={`${styles.ambientOrb} ${styles.orbTwo}`} aria-hidden="true" />
      <div className={`${styles.ambientOrb} ${styles.orbThree}`} aria-hidden="true" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-6xl flex-col px-4 pb-10 pt-5 sm:px-6 sm:pt-6">
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2 text-xs font-semibold text-[#8d3158] shadow-sm backdrop-blur-md transition hover:bg-white sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Soh Soh
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/70 bg-white/70 px-3.5 py-2 text-[11px] font-semibold text-[#a52e5e] backdrop-blur-md sm:text-xs">
            <Heart className="h-3.5 w-3.5 fill-[#e11d68] text-[#e11d68]" aria-hidden="true" />
            A New Year gift for Soh Soh
          </span>
        </header>

        <section className="mx-auto mt-7 max-w-3xl text-center sm:mt-9">
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#8b5cf6] sm:text-xs">
            SEASONAL · CELEBRATION · FOR SOH SOH
          </p>
          <h1 className="mt-2 bg-gradient-to-r from-[#7C3AED] via-[#A855F7] to-[#F59E0B] bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
            New Year 2027
          </h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-[#6d5c86] sm:text-base">
            For Soh Soh — from 2026 to 2027 with live countdown, digit flip, and fireworks.
          </p>
        </section>

        <div
          ref={stageRef}
          onClick={handleStageClick}
          className={`${styles.stage} relative mt-7 flex min-h-[460px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/15 px-4 py-16 sm:min-h-[540px] sm:px-8`}
        >
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
          <div className={`${styles.stageVignette} pointer-events-none absolute inset-0`} aria-hidden="true" />

          <div className="absolute inset-x-0 top-5 z-20 flex justify-center px-4">
            <div className={`${styles.glassPill} inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-wide text-white/90 sm:text-xs`} role="status" aria-live="polite">
              <span className={`h-2 w-2 rounded-full ${status.dot}`} aria-hidden="true" />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={status.label}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  {status.label}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          <div className="relative z-10 flex w-full flex-col items-center">
            <AnimatePresence mode="wait" initial={false}>
              {phase === "countdown" ? (
                <motion.div
                  key="countdown"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35 }}
                  className="flex w-full flex-col items-center"
                >
                  <div className="flex flex-wrap items-center justify-center gap-3 text-3xl font-bold tracking-tight sm:gap-5 sm:text-5xl">
                    <span className="font-semibold text-white/45">2026</span>
                    <span className="text-white/30" aria-hidden="true">- - - →</span>
                    <span className="bg-gradient-to-r from-[#FEF08A] via-white to-[#C4B5FD] bg-clip-text text-transparent drop-shadow-[0_0_22px_rgba(250,204,21,0.35)]">
                      2027
                    </span>
                  </div>
                  <div className="mt-8 flex items-start justify-center gap-2.5 sm:mt-10 sm:gap-4">
                    <FlipTile label="DAYS" value={holidayValues.days} reduced={reduced} />
                    <FlipTile label="HRS" value={holidayValues.hours} reduced={reduced} />
                    <FlipTile label="MIN" value={holidayValues.minutes} reduced={reduced} />
                    <FlipTile label="SEC" value={holidayValues.seconds} reduced={reduced} />
                  </div>
                  <p className="mt-7 text-xs text-white/45">
                    Counting to midnight, January 1, 2027 · made with 💜 for Soh Soh
                  </p>
                </motion.div>
              ) : null}

              {phase === "final-seconds" ? (
                <motion.div
                  key="final-seconds"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.3 }}
                  className="flex w-full flex-col items-center"
                >
                  <p className="mb-7 text-xs font-semibold uppercase tracking-[0.25em] text-amber-200/80">
                    2026 → 2027 · Almost there, Soh Soh
                  </p>
                  <div className="flex items-start justify-center gap-2.5 sm:gap-4">
                    <FlipTile label="DAYS" value={holidayValues.days} reduced={reduced} dimmed />
                    <FlipTile label="HRS" value={holidayValues.hours} reduced={reduced} dimmed />
                    <FlipTile label="MIN" value={holidayValues.minutes} reduced={reduced} dimmed />
                    <FlipTile
                      label="SEC"
                      value={holidayValues.seconds}
                      reduced={reduced}
                      emphasized
                      tick={finalTick}
                    />
                  </div>
                  <p className="mt-8 text-xs text-white/50">The next chapter is about to begin ✨</p>
                </motion.div>
              ) : null}

              {phase === "flipping" ? (
                <motion.div
                  key="flipping"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28 }}
                  className="relative flex w-full flex-col items-center"
                >
                  <div className="perspective-[700px] relative flex items-start justify-center" style={{ transformStyle: "preserve-3d" }}>
                    <div className="flex items-center font-bold leading-none tracking-tight" style={{ fontSize: "clamp(4.5rem, 13vw, 8.5rem)" }}>
                      <span className={styles.metallicDigit}>202</span>
                      <span className="relative inline-block w-[0.62em]" style={{ transformStyle: "preserve-3d" }}>
                        <AnimatePresence mode="popLayout" initial={false}>
                          {flipDigit === "6" ? (
                            <motion.span
                              key="digit-6"
                              initial={{ y: 0, rotateX: 0, opacity: 1 }}
                              animate={{ y: 0, rotateX: 0, opacity: 1 }}
                              exit={
                                reduced
                                  ? { opacity: 0 }
                                  : { y: -72, rotateX: 65, opacity: 0, filter: "blur(4px)" }
                              }
                              transition={{ duration: 0.45, ease: [0.4, 0, 0.2, 1] }}
                              className={`${styles.metallicDigit} absolute inset-0 grid place-items-center`}
                              style={{ backfaceVisibility: "hidden" }}
                            >
                              6
                            </motion.span>
                          ) : (
                            <motion.span
                              key="digit-7"
                              initial={reduced ? { opacity: 0 } : { y: 78, rotateX: -65, scale: 0.88, opacity: 0 }}
                              animate={{ y: 0, rotateX: 0, scale: 1, opacity: 1 }}
                              transition={reduced ? { duration: 0.2 } : { type: "spring", stiffness: 280, damping: 18 }}
                              className={`${styles.metallicDigit} absolute inset-0 grid place-items-center`}
                              style={{ backfaceVisibility: "hidden" }}
                            >
                              7
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    </div>

                    {shockwaveKey > 0 && !reduced ? (
                      <motion.span
                        key={shockwaveKey}
                        initial={{ scale: 0.2, opacity: 0.9 }}
                        animate={{ scale: 3.4, opacity: 0 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-300/70"
                        aria-hidden="true"
                      />
                    ) : null}

                    <AnimatePresence>
                      {shockwaveKey > 0 ? (
                        <motion.span
                          key="shimmer-2027"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.35 }}
                          className={`${styles.shimmerText} pointer-events-none absolute inset-0 grid place-items-center font-bold leading-none tracking-tight`}
                          style={{ fontSize: "clamp(4.5rem, 13vw, 8.5rem)" }}
                          aria-hidden="true"
                        >
                          2027
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </div>
                  <p className="mt-8 text-sm font-medium tracking-wide text-amber-100/80">
                    Happy New Year, Soh Soh 💜
                  </p>
                </motion.div>
              ) : null}

              {phase === "celebrated" ? (
                <motion.div
                  key="celebrated"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="flex w-full flex-col items-center text-center"
                >
                  <h2
                    className={`${styles.shimmerText} font-extrabold leading-none tracking-tight`}
                    style={{ fontSize: "clamp(5rem, 15vw, 9.5rem)" }}
                  >
                    2027
                  </h2>
                  <p className="mt-3 font-playfair text-3xl font-semibold tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)] sm:text-5xl">
                    Happy New Year, Soh Soh
                  </p>
                  <p className="mt-3 max-w-xl text-sm text-white/70 sm:text-base">
                    Wishing you bold builds, clean deploys, and bright moments ahead.
                  </p>
                  <p className="mt-1.5 text-xs text-amber-200/80 sm:text-sm">
                    You are my favorite part of every year. 💜
                  </p>

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setWishOpen((open) => !open);
                      playSound("chime");
                    }}
                    className={`${styles.glassPill} mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-amber-100 transition hover:bg-white/20 sm:text-sm`}
                  >
                    <Gift className="h-4 w-4 text-[#FDE047]" aria-hidden="true" />
                    {wishOpen ? "Hide your 2027 wish" : "Open your 2027 wish"}
                  </button>

                  <AnimatePresence>
                    {wishOpen ? (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.28 }}
                        onClick={(event) => event.stopPropagation()}
                        className={`${styles.wishCard} mt-4 max-w-md rounded-2xl px-5 py-4 text-left`}
                      >
                        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-200">
                          A little note, just for you
                        </p>
                        <p className="mt-2 font-playfair text-sm leading-relaxed text-white/90 sm:text-base">
                          Dear Soh Soh, as the clock turns to 2027, I hope every day brings you more laughter,
                          less worry, and all the love you give so freely. Thank you for being my favorite hello
                          and my sweetest always. Here&apos;s to our next chapter together. 💜
                        </p>
                        <p className="mt-3 text-right text-xs text-amber-200/80">— Always yours, Aung Pyae Sone</p>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-wrap items-center justify-between gap-2 px-5 text-[11px] text-white/45">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-300/70" aria-hidden="true" />
              Click anywhere in the sky to launch fireworks
            </span>
            <span>Made with 💜 for Soh Soh</span>
          </div>
        </div>

        <div className="mt-6 flex justify-center px-2">
          <div className={`${styles.controlDock} flex flex-wrap items-center justify-center gap-1.5 rounded-full p-1.5 sm:gap-2 sm:p-2`}>
            <ControlButton
              icon={<Clock3 className="h-4 w-4" aria-hidden="true" />}
              label="Live timer"
              active={mode === "live"}
              onClick={goLive}
            />
            <ControlButton
              icon={<Zap className="h-4 w-4" aria-hidden="true" />}
              label="5s demo"
              active={mode === "demo" && phase === "final-seconds"}
              onClick={startDemo}
            />
            <button
              type="button"
              onClick={startFlip}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#e11d68] via-[#8b5cf6] to-[#d97706] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-violet-500/20 transition hover:-translate-y-0.5 hover:shadow-lg sm:px-5 sm:text-sm"
            >
              <PartyPopper className="h-4 w-4" aria-hidden="true" />
              Launch 2027
            </button>
            <ControlButton
              icon={soundOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
              label={soundOn ? "Sound on" : "Sound off"}
              active={soundOn}
              onClick={toggleSound}
              ariaLabel={soundOn ? "Mute sound" : "Unmute sound"}
            />
            <ControlButton
              icon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
              label="Replay"
              onClick={replay}
            />
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[#8e7aa6]">
          A gift from Aung Pyae Sone ·{" "}
          <Link href="/flores-2027" className="font-semibold text-[#b83b67] underline-offset-4 hover:underline">
            open your colorful 2027 flower gift
          </Link>
          {" · "}
          <Link href="/new-year-2027-soh-soh" className="font-semibold text-[#b83b67] underline-offset-4 hover:underline">
            enter your 2027 love galaxy
          </Link>
          {" · "}
          <Link href="/gift-for-2026" className="font-semibold text-[#b83b67] underline-offset-4 hover:underline">
            see your 2026 gift too
          </Link>
        </p>
      </div>
    </div>
  );
}

interface ControlButtonProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
  ariaLabel?: string;
}

function ControlButton({ icon, label, active = false, onClick, ariaLabel }: ControlButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-semibold transition sm:px-4 sm:text-sm ${
        active
          ? "bg-[#8b5cf6]/15 text-[#7c3aed] shadow-inner"
          : "text-[#744258] hover:bg-rose-50 hover:text-[#b91c52]"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
