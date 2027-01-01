import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSettings, setSetting } from "@/lib/db";

const ALLOWED_KEYS = [
  "siteName","heroTitle","heroSubtitle","heroTyping","heroNameLine","heroNickname",
  "galleryTitle","gallerySubtitle","galleryFooter",
  "meterTitle","meterQuestion",
  "reasonsTitle","memoriesTitle","memoriesSubtitle","quotesTitle",
  "gardenTitle","gardenSubtitle",
  "loveLetterTitle","loveLetterGreeting","loveLetterBody","loveLetterSign",
  "datesTitle","herBirthdayLabel","herBirthdayText","myBirthdayLabel","myBirthdayText",
  "timelineTitle","timelineSubtitle",
  "finalTitle","finalText",
  "footerText","footerDates","themeColor","bgColor","fontStyle","mobileTabs",
  "adminEmail","adminPassword","adminPassword2"
];

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  const settings = await getSettings();
  return NextResponse.json({ ok: true, settings });
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const updates = body?.settings || {};
    for (const [k, v] of Object.entries(updates)) {
      if (ALLOWED_KEYS.includes(k)) await setSetting(k, String(v));
    }
    return NextResponse.json({ ok: true, settings: await getSettings() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: "Cannot save on this deployment. SQLite storage is not persistent on Vercel. Use a hosted DB (Vercel Postgres / Turso / Supabase) for persistent admin changes." }, { status: 500 });
  }
}
