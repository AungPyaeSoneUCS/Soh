import { connection } from "next/server";
import { notFound } from "next/navigation";
import HomeClient from "../components/HomeClient";
import { getPhotos, getSettings, getPages } from "@/lib/db";

export const instant = false;

const ALLOWED = new Set(["home","gallery","meter","reasons","memories","quotes","garden","letter","dates","timeline"]);

export default async function SectionPage({ params }) {
  await connection();
  const { slug } = await params;
  if (!ALLOWED.has(slug)) return notFound();
  const pages = await getPages();
  const page = pages.find((p) => p.slug === slug);
  if (!page || Number(page.visible) !== 1) return notFound();
  const settings = await getSettings();
  const photos = await getPhotos({ includeHidden: false });
  return <HomeClient settings={settings} pages={pages.filter((p) => Number(p.visible) === 1)} photos={photos} singleSection={slug} />;
}
