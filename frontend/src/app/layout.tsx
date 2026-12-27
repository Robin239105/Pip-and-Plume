import type { Metadata, Viewport } from "next";
import { Figtree, Grandstander } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SessionProvider } from "@/components/Session";
import { site } from "@/lib/site";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const grandstander = Grandstander({ variable: "--font-grandstander", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: grooming and daycare for every kind of pet`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website" },
};

export const viewport: Viewport = { themeColor: "#cfeaf2" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${grandstander.variable}`} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="btn-main fixed top-3 left-3 z-50 not-focus:sr-only">Skip to content</a>
        <SessionProvider>
          <Suspense fallback={<div className="h-20" />}><Header /></Suspense>
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
