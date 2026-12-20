"use client";

import { useState } from "react";
import SectionHeading from "./SectionHeading";

const MEMORIES = [
  { icon: "📸", title: "The First Moment", backIcon: "💕", text: "The moment I saw you, Soh Soh, something in my world changed. Your smile made everything feel brighter." },
  { icon: "🌙", title: "A Beautiful Night", backIcon: "✨", text: "Every quiet moment with you feels magical. Being by your side is my favorite place to be." },
  { icon: "🎁", title: "Little Surprises", backIcon: "🎀", text: "The little things you do mean so much to me. You make ordinary days feel special." },
  { icon: "☕", title: "Sweet Conversations", backIcon: "🍵", text: "Talking with you never gets old. You understand me in a way no one else ever has." },
  { icon: "🎶", title: "Our Song", backIcon: "🎵", text: "Every song that reminds me of you becomes my favorite. You are the melody in my heart." },
  { icon: "🌅", title: "Dreaming Together", backIcon: "🌄", text: "I love dreaming about our future together. Every tomorrow feels beautiful with you in it." },
];

export default function MemoriesSection({ settings = {} }) {
  const [flipped, setFlipped] = useState({});
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Little chapters of us" title={settings.memoriesTitle || "Our Beautiful Memories"} subtitle={settings.memoriesSubtitle || "Every moment with you becomes a memory I treasure forever. 💕"} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MEMORIES.map((memory, index) => (
          <button key={memory.title} type="button" onClick={() => setFlipped((current) => ({ ...current, [index]: !current[index] }))} className="memory-card glass-card min-h-56 p-6 text-left transition-transform hover:-translate-y-1" aria-label={`${flipped[index] ? "Hide" : "Reveal"} memory: ${memory.title}`}>
            {flipped[index] ? <><div className="mb-3 text-4xl">{memory.backIcon}</div><p className="leading-7 text-slate-700">{memory.text}</p></> : <><div className="mb-4 text-5xl">{memory.icon}</div><h2 className="mb-2 text-xl font-bold">{memory.title}</h2><p className="text-slate-600">Tap to reveal this memory…</p></>}
          </button>
        ))}
      </div>
    </section>
  );
}
