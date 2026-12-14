export default function manifest() {
  return {
    name: "Soh Soh",
    short_name: "Soh Soh",
    description: "A little love page made by Aung Pyae Sone for Soh Soh (Ei Wai Lwin Htet).",
    start_url: "/",
    display: "standalone",
    background_color: "#1a0b2e",
    theme_color: "#8b5cf6",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };
}
