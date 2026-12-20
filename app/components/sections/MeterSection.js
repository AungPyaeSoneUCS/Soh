"use client";

import { useState } from "react";
import SectionHeading from "./SectionHeading";

export default function MeterSection({ settings = {} }) {
  const [filled, setFilled] = useState(false);
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="There is no limit" title={settings.meterTitle || "The Love Meter"} subtitle={settings.meterQuestion || `How much do I love you, ${settings.siteName || "Soh Soh"}?`} />
      <div className="glass-card mx-auto max-w-4xl p-6 sm:p-10">
        <div className="mb-8 h-12 overflow-hidden rounded-full bg-rose-100">
          <div className="love-meter flex h-full items-center justify-center rounded-full font-bold text-white transition-[width] duration-1000" style={{ width: filled ? "100%" : "0%" }}>{filled ? "Infinite 💖" : ""}</div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {["Stars in the sky", "Drops in the ocean", "Moments in time"].map((label, index) => (
            <div key={label} className="glass-card p-6 text-center"><div className="mb-2 text-4xl">{["🌟", "🌊", "⏰"][index]}</div><strong className="text-2xl text-rose-700">∞</strong><p>{label}</p></div>
          ))}
        </div>
        <div className="mt-8 text-center"><button type="button" onClick={() => setFilled(true)} className="modern-button rounded-full px-7 py-3 font-semibold">Calculate My Love 💕</button></div>
      </div>
    </section>
  );
}
