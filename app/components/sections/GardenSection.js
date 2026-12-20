"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SectionHeading from "./SectionHeading";

const FLOWERS = ["🌹", "🌷", "🌸", "💐"];

export default function GardenSection({ settings = {} }) {
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const gardenRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch("/api/garden")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "The saved garden could not be loaded.");
        if (active) setPlants(Array.isArray(result.plants) ? result.plants : []);
      })
      .catch((error) => { if (active) setMessage(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const plantRose = useCallback(async (event) => {
    if (saving || !gardenRef.current) return;
    const rect = gardenRef.current.getBoundingClientRect();
    const plant = {
      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)),
      flower: FLOWERS[Math.floor(Math.random() * FLOWERS.length)],
      size: Math.round(22 + Math.random() * 18),
      pendingId: `pending-${Date.now()}-${Math.random()}`,
    };
    setPlants((current) => [...current, plant]);
    setMessage("");
    try {
      const response = await fetch("/api/garden", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plant }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "This flower could not be saved.");
      setPlants((current) => current.map((item) => item.pendingId === plant.pendingId ? result.plant : item));
    } catch (error) {
      setPlants((current) => current.filter((item) => item.pendingId !== plant.pendingId));
      setMessage(`${error.message} This rose was not saved.`);
    }
  }, [saving]);

  const clearGarden = useCallback(async () => {
    if (!plants.length || saving) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/garden", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The garden could not be reset.");
      setPlants([]);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }, [plants.length, saving]);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const rect = event.currentTarget.getBoundingClientRect();
      plantRose({ clientX: rect.left + rect.width * 0.5, clientY: rect.top + rect.height * 0.55 });
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Grow something lovely" title={settings.gardenTitle || `A Rose Garden For ${settings.siteName || "Soh Soh"} 🌹`} subtitle={settings.gardenSubtitle || `Tap anywhere to plant a rose for ${settings.siteName || "Soh Soh"}. Every flower is saved to your garden.`} />
      <div className="glass-card p-5 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-slate-700">🌹 Roses planted: <strong className="text-rose-700">{plants.length}</strong></p>
          <p className="text-sm text-slate-500">Your garden saves each flower as you plant it.</p>
        </div>
        <div
          ref={gardenRef}
          className="relative h-72 cursor-crosshair touch-manipulation overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-b from-rose-50 via-pink-50 to-emerald-50 sm:h-96"
          onClick={plantRose}
          onKeyDown={handleKeyDown}
          role="button"
          tabIndex={0}
          aria-label="Plant a flower in the saved garden"
        >
          <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle, rgba(225,29,104,.2) 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
          {plants.map((plant, index) => <span key={plant.id || plant.pendingId || index} className="planted-rose absolute -translate-x-1/2 -translate-y-1/2 select-none" style={{ left: `${plant.x}%`, top: `${plant.y}%`, fontSize: `${plant.size}px` }} aria-hidden="true">{plant.flower}</span>)}
          {loading && <span className="absolute inset-x-0 top-4 text-center text-sm text-slate-500">Loading your saved garden…</span>}
          {!loading && plants.length === 0 && <span className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 text-center text-slate-500">Your garden is waiting for its first flower 🌱</span>}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={clearGarden} disabled={!plants.length || saving} className="modern-button rounded-full px-6 py-3 font-semibold disabled:cursor-not-allowed disabled:opacity-50">🌱 Plant Fresh Garden</button>
          {saving && <span className="text-sm text-slate-500">Saving…</span>}
        </div>
        {message && <p role="status" className="mt-4 rounded-xl border border-rose-200 bg-white/70 p-3 text-center text-sm text-rose-800">{message}</p>}
      </div>
    </section>
  );
}
