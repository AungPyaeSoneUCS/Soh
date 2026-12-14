import { Dancing_Script, Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "600", "700"],
});

export const metadata = {
  title: "Soh Soh 💕",
  description: "A little love page made by AungPyaeSone for Soh Soh (Ei Wai Lwin Htet).",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${dancing.variable} ${playfair.variable} ${poppins.variable} h-full`}>
      <body className="min-h-full overflow-x-hidden">{children}</body>
    </html>
  );
}
