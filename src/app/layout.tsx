import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const sans = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-sans", display: "swap" });
const display = Oswald({ subsets: ["latin", "cyrillic"], variable: "--font-display", weight: ["500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: `${SITE.name} — барбершоп, онлайн-запись`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  openGraph: { title: SITE.name, description: SITE.description, type: "website", locale: "ru_RU" },
};

export const viewport: Viewport = { themeColor: "#111215", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${sans.variable} ${display.variable}`}>
      <body className="grain min-h-dvh font-sans">{children}</body>
    </html>
  );
}
