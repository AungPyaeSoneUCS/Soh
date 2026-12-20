"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import SectionHeading from "./SectionHeading";

export default function GallerySection({ settings = {}, photos = [] }) {
  const [category, setCategory] = useState("all");
  const visiblePhotos = photos.filter((photo) => Number(photo.visible ?? 1) === 1);
  const categories = useMemo(() => ["all", ...new Set(visiblePhotos.map((photo) => photo.category).filter(Boolean))], [visiblePhotos]);
  const filtered = category === "all" ? visiblePhotos : visiblePhotos.filter((photo) => photo.category === category);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
      <SectionHeading eyebrow="Memories, in pictures" title={settings.galleryTitle || `My Beautiful ${settings.siteName || "Soh Soh"}`} subtitle={settings.gallerySubtitle || "Every photo is a reminder of how lucky I am to love you. 🌸"} />
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {categories.map((item) => <button key={item} type="button" onClick={() => setCategory(item)} className={`modern-button rounded-full px-4 py-2 text-sm font-semibold ${category === item ? "ring-2 ring-rose-300" : ""}`}>{item}</button>)}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {filtered.map((photo, index) => (
          <figure key={photo.id || photo.src} className="photo-frame relative aspect-[3/4]">
            <Image src={photo.src} alt={photo.caption || `Soh Soh memory ${index + 1}`} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover" />
            {photo.caption && <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-3 pt-12 text-sm font-semibold text-white">{photo.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {filtered.length === 0 && <p className="rounded-2xl bg-white/70 p-8 text-center text-slate-600">No photos in this collection yet.</p>}
      <p className="mt-10 text-center font-dancing text-3xl text-rose-700">{settings.galleryFooter || `You are beautiful in every moment, ${settings.siteName || "Soh Soh"}. 💗`}</p>
    </section>
  );
}
