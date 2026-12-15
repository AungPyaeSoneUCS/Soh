import { connection } from "next/server";
import HomeClient from "./components/HomeClient";
import { getPhotos, getSettings, getVisiblePages } from "@/lib/db";

export const instant = false;

export default async function Home() {
  await connection();
  const settings = getSettings();
  const pages = getVisiblePages();
  const photos = getPhotos({ includeHidden: false });
  return <HomeClient settings={settings} pages={pages} photos={photos} />;
}
