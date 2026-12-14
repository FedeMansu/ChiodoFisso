import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Archivo } from "next/font/google";
import { hasLocale, locales } from "@/lib/i18n";
import { site } from "@/lib/site";
import { getDictionary } from "./dictionaries";
import "../globals.css";

// One variable family for everything: normal width for text,
// extra-wide black caps (the "wdth" axis) for headings
const archivo = Archivo({
  variable: "--font-archivo",
  // Latin covers Italian, German and English (à, ü, ß, €, –): no need for the extended set (~85 KB)
  subsets: ["latin"],
  axes: ["wdth"],
});

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    // Full links (canonical, languages) once the domain is set in lib/site.ts
    metadataBase: site.url ? new URL(site.url) : undefined,
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `/${lang}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])),
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      locale: lang,
      type: "website",
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    // data-scroll-behavior: smooth scrolling is for the menu links only, not for Next's
    // own scrolling when navigating (otherwise the page visibly slides through the wall)
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`${archivo.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
