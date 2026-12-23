import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { appConfig } from "@/lib/env";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { testDataFilter } from "@/lib/test-data";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

export const dynamic = "force-dynamic";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(appConfig.url),
  title: {
    default: `${appConfig.name} — Global B2B Market & Raw Material Finder`,
    template: `%s | ${appConfig.name}`,
  },
  description:
    "Discover where to sell finished products and where to source raw materials from businesses and shops worldwide.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [user, topCategories] = await Promise.all([
    getSessionUser(),
    prisma.category.findMany({
      where: { ...testDataFilter() },
      take: 6,
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-ink)]">
        <Navbar
          appName={appConfig.name}
          initialUser={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                }
              : null
          }
        />
        <main className="flex-1">{children}</main>
        <Footer appName={appConfig.name} categories={topCategories} />
      </body>
    </html>
  );
}
