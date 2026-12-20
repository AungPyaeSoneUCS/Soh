import { connection } from "next/server";
import { notFound } from "next/navigation";
import SitePageClient from "../app/components/SitePageClient";
import { getPhotos, getSettings, getVisiblePages } from "@/lib/db";

const VALID_SECTIONS = new Set(["home", "gallery", "meter", "reasons", "memories", "quotes", "garden", "letter", "dates", "timeline"]);

export async function renderSitePage(section) {
  if (!VALID_SECTIONS.has(section)) notFound();
  await connection();

  const [settings, pages, photos] = await Promise.all([
    getSettings(),
    getVisiblePages(),
    getPhotos({ includeHidden: false }),
  ]);

  if (section !== "home" && !pages.some((page) => page.slug === section && Number(page.visible) === 1)) notFound();
  const serializableSettings = { ...settings };
  const serializablePages = pages.map((page) => ({ ...page }));
  const serializablePhotos = photos.map((photo) => ({ ...photo }));
  return <SitePageClient section={section} settings={serializableSettings} pages={serializablePages} photos={serializablePhotos} />;
}
