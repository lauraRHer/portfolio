import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Noto_Color_Emoji, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { routing } from "@/i18n/routing";
import { MotionPreferenceProvider } from "@/providers/MotionPreferenceProvider";
import "../globals.css";

const display = Space_Grotesk({ subsets: ["latin", "latin-ext"], weight: ["500", "700"], variable: "--font-space-grotesk" });
const sans = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--font-jetbrains" });
// Colour emoji for systems without one (most Linux desktops fall back to monochrome
// glyphs). Split by unicode-range, so browsers only download the slices a page uses.
const emoji = Noto_Color_Emoji({ subsets: ["emoji"], weight: "400", variable: "--font-emoji", preload: false });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#05050a", colorScheme: "dark" };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteConfig.url),
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: { es: "/es", en: "/en", "x-default": "/es" },
    },
    openGraph: {
      title: t("ogTitle"),
      description: t("description"),
      type: "website",
      locale: locale === "es" ? "es_ES" : "en_US",
      siteName: siteConfig.name,
    },
    twitter: { card: "summary_large_image", title: t("ogTitle"), description: t("description") },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // Enables static rendering for this locale.
  setRequestLocale(locale);

  return (
    <html lang={locale} className={`${display.variable} ${sans.variable} ${mono.variable} ${emoji.variable}`} data-scroll-behavior="smooth">
      <body className="grain min-h-svh">
        {/* Without JS, scroll-reveal content would stay at opacity 0: show it as is. */}
        <noscript>
          <style>{`[style*="opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
        <NextIntlClientProvider>
          <MotionPreferenceProvider>{children}</MotionPreferenceProvider>
        </NextIntlClientProvider>
        {/* Cookieless page-view counts (Vercel Web Analytics); a no-op outside Vercel. */}
        <Analytics />
      </body>
    </html>
  );
}
