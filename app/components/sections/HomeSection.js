"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import TypingText from "../TypingText";

export default function HomeSection({ settings = {}, photos = [] }) {
  const [loveCount, setLoveCount] = useState(0);
  const siteName = settings.siteName || "Soh Soh";
  const featuredPhoto = photos[0]?.src || "/photo/001.jpg";

  useEffect(() => {
    let count = 0;
    const timer = window.setInterval(() => {
      count = Math.min(count + Math.floor(Math.random() * 100) + 50, 999999);
      setLoveCount(count);
      if (count >= 999999) window.clearInterval(timer);
    }, 60);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="flex min-h-[calc(100svh-76px)] items-center justify-center px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-6xl text-center">
        <div className="mb-5 text-6xl sm:text-7xl" aria-hidden="true">💖</div>
        <p className="mb-3 font-playfair text-lg text-rose-700 sm:text-2xl">{settings.heroSubtitle || "For the most beautiful girl in my world"}</p>
        <h1 className="font-dancing text-5xl font-bold leading-tight text-slate-900 sm:text-7xl lg:text-8xl">{settings.heroTitle || `${siteName}, How Much I Love You`}</h1>
        <p className="mx-auto mt-4 min-h-8 max-w-3xl text-lg font-semibold text-rose-700 sm:text-2xl"><TypingText text={settings.heroTyping || "Every heartbeat of mine whispers your name..."} speed={45} /></p>
        <p className="mt-3 text-base text-slate-700 sm:text-lg">{settings.heroNameLine || "Ei Wai Lwin Htet"} <span className="text-rose-700">({settings.heroNickname || "my lovely Soh Soh"})</span></p>

        <div className="mx-auto mt-9 flex max-w-4xl flex-col items-center justify-center gap-8 lg:flex-row">
          <div className="photo-frame relative h-72 w-56 shrink-0 sm:h-80 sm:w-64">
            <Image src={featuredPhoto} alt={siteName} fill priority sizes="(max-width: 640px) 224px, 256px" className="rounded-[inherit] object-cover" />
            <div className="absolute inset-x-0 bottom-0 rounded-b-[inherit] bg-gradient-to-t from-black/60 to-transparent px-3 pb-3 pt-10 font-dancing text-2xl text-white">{siteName}</div>
          </div>
          <div className="text-center lg:text-left">
            <p className="text-xl font-medium text-slate-700 sm:text-2xl">If I could count all the ways…</p>
            <p className="my-2 break-all text-6xl font-bold tabular-nums text-rose-600 sm:text-8xl">{loveCount.toLocaleString()}</p>
            <p className="text-lg text-slate-600">reasons and counting…</p>
            <Link href="/meter" className="modern-button mt-6 inline-flex px-7 py-3 font-semibold">💓 Measure My Love</Link>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/gallery" className="modern-button px-6 py-3 font-semibold">📸 Our photos</Link>
          <Link href="/gift-for-2026" className="modern-button px-6 py-3 font-semibold">🎁 Gift for 2026</Link>
          <Link href="/new-year-2027" className="modern-button px-6 py-3 font-semibold">🎆 New Year 2027</Link>
          <Link href="/flores-2027" className="modern-button px-6 py-3 font-semibold">🌸 2027 Flower Gift</Link>
          <Link href="/new-year-2027-soh-soh" className="modern-button px-6 py-3 font-semibold">✨ 2027 Love Galaxy</Link>
          <Link href="/open-when-you-miss-me-soh-soh" className="modern-button px-6 py-3 font-semibold">💌 Open When You Miss Me</Link>
        </div>
      </div>
    </section>
  );
}

