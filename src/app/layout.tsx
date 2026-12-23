import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { appConfig } from "@/lib/env";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${appConfig.name} — Global B2B Market & Raw Material Finder`,
    template: `%s | ${appConfig.name}`,
  },
  description:
    "Discover where to sell finished products and where to source raw materials from businesses and shops worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)]">
        {children}
      </body>
    </html>
  );
}

