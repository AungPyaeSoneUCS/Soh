"use client";

import { useState } from "react";
import SectionHeading from "./SectionHeading";

const QUOTES = [
  { quote: "Love is not about how many days, months, or years you have been together. It is about how much you love each other every single day.", author: "Unknown" },
  { quote: "I love you not only for what you are, but for what I am when I am with you.", author: "Elizabeth Barrett Browning" },
  { quote: "You are my today and all of my tomorrows.", author: "Leo Christopher" },
  { quote: "In your smile, Soh Soh, I found my favorite place.", author: "From my heart" },
  { quote: "Every love story is beautiful, but ours is my favorite.", author: "Unknown" },
];

export default function QuotesSection({ settings = {} }) {
  const [index, setIndex] = useState(0);
  const move = (offset) => setIndex((current) => (current + offset + QUOTES.length) % QUOTES.length);
  const quote = QUOTES[index];
  return (
    <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Words to keep close" title={settings.quotesTitle || "Love Quotes For You 💬"} subtitle="A few words that always bring me back to you." />
      <div className="glass-card p-7 text-center sm:p-12">
        <div className="flex min-h-36 items-center justify-center font-playfair text-2xl italic leading-relaxed text-slate-800 sm:text-3xl">“{quote.quote}”</div>
        <p className="mt-5 font-semibold text-rose-700">— {quote.author}</p>
        <div className="mt-8 flex justify-center gap-3">
          <button type="button" onClick={() => move(-1)} className="modern-button rounded-full px-5 py-3 font-semibold">← Previous</button>
          <button type="button" onClick={() => move(1)} className="modern-button rounded-full px-5 py-3 font-semibold">Next →</button>
        </div>
      </div>
    </section>
  );
}
