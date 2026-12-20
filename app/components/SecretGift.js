"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./SecretGift.module.css";

// Edit this object to personalize the gift.
const CONFIG = {
  recipientName: "Soh Soh",
  secretCode: "780478",
  hintText: "💡 Hint: Our special code",
  wrongPassMessage: "Password မှားနေပါတယ်။ ထပ်ကြိုးစားကြည့်ပါနော်! 💖",
  audioSrc: "/love.mp3",
  slides: [
    { src: "/photo/001.jpg", caption: "My favorite moment" },
    { src: "/photo/002.jpg", caption: "A little piece of forever" },
    { src: "/photo/003.jpg", caption: "The smile I treasure" },
    { src: "/photo/004.jpg", caption: "My happiest place is with you" },
  ],
  letterLines: [
    "Dear Soh Soh,",
    "Somehow, every ordinary day becomes a little more beautiful when I get to share it with you.",
    "Thank you for your kindness, your laughter, and all the little moments that have become my favorite memories.",
    "I hope this tiny surprise reminds you how deeply loved and appreciated you are.",
    "With all my heart, always. 💖",
  ],
  emailjs: {
    publicKey: "YOUR_PUBLIC_KEY",
    serviceId: "YOUR_SERVICE_ID",
    templateId: "YOUR_TEMPLATE_ID",
    toEmail: "YOUR_EMAIL",
  },
};

const NO_MESSAGES = ["No 🥺", "Are you sure? 🥺", "Think again! 💕", "One more chance? 💗"];
const HEARTS = ["♡", "♥", "💕", "💗", "✿"];

function makeParticles(x, y, count, kind = "burst") {
  return Array.from({ length: count }, (_, index) => {
    const angle = (Math.PI * 2 * index) / count + Math.random() * 0.3;
    const distance = 42 + Math.random() * 68;
    return {
      id: `${Date.now()}-${Math.random()}`,
      x,
      y,
      dx: `${Math.cos(angle) * distance}px`,
      dy: `${Math.sin(angle) * distance}px`,
      size: `${10 + Math.random() * 10}px`,
      icon: HEARTS[Math.floor(Math.random() * HEARTS.length)],
      kind,
      duration: `${600 + Math.random() * 450}ms`,
    };
  });
}

export default function SecretGift() {
  const [phase, setPhase] = useState("locked");
  const [pin, setPin] = useState("");
  const [wrongOpen, setWrongOpen] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [failedImageSrc, setFailedImageSrc] = useState("");
  const [letterIndex, setLetterIndex] = useState(0);
  const [letterFinished, setLetterFinished] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [toastVisible, setToastVisible] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [particles, setParticles] = useState([]);
  const [emailStatus, setEmailStatus] = useState("");
  const audioRef = useRef(null);
  const heartId = useRef(0);
  const pinRef = useRef("");
  const fullLetter = CONFIG.letterLines.join("\n\n");
  const currentSlide = CONFIG.slides[slideIndex];
  const unlocked = phase === "open";

  const clearPin = useCallback(() => {
    pinRef.current = "";
    setPin("");
  }, []);

  const startUnlock = useCallback(() => {
    setPhase("leaving");
    const audio = audioRef.current;
    if (audio) {
      audio.volume = 0.25;
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
    window.setTimeout(() => setPhase("open"), 620);
  }, []);

  const checkPin = useCallback((value = pinRef.current) => {
    if (value !== CONFIG.secretCode) {
      setShaking(true);
      setWrongOpen(true);
      clearPin();
      window.setTimeout(() => setShaking(false), 520);
      return;
    }
    setWrongOpen(false);
    clearPin();
    startUnlock();
  }, [clearPin, startUnlock]);

  const addDigit = useCallback((digit) => {
    if (phase !== "locked" || wrongOpen || pinRef.current.length >= CONFIG.secretCode.length) return;
    const next = `${pinRef.current}${digit}`;
    pinRef.current = next;
    setPin(next);
    if (next.length === CONFIG.secretCode.length) checkPin(next);
  }, [checkPin, phase, wrongOpen]);

  const removeDigit = useCallback(() => {
    const next = pinRef.current.slice(0, -1);
    pinRef.current = next;
    setPin(next);
  }, []);

  useEffect(() => {
    if (phase !== "locked") return undefined;
    const onKeyDown = (event) => {
      if (wrongOpen) {
        if (event.key === "Escape" || event.key === "Enter") setWrongOpen(false);
        return;
      }
      if (/^[0-9]$/.test(event.key)) addDigit(event.key);
      else if (event.key === "Backspace") removeDigit();
      else if (event.key === "Enter") checkPin();
      else if (event.key === "Escape") clearPin();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [addDigit, checkPin, clearPin, phase, removeDigit, wrongOpen]);

  useEffect(() => {
    if (!unlocked) return undefined;
    const timer = window.setInterval(() => {
      setSlideIndex((index) => (index + 1) % CONFIG.slides.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked || letterFinished || letterIndex >= fullLetter.length) return undefined;
    const timer = window.setTimeout(() => {
      setLetterIndex((index) => Math.min(index + 1, fullLetter.length));
    }, 45);
    return () => window.clearTimeout(timer);
  }, [fullLetter.length, letterFinished, letterIndex, unlocked]);

  useEffect(() => {
    if (!unlocked) return undefined;
    const interval = window.setInterval(() => {
      setFloatingHearts((current) => {
        if (current.length >= 13) return current;
        const heart = {
          id: ++heartId.current,
          left: `${5 + Math.random() * 90}%`,
          size: `${14 + Math.random() * 17}px`,
          duration: `${6 + Math.random() * 5}s`,
          icon: HEARTS[Math.floor(Math.random() * HEARTS.length)],
        };
        window.setTimeout(() => setFloatingHearts((items) => items.filter((item) => item.id !== heart.id)), 11500);
        return [...current, heart];
      });
    }, 1150);
    return () => window.clearInterval(interval);
  }, [unlocked]);

  useEffect(() => {
    if (!isPlaying || !audioRef.current) return;
    audioRef.current.volume = isMuted ? 0 : 0.25;
  }, [isMuted, isPlaying]);

  const burstHeart = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clientX = event.clientX || rect.left + rect.width / 2;
    const clientY = event.clientY || rect.top + rect.height / 2;
    const burst = makeParticles(clientX, clientY, 7);
    setParticles((current) => [...current, ...burst]);
    window.setTimeout(() => setParticles((current) => current.filter((particle) => !burst.some((item) => item.id === particle.id))), 1200);
    setFloatingHearts((current) => current.filter((heart) => heart.id !== Number(event.currentTarget.dataset.heartId)));
  };

  const changeSlide = (direction) => {
    setSlideIndex((index) => (index + direction + CONFIG.slides.length) % CONFIG.slides.length);
  };

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = isMuted ? 0 : 0.25;
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const replayLetter = () => {
    setLetterIndex(0);
    setLetterFinished(false);
  };

  const handleNo = (event) => {
    event.preventDefault();
    setNoCount((count) => count + 1);
    setNoOffset({ x: Math.round(Math.random() * 42 - 21), y: Math.round(Math.random() * 20 - 10) });
  };

  const sendYesEmail = async () => {
    const { publicKey, serviceId, templateId, toEmail } = CONFIG.emailjs;
    if ([publicKey, serviceId, templateId, toEmail].some((value) => !value || value.startsWith("YOUR_"))) {
      setEmailStatus("not-configured");
      return;
    }
    try {
      const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          template_params: {
            to_email: toEmail,
            message: "Soh Soh said YES! I love you! 💖",
          },
        }),
      });
      if (!response.ok) throw new Error(`EmailJS returned ${response.status}`);
      setEmailStatus("sent");
    } catch (error) {
      console.warn("EmailJS notification could not be sent:", error);
      setEmailStatus("failed");
    }
  };

  const sayYes = () => {
    setGiftOpen(false);
    setToastVisible(true);
    setEmailStatus("sending");
    const confetti = makeParticles(window.innerWidth / 2, window.innerHeight * 0.58, 34, "confetti").map((item, index) => ({
      ...item,
      x: Math.random() * window.innerWidth,
      y: window.innerHeight + Math.random() * 120,
      dx: `${Math.random() * 160 - 80}px`,
      dy: `${-window.innerHeight * (0.45 + Math.random() * 0.55)}px`,
      icon: ["💖", "💕", "💗", "✨", "🌸"][index % 5],
    }));
    setParticles((current) => [...current, ...confetti]);
    window.setTimeout(() => setParticles((current) => current.filter((item) => !confetti.some((confettiItem) => confettiItem.id === item.id))), 2600);
    window.setTimeout(() => setToastVisible(false), 5200);
    void sendYesEmail();
  };

  const closeModalsOnEscape = useCallback((event) => {
    if (event.key === "Escape") setGiftOpen(false);
  }, []);

  useEffect(() => {
    if (!giftOpen) return undefined;
    window.addEventListener("keydown", closeModalsOnEscape);
    return () => window.removeEventListener("keydown", closeModalsOnEscape);
  }, [closeModalsOnEscape, giftOpen]);

  return (
    <div className={styles.experience}>
      <div className={styles.ambient} aria-hidden="true">
        <span className={`${styles.orb} ${styles.orbOne}`} />
        <span className={`${styles.orb} ${styles.orbTwo}`} />
        <span className={`${styles.orb} ${styles.orbThree}`} />
      </div>

      <audio ref={audioRef} src={CONFIG.audioSrc} loop preload="none" />

      {unlocked && (
        <div className={styles.heartLayer} aria-label="Floating hearts">
          {floatingHearts.map((heart) => (
            <button
              key={heart.id}
              type="button"
              className={styles.floatingHeart}
              data-heart-id={heart.id}
              onClick={burstHeart}
              aria-label="Pop this heart"
              style={{ left: heart.left, fontSize: heart.size, animationDuration: heart.duration }}
            >
              {heart.icon}
            </button>
          ))}
        </div>
      )}

      <div className={styles.particleLayer} aria-hidden="true">
        {particles.map((particle) => (
          <span
            key={particle.id}
            className={`${styles.particle} ${particle.kind === "confetti" ? styles.confetti : ""}`}
            style={{ left: particle.x, top: particle.y, "--dx": particle.dx, "--dy": particle.dy, "--particle-size": particle.size, "--particle-duration": particle.duration }}
          >
            {particle.icon}
          </span>
        ))}
      </div>

      {phase !== "open" && (
        <section className={`${styles.lockScreen} ${phase === "leaving" ? styles.lockLeaving : ""}`} aria-label="Secret passcode">
          <div className={`${styles.lockCard} ${shaking ? styles.shake : ""}`}>
            <div className={styles.lockHeart} aria-hidden="true">
              <svg viewBox="0 0 96 96" role="img">
                <path className={styles.lockHeartShape} d="M48 82S13 60 13 34c0-13 9-22 21-22 7 0 12 4 14 10 3-6 8-10 15-10 12 0 21 9 21 22 0 26-36 48-36 48Z" />
                <rect x="35" y="42" width="26" height="23" rx="6" className={styles.lockBody} />
                <path d="M41 42v-6a7 7 0 0 1 14 0v6" className={styles.lockShackle} />
                <circle cx="48" cy="52" r="2.5" className={styles.lockKeyhole} />
                <path d="M48 54v4" className={styles.lockKeyhole} />
              </svg>
            </div>
            <p className={styles.eyebrow}>A LITTLE SURPRISE, MADE WITH LOVE</p>
            <h1 className={styles.lockTitle}>For {CONFIG.recipientName}<br /><span>Enter Secret Code</span></h1>
            <p className={styles.lockPrompt}>A little secret is waiting just for you</p>

            <div className={styles.pinDots} aria-label={`${pin.length} of 6 digits entered`}>
              {Array.from({ length: CONFIG.secretCode.length }, (_, index) => (
                <span key={index} className={`${styles.pinDot} ${index < pin.length ? styles.pinDotFilled : ""}`} />
              ))}
            </div>

            <div className={styles.keypad} aria-label="Passcode keypad">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "back"].map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`${styles.key} ${key === "clear" || key === "back" ? styles.utilityKey : ""}`}
                  onClick={() => key === "clear" ? clearPin() : key === "back" ? removeDigit() : addDigit(key)}
                  aria-label={key === "clear" ? "Clear code" : key === "back" ? "Delete last digit" : `Enter ${key}`}
                >
                  {key === "clear" ? "Clear" : key === "back" ? "⌫" : key}
                </button>
              ))}
            </div>

            <button type="button" className={styles.unlockButton} onClick={() => checkPin()}>
              Unlock <span aria-hidden="true">♡</span>
            </button>
            <p className={styles.hint}>{CONFIG.hintText}</p>
            <p className={styles.keyboardHint}>Use your keyboard or tap the numbers</p>
          </div>
        </section>
      )}

      <main className={`${styles.main} ${unlocked ? styles.mainVisible : ""}`} aria-hidden={!unlocked} inert={!unlocked}>
        <header className={styles.topbar}>
          <Link className={styles.topbarBrand} href="/"><span>♡</span> Back to Soh Soh</Link>
          <div className={styles.audioPill} aria-label="Music controls">
            <span className={`${styles.musicDisc} ${isPlaying && !isMuted ? styles.discPlaying : ""}`} aria-hidden="true">♫</span>
            <button type="button" className={styles.musicButton} onClick={togglePlayback} aria-label={isPlaying ? "Pause music" : "Play music"}>
              {isPlaying ? "Pause" : "Play music"}
            </button>
            <span className={styles.audioDivider} />
            <button type="button" className={styles.muteButton} onClick={() => setIsMuted((muted) => !muted)} aria-label={isMuted ? "Unmute music" : "Mute music"}>
              {isMuted ? "◌" : "♪"}
            </button>
          </div>
        </header>

        <div className={styles.content}>
          <section className={styles.hero}>
            <p className={styles.eyebrow}>A LITTLE WORLD, JUST FOR YOU</p>
            <h1>For <span>{CONFIG.recipientName}</span></h1>
            <p className={styles.heroSubtitle}>Every lovely moment has a place in my heart.</p>
            <span className={styles.heroHeart} aria-hidden="true">♡</span>
          </section>

          <section className={styles.memorySection} aria-label="Our favorite memories">
            <div className={styles.sectionHeading}>
              <span className={styles.sectionKicker}>THE LITTLE THINGS</span>
              <h2>Our favorite moments</h2>
              <p>A few memories I’ll always keep close.</p>
            </div>
            <div
              className={styles.slideshow}
              onTouchStart={(event) => { event.currentTarget.dataset.touchX = String(event.touches[0].clientX); }}
              onTouchEnd={(event) => {
                const start = Number(event.currentTarget.dataset.touchX || 0);
                const delta = event.changedTouches[0].clientX - start;
                if (Math.abs(delta) > 40) changeSlide(delta < 0 ? 1 : -1);
              }}
            >
              <button type="button" className={`${styles.slideArrow} ${styles.arrowPrevious}`} onClick={() => changeSlide(-1)} aria-label="Previous photo">‹</button>
              <article className={styles.polaroid} key={currentSlide.src}>
                <div className={styles.photoWindow}>
                  {failedImageSrc === currentSlide.src ? (
                    <div className={styles.photoFallback}><span>♡</span><small>A lovely memory<br />will live here</small></div>
                  ) : (
                    <Image src={currentSlide.src} alt={currentSlide.caption} fill sizes="(max-width: 600px) 78vw, 390px" onError={() => setFailedImageSrc(currentSlide.src)} />
                  )}
                  <span className={styles.photoShine} aria-hidden="true" />
                </div>
                <p className={styles.caption}>{currentSlide.caption}</p>
              </article>
              <button type="button" className={`${styles.slideArrow} ${styles.arrowNext}`} onClick={() => changeSlide(1)} aria-label="Next photo">›</button>
            </div>
            <div className={styles.slideDots} aria-label="Choose a photo">
              {CONFIG.slides.map((slide, index) => (
                <button key={slide.src} type="button" onClick={() => setSlideIndex(index)} className={`${styles.slideDot} ${index === slideIndex ? styles.activeSlideDot : ""}`} aria-label={`Show memory ${index + 1}`} aria-current={index === slideIndex ? "true" : undefined} />
              ))}
            </div>
          </section>

          <section className={styles.letterSection} aria-label="A letter for you">
            <div className={styles.letterCard}>
              <div className={styles.letterTopline}><span>✦ &nbsp; A NOTE FROM MY HEART &nbsp; ✦</span></div>
              <div className={styles.letterContent}>
                <p className={styles.letterText}>{fullLetter.slice(0, letterIndex)}{!letterFinished && <span className={styles.cursor} aria-hidden="true" />}</p>
              </div>
              <div className={styles.letterFooter}>
                <span className={styles.letterSeal} aria-hidden="true">♡</span>
                <div className={styles.letterControls}>
                  <button type="button" onClick={() => { setLetterIndex(fullLetter.length); setLetterFinished(true); }}>Read instantly</button>
                  <button type="button" onClick={replayLetter}>↻ Replay letter</button>
                </div>
              </div>
            </div>
          </section>

          <footer className={styles.footer}><span>Made with all my heart</span><span>♡</span><span>for {CONFIG.recipientName}</span></footer>
        </div>
      </main>

      {unlocked && (
        <>
          <div className={styles.giftHint} aria-hidden="true">Open me, {CONFIG.recipientName}</div>
          <button type="button" className={styles.giftButton} onClick={() => { setNoCount(0); setNoOffset({ x: 0, y: 0 }); setGiftOpen(true); }} aria-label={`Open a question for ${CONFIG.recipientName}`}>🎁</button>
        </>
      )}

      {wrongOpen && (
        <div className={styles.modalBackdrop} role="presentation">
          <section className={`${styles.modalCard} ${styles.wrongModal}`} role="alertdialog" aria-modal="true" aria-labelledby="wrong-title">
            <span className={styles.modalIcon} aria-hidden="true">💗</span>
            <p className={styles.modalKicker}>A tiny mix-up</p>
            <h2 id="wrong-title">Not quite, sweetheart</h2>
            <p className={styles.modalMessage}>{CONFIG.wrongPassMessage}</p>
            <button type="button" autoFocus className={styles.primaryModalButton} onClick={() => setWrongOpen(false)}>♡ Try Again ♡</button>
          </section>
        </div>
      )}

      {giftOpen && (
        <div className={styles.modalBackdrop} role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setGiftOpen(false); }}>
          <section className={`${styles.modalCard} ${styles.confessionModal}`} role="dialog" aria-modal="true" aria-labelledby="confession-title">
            <button type="button" className={styles.modalClose} onClick={() => setGiftOpen(false)} aria-label="Close">×</button>
            <span className={`${styles.modalIcon} ${styles.giftModalIcon}`} aria-hidden="true">💌</span>
            <p className={styles.modalKicker}>A very important question</p>
            <h2 id="confession-title">Do you love me,<br />{CONFIG.recipientName}? <span>💖</span></h2>
            <div className={styles.confessionButtons}>
              <button type="button" className={styles.yesButton} onClick={sayYes} style={{ "--yes-scale": 1 + Math.min(noCount * 0.025, 0.15) }}>Yes, of course! 💖</button>
              <button type="button" className={styles.noButton} onPointerEnter={(event) => { if (event.pointerType === "mouse") handleNo(event); }} onClick={handleNo} style={{ "--no-x": `${noOffset.x}px`, "--no-y": `${noOffset.y}px` }}>{NO_MESSAGES[Math.min(noCount, NO_MESSAGES.length - 1)]}</button>
            </div>
            <p className={styles.modalFootnote}>There’s only one right answer… 😉</p>
          </section>
        </div>
      )}

      {toastVisible && (
        <div className={styles.thankYouToast} role="status" aria-live="polite">
          <span aria-hidden="true">💖</span>
          <div><strong>Thank you, {CONFIG.recipientName}!</strong><small>You made my day 💕</small></div>
          <span aria-hidden="true">💖</span>
          {emailStatus === "failed" && <small className={styles.emailNote}>Your answer is saved here, even if the email didn’t send.</small>}
        </div>
      )}
    </div>
  );
}
