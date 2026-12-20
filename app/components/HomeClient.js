"use client";

import SitePageClient from "./SitePageClient";

// Compatibility wrapper for older imports. Each page now renders its own section component.
export default function HomeClient({ settings = {}, pages = [], photos = [], singleSection = "home" }) {
  return <SitePageClient section={singleSection} settings={settings} pages={pages} photos={photos} />;
}
