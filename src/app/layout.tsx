import type { Metadata, Viewport } from "next";
import { Inter_Tight, Geist_Mono } from "next/font/google";
import "./globals.css";

// Variable font: any weight between 100 and 900 renders exactly.
const display = Inter_Tight({ variable: "--font-display", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.loyaltri.com"),
  title: { default: "Loyaltri HRMS — HR for teams in motion", template: "%s · Loyaltri" },
  description: "HR, payroll, AI recruitment, mobile and field workforce software for India and the UAE.",
};

export const viewport: Viewport = {
  themeColor: "#694BFD",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body className="min-h-dvh bg-paper text-ink">{children}</body>
    </html>
  );
}
