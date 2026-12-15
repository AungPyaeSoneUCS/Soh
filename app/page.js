import { connection } from "next/server";
import HomeClient from "./components/HomeClient";
import { getPhotos, getSettings, getVisiblePages } from "@/lib/db";

export const instant = false;

export default async function Home() {
  await connection();
  const settings = await getSettings();
  const pages = await getVisiblePages();
  const photos = await getPhotos({ includeHidden: false });
  return <HomeClient settings={settings} pages={pages} photos={photos} />;
}
