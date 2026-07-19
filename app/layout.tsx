import type { Metadata } from "next";
import { Fraunces, Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers/Providers";
import AuroraBackground from "@/components/background/AuroraBackground";
import CustomCursor from "@/components/cursor/CustomCursor";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600"],
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "BBS — Luxury Fashion for the Next Generation",
  description:
    "BBS is a premium fashion house for girls and young women — liquid glass design, futuristic elegance, real craftsmanship.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="cursor-enabled min-h-screen antialiased">
        <Providers>
          <AuroraBackground />
          <CustomCursor />
          {children}
        </Providers>
      </body>
    </html>
  );
}
