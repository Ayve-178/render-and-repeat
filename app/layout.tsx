import type { Metadata } from "next";
import { Nunito, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { themeScript } from "@/lib/theme/theme-script";
import { QueryProvider } from "@/lib/query/QueryProvider";
import { Header } from "@/components/shell/Header";
import { Footer } from "@/components/shell/Footer";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Render & Repeat — A React Performance Playground",
    template: "%s · Render & Repeat",
  },
  description:
    "Interactive labs that measure and prove React performance optimizations in real time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${nunito.variable} ${geistMono.variable}`}
    >
      <head>
        {/* Applies the saved theme before first paint to avoid a flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-foreground"
        >
          Skip to content
        </a>
        <ThemeProvider>
          <QueryProvider>
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </QueryProvider>
        </ThemeProvider>
        {/* Privacy-friendly, cookieless page analytics (no-op until deployed on
            Vercel with Analytics enabled). */}
        <Analytics />
      </body>
    </html>
  );
}
