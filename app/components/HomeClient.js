"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import TypingText from "./TypingText";

const DEFAULT_PHOTOS = ["/photo/001.jpg","/photo/002.jpg","/photo/003.jpg","/photo/004.jpg","/photo/005.jpg","/photo/006.jpg","/photo/007.jpg","/photo/008.jpg","/photo/009.jpg","/photo/010.jpg","/photo/011.jpg","/photo/012.jpg"].map((src,i)=>({id:i+1,src,category:"memories",caption:"",visible:1,sort_order:i}));

const LOVE_QUOTES = [
  { quote: "Love is not about how many days, months, or years you have been together. Love is about how much you love each other every single day.", author: "Unknown" },
  { quote: "I love you not only for what you are, but for what I am when I am with you.", author: "Elizabeth Barrett Browning" },
  { quote: "You are my today and all of my tomorrows.", author: "Leo Christopher" },
  { quote: "In your smile, Soh Soh, I found my favorite place.", author: "From my heart" },
  { quote: "You make me want to be a better man just so I can be more worthy of your love.", author: "Unknown" },
  { quote: "Every love story is beautiful, but ours is my favorite.", author: "Unknown" },
  { quote: "I fell in love with you because you loved me when I couldn't love myself.", author: "Unknown" },
  { quote: "You are the finest, loveliest, tenderest, and most beautiful person I have ever known.", author: "F. Scott Fitzgerald" },
  { quote: "I love you more than I have ever found a way to say to you.", author: "Ben Folds" },
  { quote: "Being deeply loved by someone gives you strength, while loving someone deeply gives you courage.", author: "Lao Tzu" },
];

const MEMORIES = [
  { icon: "📸", title: "The First Moment", backIcon: "💕", text: "The moment I saw you, Soh Soh, something in my world changed. Your smile made everything feel brighter." },
  { icon: "🌙", title: "A Beautiful Night", backIcon: "✨", text: "Every quiet moment with you feels magical. Being by your side is my favorite place to be." },
  { icon: "🎁", title: "Little Surprises", backIcon: "🎀", text: "The little things you do mean so much to me. You make ordinary days feel special." },
  { icon: "☕", title: "Sweet Conversations", backIcon: "🍵", text: "Talking with you never gets old. You understand me in a way no one else ever has." },
  { icon: "🎶", title: "Our Song", backIcon: "🎵", text: "Every song that reminds me of you becomes my favorite. You are the melody in my heart." },
  { icon: "🌅", title: "Dreaming Together", backIcon: "🌄", text: "I love dreaming about our future together, Soh Soh. Every tomorrow feels beautiful with you in it." },
];

const REASONS = [
  { icon: "😊", title: "Your Smile", text: "The way your smile lights up my whole world and makes everything better." },
  { icon: "🤗", title: "Your Warmth", text: "Being close to you feels like home — safe, warm, and full of peace." },
  { icon: "🧠", title: "Your Mind", text: "The way you think, your kindness, and the beautiful way you see the world." },
  { icon: "💪", title: "Your Strength", text: "The incredible strength you show, even when things are difficult, inspires me." },
  { icon: "🎭", title: "Your Laugh", text: "The sound of your laugh is my favorite melody in the whole world." },
  { icon: "❤️", title: "Your Heart", text: "The kindness and love you show to everyone around you makes me love you more." },
];

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

export default function HomeClient({ settings = {}, pages = [], photos = [], singleSection = null }) {
  const [loveCount, setLoveCount] = useState(0);
  const [meterWidth, setMeterWidth] = useState(0);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);
  const [flipped, setFlipped] = useState({});
  const [roses, setRoses] = useState([]);
  const [roseBursts, setRoseBursts] = useState([]);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [photoCategory, setPhotoCategory] = useState("all");
  const [navOffset, setNavOffset] = useState(0);

  const siteName = settings.siteName || "Soh Soh";
  const heroTitle = settings.heroTitle || "Soh Soh, How Much I Love You";
  const heroSubtitle = settings.heroSubtitle || "For the most beautiful girl in my world";
  const heroTyping = settings.heroTyping || "Every heartbeat of mine whispers your name...";
  const heroNameLine = settings.heroNameLine || "Ei Wai Lwin Htet";
  const heroNickname = settings.heroNickname || "my lovely Soh Soh";
  const galleryTitle = settings.galleryTitle || `My Beautiful ${siteName}`;
  const gallerySubtitle = settings.gallerySubtitle || "Every photo of you is a reminder of how lucky I am to love you. 🌸";
  const galleryFooter = settings.galleryFooter || `You are beautiful in every single moment, ${siteName}. 💗`;
  const meterTitle = settings.meterTitle || "The Love Meter";
  const meterQuestion = settings.meterQuestion || `How much do I love you, ${siteName}?`;
  const reasonsTitle = settings.reasonsTitle || `Why I Love You So Much, ${siteName}`;
  const memoriesTitle = settings.memoriesTitle || "Our Beautiful Memories";
  const memoriesSubtitle = settings.memoriesSubtitle || "Every moment with you becomes a memory I treasure forever. 💕";
  const quotesTitle = settings.quotesTitle || "Love Quotes For You 💬";
  const gardenTitle = settings.gardenTitle || `A Rose Garden For ${siteName} 🌹`;
  const gardenSubtitle = settings.gardenSubtitle || `Click anywhere to plant a rose for my beautiful ${siteName}...`;
  const datesTitle = settings.datesTitle || "Our Special Dates";
  const herBirthdayLabel = settings.herBirthdayLabel || `${siteName}'s Birthday`;
  const herBirthdayText = settings.herBirthdayText || "July 30, 2002";
  const myBirthdayLabel = settings.myBirthdayLabel || "My Birthday";
  const myBirthdayText = settings.myBirthdayText || "October 13, 2002";
  const timelineTitle = settings.timelineTitle || "Our Story 💕";
  const timelineSubtitle = settings.timelineSubtitle || "Every chapter of us is my favorite.";
  const finalTitle = settings.finalTitle || "{finalTitle}";
  const finalText = settings.finalText || "I love you more than words can express, more than numbers can count, more than time can measure. My love for you, Soh Soh, is as endless as the universe, as deep as the ocean, and as bright as the stars.";
  const letterTitle = settings.loveLetterTitle || "{letterTitle}";
  const letterGreeting = settings.loveLetterGreeting || "{letterGreeting}";
  const letterBody = settings.loveLetterBody || "";
  const letterSign = settings.loveLetterSign || "{letterSign}";
  const footerText = settings.footerText || "{footerText}";
  const footerDates = settings.footerDates || "{footerDates}";
  const themeColor = !settings.themeColor || settings.themeColor.toLowerCase() === "#8b5cf6" ? "#E11D68" : settings.themeColor;
  const bgColor = !settings.bgColor || settings.bgColor.toLowerCase() === "#1a102f" ? "#FFF5F8" : settings.bgColor;
  const fontStyle = settings.fontStyle || "romantic";
  const fontFamily = fontStyle === "modern" ? "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif" : "var(--font-poppins), Poppins, sans-serif";
  const visiblePhotos = ((photos && photos.length) ? photos : DEFAULT_PHOTOS).filter((p) => Number(p.visible) === 1);
  const photoCategories = ["all", ...Array.from(new Set(visiblePhotos.map((p) => p.category).filter(Boolean)))];
  const filteredPhotos = photoCategory === "all" ? visiblePhotos : visiblePhotos.filter((p) => p.category === photoCategory);
  const featuredPhoto = visiblePhotos[0]?.src || "/photo/001.jpg";
  const visiblePages = ((pages && pages.length) ? pages : [{slug:"home",visible:1,sort_order:0,title:"Home"},{slug:"gallery",visible:1,sort_order:1,title:"Photos"},{slug:"meter",visible:1,sort_order:2,title:"Love Meter"},{slug:"reasons",visible:1,sort_order:3,title:"Reasons"},{slug:"memories",visible:1,sort_order:4,title:"Memories"},{slug:"quotes",visible:1,sort_order:5,title:"Quotes"},{slug:"garden",visible:1,sort_order:6,title:"Garden"},{slug:"letter",visible:1,sort_order:7,title:"Letter"},{slug:"dates",visible:1,sort_order:8,title:"Dates"},{slug:"timeline",visible:1,sort_order:9,title:"Story"}]).filter((p)=>Number(p.visible)===1).sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0));
  const show = (slug) => !singleSection ? visiblePages.some((p)=>p.slug===slug) : singleSection===slug;
  const navPages = visiblePages;
  const navWindow = navPages.length <= 6 ? navPages : Array.from({ length: 6 }, (_, i) => navPages[(navOffset + i) % navPages.length]);
  useEffect(() => {
    if (navPages.length <= 6) return;
    const t = setInterval(() => setNavOffset((o) => (o + 1) % navPages.length), 2000);
    return () => clearInterval(t);
  }, [navPages.length]);
  const roseId = useRef(0);
  const burstId = useRef(0);
  const heartsContainerRef = useRef(null);
  const rosesContainerRef = useRef(null);
  const butterfliesContainerRef = useRef(null);
  const particlesContainerRef = useRef(null);

  // PWA: service worker + install prompt
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
      setIsInstalled(true);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    try {
      await installPrompt.userChoice;
    } catch {}
    setInstallPrompt(null);
  };

  // Love counter
  useEffect(() => {
    let count = 0;
    const interval = setInterval(() => {
      count += Math.floor(Math.random() * 100) + 50;
      if (count >= 999999) {
        setLoveCount("∞");
        clearInterval(interval);
      } else {
        setLoveCount(count);
      }
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Floating elements
  useEffect(() => {
    const make = (container, className, items, sizeRange, durationRange, delayRange, life) => {
      if (!container) return;
      const el = document.createElement("div");
      el.className = className;
      el.innerHTML = items[Math.floor(Math.random() * items.length)];
      el.style.left = Math.random() * 100 + "%";
      el.style.fontSize = (Math.random() * sizeRange[0] + sizeRange[1]) + "px";
      el.style.animationDuration = (Math.random() * durationRange[0] + durationRange[1]) + "s";
      el.style.animationDelay = Math.random() * delayRange + "s";
      container.appendChild(el);
      setTimeout(() => el.remove(), life);
    };

    const heartInterval = setInterval(() => {
      make(heartsContainerRef.current, "floating-heart", ["💕", "💖", "💗", "💝", "💘", "💞", "💓"], [20, 15], [3, 4], 2, 7000);
    }, 1000);
    const roseInterval = setInterval(() => {
      make(rosesContainerRef.current, "floating-rose", ["🌹"], [20, 20], [4, 6], 3, 9000);
    }, 3000);
    const butterflyInterval = setInterval(() => {
      make(butterfliesContainerRef.current, "floating-butterfly", ["🦋"], [15, 20], [4, 8], 4, 12000);
    }, 5000);
    const particleInterval = setInterval(() => {
      make(particlesContainerRef.current, "floating-particle", ["✨", "⭐", "💫", "✨"], [10, 8], [4, 8], 2, 10000);
    }, 2000);

    return () => {
      clearInterval(heartInterval);
      clearInterval(roseInterval);
      clearInterval(butterflyInterval);
      clearInterval(particleInterval);
    };
  }, []);

  // Mouse trail
  useEffect(() => {
    const trail = [];
    const onMove = (e) => {
      if (trail.length > 5) {
        const old = trail.shift();
        if (old && old.parentNode) old.remove();
      }
      const heart = document.createElement("div");
      heart.className = "mouse-trail-heart";
      heart.innerHTML = ["💕", "💖", "💗", "💝"][Math.floor(Math.random() * 4)];
      heart.style.left = e.clientX + "px";
      heart.style.top = e.clientY + "px";
      heart.style.fontSize = (Math.random() * 10 + 10) + "px";
      heart.style.pointerEvents = "none";
      heart.style.position = "fixed";
      heart.style.zIndex = "1000";
      document.body.appendChild(heart);
      trail.push(heart);
      setTimeout(() => { if (heart.parentNode) heart.remove(); }, 1000);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Scroll reveal
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll(".reveal-on-scroll"));
    elements.forEach((el, index) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(30px) scale(0.95)";
      el.style.filter = "blur(5px)";
      el.style.transition = `all 0.8s cubic-bezier(0.4, 0, 0.2, 1) ${Math.min(index * 0.08, 0.6)}s`;
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0) scale(1)";
          entry.target.style.filter = "blur(0px)";
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

    elements.forEach((el) => observer.observe(el));

    // reveal visible ones quickly
    const t = setTimeout(() => {
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.style.opacity = "1";
          el.style.transform = "translateY(0) scale(1)";
          el.style.filter = "blur(0px)";
        }
      });
    }, 120);

    return () => { clearTimeout(t); observer.disconnect(); };
  }, []);

  const fillLoveMeter = () => {
    setMeterWidth(100);
    // burst of hearts
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        const container = heartsContainerRef.current;
        if (!container) return;
        const heart = document.createElement("div");
        heart.className = "floating-heart";
        heart.innerHTML = ["💕", "💖", "💗", "💝", "💘", "💞", "💓"][Math.floor(Math.random() * 7)];
        heart.style.left = Math.random() * 100 + "%";
        heart.style.fontSize = (Math.random() * 20 + 15) + "px";
        heart.style.animationDuration = (Math.random() * 2 + 3) + "s";
        container.appendChild(heart);
        setTimeout(() => heart.remove(), 6000);
      }, i * 100);
    }
  };

  const startLoveExplosion = () => {
    for (let i = 0; i < 40; i++) {
      setTimeout(() => {
        const heart = document.createElement("div");
        heart.className = "floating-heart";
        heart.innerHTML = ["💕", "💖", "💗", "💝", "💘", "💞", "💓"][Math.floor(Math.random() * 7)];
        heart.style.left = Math.random() * 100 + "%";
        heart.style.top = "50%";
        heart.style.fontSize = (Math.random() * 30 + 20) + "px";
        heart.style.animationDuration = "2s";
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 2000);
      }, i * 50);
    }
  };

  const showQuote = (nextIndex) => {
    setQuoteVisible(false);
    setTimeout(() => {
      setQuoteIndex(nextIndex);
      setQuoteVisible(true);
    }, 250);
  };

  const nextQuote = () => showQuote((quoteIndex + 1) % LOVE_QUOTES.length);
  const prevQuote = () => showQuote((quoteIndex - 1 + LOVE_QUOTES.length) % LOVE_QUOTES.length);
  const randomQuote = () => showQuote(Math.floor(Math.random() * LOVE_QUOTES.length));

  const toggleCard = (i) => setFlipped((prev) => ({ ...prev, [i]: !prev[i] }));

  const plantRose = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const flower = ["🌹", "🌷", "🌸", "💐"][Math.floor(Math.random() * 4)];
    const size = Math.random() * 20 + 20;
    const id = ++roseId.current;
    setRoses((prev) => [...prev, { id, x, y, flower, size }]);

    // little heart bursts
    for (let i = 0; i < 3; i++) {
      const bid = ++burstId.current;
      const bx = x + Math.random() * 40 - 20;
      const by = y - 20 - Math.random() * 20;
      setTimeout(() => {
        setRoseBursts((prev) => [...prev, { id: bid, x: bx, y: by }]);
        setTimeout(() => setRoseBursts((prev) => prev.filter((b) => b.id !== bid)), 1000);
      }, i * 150);
    }
  };

  const clearGarden = () => {
    setRoses([]);
    setRoseBursts([]);
  };
  const currentQuote = LOVE_QUOTES[quoteIndex];

  return (
    <main id="soh-main" className="soh-main min-h-screen overflow-x-hidden" style={{ backgroundColor: bgColor, fontFamily, ["--theme-color"]: themeColor }}>
      <div ref={heartsContainerRef} id="heartsContainer" />
      <div ref={rosesContainerRef} id="rosesContainer" />
      <div ref={butterfliesContainerRef} id="butterfliesContainer" />
      <div ref={particlesContainerRef} id="particlesContainer" />

      {/* Navigation */}
      <nav className="soh-nav fixed top-0 w-full bg-white/10 backdrop-blur-lg shadow-xl z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between gap-4">
            <a href="/" className="soh-brand font-dancing text-2xl sm:text-3xl luxury-text leading-none shrink-0">💕 {siteName}</a>

            <div className="hidden xl:flex flex-1 items-center justify-center gap-6 text-sm 2xl:text-base min-w-0 overflow-hidden">
              {navWindow.map((p, idx) => (
                <a
                  key={`${p.slug}-${idx}-${navOffset}`}
                  href={singleSection ? (p.slug === 'home' ? '/' : '/' + p.slug) : (p.slug === 'home' ? '#home' : '#' + p.slug)}
                  className="soh-nav-link luxury-text transition-all duration-500 whitespace-nowrap"
                >
                  {p.title}
                </a>
              ))}
            </div>

            <details className="soh-gift-menu hidden xl:block shrink-0">
              <summary>🎁 Gift</summary>
              <div className="soh-gift-dropdown">
                <a href="/gift-for-2026">Gift for 2026 <span>♡</span></a>
              </div>
            </details>

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="soh-menu-button xl:hidden px-3 py-2 rounded-xl shrink-0"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span className="text-xl leading-none">{menuOpen ? "✕" : "☰"}</span>
            </button>
          </div>

          {menuOpen && (
            <div className="xl:hidden mt-3 pb-2 border-t border-white/10 pt-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                {navPages.map((p) => {
                  const href = singleSection ? (p.slug === 'home' ? '/' : '/' + p.slug) : (p.slug === 'home' ? '#home' : '#' + p.slug);
                  return <a key={p.slug} href={href} onClick={() => setMenuOpen(false)} className="soh-mobile-link luxury-text rounded-xl px-3 py-2 text-center whitespace-nowrap">{p.title}</a>;
                })}
                <a href="/gift-for-2026" onClick={() => setMenuOpen(false)} className="soh-mobile-link soh-gift-mobile luxury-text rounded-xl px-3 py-2 text-center whitespace-nowrap">🎁 Gift for 2026</a>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section id="home" className="min-h-screen flex items-center justify-center px-4 pt-24 sm:pt-28 pb-12 relative">
        <div className="text-center max-w-5xl mx-auto w-full">
          <div className="mb-5 sm:mb-6">
            <div className="heart-beat text-6xl sm:text-7xl md:text-8xl">💖</div>
          </div>

          <p className="text-base sm:text-lg md:text-2xl text-pink-100/90 mb-4 font-playfair tracking-wide">
            {heroSubtitle}
          </p>

          <h1 className="font-dancing font-bold text-4xl sm:text-6xl md:text-8xl mb-4 text-white glow-text leading-tight px-1 drop-shadow-[0_2px_12px_rgba(255,255,255,0.2)]">
            {heroTitle}
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-white/95 mb-3 max-w-3xl mx-auto min-h-[2.2em] font-medium">
            <span className="gold-accent">
              <TypingText text={heroTyping} speed={45} />
            </span>
          </p>
          <p className="text-base md:text-lg text-white/75 mb-8 max-w-2xl mx-auto">
            {heroNameLine} <span className="text-pink-200">({heroNickname})</span>
          </p>

          <div className="mb-10 flex flex-col lg:flex-row items-center justify-center gap-6 md:gap-8">
            <div className="photo-frame w-56 h-72 sm:w-64 sm:h-80 md:w-72 md:h-96 relative shrink-0 reveal-on-scroll">
              <Image
                src={featuredPhoto}
                alt="Soh Soh"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 640px) 224px, (max-width: 768px) 256px, 288px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-purple-900/45 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-0 right-0 text-center px-2">
                <span className="font-dancing text-xl sm:text-2xl text-white drop-shadow-lg">My beautiful {siteName}</span>
              </div>
            </div>

            <div className="text-center lg:text-left">
              <p className="text-xl sm:text-2xl md:text-3xl text-white/90 mb-4">
                <span className="gold-accent">If I could count all the ways...</span>
              </p>
              <div className="text-5xl sm:text-6xl md:text-8xl font-bold text-purple-300 love-counter break-all" id="loveCounter">
                {typeof loveCount === "number" ? loveCount.toLocaleString() : loveCount}
              </div>
              <p className="text-lg sm:text-xl text-white/75 mt-2"><span className="gold-accent">reasons and counting...</span></p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center max-w-md sm:max-w-none mx-auto">
            <button onClick={() => scrollToSection("meter")} className="modern-button text-white px-7 sm:px-8 py-3.5 sm:py-4 rounded-full font-semibold w-full sm:w-auto">
              💓 Measure My Love
            </button>
            <button onClick={startLoveExplosion} className="modern-button text-white px-7 sm:px-8 py-3.5 sm:py-4 rounded-full font-semibold w-full sm:w-auto">
              💝 Show Me The Love
            </button>
            {installPrompt && !isInstalled && (
              <button onClick={handleInstall} className="modern-button text-white px-7 sm:px-8 py-3.5 sm:py-4 rounded-full font-semibold w-full sm:w-auto md:hidden">
                📲 Install App
              </button>
            )}
          </div>
        </div>

        <div className="enhanced-sparkle text-2xl" style={{ top: "20%", left: "10%", animationDelay: "0s" }}>✨</div>
        <div className="enhanced-sparkle text-3xl" style={{ top: "60%", right: "15%", animationDelay: "0.5s" }}>⭐</div>
        <div className="enhanced-sparkle text-2xl" style={{ bottom: "30%", left: "20%", animationDelay: "1s" }}>💫</div>
        <div className="enhanced-sparkle text-2xl" style={{ top: "40%", right: "25%", animationDelay: "1.5s" }}>✨</div>
      </section>
      {/* Photo Gallery */}
      {show("gallery") && (
      <section id="gallery" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-4 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            {galleryTitle}
          </h2>
          <p className="text-center text-white/90 text-base sm:text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium">
            {gallerySubtitle}
          </p>

          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {photoCategories.map((cat) => (
              <button key={cat} onClick={() => setPhotoCategory(cat)} className={"modern-button px-4 py-2 rounded-full text-sm font-semibold " + (photoCategory === cat ? "ring-2 ring-white/60" : "")}>{cat}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {filteredPhotos.map((photo, i) => (
              <div key={photo.id || photo.src} className="photo-frame reveal-on-scroll relative aspect-[3/4]">
                <Image src={photo.src} alt={photo.caption || (siteName + " photo " + (i + 1))} fill className="object-cover" sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw" />
                <div className="absolute inset-0 bg-gradient-to-t from-purple-950/35 via-transparent to-transparent opacity-70" />
                {photo.caption ? <div className="absolute bottom-2 left-2 right-2 text-xs sm:text-sm text-white/90 font-medium drop-shadow">{photo.caption}</div> : null}
              </div>
            ))}
          </div>

          <p className="text-center mt-10 font-dancing text-3xl text-pink-100/90">
            {galleryFooter}
          </p>
        </div>
      </section>

      )}

      {/* Love Meter */}
      {show("meter") && (
      <section id="meter" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-10 md:mb-12 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            {meterTitle}
          </h2>

          <div className="glass-card rounded-3xl shadow-2xl p-8 md:p-12 violet-glow reveal-on-scroll">
            <div className="text-center mb-8">
              <p className="text-xl text-white mb-6">{meterQuestion}</p>
              <div className="relative h-12 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="love-meter h-full rounded-full flex items-center justify-center text-white font-bold"
                  style={{ width: `${meterWidth}%` }}
                >
                  {meterWidth > 0 && <span className="text-lg">Infinite</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="glass-card rounded-2xl p-6 reveal-on-scroll">
                <div className="text-4xl mb-2">🌟</div>
                <div className="text-2xl font-bold text-white">∞</div>
                <p className="text-white/80">Stars in the sky</p>
              </div>
              <div className="glass-card rounded-2xl p-6 reveal-on-scroll">
                <div className="text-4xl mb-2">🌊</div>
                <div className="text-2xl font-bold text-white">∞</div>
                <p className="text-white/80">Drops in the ocean</p>
              </div>
              <div className="glass-card rounded-2xl p-6 reveal-on-scroll">
                <div className="text-4xl mb-2">⏰</div>
                <div className="text-2xl font-bold text-white">∞</div>
                <p className="text-white/80">Moments in time</p>
              </div>
            </div>

            <div className="text-center mt-8">
              <button onClick={fillLoveMeter} className="modern-button text-white px-6 py-3 rounded-full font-semibold">
                Calculate My Love 💕
              </button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Reasons */}
      {show("reasons") && (
      <section id="reasons" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-10 md:mb-12 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            {reasonsTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {REASONS.map((r) => (
              <div key={r.title} className="reason-card reveal-on-scroll p-6 shadow-lg">
                <div className="text-3xl mb-3">{r.icon}</div>
                <h3 className="text-xl font-bold text-white mb-2">{r.title}</h3>
                <p className="text-white/80">{r.text}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <div className="glass-card rounded-2xl p-8 max-w-2xl mx-auto shadow-lg reveal-on-scroll">
              <p className="text-xl text-white italic">
                "I love you not only for what you are, but for what I am when I am with you."
              </p>
              <p className="text-lg text-white/80 mt-4">- Elizabeth Barrett Browning</p>
            </div>
          </div>
        </div>
      </section>

      )}

      {/* Memories */}
      {show("memories") && (
      <section id="memories" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-10 md:mb-12 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            {memoriesTitle}
          </h2>
          <p className="text-center text-white/85 text-base sm:text-lg mb-8 -mt-6 max-w-2xl mx-auto">{memoriesSubtitle}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {MEMORIES.map((m, i) => {
              const isFlipped = !!flipped[i];
              return (
                <button
                  key={m.title}
                  onClick={() => toggleCard(i)}
                  className="memory-card glass-card rounded-2xl p-6 shadow-xl cursor-pointer transform transition-all duration-500 hover:scale-105 text-left reveal-on-scroll min-h-[220px]"
                  aria-label={`Reveal memory: ${m.title}`}
                >
                  {!isFlipped ? (
                    <div className="card-front">
                      <div className="text-6xl mb-4">{m.icon}</div>
                      <h3 className="text-xl font-bold text-white mb-2 luxury-text">{m.title}</h3>
                      <p className="text-white/80">Click to reveal...</p>
                    </div>
                  ) : (
                    <div className="card-back" style={{ animation: "cardFlip 0.6s ease-in-out" }}>
                      <div className="text-4xl mb-4">{m.backIcon}</div>
                      <p className="text-white/90 italic">"{m.text}"</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* Quotes */}
      {show("quotes") && (
      <section id="quotes" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-10 md:mb-12 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            {quotesTitle}
          </h2>

          <div className="glass-card rounded-3xl shadow-2xl p-8 md:p-12 violet-glow reveal-on-scroll">
            <div className="text-center">
              <div
                className="text-xl md:text-2xl text-white/90 italic mb-6 min-h-[120px] flex items-center justify-center transition-opacity duration-300"
                style={{ opacity: quoteVisible ? 1 : 0 }}
              >
                "{currentQuote.quote}"
              </div>
              <div
                className="text-lg gold-accent luxury-text transition-opacity duration-300"
                style={{ opacity: quoteVisible ? 1 : 0 }}
              >
                - {currentQuote.author}
              </div>
            </div>

            <div className="flex justify-center gap-4 mt-8 flex-wrap">
              <button onClick={prevQuote} className="modern-button text-white px-6 py-3 rounded-full font-semibold">
                ← Previous
              </button>
              <button onClick={nextQuote} className="modern-button text-white px-6 py-3 rounded-full font-semibold">
                Next →
              </button>
            </div>

            <div className="text-center mt-6">
              <button onClick={randomQuote} className="modern-button text-white px-6 py-3 rounded-full font-semibold">
                🎲 Random Quote
              </button>
            </div>
          </div>
        </div>
      </section>

      )}

      {/* Rose Garden */}
      {show("garden") && (
      <section id="garden" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-10 md:mb-12 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            {gardenTitle}
          </h2>

          <div className="glass-card rounded-3xl shadow-2xl p-8 md:p-12 violet-glow reveal-on-scroll">
            <div className="text-center mb-8">
              <p className="text-xl text-white/80 mb-6">{gardenSubtitle}</p>
              <div className="text-lg text-white mb-4">
                Roses planted: <span className="gold-accent font-bold">{roses.length}</span>
              </div>
            </div>

            <div
              className="relative h-72 sm:h-80 md:h-96 bg-white/5 rounded-2xl overflow-hidden cursor-crosshair border border-white/15 touch-manipulation"
              onClick={plantRose}
              role="button"
              tabIndex={0}
              aria-label="Plant a rose"
              onKeyDown={(e) => { if (e.key === "Enter") { /* simple keyboard support */ } }}
            >
              <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
              {roses.map((r) => (
                <div
                  key={r.id}
                  className="planted-rose absolute pointer-events-none"
                  style={{ left: r.x, top: r.y, fontSize: r.size, transform: "translate(-50%, -50%)" }}
                >
                  {r.flower}
                </div>
              ))}
              {roseBursts.map((b) => (
                <div
                  key={b.id}
                  className="absolute pointer-events-none"
                  style={{ left: b.x, top: b.y, fontSize: 16, animation: "float-up 1s ease-out forwards" }}
                >
                  💕
                </div>
              ))}
              {roses.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-white/50 text-lg pointer-events-none">
                  Tap or click to plant your first rose 🌹
                </div>
              )}
            </div>

            <div className="text-center mt-6">
              <button onClick={clearGarden} className="modern-button text-white px-6 py-3 rounded-full font-semibold">
                🌱 Plant Fresh Garden
              </button>
            </div>
          </div>
        </div>
      </section>

      )}

      {/* Love Letter */}
      {show("letter") && (
      <section id="letter" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-10 md:mb-12 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            A Love Letter For Soh Soh 💌
          </h2>

          <div className="glass-card rounded-3xl shadow-2xl p-8 md:p-12 violet-glow reveal-on-scroll">
            <div className="text-center mb-8">
              <div className="text-4xl mb-4">💕</div>
              <p className="text-xl text-white/80 italic">Written with all my heart...</p>
            </div>

            <div className="space-y-6 text-white/90 leading-relaxed">
              <p className="text-lg font-playfair">My Dearest Soh Soh,</p>

              {(letterBody || "From the moment you came into my life, everything started to feel more beautiful.").split(/\n\n+/).filter(Boolean).map((para, idx) => (
                <p key={idx} className="text-base md:text-lg">{para}</p>
              ))}

              <p className="text-base md:text-lg">With all my love, now and forever,</p>

              <p className="text-2xl md:text-3xl font-dancing text-purple-200">
                Aung Pyae Sone 💖
              </p>
            </div>

            <div className="text-center mt-8">
              <div className="inline-block p-4 bg-white/10 rounded-full">
                <div className="text-3xl animate-pulse">💕</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      )}

      {/* Special Dates */}
      {show("dates") && (
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="glass-card rounded-3xl p-8 md:p-10 violet-glow reveal-on-scroll">
            <h2 className="font-dancing font-bold text-3xl sm:text-4xl md:text-5xl text-center mb-8 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">{datesTitle}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-center">
              <div className="rounded-2xl bg-white/10 border border-white/15 p-6">
                <div className="text-3xl mb-2">🎂</div>
                <p className="text-white/85 text-sm uppercase tracking-widest mb-2 font-semibold">{herBirthdayLabel}</p>
                <p className="text-2xl font-semibold text-white">{herBirthdayText}</p>
                <p className="text-pink-100/80 mt-2 font-dancing text-2xl">{heroNameLine}</p>
              </div>
              <div className="rounded-2xl bg-white/10 border border-white/15 p-6">
                <div className="text-3xl mb-2">🎉</div>
                <p className="text-white/85 text-sm uppercase tracking-widest mb-2 font-semibold">{myBirthdayLabel}</p>
                <p className="text-2xl font-semibold text-white">{myBirthdayText}</p>
                <p className="text-pink-100/80 mt-2 font-dancing text-2xl">{letterSign}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      )}

      {/* Timeline */}
      {show("timeline") && (
      <section id="timeline" className="py-14 md:py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <h2 className="font-dancing font-bold text-4xl sm:text-5xl md:text-6xl text-center mb-4 text-white glow-text drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)]">
            {timelineTitle}
          </h2>
          <p className="text-center text-white/80 mb-10">{timelineSubtitle}</p>

          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-white/40"></div>

            <div className="space-y-8">
              <div className="timeline-dot pl-16 reveal-on-scroll">
                <div className="glass-card rounded-2xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-white mb-2">The Day I Met You</h3>
                  <p className="text-white/80">The day you came into my life, Soh Soh, my world became brighter, warmer, and more beautiful.</p>
                </div>
              </div>

              <div className="timeline-dot pl-16 reveal-on-scroll">
                <div className="glass-card rounded-2xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-white mb-2">Falling For You</h3>
                  <p className="text-white/80">I didn&apos;t just fall in love with you — I fell in love with your smile, your heart, and everything that makes you Soh Soh.</p>
                </div>
              </div>

              <div className="timeline-dot pl-16 reveal-on-scroll">
                <div className="glass-card rounded-2xl p-6 shadow-lg">
                  <h3 className="text-xl font-bold text-white mb-2">Every Day With You</h3>
                  <p className="text-white/80">Every day my love for you grows deeper, stronger, and more infinite. You are my today, my tomorrow, and my forever.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      )}

      {/* Final Declaration */}
      <section className="py-14 md:py-20 px-4 text-white">
        <div className="container mx-auto text-center relative z-10 max-w-4xl">
          <div className="glass-card rounded-3xl p-8 md:p-12 reveal-on-scroll">
            <h2 className="font-dancing text-4xl md:text-6xl mb-8">
              So How Much Do I Love You, Soh Soh?
            </h2>
            <div className="text-6xl md:text-8xl font-bold mb-8 glow-text">
              INFINITE 💕
            </div>
            <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-8 text-white/90">
              {finalText}
            </p>
            <div className="text-4xl md:text-6xl heart-beat">
              💖 💗 💝 💘 💞 💓
            </div>
            <p className="mt-10 font-dancing text-3xl text-pink-100">
              <TypingText text="Made with love, only for you." speed={60} />
            </p>
          </div>
        </div>
      </section>

      {installPrompt && !isInstalled && (
        <button
          onClick={handleInstall}
          aria-label="Install app"
          title="Install Soh Soh App"
          className="fixed bottom-5 right-5 z-[60] h-14 w-14 rounded-full bg-pink-500 hover:bg-pink-400 text-white shadow-2xl shadow-pink-900/40 border border-white/30 flex items-center justify-center text-2xl transition-transform hover:scale-105 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
            <path d="M12 3a1 1 0 011 1v9.586l2.293-2.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L11 13.586V4a1 1 0 011-1z" />
            <path d="M5 17a1 1 0 011 1v1h12v-1a1 1 0 112 0v1a2 2 0 01-2 2H6a2 2 0 01-2-2v-1a1 1 0 011-1z" />
          </svg>
        </button>
      )}

      <footer className="py-8 text-center text-white/80 text-sm space-y-2">
        <p>{footerText}</p>
        <p className="text-white/65">{footerDates}</p>
      </footer>
    </main>
  );
}




