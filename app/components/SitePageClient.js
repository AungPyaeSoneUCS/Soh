"use client";

import { useEffect, useState } from "react";
import SiteNavbar from "./SiteNavbar";
import HomeSection from "./sections/HomeSection";
import GallerySection from "./sections/GallerySection";
import MeterSection from "./sections/MeterSection";
import ReasonsSection from "./sections/ReasonsSection";
import MemoriesSection from "./sections/MemoriesSection";
import QuotesSection from "./sections/QuotesSection";
import GardenSection from "./sections/GardenSection";
import LetterSection from "./sections/LetterSection";
import DatesSection from "./sections/DatesSection";
import TimelineSection from "./sections/TimelineSection";
import FinalSection from "./sections/FinalSection";

const SECTION_COMPONENTS = {
  home: HomeSection,
  gallery: GallerySection,
  meter: MeterSection,
  reasons: ReasonsSection,
  memories: MemoriesSection,
  quotes: QuotesSection,
  garden: GardenSection,
  letter: LetterSection,
  dates: DatesSection,
  timeline: TimelineSection,
};

export default function SitePageClient({ section = "home", settings = {}, pages = [], photos = [] }) {
  const [installPrompt, setInstallPrompt] = useState(null);
  const Section = SECTION_COMPONENTS[section] || HomeSection;
  const siteName = settings.siteName || "Soh Soh";
  const storedTheme = String(settings.themeColor || "").toLowerCase();
  const storedBackground = String(settings.bgColor || "").toLowerCase();
  const themeColor = !storedTheme || storedTheme === "#8b5cf6" ? "#E11D68" : settings.themeColor;
  const bgColor = !storedBackground || storedBackground === "#1a102f" ? "#FFF5F8" : settings.bgColor;

  useEffect(() => {
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
    const onBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const installApp = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    try { await installPrompt.userChoice; } catch {}
    setInstallPrompt(null);
  };

  return (
    <main id="soh-main" className="soh-main min-h-screen overflow-x-hidden" style={{ backgroundColor: bgColor, fontFamily: "var(--font-poppins), Poppins, sans-serif", ["--theme-color"]: themeColor }}>
      <SiteNavbar
        siteName={siteName}
        pages={pages}
        mobileTabs={settings.mobileTabs}
        installPrompt={installPrompt}
        onInstall={installApp}
      />
      <div className="soh-page-content">
        <Section settings={settings} photos={photos} />
        {section === "home" && <FinalSection settings={settings} />}
      </div>
      <footer className="px-4 py-8 text-center text-sm">
        <p>{settings.footerText || `Made with 💖 for ${siteName}`}</p>
        <p className="mt-1 text-slate-500">{settings.footerDates || "A little love, every day."}</p>
      </footer>
      {installPrompt && <button type="button" onClick={installApp} aria-label="Install Soh Soh App" title="Install Soh Soh App" className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full border border-white/60 bg-rose-500 text-2xl text-white shadow-xl transition hover:scale-105">⬇</button>}
    </main>
  );
}
