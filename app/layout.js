import "./globals.css";
import PasscodeGate from "./components/PasscodeGate";

export const metadata = {
  title: "Soh Soh 💕",
  description: "A little love page made with all my heart for Soh Soh.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Soh Soh",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport = {
  themeColor: "#e11d68",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-full overflow-x-hidden">
        <PasscodeGate>{children}</PasscodeGate>
      </body>
    </html>
  );
}
