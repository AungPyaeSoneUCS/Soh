"use client";

import { Heart, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./PasscodeGate.module.css";

const PASSCODE = "119121";
const STORAGE_KEY = "soh-soh-passcode-unlocked-until";
const SEVEN_HOURS = 7 * 60 * 60 * 1000;
const MAX_TIMEOUT = 2147483647;
const HEARTS = ["♡", "♥", "💕", "💗", "✿"];

const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): number | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const until = Number(raw);
    return raw && until > Date.now() ? until : null;
  } catch {
    return null;
  }
}

function getServerSnapshot(): number | null {
  return null;
}

interface LockScreenProps {
  onUnlock: () => void;
}

function LockScreen({ onUnlock }: LockScreenProps) {
  const [pin, setPin] = useState("");
  const [wrongOpen, setWrongOpen] = useState(false);
  const [shaking, setShaking] = useState(false);
  const pinRef = useRef("");
  const shakeTimerRef = useRef<number | null>(null);

  const clearPin = useCallback(() => {
    pinRef.current = "";
    setPin("");
  }, []);

  const unlock = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now() + SEVEN_HOURS));
    } catch {
      // Private browsing can block storage; still unlock for this page view.
    }
    notify();
    onUnlock();
  }, [onUnlock]);

  const checkPin = useCallback(
    (value = pinRef.current) => {
      if (value !== PASSCODE) {
        setWrongOpen(true);
        setShaking(true);
        clearPin();
        if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setShaking(false), 520);
        return;
      }
      setWrongOpen(false);
      clearPin();
      unlock();
    },
    [clearPin, unlock],
  );

  const addDigit = useCallback(
    (digit: string) => {
      setWrongOpen(false);
      if (pinRef.current.length >= PASSCODE.length) return;
      const next = `${pinRef.current}${digit}`;
      pinRef.current = next;
      setPin(next);
      if (next.length === PASSCODE.length) checkPin(next);
    },
    [checkPin],
  );

  const removeDigit = useCallback(() => {
    setWrongOpen(false);
    const next = pinRef.current.slice(0, -1);
    pinRef.current = next;
    setPin(next);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (/^[0-9]$/.test(event.key)) addDigit(event.key);
      else if (event.key === "Backspace") removeDigit();
      else if (event.key === "Enter") checkPin();
      else if (event.key === "Escape") {
        setWrongOpen(false);
        clearPin();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, [addDigit, checkPin, clearPin, removeDigit]);

  return (
    <div className={styles.gate} aria-label="Enter passcode">
      <div className={styles.ambient} aria-hidden="true">
        <span className={`${styles.orb} ${styles.orbOne}`} />
        <span className={`${styles.orb} ${styles.orbTwo}`} />
        <span className={`${styles.orb} ${styles.orbThree}`} />
      </div>

      <div className={styles.floatingHearts} aria-hidden="true">
        {HEARTS.map((icon, index) => (
          <span
            key={icon}
            className={styles.floatingHeart}
            style={{
              left: `${8 + index * 19}%`,
              animationDelay: `${index * 1.7}s`,
              animationDuration: `${8 + (index % 3) * 2}s`,
            }}
          >
            {icon}
          </span>
        ))}
      </div>

      <section className={`${styles.card} ${shaking ? styles.shake : ""}`} aria-labelledby="gate-title">
        <div className={styles.lockBadge} aria-hidden="true">
          <Lock className="h-8 w-8 stroke-[1.8]" />
        </div>
        <p className={styles.eyebrow}>A LITTLE SECRET, JUST FOR YOU</p>
        <h1 id="gate-title" className={styles.title}>
          For Soh Soh
          <br />
          <span>Enter our secret code</span>
        </h1>
        <p className={styles.prompt}>A little world of love is waiting behind this door 💕</p>

        <div className={styles.pinDots} aria-label={`${pin.length} of ${PASSCODE.length} digits entered`}>
          {Array.from({ length: PASSCODE.length }, (_, index) => (
            <span key={index} className={`${styles.pinDot} ${index < pin.length ? styles.pinDotFilled : ""}`} />
          ))}
        </div>

        <div className={styles.keypad} aria-label="Passcode keypad">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "back"].map((key) => (
            <button
              key={key}
              type="button"
              className={`${styles.key} ${key === "clear" || key === "back" ? styles.utilityKey : ""}`}
              onClick={() => {
                setWrongOpen(false);
                if (key === "clear") clearPin();
                else if (key === "back") removeDigit();
                else addDigit(key);
              }}
              aria-label={key === "clear" ? "Clear code" : key === "back" ? "Delete last digit" : `Enter ${key}`}
            >
              {key === "clear" ? "Clear" : key === "back" ? "⌫" : key}
            </button>
          ))}
        </div>

        <button type="button" className={styles.unlockButton} onClick={() => checkPin()}>
          Unlock <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
        </button>

        {wrongOpen ? (
          <p className={styles.wrongMessage} role="alert">
            Password မှားနေပါတယ်။ ထပ်ကြိုးစားကြည့်ပါနော်! 💖
          </p>
        ) : null}

        <p className={styles.hint}>Your unlock stays valid for 7 hours on this device</p>
        <p className={styles.keyboardHint}>Use your keyboard or tap the numbers</p>
      </section>
    </div>
  );
}

export default function PasscodeGate({ children }: { children: ReactNode }) {
  const unlockedUntil = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [, forceRefresh] = useState(0);

  useEffect(() => {
    if (unlockedUntil === null) return undefined;
    const id = window.setTimeout(() => {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage failures.
      }
      forceRefresh((value) => value + 1);
      notify();
    }, Math.max(0, Math.min(unlockedUntil - Date.now(), MAX_TIMEOUT)));
    return () => window.clearTimeout(id);
  }, [unlockedUntil]);

  if (unlockedUntil !== null) return <>{children}</>;
  return <LockScreen onUnlock={() => forceRefresh((value) => value + 1)} />;
}
