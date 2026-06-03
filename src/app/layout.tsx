import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import PixelBlast from "@/components/PixelBlast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Snipr",
  description: "Snipr — shorten links in seconds",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-neutral-950 text-neutral-100 antialiased`}
      >
        {/* Monochrome PixelBlast background */}
        <PixelBlast
          variant="circle"
          pixelSize={3}
          color="#f9fafb"            // soft white pixels
          patternScale={2.4}
          patternDensity={1.1}
          pixelSizeJitter={0.25}
          enableRipples
          liquid={false}
          transparent
          edgeFade={0.4}
          className="!fixed inset-0 -z-10 h-full w-full pointer-events-none"
        />

        {/* App content */}
        <div className="relative z-10 min-h-screen">{children}</div>
      </body>
    </html>
  );
}
