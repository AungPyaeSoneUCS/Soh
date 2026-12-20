export default function manifest() {
  return {
    name: "Soh Soh",
    short_name: "Soh Soh",
    description: "A little love page made by Aung Pyae Sone for Soh Soh (Ei Wai Lwin Htet).",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF5F8",
    theme_color: "#E11D68",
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
